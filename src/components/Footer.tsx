import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { QuoteButton } from "@/components/QuoteButton";
import { SITE, formattedAddress } from "@/lib/site";

export function Footer({ categories }: { categories: { slug: string; name: string }[] }) {
  return (
    <footer className="mt-24 bg-navy-900 text-white/80">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-1">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <Image
              src="/icon.svg"
              alt="EquipmentLane logo"
              width={32}
              height={32}
              className="h-8 w-8 rounded-lg bg-white/95 object-contain p-0.5"
            />
            <span className="font-display text-xl font-bold text-white">
              Equipment<span className="text-amber">Lane</span>
            </span>
          </Link>
          <p className="mt-3 text-sm leading-6">
            Quotation-based sourcing of aircraft and turbine spare parts. Submit a part number; we confirm availability and terms.
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber" aria-hidden="true" />
              <span>{formattedAddress()}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-amber" aria-hidden="true" />
              <a href={`tel:${SITE.contact.phone.replace(/[^+\d]/g, "")}`} className="text-white hover:text-amber">
                {SITE.contact.phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-amber" aria-hidden="true" />
              <a href={`mailto:${SITE.contact.email}`} className="text-white hover:text-amber">
                {SITE.contact.email}
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider !text-white">Products</h2>
          <ul className="space-y-2 text-sm">
            {categories.slice(0, 7).map((c) => (
              <li key={c.slug}>
                <Link href={`/categories/${c.slug}`} className="hover:text-amber">
                  {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/categories" className="font-semibold text-white hover:text-amber">
                All categories
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider !text-white">Company</h2>
          <ul className="space-y-2 text-sm">
            <li><Link href="/about-us" className="hover:text-amber">About Us</Link></li>
            <li><Link href="/industries" className="hover:text-amber">Industries</Link></li>
            <li><Link href="/quality-compliance" className="hover:text-amber">Quality and Compliance</Link></li>
            <li><Link href="/brands" className="hover:text-amber">Brands</Link></li>
            <li><Link href="/blogs" className="hover:text-amber">Blogs</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider !text-white">Support</h2>
          <ul className="space-y-2 text-sm">
            <li><QuoteButton className="hover:text-amber" /></li>
            <li><Link href="/contact-us" className="hover:text-amber">Contact Us</Link></li>
            <li><Link href="/faq" className="hover:text-amber">FAQ</Link></li>
            <li><Link href="/html-sitemap" className="hover:text-amber">Sitemap</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs">
        © {new Date().getFullYear()} {SITE.name}. Part numbers and manufacturer names are used for identification only.
      </div>
    </footer>
  );
}
