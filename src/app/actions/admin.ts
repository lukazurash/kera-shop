"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { CATALOG_TAG } from "@/lib/catalog";
import { ORDER_STATUSES } from "@/lib/orders";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { fieldErrors } from "@/lib/validation";

// Every admin action checks the role here AND runs as the signed-in user, so Row Level Security
// (public.is_admin()) blocks the write even if this check were ever bypassed.
async function adminClient() {
  if (!isSupabaseConfigured()) throw new Error("Database not connected");
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") throw new Error("Forbidden");
  const { createSessionClient } = await import("@/lib/supabase/server");
  return createSessionClient();
}

export type AdminState = { status: "idle" | "ok" | "error"; message: string; fields?: Record<string, string>; id?: string };

const lari = (msg: string) => z.coerce.number({ message: msg }).min(0, msg).max(1_000_000, msg).transform((n) => Math.round(n * 100));
const slug = z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes.").max(80);

function parseLines(text: string): string[] {
  return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
}

const productSchema = z.object({
  id: z.union([z.literal(""), z.uuid()]),
  name: z.string().trim().min(1, "Enter a name.").max(120),
  slug,
  categoryId: z.uuid("Choose a category."),
  price: lari("Enter a price in lari."),
  compareAt: z.string().trim().transform((v, ctx) => {
    if (!v) return null;
    const n = Number(v);
    if (!Number.isFinite(n) || n < 0) { ctx.addIssue({ code: "custom", message: "Enter the old price in lari, or leave it empty." }); return z.NEVER; }
    return Math.round(n * 100);
  }),
  summary: z.string().trim().max(200).default(""),
  description: z.string().trim().max(5000).default(""),
  stock: z.coerce.number().int("Whole numbers only.").min(0).max(100000),
  colors: z.string().default("").transform((v, ctx) =>
    parseLines(v).map((line) => {
      const m = line.match(/^(.+?)\s+(#[0-9a-fA-F]{6})$/);
      if (!m) { ctx.addIssue({ code: "custom", message: `"${line}" should look like: Natural oak #c49a6c` }); return { name: line, hex: "#cccccc" }; }
      return { name: m[1].trim(), hex: m[2].toLowerCase() };
    }),
  ),
  sizes: z.string().default("").transform((v) => v.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 20)),
  specs: z.string().default("").transform((v, ctx) => {
    const out: Record<string, string> = {};
    for (const line of parseLines(v)) {
      const i = line.indexOf(":");
      if (i < 1) { ctx.addIssue({ code: "custom", message: `"${line}" should look like: Material: Solid oak` }); continue; }
      out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
    return out;
  }),
  active: z.coerce.boolean().default(false),
});

export async function saveProduct(_prev: AdminState, form: FormData): Promise<AdminState> {
  const parsed = productSchema.safeParse({ ...Object.fromEntries(form), active: form.get("active") === "on" });
  if (!parsed.success) return { status: "error", message: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  const p = parsed.data;
  if (p.compareAt != null && p.compareAt <= p.price) return { status: "error", message: "Check the highlighted fields.", fields: { compareAt: "The old price must be higher than the price." } };
  const supabase = await adminClient();
  const row = {
    name: p.name, slug: p.slug, category_id: p.categoryId, price: p.price, compare_at: p.compareAt, summary: p.summary, description: p.description,
    stock: p.stock, colors: p.colors, sizes: p.sizes, specs: p.specs, active: p.active, updated_at: new Date().toISOString(),
  };
  const res = p.id
    ? await supabase.from("products").update(row).eq("id", p.id).select("id").single()
    : await supabase.from("products").insert(row).select("id").single();
  if (res.error?.code === "23505") return { status: "error", message: "Check the highlighted fields.", fields: { slug: "Another product already uses this address." } };
  if (res.error) return { status: "error", message: `Could not save: ${res.error.message}` };
  updateTag(CATALOG_TAG);
  revalidatePath("/admin/products");
  if (!p.id) redirect(`/admin/products/${res.data.id}?created=1`);
  return { status: "ok", message: "Product saved.", id: res.data.id };
}

export async function deleteProduct(form: FormData) {
  const id = z.uuid().parse(form.get("id"));
  const supabase = await adminClient();
  const { data: imgs } = await supabase.from("product_images").select("url").eq("product_id", id);
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw new Error(`Could not delete: ${error.message}`);
  const paths = (imgs ?? []).map((i) => i.url.split("/product-images/")[1]).filter(Boolean);
  if (paths.length) await supabase.storage.from("product-images").remove(paths);
  updateTag(CATALOG_TAG);
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function updateStock(form: FormData) {
  const id = z.uuid().parse(form.get("id"));
  const stock = z.coerce.number().int().min(0).max(100000).parse(form.get("stock"));
  const supabase = await adminClient();
  await supabase.from("products").update({ stock, updated_at: new Date().toISOString() }).eq("id", id);
  updateTag(CATALOG_TAG);
  revalidatePath("/admin/products");
}

const MAX_IMAGE = 5 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };

export async function uploadImages(_prev: AdminState, form: FormData): Promise<AdminState> {
  const productId = z.uuid().parse(form.get("productId"));
  const alt = z.string().trim().max(200).parse(form.get("alt") ?? "");
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return { status: "error", message: "Choose at least one photograph." };
  if (files.length > 4) return { status: "error", message: "Upload up to 4 photographs at a time." };
  for (const f of files) {
    if (!IMAGE_TYPES[f.type]) return { status: "error", message: `${f.name}: use JPEG, PNG, WebP or AVIF.` };
    if (f.size > MAX_IMAGE) return { status: "error", message: `${f.name} is larger than 5 MB.` };
  }
  const supabase = await adminClient();
  const { data: last } = await supabase.from("product_images").select("position").eq("product_id", productId).order("position", { ascending: false }).limit(1).maybeSingle();
  let position = (last?.position ?? -1) + 1;
  for (const f of files) {
    const path = `${productId}/${crypto.randomUUID()}.${IMAGE_TYPES[f.type]}`;
    const up = await supabase.storage.from("product-images").upload(path, f, { contentType: f.type, upsert: false });
    if (up.error) return { status: "error", message: `Upload failed: ${up.error.message}` };
    const url = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    await supabase.from("product_images").insert({ product_id: productId, url, alt, position: position++ });
  }
  updateTag(CATALOG_TAG);
  revalidatePath(`/admin/products/${productId}`);
  return { status: "ok", message: `${files.length} ${files.length === 1 ? "photograph" : "photographs"} added.` };
}

export async function deleteImage(form: FormData) {
  const id = z.uuid().parse(form.get("id"));
  const productId = z.uuid().parse(form.get("productId"));
  const supabase = await adminClient();
  const { data: img } = await supabase.from("product_images").select("url").eq("id", id).single();
  await supabase.from("product_images").delete().eq("id", id);
  const path = img?.url.split("/product-images/")[1];
  if (path) await supabase.storage.from("product-images").remove([path]);
  updateTag(CATALOG_TAG);
  revalidatePath(`/admin/products/${productId}`);
}

const categorySchema = z.object({
  id: z.union([z.literal(""), z.uuid()]),
  name: z.string().trim().min(1, "Enter a name.").max(80),
  slug,
  description: z.string().trim().max(300).default(""),
  imageUrl: z.union([z.literal(""), z.url("Enter a full image address, starting with https://")]).default(""),
  sort: z.coerce.number().int().min(0).max(999).default(0),
});

export async function saveCategory(_prev: AdminState, form: FormData): Promise<AdminState> {
  const parsed = categorySchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", message: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  const c = parsed.data;
  const supabase = await adminClient();
  const row = { name: c.name, slug: c.slug, description: c.description, image_url: c.imageUrl, sort: c.sort };
  const { error } = c.id ? await supabase.from("categories").update(row).eq("id", c.id) : await supabase.from("categories").insert(row);
  if (error?.code === "23505") return { status: "error", message: "Check the highlighted fields.", fields: { slug: "Another category already uses this address." } };
  if (error) return { status: "error", message: `Could not save: ${error.message}` };
  updateTag(CATALOG_TAG);
  revalidatePath("/admin/categories");
  return { status: "ok", message: c.id ? "Category saved." : "Category added." };
}

export async function deleteCategory(_prev: AdminState, form: FormData): Promise<AdminState> {
  const id = z.uuid().parse(form.get("id"));
  const supabase = await adminClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error?.code === "23503") return { status: "error", message: "This category still has products. Move or delete them first." };
  if (error) return { status: "error", message: `Could not delete: ${error.message}` };
  updateTag(CATALOG_TAG);
  revalidatePath("/admin/categories");
  return { status: "ok", message: "Category deleted." };
}

export async function setOrderStatus(_prev: AdminState, form: FormData): Promise<AdminState> {
  const id = z.uuid().parse(form.get("id"));
  const status = z.enum(ORDER_STATUSES).parse(form.get("status"));
  const supabase = await adminClient();
  const { error } = await supabase.rpc("set_order_status", { p_order_id: id, p_status: status });
  if (error) return { status: "error", message: error.message.includes("ALREADY_CANCELLED") ? "A cancelled order cannot be reopened." : `Could not update: ${error.message}` };
  if (status === "cancelled") updateTag(CATALOG_TAG); // stock returned
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/orders");
  return { status: "ok", message: "Status updated." };
}

export async function setPaymentStatus(form: FormData) {
  const id = z.uuid().parse(form.get("id"));
  const status = z.enum(["unpaid", "paid", "refunded"]).parse(form.get("payment"));
  const supabase = await adminClient();
  await supabase.from("orders").update({ payment_status: status, updated_at: new Date().toISOString() }).eq("id", id);
  revalidatePath(`/admin/orders/${id}`);
}

const discountSchema = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{3,30}$/, "3 to 30 letters, numbers or dashes."),
  kind: z.enum(["percent", "fixed"]),
  value: z.coerce.number().positive("Enter a value above zero."),
  minSubtotal: z.coerce.number().min(0).default(0),
  maxUses: z.string().trim().transform((v, ctx) => {
    if (!v) return null;
    const n = Number(v);
    if (!Number.isInteger(n) || n < 1) { ctx.addIssue({ code: "custom", message: "Whole number, or leave empty." }); return z.NEVER; }
    return n;
  }),
  endsAt: z.string().trim().transform((v, ctx) => {
    if (!v) return null;
    const d = new Date(`${v}T23:59:59+04:00`); // end of that day, Tbilisi time
    if (Number.isNaN(d.getTime())) { ctx.addIssue({ code: "custom", message: "Pick a date." }); return z.NEVER; }
    return d.toISOString();
  }),
});

export async function createDiscount(_prev: AdminState, form: FormData): Promise<AdminState> {
  const parsed = discountSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", message: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  const d = parsed.data;
  if (d.kind === "percent" && (d.value > 90 || !Number.isInteger(d.value))) return { status: "error", message: "Check the highlighted fields.", fields: { value: "A whole percentage from 1 to 90." } };
  const supabase = await adminClient();
  const { error } = await supabase.from("discounts").insert({
    code: d.code, kind: d.kind, value: d.kind === "percent" ? d.value : Math.round(d.value * 100),
    min_subtotal: Math.round(d.minSubtotal * 100), max_uses: d.maxUses, ends_at: d.endsAt,
  });
  if (error?.code === "23505") return { status: "error", message: "Check the highlighted fields.", fields: { code: "This code already exists." } };
  if (error) return { status: "error", message: `Could not save: ${error.message}` };
  revalidatePath("/admin/discounts");
  return { status: "ok", message: `Code ${d.code} created.` };
}

export async function toggleDiscount(form: FormData) {
  const id = z.uuid().parse(form.get("id"));
  const active = form.get("active") === "true";
  const supabase = await adminClient();
  await supabase.from("discounts").update({ active }).eq("id", id);
  revalidatePath("/admin/discounts");
}

export async function deleteDiscount(form: FormData) {
  const id = z.uuid().parse(form.get("id"));
  const supabase = await adminClient();
  await supabase.from("discounts").delete().eq("id", id);
  revalidatePath("/admin/discounts");
}

export async function markMessage(form: FormData) {
  const id = z.uuid().parse(form.get("id"));
  const supabase = await adminClient();
  await supabase.from("contact_messages").update({ handled: form.get("handled") === "true" }).eq("id", id);
  revalidatePath("/admin/messages");
}
