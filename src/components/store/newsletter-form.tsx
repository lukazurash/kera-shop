"use client";

import { useFormAction } from "@/lib/use-form-action";

import { subscribe } from "@/app/actions/newsletter";
import { Button } from "@/components/ui/button";

export function NewsletterForm() {
  const [state, onSubmit, pending] = useFormAction(subscribe, { status: "idle", message: "" });
  return (
    <form onSubmit={onSubmit} noValidate className="w-full max-w-md">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">Email address</label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="Your email address"
          aria-invalid={state.status === "error" || undefined}
          aria-describedby="newsletter-status"
          className="min-h-12 flex-1 rounded-md border border-line bg-paper px-4 focus:border-ink focus:outline-none aria-invalid:border-danger"
        />
        <Button type="submit" loading={pending} className="max-sm:w-full">Subscribe</Button>
      </div>
      <p id="newsletter-status" role="status" className={state.status === "error" ? "mt-2 text-sm text-danger" : "mt-2 text-sm text-muted"}>
        {state.message}
      </p>
    </form>
  );
}
