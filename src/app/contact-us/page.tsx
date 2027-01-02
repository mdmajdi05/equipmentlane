import Link from "next/link";
import { CheckCircle2, Clock, Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContactForm } from "@/components/ContactForm";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { PAGES } from "@/content/pages";
import { breadcrumbLd, buildMetadata, faqLd, webPageLd } from "@/lib/seo";
import { salesEmailLink } from "@/lib/mail";
import { SITE, formattedAddress, formattedPhone } from "@/lib/site";

const page = PAGES.contact;
export const metadata = buildMetadata({
  title: page.metaTitle,
  description: page.metaDescription,
  path: page.path,
  keywords: page.keywords,
});

export default function ContactUsPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: page.h1, path: page.path },
  ];
  const addressText = formattedAddress();
  const mapQuery = encodeURIComponent(addressText);

  return (
    <>
      {/* Hero */}
      <section className="bg-navy text-white">
        <div className="container-page py-12 md:py-16">
          <div className="[&_nav]:text-white/70 [&_a]:text-white/80 [&_a:hover]:text-amber [&_span]:text-white">
            <Breadcrumbs crumbs={crumbs} />
          </div>
          <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-amber">
            Direct Sales Desk
          </span>
          <h1 className="mt-4 max-w-3xl !text-white">{page.h1}</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/80">{page.intro}</p>
        </div>
      </section>

      {/* Main Contact Grid */}
      <section className="container-page py-12 md:py-16">
        <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
          {/* Left Info Column */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-line bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-navy">Contact Details</h2>
              <p className="mt-1.5 text-xs text-slate-muted">
                Reach our aviation &amp; turbine procurement team directly.
              </p>

              <div className="mt-5 space-y-4">
                <a
                  href={salesEmailLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3.5 rounded-2xl border border-slate-line bg-mist/60 p-4 transition-colors hover:border-steel/40 hover:bg-mist"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-amber">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-muted">Email Sales</p>
                    <p className="mt-0.5 break-all text-sm font-semibold text-navy">{SITE.contact.email}</p>
                  </div>
                </a>

                <a
                  href={`tel:${SITE.contact.phone.replace(/[^+\d]/g, "")}`}
                  className="flex items-start gap-3.5 rounded-2xl border border-slate-line bg-mist/60 p-4 transition-colors hover:border-steel/40 hover:bg-mist"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-amber">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-muted">Phone</p>
                    <p className="mt-0.5 text-sm font-semibold text-navy">{formattedPhone()}</p>
                  </div>
                </a>

                <div className="flex items-start gap-3.5 rounded-2xl border border-slate-line bg-mist/60 p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-amber">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-muted">Office Address</p>
                    <p className="mt-0.5 text-sm font-semibold text-navy">{addressText}</p>
                  </div>
                </div>
              </div>

              <Link href="/request-a-quote" className="btn-primary mt-6 w-full !rounded-full">
                Request a Quote
              </Link>
            </div>

            <div className="rounded-3xl border border-slate-line bg-mist p-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-navy">
                <Clock className="h-4 w-4 text-amber-600" aria-hidden="true" />
                <span>What to include for faster replies</span>
              </div>
              <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-ink/90">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>Exact part number or MPN &amp; acceptable alternates</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>Quantity &amp; required condition (New / OH / SV / AR)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>Release paperwork (FAA 8130-3, EASA Form 1, CoC)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>Aircraft/engine type &amp; delivery country</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Form Column (Bordered Send a Message Form) */}
          <div className="space-y-8">
            <div className="rounded-3xl border-2 border-navy/20 bg-white p-7 shadow-lg ring-1 ring-slate-line md:p-10">
              <div className="flex items-start gap-3.5 border-b border-slate-line pb-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber text-navy-900 shadow-sm">
                  <MessageSquare className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-2xl font-bold text-navy">Send a message</h2>
                  <p className="mt-1 text-sm text-slate-muted">
                    For part quotes, use Request a Quote so the part number and quantity are captured. For general or AOG inquiries, message us below.
                  </p>
                </div>
              </div>
              <div className="mt-7">
                <ContactForm />
              </div>
            </div>

            {/* Embedded Map */}
            <div className="overflow-hidden rounded-3xl border border-slate-line bg-white p-2 shadow-sm">
              <iframe
                title="EquipmentLane Location Map"
                src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                className="h-[280px] w-full rounded-2xl border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="border-t border-slate-line bg-mist py-14">
        <div className="container-page">
          <h2>Frequently asked questions</h2>
          <div className="mt-6 max-w-3xl">
            <FaqAccordion faqs={page.faqs} />
          </div>
        </div>
      </section>

      <JsonLd
        data={[
          webPageLd({
            name: page.h1,
            description: page.metaDescription,
            path: page.path,
            type: page.schemaType ?? "ContactPage",
          }),
          breadcrumbLd(crumbs),
          faqLd(page.faqs),
        ]}
      />
    </>
  );
}
