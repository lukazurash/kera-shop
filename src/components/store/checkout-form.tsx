"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { placeOrder, previewDiscount } from "@/app/actions/checkout";
import { Button, ButtonLink } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { shippingFee, subtotal } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import type { PaymentMethod } from "@/lib/payments";
import { cartStore } from "@/lib/stores";
import { cn } from "@/lib/cn";
import { AddressFields } from "./account-forms";

type Defaults = { email?: string; fullName?: string; phone?: string; city?: string; district?: string; street?: string; building?: string; apartment?: string; notes?: string };

export function CheckoutForm({ methods, defaults, signedIn, enabled }: { methods: PaymentMethod[]; defaults: Defaults; signedIn: boolean; enabled: boolean }) {
  const router = useRouter();
  const lines = cartStore.useValue();
  const hydrated = cartStore.useHydrated();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [city, setCity] = useState<string | null>(defaults.city || null);
  const [discount, setDiscount] = useState<{ code: string; amount: number } | null>(null);
  const [checkingCode, startCodeCheck] = useTransition();
  const [placing, startPlacing] = useTransition();

  if (!hydrated) return <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px]"><Skeleton className="h-[600px]" /><Skeleton className="h-80" /></div>;
  if (lines.length === 0) {
    return (
      <div className="mt-10 flex flex-col items-start gap-4">
        <p className="text-muted">Your cart is empty, so there is nothing to check out.</p>
        <ButtonLink href="/shop">Continue shopping</ButtonLink>
      </div>
    );
  }

  const sub = subtotal(lines);
  const ship = shippingFee(sub, city === "other" ? "regions" : city);
  const total = sub - (discount?.amount ?? 0) + ship;

  function applyCode(code: string) {
    startCodeCheck(async () => {
      const res = await previewDiscount(code, sub);
      if (res.status === "ok") {
        setDiscount({ code: res.code, amount: res.amount });
        setErrors((e) => ({ ...e, discountCode: "" }));
        toast.success(`Code ${res.code} applied`);
      } else {
        setDiscount(null);
        setErrors((e) => ({ ...e, discountCode: res.message }));
      }
    });
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const payload = {
      ...Object.fromEntries(f),
      saveAddress: f.get("saveAddress") === "on",
      discountCode: discount?.code ?? "",
      items: lines.map(({ productId, qty, color, size }) => ({ productId, qty, color, size })),
    };
    setMessage("");
    startPlacing(async () => {
      const res = await placeOrder(payload);
      if (res.status === "ok") {
        cartStore.set([]);
        toast.success(`Order #${res.number} placed`);
        router.push(`/checkout/success?order=${res.orderId}`);
      } else {
        setErrors(res.fields ?? {});
        setMessage(res.message);
        document.getElementById("checkout-message")?.focus();
      }
    });
  }

  return (
    <form onSubmit={submit} noValidate className="mt-10 grid gap-12 lg:grid-cols-[1fr_400px]">
      <div className="space-y-12">
        <fieldset className="space-y-5">
          <legend className="text-2xl font-display">1. Contact</legend>
          <TextField name="email" type="email" label="Email" autoComplete="email" defaultValue={defaults.email} error={errors.email} hint="For your order confirmation." className="max-w-md" />
          {!signedIn && enabled && (
            <p className="text-sm text-muted">
              Have an account? <Link href="/login?next=/checkout" className="text-ink underline underline-offset-4">Sign in</Link> to fill this in and see the order in your history.
            </p>
          )}
        </fieldset>

        <fieldset className="space-y-5" onChange={(e) => { const t = e.target; if (t instanceof HTMLSelectElement && t.name === "city") setCity(t.value.toLowerCase()); }}>
          <legend className="text-2xl font-display">2. Delivery address</legend>
          <AddressFields errors={errors} defaults={defaults} />
          {signedIn && (
            <label className="flex min-h-11 items-center gap-3">
              <input type="checkbox" name="saveAddress" className="size-5 accent-ink" defaultChecked={!defaults.street} />
              Save this address to my account
            </label>
          )}
        </fieldset>

        <fieldset>
          <legend className="text-2xl font-display">3. Payment</legend>
          <div className="mt-5 space-y-3">
            {methods.map((m, i) => (
              <label key={m.id} className={cn("flex gap-4 rounded-lg border p-5", m.available ? "cursor-pointer border-line has-[:checked]:border-ink" : "cursor-not-allowed border-line opacity-60")}>
                <input type="radio" name="paymentMethod" value={m.id} defaultChecked={i === 0} disabled={!m.available} className="mt-1 size-5 accent-ink" />
                <span>
                  <span className="block font-medium">{m.label}</span>
                  <span className="block text-sm text-muted">{m.description}</span>
                </span>
              </label>
            ))}
          </div>
          {errors.paymentMethod && <p className="mt-2 text-sm text-danger">{errors.paymentMethod}</p>}
        </fieldset>
      </div>

      <aside aria-labelledby="sum-h" className="h-fit space-y-6 rounded-lg bg-paper p-6 lg:sticky lg:top-32">
        <h2 id="sum-h" className="text-2xl">Order summary</h2>
        <ul className="space-y-4">
          {lines.map((l) => (
            <li key={`${l.productId}|${l.color}|${l.size}`} className="grid grid-cols-[56px_1fr_auto] items-center gap-3">
              <Image src={l.image} alt="" width={112} height={140} sizes="56px" className="aspect-[4/5] w-full rounded-md object-cover" />
              <div>
                <p className="text-sm font-medium">{l.name}</p>
                <p className="text-sm text-muted">{l.qty} × {formatPrice(l.price)}{l.color ? ` · ${l.color}` : ""}{l.size ? ` · ${l.size}` : ""}</p>
              </div>
              <p className="text-sm tabular-nums">{formatPrice(l.price * l.qty)}</p>
            </li>
          ))}
        </ul>

        <div className="flex items-end gap-2">
          <TextField
            id="discount"
            label="Discount code"
            autoComplete="off"
            className="flex-1"
            error={errors.discountCode || undefined}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyCode(e.currentTarget.value); } }}
          />
          <Button type="button" variant="secondary" loading={checkingCode} className={errors.discountCode ? "mb-7" : ""} onClick={() => applyCode((document.getElementById("discount") as HTMLInputElement).value)}>Apply</Button>
        </div>

        <dl className="space-y-2 border-t border-line pt-4">
          <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{formatPrice(sub)}</dd></div>
          {discount && <div className="flex justify-between text-success"><dt>Discount {discount.code}</dt><dd className="tabular-nums">−{formatPrice(discount.amount)}</dd></div>}
          <div className="flex justify-between">
            <dt>Delivery{city ? "" : <span className="text-sm text-muted"> (choose a city)</span>}</dt>
            <dd className="tabular-nums">{ship === 0 ? "Free" : formatPrice(ship)}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-2 text-lg font-medium"><dt>Total</dt><dd className="tabular-nums">{formatPrice(total)}</dd></div>
        </dl>

        {message && <p id="checkout-message" tabIndex={-1} role="alert" className="rounded-md bg-danger/10 p-4 text-sm text-danger">{message}</p>}
        <Button type="submit" variant="accent" size="lg" loading={placing} disabled={!enabled} className="w-full">Place order</Button>
        {!enabled && <p className="text-sm text-muted">Demo mode: ordering switches on once the database is connected. Nothing can be bought or charged here yet.</p>}
        <p className="text-xs text-muted">Prices are checked again when you place the order.</p>
      </aside>
    </form>
  );
}
