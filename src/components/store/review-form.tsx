"use client";

import { useFormAction } from "@/lib/use-form-action";
import Link from "next/link";
import { useState } from "react";
import { submitReview } from "@/app/actions/reviews";
import { Button } from "@/components/ui/button";
import { TextArea, TextField } from "@/components/ui/field";

export function ReviewForm({ productId, productSlug }: { productId: string; productSlug: string }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [state, onSubmit, pending] = useFormAction(submitReview, { status: "idle", message: "" });

  if (state.status === "ok") return <p role="status" className="text-success">{state.message}</p>;
  if (!open) return <Button variant="secondary" onClick={() => setOpen(true)}>Write a review</Button>;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="productSlug" value={productSlug} />
      <fieldset>
        <legend className="text-sm font-medium">Your rating</legend>
        <div className="mt-2 flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer">
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="peer sr-only" />
              <span aria-hidden className={`grid size-11 place-items-center rounded-md text-2xl peer-focus-visible:outline-2 peer-focus-visible:outline-accent ${n <= rating ? "text-accent-strong" : "text-line"}`}>★</span>
              <span className="sr-only">{n} {n === 1 ? "star" : "stars"}</span>
            </label>
          ))}
        </div>
        {state.fields?.rating && <p className="mt-1 text-sm text-danger">{state.fields.rating}</p>}
      </fieldset>
      <TextField name="title" label="Title" maxLength={80} error={state.fields?.title} />
      <TextArea name="body" label="Your review" maxLength={2000} error={state.fields?.body} />
      {state.message && state.status !== "idle" && (
        <p role="alert" className="text-sm text-danger">
          {state.message}{" "}
          {state.status === "signin" && <Link href={`/login?next=/product/${productSlug}`} className="underline underline-offset-4">Sign in</Link>}
        </p>
      )}
      <Button type="submit" loading={pending}>Publish review</Button>
    </form>
  );
}
