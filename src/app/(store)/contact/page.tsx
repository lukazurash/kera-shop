import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/store/contact-form";
import { Container } from "@/components/ui/container";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact us",
  description: `Questions about a product, an order or delivery? Write to ${site.name}.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <main id="main">
      <Container className="grid gap-16 pb-24 pt-12 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h1 className="text-5xl sm:text-6xl">Contact us</h1>
          <p className="mt-5 max-w-md text-lg text-muted">Questions about a product, an order or delivery? Send a message and we will reply by email.</p>
          <ul className="mt-10 space-y-6">
            <li className="flex gap-4">
              <Mail className="mt-0.5 size-5 shrink-0 text-accent-strong" strokeWidth={1.6} aria-hidden />
              <div>
                <h2 className="font-sans font-medium">Email</h2>
                <a href={`mailto:${site.contact.email}`} className="inline-flex min-h-11 items-center text-muted underline underline-offset-4 hover:text-ink">{site.contact.email}</a>
              </div>
            </li>
            <li className="flex gap-4">
              <Phone className="mt-0.5 size-5 shrink-0 text-accent-strong" strokeWidth={1.6} aria-hidden />
              <div>
                <h2 className="font-sans font-medium">Phone</h2>
                {site.contact.phone ? (
                  <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className="text-muted underline underline-offset-4 hover:text-ink">{site.contact.phone}</a>
                ) : (
                  <p className="text-muted">The phone line opens soon. Please email us for now.</p>
                )}
              </div>
            </li>
            <li className="flex gap-4">
              <MapPin className="mt-0.5 size-5 shrink-0 text-accent-strong" strokeWidth={1.6} aria-hidden />
              <div>
                <h2 className="font-sans font-medium">Where we are</h2>
                <p className="text-muted">{site.contact.district}. Online only for now, no showroom yet.</p>
              </div>
            </li>
          </ul>
          <div className="mt-10">
            <h2 className="font-sans font-medium">Follow us</h2>
            <ul className="mt-2 flex gap-4">
              <li><a href={site.social.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-accent-strong">Instagram</a></li>
              <li><a href={site.social.facebook} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-accent-strong">Facebook</a></li>
            </ul>
          </div>
        </div>
        <section aria-labelledby="form-h" className="rounded-lg bg-paper p-6 sm:p-10">
          <h2 id="form-h" className="text-3xl">Send a message</h2>
          <div className="mt-8"><ContactForm /></div>
        </section>
      </Container>
    </main>
  );
}
