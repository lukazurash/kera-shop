"use client";

import { startTransition, useActionState, type FormEvent } from "react";

// Like useActionState, but submits through onSubmit so React does not clear the form afterwards:
// when the server returns a validation error, everything the customer typed stays in place.
// `before` can cancel the submit (for example a confirm() dialog).
export function useFormAction<S>(
  action: (state: S, form: FormData) => S | Promise<S>,
  initial: NoInfer<S>,
  before?: (form: FormData) => boolean,
) {
  // Our states are plain objects, so Awaited<S> is S.
  const [state, dispatch, pending] = useActionState<S, FormData>(action as (s: Awaited<S>, f: FormData) => S | Promise<S>, initial as Awaited<S>);
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (before && !before(data)) return;
    startTransition(() => dispatch(data));
  }
  return [state, onSubmit, pending] as const;
}
