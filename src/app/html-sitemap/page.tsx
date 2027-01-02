import Link from "next/link";
import { getCategories } from "@/lib/products";
import { STATIC_ROUTES } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Sitemap | EquipmentLane",
  description: "Browse every main page and product category on EquipmentLane: company information, quality, industries, resources and aircraft parts categories.",
  path: "/html-sitemap",
  keywords: ["EquipmentLane sitemap", "aircraft parts pages", "aviation parts categories"],
});

export default async function HtmlSitemap() {
  const categories = await getCategories();
  return (
    <div className="container-page py-12">
      <h1>Sitemap</h1>
      <p className="mt-3 max-w-3xl text-slate-muted">
        Use this directory to find EquipmentLane’s company information, sourcing resources, and aircraft and turbine parts categories. Category pages list part numbers with available reference details; availability, condition, pricing, and documentation are confirmed when you request a quote. If you already have a part number, submit it with the quantity and any required condition or traceability documents so the sourcing team can review your request.
      </p>
      <div className="mt-8 grid gap-10 md:grid-cols-2">
        <section>
          <h2>Pages</h2>
          <ul className="mt-3 space-y-2">
            {STATIC_ROUTES.map((r) => (
              <li key={r.path}><Link href={r.path} className="text-steel hover:text-amber-600">{r.label}</Link></li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Product categories</h2>
          <ul className="mt-3 space-y-2">
            {categories.map((c) => (
              <li key={c.slug}><Link href={`/categories/${c.slug}`} className="text-steel hover:text-amber-600">{c.name}</Link></li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-slate-muted">Individual part pages are listed inside each category.</p>
        </section>
      </div>
    </div>
  );
}
