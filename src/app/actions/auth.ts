"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { site } from "@/config/site";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { emailField, fieldErrors, passwordField, safeNext } from "@/lib/validation";

export type AuthState = { status: "idle" | "error" | "ok"; message: string; fields?: Record<string, string> };

const NOT_CONNECTED: AuthState = { status: "error", message: "Accounts are switched off until the Supabase database is connected (see the README)." };

async function session() {
  const { createSessionClient } = await import("@/lib/supabase/server");
  return createSessionClient();
}

export async function signIn(_prev: AuthState, form: FormData): Promise<AuthState> {
  const parsed = z.object({ email: emailField, password: z.string().min(1, "Enter your password.") }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", message: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  if (!isSupabaseConfigured()) return NOT_CONNECTED;

  const { error } = await (await session()).auth.signInWithPassword(parsed.data);
  // One message for every failure, so the form does not reveal which emails have accounts.
  if (error) return { status: "error", message: "That email and password do not match an account, or the email is not confirmed yet." };
  redirect(safeNext(form.get("next")));
}

export async function signUp(_prev: AuthState, form: FormData): Promise<AuthState> {
  const parsed = z
    .object({ fullName: z.string().trim().min(1, "Enter your name.").max(100), email: emailField, password: passwordField })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", message: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  if (!isSupabaseConfigured()) return NOT_CONNECTED;

  const { data, error } = await (await session()).auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { full_name: parsed.data.fullName }, emailRedirectTo: `${site.url}/auth/callback?next=/account` },
  });
  if (error) return { status: "error", message: error.message.includes("Password") ? error.message : "The account could not be created. Please try again." };
  if (data.session) redirect("/account");
  return { status: "ok", message: `Check ${parsed.data.email} for a link to confirm your account, then sign in.` };
}

export async function signOut() {
  if (isSupabaseConfigured()) await (await session()).auth.signOut();
  redirect("/");
}

export async function updateProfile(_prev: AuthState, form: FormData): Promise<AuthState> {
  const { phoneField } = await import("@/lib/validation");
  const parsed = z
    .object({ fullName: z.string().trim().min(1, "Enter your name.").max(100), phone: z.union([z.literal(""), phoneField]) })
    .safeParse({ fullName: form.get("fullName"), phone: String(form.get("phone") ?? "").trim() });
  if (!parsed.success) return { status: "error", message: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  if (!isSupabaseConfigured()) return NOT_CONNECTED;

  const supabase = await session();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { status: "error", message: "Your session has ended. Sign in again." };
  const { error } = await supabase.from("profiles").update({ full_name: parsed.data.fullName, phone: parsed.data.phone }).eq("id", user.id);
  if (error) return { status: "error", message: "Your details could not be saved. Please try again." };
  return { status: "ok", message: "Your details are saved." };
}
