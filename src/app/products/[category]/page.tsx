import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CategoryIcon } from "@/components/CategoryIcon";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { ProductCatalogClient } from "@/components/ProductCatalogClient";
import { categories, getCategory, getProductsByCategory } from "@/lib/products";
import { breadcrumbLd, buildMetadata, collectionLd, faqLd } from "@/lib/seo";
import { categoryFaqs } from "@/content/pages";

type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ page?: string; q?: string; brand?: string; brands?: string; types?: string }>;
};

export const dynamicParams = true;

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params, searchParams }: Props) {
  const { category } = await params;
  const { page } = await searchParams;
  const cat = getCategory(category);
  if (!cat) return {};
  const n = Math.max(1, Number(page) || 1);
  return buildMetadata({
    title: `${cat.name} | Request a Quote`.slice(0, 60),
    description: `${cat.short} Browse listed part numbers and request a quote with your quantity and condition needs.`.slice(0, 160),
    path: n > 1 ? `/categories/${cat.slug}?page=${n}` : `/categories/${cat.slug}`,
    keywords: [`${cat.name} parts`, `${cat.name} spare parts`, "aircraft and turbine parts catalogue"],
  });
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { category } = await params;
  const sp = await searchParams;
  const cat = getCategory(category);
  if (!cat) notFound();

  const current = Math.max(1, Number(sp.page) || 1);
  const q = sp.q ?? "";
  const brandsParam = sp.brands ?? sp.brand ?? "";
  const brandList = brandsParam ? brandsParam.split(",").map((s) => s.trim()).filter(Boolean) : [];
  const typeList = sp.types ? sp.types.split(",").map((s) => s.trim()).filter(Boolean) : [];

  const { products, total, pages, facets } = await getProductsByCategory(cat.slug, {
    page: current,
    pageSize: 24,
    q,
    brands: brandList,
    types: typeList,
  });

  const faqs = categoryFaqs(cat.name);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Products", path: "/categories" },
    { name: cat.name, path: `/categories/${cat.slug}` },
  ];

  return (
    <>
      <section className="border-b border-slate-line bg-mist">
        <div className="container-page py-10 md:py-14">
          <Breadcrumbs crumbs={crumbs} />
          <div className="mt-4 flex flex-wrap items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-navy text-amber shadow-sm">
              <CategoryIcon name={cat.icon || cat.slug} className="h-7 w-7" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1>{cat.name}</h1>
                {cat.group && (
                  <span className="rounded-full bg-steel-100 px-3 py-1 text-xs font-semibold text-steel">
                    {cat.group}
                  </span>
                )}
              </div>
              <p className="mt-3 max-w-2xl text-base text-slate-muted md:text-lg">{cat.short}</p>
              {cat.subcategories.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {cat.subcategories.slice(0, 6).map((sub, i) => (
                    <span
                      key={`subcategory-${i}-${sub}`}
                      className="rounded-full border border-slate-line bg-white px-3 py-1 text-xs font-medium text-navy"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-12">
        <ProductCatalogClient
          categorySlug={cat.slug}
          categoryName={cat.name}
          products={products}
          total={total}
          page={Math.min(current, pages)}
          pages={pages}
          facets={facets}
          initialQuery={q}
          initialBrands={brandList}
          initialTypes={typeList}
        />

        <div className="mt-16 max-w-3xl">
          <h2>{cat.name}: common questions</h2>
          <div className="mt-4">
            <FaqAccordion faqs={faqs} />
          </div>
        </div>
      </section>

      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          collectionLd(
            cat.name,
            `/categories/${cat.slug}`,
            products.map((p) => ({ name: p.name, path: `/categories/${p.slug}` })),
          ),
          faqLd(faqs),
        ]}
      />
    </>
  );
}
