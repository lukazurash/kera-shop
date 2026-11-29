"use client";

import { useFormAction } from "@/lib/use-form-action";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { addAddress } from "@/app/actions/account";
import { updateProfile } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { SelectField, TextArea, TextField } from "@/components/ui/field";
import { CITIES, citySlug, OTHER_CITY } from "@/lib/georgia";

export function ProfileForm({ fullName, phone, email }: { fullName: string; phone: string; email: string }) {
  const [state, onSubmit, pending] = useFormAction(updateProfile, { status: "idle", message: "" });
  useEffect(() => {
    if (state.status === "ok") toast.success(state.message);
  }, [state]);
  return (
    <form onSubmit={onSubmit} noValidate className="grid max-w-xl gap-5">
      <TextField label="Email" value={email} readOnly disabled hint="Contact us to change the email on your account." />
      <TextField name="fullName" label="Full name" defaultValue={fullName} autoComplete="name" error={state.fields?.fullName} />
      <TextField name="phone" label="Phone" type="tel" inputMode="tel" defaultValue={phone} autoComplete="tel" hint="Format: +995 5XX XX XX XX" error={state.fields?.phone} />
      {state.status === "error" && <p role="alert" className="text-sm text-danger">{state.message}</p>}
      <div><Button type="submit" loading={pending}>Save details</Button></div>
    </form>
  );
}

export function CitySelect({ error, defaultValue = "" }: { error?: string; defaultValue?: string }) {
  return (
    <SelectField name="city" label="City" defaultValue={defaultValue} error={error} autoComplete="address-level2">
      <option value="" disabled>Choose a city</option>
      {CITIES.map((c) => <option key={c} value={citySlug(c)}>{c}</option>)}
      <option value={OTHER_CITY}>Other town or village</option>
    </SelectField>
  );
}

// The Georgian delivery address fields, shared by the address book and checkout.
export function AddressFields({ errors = {}, defaults = {} }: { errors?: Record<string, string>; defaults?: Record<string, string> }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <TextField name="fullName" label="Recipient's name" autoComplete="name" defaultValue={defaults.fullName} error={errors.fullName} />
      <TextField name="phone" label="Phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={defaults.phone} hint="Format: +995 5XX XX XX XX" error={errors.phone} />
      <CitySelect error={errors.city} defaultValue={defaults.city} />
      <TextField name="district" label="District or village" hint="For example Vake, Saburtalo or Old Batumi" autoComplete="address-level3" defaultValue={defaults.district} error={errors.district} />
      <TextField name="street" label="Street" autoComplete="address-line1" defaultValue={defaults.street} error={errors.street} className="sm:col-span-2" />
      <TextField name="building" label="Building" defaultValue={defaults.building} error={errors.building} />
      <TextField name="apartment" label="Apartment, entrance, floor" hint="Optional" autoComplete="address-line2" defaultValue={defaults.apartment} error={errors.apartment} />
      <TextArea name="notes" label="Notes for the courier" hint="Optional: a landmark, a door code" rows={3} defaultValue={defaults.notes} error={errors.notes} className="sm:col-span-2" />
    </div>
  );
}

export function AddressForm() {
  const [state, onSubmit, pending] = useFormAction(addAddress, { status: "idle", message: "" });
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.status === "ok") {
      toast.success(state.message);
      form.current?.reset();
    }
  }, [state]);
  return (
    <form ref={form} onSubmit={onSubmit} noValidate className="space-y-5">
      <TextField name="label" label="Label" placeholder="Home, Office" maxLength={40} className="max-w-xs" />
      <AddressFields errors={state.fields} />
      {state.status === "error" && <p role="alert" className="text-sm text-danger">{state.message}</p>}
      <Button type="submit" loading={pending}>Save address</Button>
    </form>
  );
}
