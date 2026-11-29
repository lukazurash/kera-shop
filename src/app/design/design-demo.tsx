"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SelectField, TextArea, TextField } from "@/components/ui/field";

// Demo only: shows button states, notifications and form errors. Nothing is sent anywhere.
export function DesignDemo() {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function showLoading() {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success("Saved (demo)", { description: "This button only shows the loading state." });
    }, 900);
  }

  function check(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next: Record<string, string> = {};
    if (!String(data.get("name") ?? "").trim()) next.name = "Enter your name.";
    if (!data.get("city")) next.city = "Choose a city.";
    setErrors(next);
    if (Object.keys(next).length === 0) toast.success("Form is valid (demo)", { description: "Nothing was sent." });
  }

  return (
    <>
      <section className="border-t border-line py-14">
        <h2 className="text-3xl">Buttons</h2>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={() => toast("Primary button (demo)")}>Primary action</Button>
          <Button variant="accent" onClick={() => toast("Accent button (demo)")}>Add to cart</Button>
          <Button variant="secondary" onClick={() => toast("Secondary button (demo)")}>Secondary</Button>
          <Button variant="ghost" onClick={() => toast("Ghost button (demo)")}>Ghost</Button>
          <Button variant="primary" loading={loading} onClick={showLoading}>
            {loading ? "Saving" : "Show loading state"}
          </Button>
          <Button variant="primary" disabled>Disabled</Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button size="sm" variant="secondary" onClick={() => toast("Small button (demo)")}>Small</Button>
          <Button size="lg" variant="primary" onClick={() => toast("Large button (demo)")}>Large</Button>
        </div>
      </section>

      <section className="border-t border-line py-14">
        <h2 className="text-3xl">Form fields</h2>
        <form onSubmit={check} noValidate className="mt-8 grid max-w-2xl gap-5 sm:grid-cols-2">
          <TextField name="name" label="Full name" autoComplete="name" error={errors.name} />
          <TextField name="phone" label="Phone" type="tel" inputMode="tel" autoComplete="tel" hint="Format: +995 5XX XX XX XX" />
          <SelectField name="city" label="City" defaultValue="" error={errors.city} className="sm:col-span-2">
            <option value="" disabled>Choose a city</option>
            <option value="tbilisi">Tbilisi</option>
            <option value="batumi">Batumi</option>
            <option value="kutaisi">Kutaisi</option>
          </SelectField>
          <TextArea name="note" label="Delivery note" hint="Optional" className="sm:col-span-2" />
          <div className="sm:col-span-2">
            <Button type="submit">Check the form</Button>
          </div>
        </form>
      </section>
    </>
  );
}
