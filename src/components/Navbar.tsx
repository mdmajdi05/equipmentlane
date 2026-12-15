"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Clock,
  Cpu,
  Droplets,
  Fan,
  FileText,
  Flame,
  Globe,
  Layers,
  Mail,
  MapPin,
  Menu,
  Package,
  Phone,
  Plane,
  Search,
  Settings,
  ShieldCheck,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { QuoteButton } from "@/components/QuoteButton";
import { SITE, formattedAddress } from "@/lib/site";
import { useDispatch, useSelector } from "react-redux";
import { setMobileNav } from "@/store";
import type { RootState } from "@/store";

type Cat = { slug: string; name: string };

type MegaItem = {
  title: string;
  desc: string;
  href: string;
  icon: "flame" | "fan" | "plane" | "cpu" | "wrench" | "droplets" | "zap" | "package" | "settings" | "shield" | "file" | "layers";
};

type MegaTab = {
  id: string;
  label: string;
  heading: string;
  items: MegaItem[];
};

const MEGA_TABS: MegaTab[] = [
  {
    id: "featured-lm",
    label: "Featured LM Platforms",
    heading: "FEATURED LM PLATFORMS",
    items: [
      { title: "LM2500 Turbine Parts", desc: "Browse components for the LM2500 platform", href: "/categories/lm2500", icon: "flame" },
      { title: "LM6000 Turbine Parts", desc: "LM6000 gas generator & power turbine spares", href: "/categories/lm6000", icon: "flame" },
      { title: "LM9000 Turbine Parts", desc: "LM9000 hot section & rotating components", href: "/categories/lm9000", icon: "flame" },
      { title: "LMS100 Turbine Parts", desc: "LMS100 intercooled gas turbine spares", href: "/categories/lms100", icon: "flame" },
      { title: "LM500/LM1600 Turbine Parts", desc: "LM500 & LM1600 marine & industrial parts", href: "/categories/lm500", icon: "flame" },
    ],
  },
  {
    id: "ge-lm-series",
    label: "GE LM Series",
    heading: "GE LM & FRAME SERIES",
    items: [
      { title: "GE Frame 5 Turbine Parts", desc: "Heavy-duty Frame 5 mechanical drive & power spares", href: "/categories/ge-frame-5", icon: "fan" },
      { title: "GE Frame 6B Turbine Parts", desc: "Frame 6B combustion, hot gas path & rotor parts", href: "/categories/ge-frame-6b", icon: "fan" },
      { title: "GE Frame 7EA Turbine Parts", desc: "Frame 7EA baseload & peaking turbine components", href: "/categories/ge-frame-7ea", icon: "fan" },
      { title: "FT8 Gas Turbine Parts", desc: "Pratt & Whitney FT8 aero-derivative spares", href: "/categories/ft8", icon: "plane" },
      { title: "RB211 Industrial Gas Turbine", desc: "Rolls-Royce RB211 mechanical drive components", href: "/categories/rb211", icon: "settings" },
    ],
  },
  {
    id: "by-manufacturer",
    label: "Parts by Manufacturer",
    heading: "PARTS BY MANUFACTURER",
    items: [
      { title: "GE & GE Aviation", desc: "LM-series, Frame turbines & aero-derivative spares", href: "/categories/turbine-engine-components?brand=ge-aviation", icon: "fan" },
      { title: "Pratt & Whitney", desc: "Turbine blades, actuators, seals & engine hardware", href: "/categories/turbine-engine-components?brand=pratt-and-whitney", icon: "plane" },
      { title: "Honeywell", desc: "Avionics, sensors, transmitters & control systems", href: "/categories/avionics-components?brand=honeywell", icon: "cpu" },
      { title: "Woodward", desc: "Fuel controls, governors, actuators & I/O modules", href: "/categories/avionics-components?brand=woodward", icon: "settings" },
      { title: "Flender & Milton Roy", desc: "Gearboxes, couplings, bearings & metering pumps", href: "/categories/engine-accessories?brand=flender", icon: "wrench" },
      { title: "View All Brands", desc: "Browse 30+ OEM and industrial manufacturers", href: "/brands", icon: "layers" },
    ],
  },
  {
    id: "turbine-parts-controls",
    label: "Turbine Parts & Controls",
    heading: "TURBINE PARTS & CONTROLS",
    items: [
      { title: "Turbine Engine Components", desc: "23,912+ blades, vanes, nozzles & casings", href: "/categories/turbine-engine-components", icon: "fan" },
      { title: "Avionics & Controls", desc: "11,598+ sensors, probes, PLCs & I/O boards", href: "/categories/avionics-components", icon: "cpu" },
      { title: "Aircraft Consumables", desc: "10,146+ filters, fasteners, tubing & fittings", href: "/categories/aircraft-consumables", icon: "package" },
      { title: "Engine Accessories", desc: "7,233+ pumps, bearings, couplings & gearboxes", href: "/categories/engine-accessories", icon: "wrench" },
      { title: "Hydraulic Components", desc: "1,529+ actuators, control & solenoid valves", href: "/categories/hydraulic-components", icon: "droplets" },
      { title: "Electrical Components", desc: "1,346+ motors, relays, drives & power supplies", href: "/categories/electrical-components", icon: "zap" },
    ],
  },
  {
    id: "procurement-tools",
    label: "Smart Procurement Tools",
    heading: "SMART PROCUREMENT TOOLS",
    items: [
      { title: "Request a Quote (RFQ)", desc: "Submit part numbers, quantity & documentation needs", href: "/request-a-quote", icon: "file" },
      { title: "Browse All Categories", desc: "Explore all product & platform categories", href: "/categories", icon: "layers" },
      { title: "Quality & Traceability", desc: "FAA 8130-3, EASA Form 1 & CoC documentation", href: "/quality-compliance", icon: "shield" },
      { title: "Procurement Blogs", desc: "RFQ checklists, NSN/CAGE guides & sourcing tips", href: "/blogs", icon: "file" },
    ],
  },
];

const LINKS = [
  { href: "/categories", label: "Categories" },
  { href: "/brands", label: "Brands" },
  { href: "/about-us", label: "About" },
  { href: "/blogs", label: "Blogs" },
  { href: "/contact-us", label: "Contact" },
  
];

function MegaIcon({ name }: { name: MegaItem["icon"] }) {
  const cls = "h-4 w-4";
  switch (name) {
    case "flame":
      return <Flame className={cls} />;
    case "fan":
      return <Fan className={cls} />;
    case "plane":
      return <Plane className={cls} />;
    case "cpu":
      return <Cpu className={cls} />;
    case "wrench":
      return <Wrench className={cls} />;
    case "droplets":
      return <Droplets className={cls} />;
    case "zap":
      return <Zap className={cls} />;
    case "package":
      return <Package className={cls} />;
    case "settings":
      return <Settings className={cls} />;
    case "shield":
      return <ShieldCheck className={cls} />;
    case "file":
      return <FileText className={cls} />;
    default:
      return <Layers className={cls} />;
  }
}

export function Navbar({ categories }: { categories: Cat[] }) {
  const dispatch = useDispatch();
  const mobileOpen = useSelector((s: RootState) => s.ui.mobileNavOpen);
  const [mega, setMega] = useState(false);
  const [activeTabId, setActiveTabId] = useState(MEGA_TABS[0].id);

  const activeTab = MEGA_TABS.find((t) => t.id === activeTabId) ?? MEGA_TABS[0];
  const close = () => {
    dispatch(setMobileNav(false));
    setMega(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-line bg-white/95 backdrop-blur-md">
      <div className="bg-navy text-xs text-white/85">
        <div className="container-page flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-2">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="hidden items-center gap-1.5 md:inline-flex">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-amber" aria-hidden="true" />
              <span>{formattedAddress()}</span>
            </span>
            <a href={`tel:${SITE.contact.phone.replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-1.5 font-medium hover:text-amber">
              <Phone className="h-3.5 w-3.5 shrink-0 text-amber" aria-hidden="true" />
              <span>{SITE.contact.phone}</span>
            </a>
          </div>
          <a href={`mailto:${SITE.contact.email}`} className="inline-flex items-center gap-1.5 font-medium hover:text-amber">
            <Mail className="h-3.5 w-3.5 shrink-0 text-amber" aria-hidden="true" />
            <span>{SITE.contact.email}</span>
          </a>
        </div>
      </div>

      <nav aria-label="Primary" className="container-page flex h-20 items-center justify-between gap-4">
        <Link href="/" onClick={close} className="flex items-center shrink-0">
          <Image
            src="/logo.svg"
            alt="EquipmentLane logo"
            width={1315}
            height={355}
            priority
            className="h-11 w-auto object-contain sm:h-12 md:h-14"
          />
        </Link>

      <ul className="hidden items-center gap-6 text-sm font-medium lg:flex">
        <li >
            <Link href="/" className="py-2 text-navy hover:text-steel">
              Home
            </Link>
          </li>
        <li
          className="relative"
          onMouseEnter={() => setMega(true)}
          onMouseLeave={() => setMega(false)}
        >
          <button
            type="button"
            aria-expanded={mega}
            aria-controls="mega-products"
            onClick={() => setMega((v) => !v)}
            className={`inline-flex items-center gap-1.5 border-b-2 py-2 transition-colors ${mega
                ? "border-amber text-amber-600"
                : "border-transparent text-navy hover:text-steel"
              }`}
          >
            Parts &amp; Products
            <ChevronDown className={`h-4 w-4 transition-transform ${mega ? "rotate-180" : ""}`} />
          </button>

          {mega && (
            <div
              id="mega-products"
              className="absolute left-0 top-full pt-2 w-[780px] z-50"
            >
              <div className="overflow-hidden rounded-2xl border border-slate-line bg-white shadow-2xl">
                <div className="grid grid-cols-[240px_1fr]">
                  <div className="border-r border-slate-line bg-mist/70 p-3 space-y-1">
                    {MEGA_TABS.map((tab) => {
                      const isActive = tab.id === activeTab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onMouseEnter={() => setActiveTabId(tab.id)}
                          onClick={() => setActiveTabId(tab.id)}
                          className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition-all ${isActive
                              ? "bg-white font-semibold text-amber-600 shadow-sm ring-1 ring-slate-line/70"
                              : "text-navy hover:bg-white/70"
                            }`}
                        >
                          <span>{tab.label}</span>
                          <ChevronRight className={`h-4 w-4 ${isActive ? "text-amber-600" : "text-slate-muted"}`} />
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-6">
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
                      {activeTab.heading}
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-3">
                      {activeTab.items.map((item) => (
                        <Link
                          key={item.title}
                          href={item.href}
                          onClick={close}
                          className="group flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-mist"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100/70 text-amber-600 transition-colors group-hover:bg-navy group-hover:text-white">
                            <MegaIcon name={item.icon} />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-navy group-hover:text-steel">
                              {item.title}
                            </span>
                            <span className="mt-0.5 block text-xs text-slate-muted line-clamp-2">
                              {item.desc}
                            </span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-line bg-mist/60 px-6 py-3 text-xs font-medium text-navy">
                  <Link href="/categories/turbine-engine-components" onClick={close} className="inline-flex items-center gap-1.5 hover:text-steel">
                    <Search className="h-3.5 w-3.5 text-amber-600" />
                    Part-number search
                  </Link>
                  <Link href="/categories" onClick={close} className="inline-flex items-center gap-1.5 hover:text-steel">
                    <Layers className="h-3.5 w-3.5 text-amber-600" />
                    Browse by platform
                  </Link>
                  <Link href="/request-a-quote" onClick={close} className="inline-flex items-center gap-1.5 hover:text-steel">
                    <Clock className="h-3.5 w-3.5 text-amber-600" />
                    Request-based sourcing
                  </Link>
                  <Link href="/quality-compliance" onClick={close} className="inline-flex items-center gap-1.5 hover:text-steel">
                    <Globe className="h-3.5 w-3.5 text-amber-600" />
                    Documentation requests
                  </Link>
                </div>
              </div>
            </div>
          )}
        </li>

        {LINKS.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="py-2 text-navy hover:text-steel">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-3">
        <QuoteButton className="btn-primary !rounded-full hidden sm:inline-flex" />
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-line px-3 py-2 text-sm font-medium text-navy lg:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          onClick={() => dispatch(setMobileNav(!mobileOpen))}
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          <span>{mobileOpen ? "Close" : "Menu"}</span>
        </button>
      </div>
    </nav>

      {
    mobileOpen && (
      <div id="mobile-nav" className="max-h-[80vh] overflow-y-auto border-t border-slate-line bg-white lg:hidden">
        <ul className="container-page space-y-1 py-4 text-sm">
          <li><Link href="/" onClick={close} className="block rounded-lg px-2 py-2 font-medium text-navy hover:bg-mist">Home</Link></li>
          <li><Link href="/categories" onClick={close} className="block rounded-lg px-2 py-2 font-semibold text-navy hover:bg-mist">Parts &amp; Products</Link></li>
          {categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/categories/${c.slug}`} onClick={close} className="block rounded-lg py-1.5 pl-5 pr-2 text-slate-muted hover:bg-mist hover:text-navy">
                {c.name}
              </Link>
            </li>
          ))}
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={close} className="block rounded-lg px-2 py-2 font-medium text-navy hover:bg-mist">
                {l.label}
              </Link>
            </li>
          ))}
          <li className="pt-2"><QuoteButton className="btn-primary w-full !rounded-full" /></li>
        </ul>
      </div>
    )
  }
    </header >
  );
}
