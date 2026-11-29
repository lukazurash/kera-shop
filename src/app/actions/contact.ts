"use server";

import { isSupabaseConfigured } from "@/lib/supabase/config";
import { contactSchema, fieldErrors } from "@/lib/validation";

export type ContactState = { status: "idle" | "ok" | "error"; message: string; fields?: Record<string, string> };

export async function sendContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Honeypot: real visitors never see or fill this field.
  if (String(form.get("website") ?? "") !== "") return { status: "ok", message: "Thank you. We will reply by email." };
  const parsed = contactSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", message: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  if (!isSupabaseConfigured()) {
    return { status: "ok", message: "Demo mode: your message was checked but not sent, because the database is not connected yet." };
  }
  const { createAnonClient } = await import("@/lib/supabase/anon");
  const { error } = await createAnonClient().from("contact_messages").insert(parsed.data);
  if (error) return { status: "error", message: "Your message could not be sent. Please email us instead." };
  return { status: "ok", message: "Thank you. Your message reached us, and we will reply by email." };
}
