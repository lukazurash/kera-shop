import type { Metadata } from "next";
import { ProfileForm } from "@/components/store/account-forms";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

export default async function AccountPage() {
  const user = await requireUser("/account");
  return (
    <section aria-labelledby="details-h">
      <h2 id="details-h" className="text-3xl">Your details</h2>
      <p className="mt-2 text-muted">We use these to fill in checkout and to reach you about deliveries.</p>
      <div className="mt-8">
        <ProfileForm fullName={user.fullName} phone={user.phone} email={user.email} />
      </div>
    </section>
  );
}
