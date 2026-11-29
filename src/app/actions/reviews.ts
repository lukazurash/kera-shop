"use server";

import { updateTag } from "next/cache";
import { REVIEWS_TAG } from "@/lib/catalog";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export type ReviewState = { status: "idle" | "ok" | "error" | "signin"; message: string; fields?: Record<string, string> };

const schema = z.object({
  productId: z.string().min(1).max(100),
  productSlug: z.string().regex(/^[a-z0-9-]+$/),
  rating: z.coerce.number().int().min(1, "Choose a rating.").max(5),
  title: z.string().trim().min(2, "Add a short title.").max(80, "Keep the title under 80 characters."),
  body: z.string().trim().min(10, "Write at least a sentence.").max(2000, "Keep the review under 2000 characters."),
});

export async function submitReview(_prev: ReviewState, form: FormData): Promise<ReviewState> {
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0])] ??= issue.message;
    return { status: "error", message: "Check the highlighted fields.", fields };
  }
  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Reviews are saved once the database is connected. This demo cannot store them yet." };
  }

  const { createSessionClient } = await import("@/lib/supabase/server");
  const supabase = await createSessionClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { status: "signin", message: "Sign in to write a review." };

  const { data: product } = await supabase.from("products").select("id").eq("slug", parsed.data.productSlug).single();
  if (!product) return { status: "error", message: "This product no longer exists." };

  // RLS only lets a user insert a review under their own id, one per product.
  const { error } = await supabase.from("reviews").insert({
    product_id: product.id,
    user_id: user.id,
    rating: parsed.data.rating,
    title: parsed.data.title,
    body: parsed.data.body,
  });
  if (error?.code === "23505") return { status: "error", message: "You have already reviewed this product." };
  if (error) return { status: "error", message: "Your review could not be saved. Please try again." };

  updateTag(REVIEWS_TAG);
  return { status: "ok", message: "Thank you. Your review is published." };
}
