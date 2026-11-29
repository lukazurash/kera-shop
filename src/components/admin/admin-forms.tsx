"use client";

import { useFormAction } from "@/lib/use-form-action";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  createDiscount, deleteCategory, saveCategory, saveProduct, setOrderStatus, uploadImages, type AdminState,
} from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { SelectField, TextArea, TextField } from "@/components/ui/field";
import { ORDER_STATUSES, STATUS_LABEL } from "@/lib/orders";

const idle: AdminState = { status: "idle", message: "" };

function useToast(state: AdminState) {
  useEffect(() => {
    if (state.status === "ok") toast.success(state.message);
  }, [state]);
}

function FormError({ state }: { state: AdminState }) {
  return state.status === "error" ? <p role="alert" className="text-sm text-danger">{state.message}</p> : null;
}

const toSlug = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

export type ProductFormValues = {
  id: string; name: string; slug: string; categoryId: string; price: string; compareAt: string; summary: string; description: string;
  stock: string; colors: string; sizes: string; specs: string; active: boolean;
};

export function ProductForm({ values, categories }: { values: ProductFormValues; categories: { id: string; name: string }[] }) {
  const [state, onSubmit, pending] = useFormAction(saveProduct, idle);
  const [slug, setSlug] = useState(values.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(values.id));
  useToast(state);
  const e = state.fields ?? {};
  return (
    <form onSubmit={onSubmit} noValidate className="grid max-w-3xl gap-5 sm:grid-cols-2">
      <input type="hidden" name="id" value={values.id} />
      <TextField name="name" label="Name" defaultValue={values.name} error={e.name} onChange={(ev) => { if (!slugTouched) setSlug(toSlug(ev.target.value)); }} />
      <TextField name="slug" label="Web address" hint={`/product/${slug || "…"}`} value={slug} onChange={(ev) => { setSlugTouched(true); setSlug(ev.target.value); }} error={e.slug} />
      <SelectField name="categoryId" label="Category" defaultValue={values.categoryId} error={e.categoryId}>
        <option value="" disabled>Choose a category</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </SelectField>
      <TextField name="stock" label="Stock" type="number" min={0} inputMode="numeric" defaultValue={values.stock} error={e.stock} />
      <TextField name="price" label="Price, ₾" type="number" min={0} step="0.01" inputMode="decimal" defaultValue={values.price} error={e.price} />
      <TextField name="compareAt" label="Old price, ₾" hint="Fill in to show the product as on sale." type="number" min={0} step="0.01" inputMode="decimal" defaultValue={values.compareAt} error={e.compareAt} />
      <TextField name="summary" label="One-line summary" maxLength={200} defaultValue={values.summary} error={e.summary} className="sm:col-span-2" />
      <TextArea name="description" label="Description" defaultValue={values.description} error={e.description} className="sm:col-span-2" />
      <TextArea name="colors" label="Colours" hint="One per line: name and hex code, e.g. Natural oak #c49a6c" rows={3} defaultValue={values.colors} error={e.colors} />
      <TextArea name="specs" label="Specifications" hint="One per line, e.g. Material: Solid oak" rows={3} defaultValue={values.specs} error={e.specs} />
      <TextField name="sizes" label="Sizes" hint="Comma separated, e.g. 160 × 90 cm, 200 × 95 cm" defaultValue={values.sizes} error={e.sizes} className="sm:col-span-2" />
      <label className="flex min-h-11 items-center gap-3 sm:col-span-2">
        <input type="checkbox" name="active" defaultChecked={values.active} className="size-5 accent-ink" />
        Show in the shop
      </label>
      <div className="flex items-center gap-4 sm:col-span-2">
        <Button type="submit" loading={pending}>{values.id ? "Save product" : "Create product"}</Button>
        <FormError state={state} />
      </div>
    </form>
  );
}

export function ImageUpload({ productId }: { productId: string }) {
  const [state, onSubmit, pending] = useFormAction(uploadImages, idle);
  const form = useRef<HTMLFormElement>(null);
  useToast(state);
  useEffect(() => {
    if (state.status === "ok") form.current?.reset();
  }, [state]);
  return (
    <form ref={form} onSubmit={onSubmit} className="flex flex-wrap items-end gap-4 rounded-lg border border-dashed border-line p-5">
      <input type="hidden" name="productId" value={productId} />
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Photographs (JPEG, PNG, WebP; up to 4, 5 MB each)
        <input type="file" name="files" accept="image/jpeg,image/png,image/webp,image/avif" multiple required className="min-h-11 text-sm font-normal file:mr-3 file:min-h-11 file:rounded-md file:border-0 file:bg-surface file:px-4" />
      </label>
      <TextField name="alt" label="Describe the photograph" hint="For screen readers, e.g. Oak chair from the side" className="min-w-64 flex-1" />
      <Button type="submit" loading={pending}>Upload</Button>
      <div className="w-full"><FormError state={state} /></div>
    </form>
  );
}

export function CategoryForm({ values }: { values?: { id: string; name: string; slug: string; description: string; imageUrl: string; sort: number } }) {
  const [state, onSubmit, pending] = useFormAction(saveCategory, idle);
  const [slug, setSlug] = useState(values?.slug ?? "");
  useToast(state);
  const e = state.fields ?? {};
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="id" value={values?.id ?? ""} />
      <TextField name="name" label="Name" defaultValue={values?.name} error={e.name} onChange={(ev) => { if (!values) setSlug(toSlug(ev.target.value)); }} />
      <TextField name="slug" label="Web address" hint={`/shop/${slug || "…"}`} value={slug} onChange={(ev) => setSlug(ev.target.value)} error={e.slug} />
      <TextField name="description" label="Description" defaultValue={values?.description} error={e.description} className="sm:col-span-2" />
      <TextField name="imageUrl" label="Image address" hint="https://… (optional)" defaultValue={values?.imageUrl} error={e.imageUrl} />
      <TextField name="sort" label="Order" type="number" min={0} defaultValue={values?.sort ?? 0} error={e.sort} />
      <div className="flex items-center gap-4 sm:col-span-2">
        <Button type="submit" size="sm" loading={pending}>{values ? "Save" : "Add category"}</Button>
        <FormError state={state} />
      </div>
    </form>
  );
}

export function DeleteCategory({ id, name }: { id: string; name: string }) {
  const [state, onSubmit, pending] = useFormAction(deleteCategory, idle, () => confirm(`Delete the category “${name}”?`));
  useToast(state);
  return (
    <form onSubmit={onSubmit} className="flex items-center gap-3">
      <input type="hidden" name="id" value={id} />
      <Button type="submit" size="sm" variant="ghost" loading={pending} className="text-danger">Delete<span className="sr-only"> {name}</span></Button>
      <FormError state={state} />
    </form>
  );
}

export function OrderStatusForm({ id, status }: { id: string; status: string }) {
  const [state, onSubmit, pending] = useFormAction(setOrderStatus, idle, (form) =>
    form.get("status") !== "cancelled" || confirm("Cancel this order? Its items go back into stock, and it cannot be reopened."),
  );
  useToast(state);
  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-wrap items-end gap-3"
    >
      <input type="hidden" name="id" value={id} />
      <SelectField name="status" label="Order status" defaultValue={status} disabled={status === "cancelled"}>
        {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
      </SelectField>
      <Button type="submit" loading={pending} disabled={status === "cancelled"}>Update status</Button>
      <div className="w-full"><FormError state={state} /></div>
    </form>
  );
}

export function DiscountForm() {
  const [state, onSubmit, pending] = useFormAction(createDiscount, idle);
  const form = useRef<HTMLFormElement>(null);
  useToast(state);
  useEffect(() => {
    if (state.status === "ok") form.current?.reset();
  }, [state]);
  const e = state.fields ?? {};
  return (
    <form ref={form} onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-3">
      <TextField name="code" label="Code" placeholder="WELCOME10" error={e.code} />
      <SelectField name="kind" label="Type" defaultValue="percent">
        <option value="percent">Percent off</option>
        <option value="fixed">Lari off</option>
      </SelectField>
      <TextField name="value" label="Amount" type="number" min={1} step="0.01" hint="10 = 10% or 10 ₾" error={e.value} />
      <TextField name="minSubtotal" label="Minimum order, ₾" type="number" min={0} defaultValue="0" error={e.minSubtotal} />
      <TextField name="maxUses" label="Maximum uses" type="number" min={1} hint="Empty = unlimited" error={e.maxUses} />
      <TextField name="endsAt" label="Last day" type="date" hint="Empty = no end" error={e.endsAt} />
      <div className="flex items-center gap-4 sm:col-span-3">
        <Button type="submit" loading={pending}>Create code</Button>
        <FormError state={state} />
      </div>
    </form>
  );
}

// A submit button that asks first; used for deletes.
export function ConfirmButton({ message, children, className }: { message: string; children: ReactNode; className?: string }) {
  return (
    <button type="submit" onClick={(ev) => { if (!confirm(message)) ev.preventDefault(); }} className={className}>
      {children}
    </button>
  );
}
