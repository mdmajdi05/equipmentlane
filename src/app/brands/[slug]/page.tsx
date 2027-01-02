import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Building2, Clock, FileCheck2, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { QuoteButton } from "@/components/QuoteButton";
import { getBrand, getProductsForBrand } from "@/lib/products";
import { breadcrumbLd, buildMetadata, clampDescription, clampTitle, collectionLd, faqLd, webPageLd, type FAQ } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";
export const dynamicParams = true;

function joinList(items: string[]) {
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

function brandIntro(brand: NonNullable<Awaited<ReturnType<typeof getBrand>>>) {
  const topCategories = brand.categoryFacets.slice(0, 3).map((c) => c.name);
  const topTypes = brand.typeFacets.slice(0, 4).map((t) => t.name);
  const parts: string[] = [];
  if (brand.description) parts.push(brand.description);
  parts.push(
    `${brand.name} records appear in ${brand.categoryFacets.length} catalogue ${brand.categoryFacets.length === 1 ? "category" : "categories"}${brand.group ? ` under ${brand.group}` : ""}${
      topCategories.length ? `, led by ${joinList(topCategories)}` : ""
    }.`,
  );
  if (topTypes.length) parts.push(`Part types listed include ${joinList(topTypes)}.`);
  parts.push("Listings are reference records only; availability, condition, price and release documentation are confirmed in a written quotation.");
  return parts.join(" ");
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const brand = await getBrand(slug);
  if (!brand) return {};
  const topCategory = brand.categoryFacets[0]?.name;
  return buildMetadata({
    title: clampTitle(`${brand.name} Parts & Spares | Request a Quote`),
    description: clampDescription(
      `Request a quote for ${brand.name} parts${topCategory ? `, including ${topCategory}` : ""}. Browse ${brand.resolvedCount.toLocaleString("en-US")} listed part numbers and confirm availability, condition and documentation in writing.`,
    ),
    path: `/brands/${brand.slug}`,
    keywords: [
      `${brand.name} parts`,
      `${brand.name} spare parts`,
      ...(brand.group ? [`${brand.name} ${brand.group}`] : []),
      ...brand.categoryFacets.slice(0, 2).map((c) => `${brand.name} ${c.name}`),
      "aircraft and turbine parts quotation",
    ],
  });
}

export default async function BrandPage({ params }: Props) {
  const { slug } = await params;
  const brand = await getBrand(slug);
  if (!brand) notFound();

  const groups = await getProductsForBrand(brand, 12);
  const path = `/brands/${brand.slug}`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Brands", path: "/brands" },
    { name: brand.name, path },
  ];

  const faqs: FAQ[] = [
    {
      q: `How do I request a quote for ${brand.name} parts?`,
      a: `Choose Request a Quote and include the exact ${brand.name} part number or MPN, quantity, required condition and any release documents your quality team needs.`,
    },
    {
      q: `How many ${brand.name} parts are listed?`,
      a: `The catalogue currently lists ${brand.resolvedCount.toLocaleString("en-US")} ${brand.name} part records for reference. Listings do not state stock; availability is confirmed in the written quotation.`,
    },
    {
      q: `Are prices shown for ${brand.name} parts?`,
      a: "No. Price depends on the exact part number, condition, quantity and release documentation, so each quotation is prepared individually.",
    },
    {
      q: `Can you source a ${brand.name} part number that is not listed?`,
      a: `Yes. Send the part number or NSN even if it is not in the online index; the sourcing desk checks it against your requirement and confirms what can be supplied.`,
    },
    {
      q: `What documentation can accompany ${brand.name} parts?`,
      a: "Release paperwork depends on the specific part and its condition. Name the document you require (for example FAA 8130-3, EASA Form 1 or a Certificate of Conformity) and the quotation will confirm what is available.",
    },
  ];

  const topFacet = brand.facetSlugs[0] ?? brand.slug;
  const collectionItems = groups.flatMap((g) =>
    g.products.map((p) => ({ name: p.name, path: `/categories/${p.slug}` })),
  );

  return (
    <>
      <section className="border-b border-slate-line bg-mist">
        <div className="container-page py-10 md:py-14">
          <Breadcrumbs crumbs={crumbs} />
          <div className="mt-5 flex flex-wrap items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-navy text-amber shadow-sm">
              <Building2 className="h-7 w-7" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1>{brand.name} parts and spares</h1>
                {brand.group && (
                  <span className="rounded-full bg-steel-100 px-3 py-1 text-xs font-semibold text-steel">
                    {brand.group}
                  </span>
                )}
                <span className="rounded-full border border-slate-line bg-white px-3 py-1 text-xs font-semibold text-navy">
                  {brand.resolvedCount.toLocaleString("en-US")} listed parts
                </span>
              </div>
              <p className="mt-3 max-w-3xl text-base text-slate-muted md:text-lg">{brandIntro(brand)}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <QuoteButton className="btn-primary !rounded-full" product={`${brand.name} part`} />
                <Link href="/categories" className="btn-secondary !rounded-full">
                  Browse all categories
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page grid gap-12 py-12 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          {groups.length > 0 ? (
            <div className="space-y-12">
              {groups.map((group) => {
                const facet = brand.categoryFacets.find((c) => c.slug === group.categorySlug)?.facetSlugs[0] ?? topFacet;
                return (
                  <section key={group.categorySlug}>
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <h2>{brand.name} {group.categoryName}</h2>
                      <Link
                        href={`/categories/${group.categorySlug}?brand=${encodeURIComponent(facet)}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-steel hover:text-amber-600"
                      >
                        Browse all {group.categoryName}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      {group.products.map((p) => (
                        <Link
                          key={p.slug}
                          href={`/categories/${p.slug}`}
                          className="card-box group flex flex-col justify-between p-5 no-underline"
                        >
                          <div>
                            <h3 className="text-base font-semibold leading-snug text-navy group-hover:text-steel line-clamp-2">
                              {p.name}
                            </h3>
                            <p className="mt-1 font-mono text-xs text-slate-muted">{p.mpn}</p>
                            {p.type && <p className="mt-2 text-xs text-slate-muted">{p.type}</p>}
                          </div>
                          <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-steel group-hover:text-amber-600">
                            View part details
                            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                          </span>
                        </Link>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-line bg-mist p-8">
              <h2>Request a {brand.name} part</h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-muted">
                No sample part numbers are shown for this manufacturer yet. Send the exact part number or MPN and quantity;
                the sales team will confirm availability, condition and documentation in writing.
              </p>
              <QuoteButton className="btn-primary mt-5 !rounded-full" product={`${brand.name} part`} />
            </div>
          )}

          <section className="mt-14 max-w-3xl">
            <h2>{brand.name} parts: common questions</h2>
            <div className="mt-4">
              <FaqAccordion faqs={faqs} />
            </div>
          </section>
        </div>

        <aside className="h-fit space-y-6 lg:sticky lg:top-28">
          <div className="rounded-2xl border border-slate-line bg-white p-6 shadow-sm">
            <h2 className="text-lg">Request a {brand.name} quote</h2>
            <p className="mt-2 text-sm text-slate-muted">
              Send the part number and quantity. Availability, condition and terms are confirmed in writing. No online purchase.
            </p>
            <QuoteButton className="btn-primary mt-4 w-full" product={`${brand.name} part`} />
            <Link href="/request-a-quote" className="btn-secondary mt-3 w-full">
              Use the quote form
            </Link>
            <ul className="mt-5 space-y-2.5 text-xs text-slate-muted">
              <li className="flex items-start gap-2">
                <FileCheck2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                Exact MPN and alternates checked per request
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                Condition stated in every quotation
              </li>
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                Urgency and AOG needs flagged in your message
              </li>
            </ul>
          </div>

          {brand.categoryFacets.length > 0 && (
            <div className="rounded-2xl border border-slate-line bg-white p-6 shadow-sm">
              <h2 className="text-lg">Browse {brand.name} by category</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {brand.categoryFacets.slice(0, 8).map((c) => (
                  <li key={c.slug} className="flex items-center justify-between gap-3">
                    <Link
                      href={`/categories/${c.slug}?brand=${encodeURIComponent(c.facetSlugs[0] ?? topFacet)}`}
                      className="text-steel hover:text-amber-600"
                    >
                      {c.name}
                    </Link>
                    <span className="text-xs text-slate-muted">{c.count.toLocaleString("en-US")}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          webPageLd({
            name: `${brand.name} parts and spares`,
            description: `Reference catalogue of ${brand.name} part numbers with quotation-based availability.`,
            path,
          }),
          collectionLd(`${brand.name} parts`, path, collectionItems.slice(0, 24)),
          faqLd(faqs),
        ]}
      />
    </>
  );
}
