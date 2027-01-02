import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  CheckCircle2,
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
  Star,
  Truck,
  Wrench,
  Zap,
  Building2,
  HelpCircle,
  Users,
} from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { QuoteButton } from "@/components/QuoteButton";
import { FaqAccordion } from "@/components/FaqAccordion";
import { buildMetadata, type FAQ, faqLd, webPageLd } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { getBrand, getCategories } from "@/lib/products";
import { salesEmailLink } from "@/lib/mail";
import { SITE, formattedAddress, formattedPhone } from "@/lib/site";

export const metadata = buildMetadata({
  title: "Aircraft & Turbine Spare Parts Supplier | Request a Quote",
  description: "Request quotes for aircraft and turbine engine spare parts by part number. EquipmentLane confirms availability, condition and documentation in every quotation.",
  path: "/",
  keywords: ["aircraft and turbine spare parts", "aircraft spare parts supplier", "turbine engine parts", "aviation parts quotation"],
});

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

const FEATURED_PRODUCTS = [
  {
    partNumber: "L250-2369F",
    slug: "ge-aviation-l250-2369f",
    name: "Turbine Blade - 1st Stage",
    brand: "GE",
    category: "Turbine Parts",
    condition: "New / OEM",
    description: "First stage turbine blade for GE LM2500/6000 gas turbines. Verified material traceability and dimensional inspection.",
  },
  {
    partNumber: "B9904-041",
    slug: "woodward-b9904-041",
    name: "EG10P Actuator",
    brand: "Woodward",
    category: "Valves & Actuators",
    condition: "Overhauled",
    description: "Woodward EG10P hydraulic actuator for fuel control systems. Fully tested with certification paperwork.",
  },
  {
    partNumber: "3BSE031151R1",
    slug: "abb-3bse031151r1",
    name: "Control Module PM864A",
    brand: "ABB",
    category: "Automation & Controls",
    condition: "Refurbished",
    description: "ABB Advant Controller PM864A processor module. Bench tested with firmware verification.",
  },
  {
    partNumber: "3500/42M",
    slug: "bently-nevada-3500-42m",
    name: "Proximity Monitor Module",
    brand: "Bently Nevada",
    category: "Instrumentation",
    condition: "New / OEM",
    description: "Bently Nevada 3500/42M proximity transducer monitor for vibration monitoring systems.",
  },
];

const SUPPORTED_OEMS = [
  { name: "GE", slug: "ge", logo: "GE", description: "Gas Turbines & Plant Hardware" },
  { name: "Siemens", slug: "siemens", logo: "Siemens", description: "Power Generation & Compressors" },
  { name: "Pratt & Whitney", slug: "pratt-whitney", logo: "P&W", description: "Aeroderivative & Aviation" },
  { name: "Woodward", slug: "woodward", logo: "Woodward", description: "Actuators & Controls" },
  { name: "ABB", slug: "abb", logo: "ABB", description: "Controllers, Valves & Motors" },
  { name: "Honeywell", slug: "honeywell", logo: "Honeywell", description: "I/O Modules & Plant Controls" },
  { name: "Bently Nevada", slug: "bently-nevada", logo: "Bently", description: "3500 Rack & Vibration Monitors" },
  { name: "Flender", slug: "flender", logo: "Flender", description: "Gearboxes, Bearings & Couplings" },
];

const ENGINEERING_SERVICES = [
  {
    icon: PackageCheck,
    title: "OEM & Aftermarket Sourcing",
    desc: "Genuine OEM parts and qualified aftermarket alternatives for GE, Siemens, P&W, and other major OEM platforms.",
    cta: "Request Parts",
    href: "/request-a-quote",
  },
  {
    icon: Wrench,
    title: "Component Repair Management",
    desc: "Coordinate testing, repair, and refurbishment for actuators, servo valves, pumps, and control cards via specialist workshops.",
    cta: "Discuss Repair",
    href: "/contact-us",
  },
  {
    icon: Zap,
    title: "Legacy Hardware Support",
    desc: "Sourcing for obsolete control hardware including GE Speedtronic Mark V/VI, Bently Nevada 3500, and Allen-Bradley systems.",
    cta: "Find Legacy Parts",
    href: "/categories",
  },
  {
    icon: Truck,
    title: "Outage Readiness Planning",
    desc: "Frame-specific critical spares lists, min/max stocking guidance, and buffer-stock planning ahead of major inspections.",
    cta: "Plan Outage",
    href: "/contact-us",
  },
];

const TESTIMONIALS = [
  {
    quote: "The transparent condition grading and technical cross-verification saved our outage planning team hours of back-and-forth. We secured critical gas turbine spares ahead of schedule.",
    author: "Rajeshwari Kulkarni",
    role: "Plant Maintenance Head",
    company: "Apex Power & Forgings",
    rating: 5,
    parts: "GE LM2500 Components",
  },
  {
    quote: "Every vibration monitor and Bently Nevada rack module we sourced arrived with verifiable traceability and inspection documentation. Zero counterfeit guesswork—our reliability audit team had complete confidence.",
    author: "David Callahan",
    role: "Metrology & QA Supervisor",
    company: "Great Lakes Turbine Lab",
    rating: 5,
    parts: "Bently Nevada 3500 Series",
  },
  {
    quote: "Being able to consolidate Siemens engine assemblies, ABB controllers, and Woodward actuator spares in one verified export shipment keeps our turbine turnaround schedule completely predictable.",
    author: "Claire Beaumont",
    role: "Lead Procurement Engineer",
    company: "Lyon Energy Services",
    rating: 5,
    parts: "Multi-OEM Turbine Spares",
  },
];

export default async function HomePage() {
  const [categories, ...oems] = await Promise.all([
    getCategories(),
    ...SUPPORTED_OEMS.map((oem) => getBrand(oem.slug)),
  ]);
  const addressText = formattedAddress();
  const mapQuery = encodeURIComponent(addressText);
  const phoneText = formattedPhone();
  const supportedOems = SUPPORTED_OEMS.map((oem, index) => {
    const brand = oems[index];
    const count = brand?.resolvedCount ?? brand?.count ?? 0;
    return { ...oem, partsCount: count.toLocaleString("en-US") };
  });

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        {/* Decorative background: soft amber glow + subtle grid */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-amber/10 blur-3xl" />
          <div className="absolute -bottom-40 -left-24 h-[24rem] w-[24rem] rounded-full bg-white/5 blur-3xl" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_75%)]" />
        </div>

        <div className="container-page relative grid items-center gap-12 py-16 md:grid-cols-[1.15fr_1fr] md:py-24 lg:gap-16">
          {/* Left: copy */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-amber backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-amber" />
              Aviation &amp; Turbine Spares by Quotation
            </span>

            <h1 className="mt-5 !text-white md:!leading-[1.1]">
              Start with the part number.{" "}
              <span className="text-amber">We handle the sourcing.</span>
            </h1>

            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/80">
              Send us the part numbers you need for aircraft and turbine spares. You get a written
              quotation back with availability, condition and documentation confirmed for each part.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <QuoteButton className="btn-primary !rounded-full !px-7 !py-3 shadow-lg shadow-amber/20" />
              <Link href="/categories" className="btn-ghost-light !rounded-full !px-7 !py-3">
                Browse categories
              </Link>
            </div>

            {/* Trust row */}
            <ul className="mt-10 grid gap-3 sm:grid-cols-3">
              {[
                { icon: FileCheck2, title: "Traceable Paperwork", text: "FAA 8130-3 / EASA Form 1 / CoC" },
                { icon: ShieldCheck, title: "Written Quotes", text: "Confirmed per part, in writing" },
                { icon: CheckCircle2, title: "Condition Verified", text: "New, overhauled or serviceable" },
              ].map(({ icon: Icon, title, text }) => (
                <li
                  key={title}
                  className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur transition hover:border-amber/40 hover:bg-white/10"
                >
                  <Icon className="h-5 w-5 text-amber" />
                  <p className="mt-2 text-sm font-semibold text-white">{title}</p>
                  <p className="mt-0.5 text-xs leading-snug text-white/65">{text}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: image */}
          <div className="relative">
            {/* Offset frame */}
            <div aria-hidden className="absolute -right-3 -top-3 h-full w-full rounded-3xl border border-amber/30" />

            <div className="relative aspect-[16/11] overflow-hidden rounded-3xl border border-white/20 shadow-2xl md:aspect-[4/3]">
              <Image
                src="/images/turbine-parts.webp"
                alt="Aircraft maintenance technician inspecting a turbine engine in a hangar"
                fill
                priority
                sizes="(min-width: 768px) 45vw, 100vw"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-900/85 via-navy-900/10 to-transparent" />
              <p className="absolute bottom-5 right-5 text-xs font-semibold uppercase tracking-widest text-amber">
                Engine &amp; turbine components
              </p>
            </div>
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

      {/* Featured Products */}
      <section className="container-page py-16">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-600">Catalogue</p>
            <h2 className="mt-1">Featured products</h2>
          </div>
          <Link href="/categories" className="inline-flex items-center gap-1.5 text-sm font-semibold text-steel hover:text-amber-600">
            All products <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <hr className="mt-6 border-t-2 border-navy" />

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_PRODUCTS.map((product) => (
            <Link
              key={product.partNumber}
              href={`/categories/${product.slug}`}
              className="card-box group flex flex-col p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="rounded-full bg-amber-100/80 px-3 py-1 text-xs font-semibold text-amber-600">
                  {product.brand}
                </span>
                <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-navy">
                  {product.condition}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-semibold text-navy group-hover:text-steel">{product.name}</h3>
              <p className="mt-2 text-sm text-slate-muted line-clamp-2">{product.category}</p>
              <p className="mt-3 text-xs leading-relaxed text-slate-ink/70 line-clamp-3">{product.description}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs font-mono text-steel">{product.partNumber}</span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-steel group-hover:text-amber-600">
                  View details <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Supported OEMs & Brands */}
      <section className="border-y border-slate-line bg-mist py-16 md:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600">Supported OEMs</p>
            <h2 className="mt-2">Trusted industrial brands</h2>
            <p className="mt-3 text-base text-slate-muted">
              Major OEM and industrial manufacturers spanning gas turbines, rotating equipment, automation controls, instrumentation, and flow control.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {supportedOems.map((oem) => (
              <Link
                key={oem.slug}
                href={`/brands/${oem.slug}`}
                className="card-box group flex flex-col p-6 text-center transition-all hover:-translate-y-0.5 hover:border-steel/40 hover:shadow-md"
              >
                <div className="flex h-16 w-24 mx-auto items-center justify-center rounded-xl bg-white border border-slate-line text-navy font-bold text-lg group-hover:bg-navy group-hover:text-white group-hover:border-navy transition-colors">
                  {oem.logo}
                </div>
                <h3 className="mt-5 text-lg font-semibold text-navy group-hover:text-steel">{oem.name}</h3>
                <p className="mt-1.5 text-sm text-slate-muted">{oem.description}</p>
                <p className="mt-3 text-xs font-semibold text-amber-600">{oem.partsCount} listed parts</p>
              </Link>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link href="/brands" className="btn-secondary !rounded-full inline-flex items-center gap-2">
              View all brands <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Engineering Services */}
      <section className="container-page py-16 md:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-600">Engineering Support</p>
          <h2 className="mt-2">Services beyond the catalogue</h2>
          <p className="mt-3 text-base text-slate-muted">
            Dedicated technical sourcing, legacy hardware support, repair management, and scheduled maintenance coordination.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ENGINEERING_SERVICES.map((service) => (
            <div
              key={service.title}
              className="group rounded-2xl border border-slate-line bg-white p-7 shadow-sm transition-all hover:-translate-y-0.5 hover:border-steel/40 hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-amber shadow-sm transition-colors group-hover:bg-amber group-hover:text-navy-900">
                <service.icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-navy">{service.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-muted">{service.desc}</p>
              <Link
                href={service.href}
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-steel group-hover:text-amber-600"
              >
                {service.cta} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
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

      {/* Row 1: Why requests are quotation-based */}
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

      {/* Row 2: What to include in a request */}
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
                      <p className="mt-0.5 text-sm font-semibold text-navy">{phoneText}</p>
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

      {/* Customer Testimonials */}
      <section className="border-y border-slate-line bg-navy py-16 text-white md:py-20">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-amber">Verified Buyer Reviews</p>
            <h2 className="mt-2 !text-white">Trusted by plant engineers &amp; procurement teams</h2>
            <p className="mt-3 text-base text-white/80">
              See how power generation, oil &amp; gas, and industrial MRO teams avoid unplanned downtime with verified OEM spares.
            </p>
            <div className="mt-4 flex items-center justify-center gap-2 text-amber">
              <span className="font-display text-2xl font-bold">4.9</span>
              <span className="text-white/60">/ 5</span>
              <span className="text-white/60">•</span>
              <span className="text-white/60">1,200+ Verified Orders</span>
            </div>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {TESTIMONIALS.map((testimonial) => (
              <div
                key={testimonial.author}
                className="rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-sm"
              >
                <div className="flex items-center gap-1">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={`rating-${testimonial.author}-${i + 1}`} className="h-4 w-4 fill-amber text-amber" aria-hidden="true" />
                  ))}
                </div>
                <p className="mt-4 text-base leading-7 text-white/90">"{testimonial.quote}"</p>
                <div className="mt-6 flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber/20 text-amber font-semibold">
                    {testimonial.author.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-white">{testimonial.author}</p>
                    <p className="text-xs text-white/70">{testimonial.role} · {testimonial.company}</p>
                    <p className="text-xs text-amber/80">{testimonial.parts}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <QuoteButton className="btn-primary !rounded-full !px-8" />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-page py-16">
        <h2>Frequently asked questions</h2>
        <div className="mt-6 max-w-3xl"><FaqAccordion faqs={faqs} /></div>
      </section>
      <JsonLd
        data={[
          webPageLd({
            name: "Aircraft & Turbine Spare Parts Supplier",
            description: "Request quotes for aircraft and turbine engine spare parts by part number. EquipmentLane confirms availability, condition and documentation in every quotation.",
            path: "/",
            type: "WebPage",
          }),
          faqLd(faqs),
        ]}
      />
    </>
  );
}
