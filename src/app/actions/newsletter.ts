"use server";

import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export type NewsletterState = { status: "idle" | "ok" | "error"; message: string };

const schema = z.object({ email: z.email().max(254) });

export async function subscribe(_prev: NewsletterState, form: FormData): Promise<NewsletterState> {
  const parsed = schema.safeParse({ email: String(form.get("email") ?? "").trim().toLowerCase() });
  if (!parsed.success) return { status: "error", message: "Enter a valid email address." };

  if (!isSupabaseConfigured()) {
    return { status: "ok", message: "Demo mode: your address was checked but not saved, because the database is not connected yet." };
  }

  const { createAnonClient } = await import("@/lib/supabase/anon");
  const { error } = await createAnonClient().from("newsletter_subscribers").insert({ email: parsed.data.email });
  // A repeat sign-up hits the unique email index; treat it as success so addresses cannot be probed.
  if (error && error.code !== "23505") return { status: "error", message: "Something went wrong. Please try again." };
  return { status: "ok", message: "Thank you. You are on the list." };
}
