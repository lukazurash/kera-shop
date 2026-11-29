import { markMessage } from "@/app/actions/admin";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/orders";
import { createSessionClient } from "@/lib/supabase/server";

export const metadata = { title: "Messages" };

export default async function AdminMessages() {
  const supabase = await createSessionClient();
  const [{ data: messages }, { count: subscribers }] = await Promise.all([
    supabase.from("contact_messages").select("*").order("handled").order("created_at", { ascending: false }).limit(200),
    supabase.from("newsletter_subscribers").select("id", { count: "exact", head: true }),
  ]);
  return (
    <>
      <h1 className="text-4xl">Messages</h1>
      <p className="mt-2 text-muted">From the contact form. {subscribers ?? 0} people have signed up for the newsletter.</p>
      <ul className="mt-8 max-w-3xl space-y-4">
        {(messages ?? []).length === 0 && <li className="text-muted">No messages yet.</li>}
        {(messages ?? []).map((m) => (
          <li key={m.id} className={`rounded-lg border p-5 ${m.handled ? "border-line opacity-70" : "border-ink/40 bg-paper"}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-medium">{m.subject || "No subject"} {!m.handled && <Badge tone="accent">New</Badge>}</p>
              <p className="text-sm text-muted">{formatDate(m.created_at)}</p>
            </div>
            <p className="mt-1 text-sm text-muted">
              {m.name} · <a href={`mailto:${m.email}`} className="underline underline-offset-4">{m.email}</a>{m.phone && ` · ${m.phone}`}
            </p>
            <p className="mt-3 whitespace-pre-line">{m.message}</p>
            <form action={markMessage} className="mt-3">
              <input type="hidden" name="id" value={m.id} />
              <input type="hidden" name="handled" value={String(!m.handled)} />
              <button className="min-h-11 rounded-md px-3 text-sm hover:bg-surface">{m.handled ? "Mark as new" : "Mark as handled"}</button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
