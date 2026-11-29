"use client";

import { useFormAction } from "@/lib/use-form-action";

import { sendContact } from "@/app/actions/contact";
import { Button } from "@/components/ui/button";
import { TextArea, TextField } from "@/components/ui/field";

export function ContactForm() {
  const [state, onSubmit, pending] = useFormAction(sendContact, { status: "idle", message: "" });
  if (state.status === "ok") return <p role="status" className="rounded-md bg-success/10 p-5 text-success">{state.message}</p>;
  const e = state.fields ?? {};
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
      <div aria-hidden className="absolute -left-[9999px]">
        <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <TextField name="name" label="Your name" autoComplete="name" error={e.name} />
      <TextField name="email" type="email" label="Email" autoComplete="email" error={e.email} />
      <TextField name="phone" type="tel" label="Phone" hint="Optional, +995 5XX XX XX XX" autoComplete="tel" error={e.phone} />
      <TextField name="subject" label="Subject" hint="Optional, e.g. an order number" error={e.subject} />
      <TextArea name="message" label="Message" error={e.message} className="sm:col-span-2" />
      {state.status === "error" && <p role="alert" className="text-sm text-danger sm:col-span-2">{state.message}</p>}
      <div className="sm:col-span-2"><Button type="submit" size="lg" loading={pending}>Send message</Button></div>
    </form>
  );
}
