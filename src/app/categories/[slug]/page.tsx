import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CategoryIcon } from "@/components/CategoryIcon";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { ProductCatalogClient } from "@/components/ProductCatalogClient";
import { QuoteButton } from "@/components/QuoteButton";
import {
  categories,
  getBrand,
  getCategory,
  getProductBySlug,
  getProductsByCategory,
  getRelatedProducts,
} from "@/lib/products";
import {
  breadcrumbLd,
  buildMetadata,
  clampDescription,
  clampTitle,
  collectionLd,
  faqLd,
  productLd,
  webPageLd,
} from "@/lib/seo";
import { categoryFaqs, productFaqs } from "@/content/pages";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string; q?: string; brand?: string; brands?: string; types?: string }>;
};

export const dynamicParams = true;
export const revalidate = 86400;

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

function categoryFaqList(cat: NonNullable<ReturnType<typeof getCategory>>) {
  return categoryFaqs(
    cat.name,
    (cat.faqs ?? []).map(([q, a]) => ({ q, a })),
  );
}

function specLabel(label: string) {
  return label
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase());
}

export async function generateMetadata({ params, searchParams }: Props) {
  const { slug } = await params;
  const cat = getCategory(slug);
  if (cat) {
    const { page } = await searchParams;
    const n = Math.max(1, Number(page) || 1);
    const baseName = /(parts|spares|components|accessories|consumables)$/i.test(cat.name)
      ? cat.name
      : `${cat.name} Parts`;
    const countText = cat.partCount && cat.partCount > 0 ? `Browse ${cat.partCount.toLocaleString("en-US")} listed part numbers. ` : "";
    return buildMetadata({
      title: clampTitle(n > 1 ? `${baseName} — Page ${n} | Request a Quote` : `${baseName} | Request a Quote`),
      description: clampDescription(`${cat.short} ${countText}Request a quote with your quantity and condition needs.`),
      path: n > 1 ? `/categories/${cat.slug}?page=${n}` : `/categories/${cat.slug}`,
      keywords: [`${cat.name} parts`, `${cat.name} spare parts`, "aircraft and turbine parts catalogue"],
    });
  }

  const p = await getProductBySlug(slug);
  if (!p) return {};
  const fullTitle = `${p.mpn} — ${p.name} | Request a Quote`;
  return buildMetadata({
    title: fullTitle.length <= 60 ? fullTitle : clampTitle(`${p.mpn} — ${p.name}`, 60),
    description: clampDescription(
      `Request a quote for ${p.name} (part ${p.mpn})${p.manufacturer ? ` by ${p.manufacturer}` : ""}. Availability, condition and release documentation are confirmed in writing.`,
    ),
    path: `/categories/${p.slug}`,
    ...(!p.sample
      ? { keywords: [p.name, p.mpn, p.category, ...(p.manufacturer ? [p.manufacturer] : [])] }
      : {}),
    noindex: Boolean(p.sample),
  });
}

export default async function CategoryOrProductPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const cat = getCategory(slug);

  if (cat) {
    const sp = await searchParams;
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

    const faqs = categoryFaqList(cat);
    const categoryIntro = cat.intro ?? cat.longDescription?.[0];
    const crumbs = [
      { name: "Home", path: "/" },
      { name: "Categories", path: "/categories" },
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
                  {typeof cat.partCount === "number" && cat.partCount > 0 && (
                    <span className="rounded-full border border-slate-line bg-white px-3 py-1 text-xs font-semibold text-navy">
                      {cat.partCount.toLocaleString("en-US")} listed parts
                    </span>
                  )}
                </div>
                <p className="mt-3 max-w-2xl text-base text-slate-muted md:text-lg">{cat.short}</p>
                {categoryIntro && (
                  <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-ink/80">{categoryIntro}</p>
                )}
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
            webPageLd({
              name: `${cat.name} parts`,
              description: cat.short,
              path: `/categories/${cat.slug}`,
            }),
            faqLd(faqs),
          ]}
        />
      </>
    );
  }

  const p = await getProductBySlug(slug);
  if (!p) notFound();

  const parentCat = getCategory(p.categorySlug || p.category) ?? {
    slug: p.categorySlug || p.category,
    name: p.category,
  };
  const partType = p.type || parentCat.name;
  const brand = p.manufacturerSlug ? getBrand(p.manufacturerSlug) : undefined;
  const related = await getRelatedProducts(p);
  const faqs = productFaqs(p.name, p.mpn, partType, {
    manufacturer: p.manufacturer,
    specifications: p.specifications,
  });
  const path = `/categories/${p.slug}`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Categories", path: "/categories" },
    { name: parentCat.name, path: `/categories/${parentCat.slug}` },
    { name: p.name, path },
  ];

  return (
    <>
      <section className="border-b border-slate-line bg-mist">
        <div className="container-page py-10">
          <Breadcrumbs crumbs={crumbs} />
          <div className="mt-5 flex flex-wrap items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-slate-line bg-white text-amber-600 shadow-sm">
              <CategoryIcon name={p.typeSlug || p.categorySlug} className="h-8 w-8" />
            </div>
            <div>
              <h1 className="md:!text-4xl">{p.name}</h1>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                <span className="text-slate-muted">
                  Part number / MPN: <span className="font-mono font-semibold text-navy">{p.mpn}</span>
                </span>
                {p.manufacturer &&
                  (brand ? (
                    <Link
                      href={`/brands/${brand.slug}`}
                      className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-semibold text-navy transition-colors hover:bg-navy hover:text-white"
                    >
                      {p.manufacturer}
                    </Link>
                  ) : (
                    <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-semibold text-navy">
                      {p.manufacturer}
                    </span>
                  ))}
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600">
                  <Clock className="h-3.5 w-3.5" />
                  Available on request
                </span>
              </div>
            </div>
          </div>
          {p.sample && (
            <p role="note" className="mt-4 inline-block rounded-xl border-l-4 border-amber bg-amber-100 px-4 py-2 text-sm text-navy">
              Placeholder listing: this record is sample data, not real inventory.
            </p>
          )}
        </div>
      </section>

      <div className="container-page grid gap-12 py-12 lg:grid-cols-[1fr_340px]">
        <article className="prose-copy">
          <h2>Overview</h2>
          <p>
            This listing identifies a {partType.toLowerCase()} item in our {parentCat.name.toLowerCase()} category by part number. It is a reference entry, not a statement of stock.
          </p>
          <h2>Technical specifications</h2>
          {p.specifications.length ? (
            <dl className="divide-y divide-slate-line rounded-2xl border border-slate-line bg-white px-5">
              {p.specifications.map((s) => (
                <div key={s.label} className="grid grid-cols-1 gap-1 py-3 text-sm sm:grid-cols-3 sm:gap-4">
                  <dt className="font-medium text-navy">{specLabel(s.label)}</dt>
                  <dd className="text-slate-ink sm:col-span-2">{s.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p>Verified specifications have not been published for this listing. Use a Technical Specification inquiry and the team will respond from documented data.</p>
          )}
          <h2>Applications and compatible equipment</h2>
          <p>Compatibility is not stated on this page. Confirm against your illustrated parts catalogue, or include your aircraft or engine type in the request.</p>
          <h2>Frequently asked questions</h2>
          <div className="mt-4"><FaqAccordion faqs={faqs} /></div>

          {related.length > 0 && (
            <>
              <h2>Related parts in {parentCat.name}</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {related.map((r) => (
                  <Link
                    key={r.slug}
                    href={`/categories/${r.slug}`}
                    className="card-box flex items-center justify-between gap-3 p-4 no-underline"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-navy">{r.name}</p>
                      <p className="font-mono text-xs text-slate-muted">{r.mpn}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-steel" />
                  </Link>
                ))}
              </div>
            </>
          )}
        </article>

        <aside className="h-fit rounded-2xl border border-slate-line bg-white p-6 shadow-sm lg:sticky lg:top-28">
          <h2 className="text-lg">Request a quote</h2>
          <p className="mt-2 text-sm text-slate-muted">Availability, condition and terms are confirmed in writing. No online purchase.</p>
          <QuoteButton className="btn-primary mt-4 w-full" product={p.name} mpn={p.mpn} />
          <Link
            href={`/request-a-quote?inquiry=Technical%20Specification&product=${encodeURIComponent(p.name)}&mpn=${encodeURIComponent(p.mpn)}`}
            className="btn-secondary mt-3 w-full"
          >
            Ask about specifications
          </Link>
        </aside>
      </div>

      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          productLd({
            name: p.name,
            mpn: p.mpn,
            manufacturer: p.manufacturer,
            path,
            description: `${partType}${p.manufacturer ? ` by ${p.manufacturer}` : ""}, part number ${p.mpn}. Reference listing with quotation required for availability, condition and terms.`,
            category: parentCat.name,
            specifications: p.specifications,
          }),
          webPageLd({
            name: `${p.name} — ${p.mpn}`,
            description: `Part number ${p.mpn}${p.manufacturer ? ` by ${p.manufacturer}` : ""} in ${parentCat.name}. Request a quote for availability and terms.`,
            path,
          }),
          faqLd(faqs),
        ]}
      />
    </>
  );
}
