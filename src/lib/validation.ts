import { z } from "zod";
import { isKnownCity, normalizeGeorgianPhone } from "@/lib/georgia";

// Shared form rules, used on the server (the source of truth) and for messages in the browser.

const text = (max: number, msg = "This field is required.") => z.string().trim().min(1, msg).max(max, `Keep this under ${max} characters.`);
const optional = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`).default("");

export const phoneField = z
  .string()
  .trim()
  .transform((v, ctx) => {
    const n = normalizeGeorgianPhone(v);
    if (!n) {
      ctx.addIssue({ code: "custom", message: "Enter a Georgian number, for example +995 555 12 34 56." });
      return z.NEVER;
    }
    return n;
  });

export const cityField = z
  .string()
  .trim()
  .refine((v) => isKnownCity(v), "Choose a city from the list.")
  .transform((v) => v.toLowerCase());

export const addressSchema = z.object({
  fullName: text(100, "Enter the recipient's name."),
  phone: phoneField,
  city: cityField,
  district: optional(80),
  street: text(120, "Enter the street."),
  building: text(20, "Enter the building number."),
  apartment: optional(20),
  notes: optional(300),
});

export const emailField = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.").max(254));

export const checkoutSchema = addressSchema.extend({
  email: emailField,
  paymentMethod: z.enum(["cash_on_delivery", "card"]),
  discountCode: z.string().trim().toUpperCase().max(30).regex(/^[A-Z0-9-]*$/, "Codes use letters, numbers and dashes.").default(""),
  saveAddress: z.coerce.boolean().default(false),
  items: z
    .array(
      z.object({
        productId: z.string().min(1).max(64),
        qty: z.number().int().min(1).max(20),
        color: z.string().max(60).nullable(),
        size: z.string().max(60).nullable(),
      }),
    )
    .min(1, "Your cart is empty.")
    .max(50),
});

export const contactSchema = z.object({
  name: text(100, "Enter your name."),
  email: emailField,
  phone: z.string().trim().max(30).default("").transform((v, ctx) => {
    if (!v) return "";
    const n = normalizeGeorgianPhone(v);
    if (!n) ctx.addIssue({ code: "custom", message: "Enter a Georgian number, or leave it empty." });
    return n ?? "";
  }),
  subject: optional(120),
  message: z.string().trim().min(10, "Write at least a sentence.").max(5000, "Keep the message under 5000 characters."),
});

export const passwordField = z.string().min(8, "Use at least 8 characters.").max(72, "Use at most 72 characters.");

// Collects the first message per field, for showing under each input.
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0])] ??= issue.message;
  return out;
}

// Only allows same-site relative paths, so ?next= cannot send people to another website.
export function safeNext(next: unknown, fallback = "/account"): string {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : fallback;
}
