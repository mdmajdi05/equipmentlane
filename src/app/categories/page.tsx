import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CategoriesExplorerClient } from "@/components/CategoriesExplorerClient";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { getCategories, getProductCount, getSiteCategories } from "@/lib/products";
import { breadcrumbLd, buildMetadata, collectionLd, faqLd, webPageLd, type FAQ } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Aircraft & Turbine Parts Categories | EquipmentLane",
  description: "Browse aircraft and turbine spare part categories: turbine components, avionics, fuel, hydraulic, electrical, engine accessories and consumables.",
  path: "/categories",
  keywords: ["aircraft and turbine parts catalogue", "aircraft spare parts categories", "turbine components", "aviation parts catalogue"],
});

const faqs: FAQ[] = [
  { q: "What categories of aircraft parts can I browse?", a: "Turbine engine components, avionics, fuel systems, hydraulic, electrical, engine accessories, consumables, hot stock and general spares." },
  { q: "Is every part in the catalogue in stock?", a: "No. The catalogue is a reference for identification. Availability is confirmed in a written quotation." },
  { q: "What if my part number is not listed?", a: "Submit it anyway through the quote form. We source against the part number you provide." },
  { q: "Why are there no prices?", a: "Price depends on condition, quantity and documentation, so it is stated per quotation." },
  { q: "Can I request parts from several categories together?", a: "Yes. Use the Bulk Order inquiry type and list the part numbers in the message, or email your list to the sales team." },
];

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const [categories, siteCategories, totalProducts] = await Promise.all([
    getCategories(),
    getSiteCategories(),
    getProductCount(),
  ]);
  const crumbs = [{ name: "Home", path: "/" }, { name: "Categories", path: "/categories" }];
  return (
    <>
      <section className="border-b border-slate-line bg-mist">
        <div className="container-page py-10 md:py-14">
          <Breadcrumbs crumbs={crumbs} />
          <h1 className="mt-4">Aircraft &amp; Turbine Parts Catalogue</h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-muted">
            Choose a category or turbine platform to browse listed part numbers, filter by brand or part type, and request a quote.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-navy">
            <span className="rounded-full border border-slate-line bg-white px-3 py-1">
              {totalProducts.toLocaleString("en-US")} listed part records
            </span>
            <span className="rounded-full border border-slate-line bg-white px-3 py-1">
              {categories.length} core categories
            </span>
            <span className="rounded-full border border-slate-line bg-white px-3 py-1">
              {siteCategories.length} turbine &amp; equipment platforms
            </span>
          </div>
        </div>
      </section>
      <section className="container-page py-12">
        <CategoriesExplorerClient
          mainCategories={categories}
          platformCategories={siteCategories}
        />
        <div className="mt-16 max-w-3xl">
          <h2>Catalogue questions</h2>
          <div className="mt-4"><FaqAccordion faqs={faqs} /></div>
        </div>
      </section>
      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          webPageLd({
            name: "Aircraft & Turbine Parts Catalogue",
            description: "Browse aircraft and turbine spare part categories and platform pages with quotation-based availability.",
            path: "/categories",
          }),
          collectionLd("Product categories", "/categories", categories.map((c) => ({ name: c.name, path: `/categories/${c.slug}` }))),
          faqLd(faqs),
        ]}
      />
    </>
  );
}
