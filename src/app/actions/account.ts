"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { addressSchema, fieldErrors } from "@/lib/validation";

export type FormState = { status: "idle" | "ok" | "error"; message: string; fields?: Record<string, string> };

async function userClient() {
  if (!isSupabaseConfigured()) return null;
  const { createSessionClient } = await import("@/lib/supabase/server");
  const supabase = await createSessionClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user ? { supabase, user } : null;
}

export async function addAddress(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = addressSchema.extend({ label: z.string().trim().max(40).default("Home") }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", message: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  const ctx = await userClient();
  if (!ctx) return { status: "error", message: "Sign in to save addresses." };
  const a = parsed.data;
  const { count } = await ctx.supabase.from("addresses").select("id", { count: "exact", head: true });
  if ((count ?? 0) >= 10) return { status: "error", message: "You can keep up to 10 addresses. Remove one first." };
  const { error } = await ctx.supabase.from("addresses").insert({
    user_id: ctx.user.id, label: a.label || "Home", full_name: a.fullName, phone: a.phone, city: a.city, district: a.district,
    street: a.street, building: a.building, apartment: a.apartment, notes: a.notes, is_default: (count ?? 0) === 0,
  });
  if (error) return { status: "error", message: "The address could not be saved. Please try again." };
  revalidatePath("/account/addresses");
  return { status: "ok", message: "Address saved." };
}

const idSchema = z.object({ id: z.uuid() });

export async function deleteAddress(form: FormData) {
  const parsed = idSchema.safeParse({ id: form.get("id") });
  const ctx = await userClient();
  if (!parsed.success || !ctx) return;
  await ctx.supabase.from("addresses").delete().eq("id", parsed.data.id); // RLS limits this to the user's own rows
  revalidatePath("/account/addresses");
}

export async function setDefaultAddress(form: FormData) {
  const parsed = idSchema.safeParse({ id: form.get("id") });
  const ctx = await userClient();
  if (!parsed.success || !ctx) return;
  await ctx.supabase.from("addresses").update({ is_default: false }).eq("user_id", ctx.user.id);
  await ctx.supabase.from("addresses").update({ is_default: true }).eq("id", parsed.data.id);
  revalidatePath("/account/addresses");
}
