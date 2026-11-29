import { Database } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

// Shown where a feature needs the database and the Supabase keys are not set yet.
export function NotConnected({ feature }: { feature: string }) {
  return (
    <div role="note" className="flex max-w-xl flex-col items-start gap-4 rounded-lg border border-line bg-paper p-6">
      <Database className="size-6 text-accent-strong" strokeWidth={1.5} aria-hidden />
      <h2 className="text-2xl">{feature} needs the database</h2>
      <p className="text-muted">
        This copy of the store runs in demo mode. Add the Supabase keys to <code className="rounded bg-surface px-1">.env.local</code> and run the SQL in
        <code className="rounded bg-surface px-1">supabase/</code> to switch it on. The README explains each step.
      </p>
      <ButtonLink href="/shop" variant="secondary">Keep browsing</ButtonLink>
    </div>
  );
}
