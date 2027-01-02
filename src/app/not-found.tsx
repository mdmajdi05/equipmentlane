import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  ClipboardList,
  Clock,
  FileCheck2,
  Globe,
  Layers,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  Plane,
  Search,
  ShieldCheck,
} from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { QuoteButton } from "@/components/QuoteButton";
import { FaqAccordion } from "@/components/FaqAccordion";
import type { FAQ } from "@/lib/seo";
import { getCategories } from "@/lib/products";
import { salesEmailLink } from "@/lib/mail";
import { SITE, formattedAddress, formattedPhone } from "@/lib/site";

export const metadata = { title: "Page not found", robots: { index: false, follow: true } };

const faqs: FAQ[] = [
  { q: "What is EquipmentLane?", a: "A quotation-based website for aircraft and turbine spare parts. You send a part number and quantity; the sales team responds with availability, condition and terms." },
  { q: "Can I order parts directly on the website?", a: "No. There is no checkout and no listed pricing. Each purchase begins with a request for quote." },
  { q: "What do I need to submit a request?", a: "Your contact details, company, the part number or MPN, and the quantity. Condition and documentation requirements help us respond accurately." },
  { q: "Which types of parts can I ask about?", a: "Engine parts, turbine components, APU, fuel, hydraulic, electrical, avionics, accessories and consumables. If it is not listed, send the part number anyway." },
  { q: "Do you guarantee availability?", a: "No. Availability is confirmed in the written quotation and may change before an order is placed." },
];

const WHY_CHOOSE_ITEMS = [
  {
    icon: Search,
    title: "Part-Number-First Sourcing",
    desc: "Start with an exact MPN or NSN—even if it is not in our online index—and our desk sources directly against your technical requirement.",
  },
  {
    icon: FileCheck2,
    title: "Verified Release Paperwork",
    desc: "Every quotation clearly states the available traceability and release documents (FAA 8130-3, EASA Form 1, or Certificate of Conformity).",
  },
  {
    icon: Clock,
    title: "Responsive RFQ Turnaround",
    desc: "Streamlined quotation workflows built for AOG urgency, scheduled heavy checks, and recurring fleet replenishment.",
  },
  {
    icon: Globe,
    title: "Global Aviation & Turbine Reach",
    desc: "Supporting airlines, MRO repair stations, business aviation operators, and industrial gas turbine facilities worldwide.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent Commercial Terms",
    desc: "No hidden pricing or unverified stock claims. Condition, lead time, and delivery terms are confirmed in writing per part.",
  },
  {
    icon: Layers,
    title: "Multi-Platform Coverage",
    desc: "Spanning LM-series aero-derivative turbines, heavy-duty frame units, avionics, hydraulics, and airframe consumables.",
  },
];

const REQUEST_CHECKLIST = [
  {
    step: "01",
    icon: Search,
    title: "Part Number or MPN",
    desc: "Provide the exact OEM part number, plus any interchangeable alternates your approvals accept.",
  },
  {
    step: "02",
    icon: PackageCheck,
    title: "Quantity & Target Date",
    desc: "State the units required and your target delivery or AOG need-by date.",
  },
  {
    step: "03",
    icon: Award,
    title: "Required Condition",
    desc: "Specify new, overhauled, serviceable, or as-removed condition for accurate quoting.",
  },
  {
    step: "04",
    icon: FileCheck2,
    title: "Release Documents",
    desc: "Name the release certificates your quality team requires (FAA 8130-3, EASA Form 1, CoC).",
  },
  {
    step: "05",
    icon: Plane,
    title: "Platform & Destination",
    desc: "Include aircraft or engine type and delivery country so logistics are quoted upfront.",
  },
];

export default async function NotFound() {
  const categories = await getCategories();
  const addressText = formattedAddress();
  const mapQuery = encodeURIComponent(addressText);

  return (
    <>
      {/* Compact 404 strip (replaces the large hero) */}
      <section className="relative isolate overflow-hidden bg-navy text-white">
        <Image
          src="/images/turbine-engine.jpg"
          alt=""
          fill
          sizes="100vw"
          className="-z-20 object-cover opacity-30"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-r from-navy via-navy/90 to-navy/50"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(60%_120%_at_90%_0%,rgba(245,158,11,0.22),transparent_60%)]"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -right-3 -top-8 -z-10 select-none text-[9rem] font-black leading-none text-white/5 sm:text-[14rem]"
        >
          404
        </span>

        <div className="container-page py-12 sm:py-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-amber">
            <span className="h-1.5 w-1.5 rounded-full bg-amber" />
            Error 404
          </span>

          <h1 className="mt-4 max-w-2xl !text-white">We could not find that page</h1>

          <p className="mt-3 max-w-xl text-lg text-white/80">
            The address may have changed. Browse the catalogue or send us the part number you are
            looking for, and we will track it down.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <QuoteButton className="btn-primary !rounded-full !px-6" />
            <Link href="/categories" className="btn-ghost-light !rounded-full !px-6">
              Browse products <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Product Categories */}
      <section className="container-page py-16">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-600">Catalogue</p>
            <h2 className="mt-1">Product categories</h2>
          </div>
          <Link href="/categories" className="inline-flex items-center gap-1.5 text-sm font-semibold text-steel hover:text-amber-600">
            All categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/categories/${c.slug}`}
              className="card-box group flex flex-col justify-between p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100/80 text-amber-600 transition-colors group-hover:bg-navy group-hover:text-white">
                    <CategoryIcon name={c.icon || c.slug} className="h-6 w-6" />
                  </div>
                  {typeof c.partCount === "number" && c.partCount > 0 && (
                    <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-navy">
                      {c.partCount.toLocaleString()} parts
                    </span>
                  )}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-navy group-hover:text-steel">{c.name}</h3>
                <p className="mt-2 text-sm text-slate-muted line-clamp-2">{c.short}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-steel group-hover:text-amber-600">
                Browse parts <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Why Choose EquipmentLane */}
      <section className="border-y border-slate-line bg-mist py-16 md:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600">Why Choose Us</p>
            <h2 className="mt-2">Built for precision aviation &amp; turbine procurement</h2>
            <p className="mt-3 text-base text-slate-muted">
              From single AOG line items to multi-line turbine overhauls, EquipmentLane keeps sourcing clear, documented, and responsive.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="group rounded-2xl border border-slate-line bg-white p-7 shadow-sm transition-all hover:-translate-y-0.5 hover:border-steel/40 hover:shadow-md"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-amber shadow-sm transition-colors group-hover:bg-amber group-hover:text-navy-900">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-navy">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-muted">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why requests are quotation-based */}
      <section className="py-16 md:py-20">
        <div className="container-page">
          <div className="overflow-hidden rounded-3xl border border-slate-line bg-white shadow-sm">
            <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
              <div className="p-8 md:p-12">
                <span className="inline-flex items-center gap-2 rounded-full bg-amber-100/80 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-600">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Quotation-First Policy
                </span>
                <h2 className="mt-4">Why requests are quotation-based</h2>
                <p className="mt-4 text-base leading-7 text-slate-ink/90">
                  Aircraft and turbine parts are not off-the-shelf commodities. Price and lead time change with part number, condition, quantity, and the release paperwork your quality team requires. A fixed price on a web page would either be wrong or incomplete—so we quote each request individually.
                </p>
                <p className="mt-4 text-base leading-7 text-slate-ink/90">
                  We never publish certifications, manufacturer authorizations, or stock levels we cannot document. What you receive in a written quotation is what we can confirm for that exact part.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link href="/quality-compliance" className="btn-secondary !rounded-full">
                    <span>How we treat documentation</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <QuoteButton className="btn-primary !rounded-full">Request a Quote</QuoteButton>
                </div>
              </div>

              <div className="flex flex-col justify-center gap-4 bg-navy p-8 text-white md:p-12">
                <p className="text-xs font-bold uppercase tracking-widest text-amber">Confirmed In Every Quote</p>
                <div className="space-y-4">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="font-display text-sm font-semibold text-white">Exact Part &amp; Condition</p>
                    <p className="mt-1 text-xs leading-relaxed text-white/75">
                      New, overhauled, serviceable, or as-removed status verified before you commit.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="font-display text-sm font-semibold text-white">Traceability &amp; Release Tags</p>
                    <p className="mt-1 text-xs leading-relaxed text-white/75">
                      Available FAA 8130-3, EASA Form 1, or Certificate of Conformity stated upfront.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="font-display text-sm font-semibold text-white">Clear Lead Time &amp; Terms</p>
                    <p className="mt-1 text-xs leading-relaxed text-white/75">
                      Written pricing, dispatch timeline, and shipping terms tailored to your destination.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What to include in a request */}
      <section className="border-y border-slate-line bg-navy py-16 text-white md:py-20">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-amber">
                <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
                RFQ Checklist
              </span>
              <h2 className="mt-3 !text-white">What to include in a request</h2>
              <p className="mt-3 text-base text-white/80">
                Sharing complete part details upfront eliminates back-and-forth and helps our sales desk return an accurate written quotation faster.
              </p>
            </div>
            <QuoteButton className="btn-primary !rounded-full !px-6">Start a request</QuoteButton>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {REQUEST_CHECKLIST.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-sm transition-colors hover:border-amber/60 hover:bg-white/10"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber text-navy-900">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-xs font-semibold text-amber/90">{item.step}</span>
                    </div>
                    <h3 className="mt-4 text-base font-semibold !text-white">{item.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-white/75">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Company Contact & Map Section */}
      <section className="bg-mist py-16 md:py-20">
        <div className="container-page">
          <div className="grid items-stretch gap-8 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="flex flex-col justify-between rounded-3xl border border-slate-line bg-white p-8 shadow-sm md:p-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-amber-600">Get In Touch</p>
                <h2 className="mt-2">EquipmentLane Sales &amp; Logistics Desk</h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-muted">
                  Reach our procurement desk directly by email, phone, or submit a part-number RFQ for written availability and terms.
                </p>

                <div className="mt-7 space-y-4">
                  <div className="flex items-start gap-3.5 rounded-2xl border border-slate-line bg-mist/60 p-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-amber">
                      <MapPin className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-muted">Company Address</p>
                      <p className="mt-0.5 text-sm font-semibold text-navy">{addressText}</p>
                    </div>
                  </div>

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

                  <a
                    href={salesEmailLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3.5 rounded-2xl border border-slate-line bg-mist/60 p-4 transition-colors hover:border-steel/40 hover:bg-mist"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-amber">
                      <Mail className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-muted">Email</p>
                      <p className="mt-0.5 text-sm font-semibold text-navy">{SITE.contact.email}</p>
                    </div>
                  </a>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <QuoteButton className="btn-primary !rounded-full" />
                <Link href="/contact-us" className="btn-secondary !rounded-full">
                  Contact page
                </Link>
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl border border-slate-line bg-white p-2 shadow-sm">
              <iframe
                title="EquipmentLane Location Map"
                src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                className="h-full min-h-[360px] w-full rounded-2xl border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-page py-16">
        <h2>Frequently asked questions</h2>
        <div className="mt-6 max-w-3xl"><FaqAccordion faqs={faqs} /></div>
      </section>
    </>
  );
}