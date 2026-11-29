"use client";

import { useFormAction } from "@/lib/use-form-action";
import Link from "next/link";

import { signIn, signUp, type AuthState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";

const idle: AuthState = { status: "idle", message: "" };

function Message({ state }: { state: AuthState }) {
  if (!state.message) return null;
  return (
    <p role={state.status === "error" ? "alert" : "status"} className={state.status === "error" ? "text-sm text-danger" : "rounded-md bg-success/10 p-4 text-success"}>
      {state.message}
    </p>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, onSubmit, pending] = useFormAction(signIn, idle);
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <TextField name="email" type="email" label="Email" autoComplete="email" required error={state.fields?.email} />
      <TextField name="password" type="password" label="Password" autoComplete="current-password" required error={state.fields?.password} />
      <Message state={state} />
      <Button type="submit" size="lg" loading={pending} className="w-full">Sign in</Button>
      <p className="text-center text-muted">
        New to Kera? <Link href={`/register?next=${encodeURIComponent(next)}`} className="text-ink underline underline-offset-4">Create an account</Link>
      </p>
    </form>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const [state, onSubmit, pending] = useFormAction(signUp, idle);
  if (state.status === "ok") return <Message state={state} />;
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <TextField name="fullName" label="Full name" autoComplete="name" required error={state.fields?.fullName} />
      <TextField name="email" type="email" label="Email" autoComplete="email" required error={state.fields?.email} />
      <TextField name="password" type="password" label="Password" autoComplete="new-password" required hint="At least 8 characters." error={state.fields?.password} />
      <Message state={state} />
      <Button type="submit" size="lg" loading={pending} className="w-full">Create account</Button>
      <p className="text-center text-muted">
        Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`} className="text-ink underline underline-offset-4">Sign in</Link>
      </p>
    </form>
  );
}
