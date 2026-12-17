import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  FileCheck2,
  Globe,
  Layers,
  Plane,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { QuoteButton } from "@/components/QuoteButton";
import { PAGES } from "@/content/pages";
import { getProductCount } from "@/lib/products";
import { breadcrumbLd, buildMetadata, faqLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

const page = PAGES.about;
export const metadata = buildMetadata({
  title: page.metaTitle,
  description: page.metaDescription,
  path: page.path,
  keywords: page.keywords,
});

const SECTORS = [
  {
    icon: Plane,
    title: "Commercial Airlines",
    desc: "Line and base maintenance procurement with exact MPN and release documentation matching.",
  },
  {
    icon: Wrench,
    title: "MRO & Repair Stations",
    desc: "Consumables, rotables, and engine accessories aligned to active customer work orders.",
  },
  {
    icon: Compass,
    title: "Business & Charter",
    desc: "Rapid part-number sourcing for lower-quantity, time-critical fleet requirements.",
  },
  {
    icon: Building2,
    title: "Distributors & Brokers",
    desc: "Bulk availability checks and multi-line RFQ processing for resale and stocking.",
  },
];

const CONFIRMATIONS = [
  {
    icon: Layers,
    title: "Exact Part & Alternates",
    desc: "We verify the primary MPN and any interchangeable or approved alternate numbers your records allow.",
  },
  {
    icon: ShieldCheck,
    title: "Required Condition",
    desc: "New, overhauled, serviceable, or as-removed status is confirmed before a quote is issued.",
  },
  {
    icon: FileCheck2,
    title: "Release Documentation",
    desc: "Your quality department's required paperwork (FAA 8130-3, EASA Form 1, CoC) is stated upfront.",
  },
];

export default async function AboutUsPage() {
  const totalProducts = await getProductCount();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: page.h1, path: page.path },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="container-page py-14 md:py-20">
          <div className="[&_nav]:text-white/70 [&_a]:text-white/80 [&_a:hover]:text-amber [&_span]:text-white">
            <Breadcrumbs crumbs={crumbs} />
          </div>
          <div className="mt-6 grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-amber">
                About EquipmentLane
              </span>
              <h1 className="mt-4 !text-white">{page.h1}</h1>
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/80">
                {page.intro}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <QuoteButton className="btn-primary !rounded-full !px-6" />
                <Link href="/categories" className="btn-ghost-light !rounded-full !px-6">
                  Explore catalogue
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* <div className="rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-sm">
                <p className="font-display text-2xl font-bold text-amber md:text-3xl">
                  {totalProducts.toLocaleString()}+
                </p>
                <p className="mt-1 text-xs font-medium text-white/75">Catalogued Part Numbers</p>
              </div> */}
              <div className="rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-sm">
                <p className="font-display text-2xl font-bold text-amber md:text-3xl">100%</p>
                <p className="mt-1 text-xs font-medium text-white/75">Quotation-Based Terms</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-sm">
                <p className="font-display text-2xl font-bold text-amber md:text-3xl">Per-Part</p>
                <p className="mt-1 text-xs font-medium text-white/75">Verified Documentation</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-sm">
                <p className="font-display text-2xl font-bold text-amber md:text-3xl">Global</p>
                <p className="mt-1 text-xs font-medium text-white/75">Aviation &amp; Turbine Desk</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How we work */}
      <section className="container-page py-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600">Our Approach</p>
            <h2 className="mt-2">How we work</h2>
            <div className="mt-4 space-y-4 text-base leading-7 text-slate-ink/90">
              {page.sections[0]?.body.map((p, i) => (
                <p key={`paragraph-${i}-${p}`}>{p}</p>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-slate-line bg-mist p-8">
            <h3 className="text-lg font-semibold text-navy">Why no online cart?</h3>
            <ul className="mt-5 space-y-3.5 text-sm text-slate-ink/90">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <span>Pricing fluctuates with condition, batch, and release paperwork.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <span>Lead times depend on location, inspection status, and export rules.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <span>Every quote confirms exact part number, condition, and terms in writing.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* What we confirm before we quote */}
      <section className="border-y border-slate-line bg-mist py-16">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600">Quality First</p>
            <h2 className="mt-2">What we confirm before we quote</h2>
            <p className="mt-3 text-base text-slate-muted">
              We do not publish certifications or manufacturer relationships we cannot document. Every quotation states only what is verified for that part.
            </p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {CONFIRMATIONS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-slate-line bg-white p-7 shadow-sm">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100/80 text-amber-600">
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

      {/* Who we support */}
      <section className="container-page py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600">Customers</p>
            <h2 className="mt-2">Who we support</h2>
          </div>
          <Link href="/industries" className="inline-flex items-center gap-1.5 text-sm font-semibold text-steel hover:text-amber-600">
            Industries we serve <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SECTORS.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="card-box p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-amber">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-navy">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-muted">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="container-page pb-8">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-navy p-8 text-white md:p-12">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber">
              <Globe className="h-4 w-4" aria-hidden="true" />
              Ready to source?
            </div>
            <h2 className="mt-2 !text-white">Send us your part number and quantity.</h2>
            <p className="mt-2 text-sm text-white/80">
              Even if your part number is not listed in our online index, submit an RFQ and our sales desk will source it for you.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <QuoteButton className="btn-primary !rounded-full !px-6" />
            <Link href="/contact-us" className="btn-ghost-light !rounded-full !px-6">
              Contact sales
            </Link>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="container-page py-14">
        <h2>Frequently asked questions</h2>
        <div className="mt-6 max-w-3xl">
          <FaqAccordion faqs={page.faqs} />
        </div>
      </section>

      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": page.schemaType ?? "AboutPage",
            name: page.h1,
            url: absoluteUrl(page.path),
            description: page.metaDescription,
          },
          breadcrumbLd(crumbs),
          faqLd(page.faqs),
        ]}
      />
    </>
  );
}
