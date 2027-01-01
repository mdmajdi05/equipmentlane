"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowRight, ChevronDown, ChevronUp, Clock, Filter, Search, X } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { QuoteButton } from "@/components/QuoteButton";
import type { FacetItem, Product } from "@/lib/types";

type Props = {
  categorySlug: string;
  categoryName: string;
  products: Product[];
  total: number;
  page: number;
  pages: number;
  facets: {
    brands: FacetItem[];
    types: FacetItem[];
  };
  initialQuery: string;
  initialBrands: string[];
  initialTypes: string[];
};

export function ProductCatalogClient({
  categorySlug,
  categoryName,
  products,
  total,
  page,
  pages,
  facets,
  initialQuery,
  initialBrands,
  initialTypes,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(initialQuery);
  const [brandsOpen, setBrandsOpen] = useState(true);
  const [typesOpen, setTypesOpen] = useState(true);

  const selectedBrands = new Set(initialBrands);
  const selectedTypes = new Set(initialTypes);
  const hasActiveFilters = Boolean(initialQuery || initialBrands.length || initialTypes.length);

  function navigate(next: { page?: number; q?: string; brands?: string[]; types?: string[] }) {
    const params = new URLSearchParams();
    const qVal = next.q !== undefined ? next.q : initialQuery;
    const bVal = next.brands !== undefined ? next.brands : initialBrands;
    const tVal = next.types !== undefined ? next.types : initialTypes;
    const pVal = next.page ?? 1;

    if (qVal.trim()) params.set("q", qVal.trim());
    if (bVal.length) params.set("brands", bVal.join(","));
    if (tVal.length) params.set("types", tVal.join(","));
    if (pVal > 1) params.set("page", String(pVal));

    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/categories/${categorySlug}?${qs}` : `/categories/${categorySlug}`);
    });
  }

  function toggleBrand(slug: string) {
    const next = new Set(selectedBrands);
    if (next.has(slug)) next.delete(slug);
    else next.add(slug);
    navigate({ brands: [...next], page: 1 });
  }

  function toggleType(slug: string) {
    const next = new Set(selectedTypes);
    if (next.has(slug)) next.delete(slug);
    else next.add(slug);
    navigate({ types: [...next], page: 1 });
  }

  function clearAll() {
    setSearch("");
    navigate({ q: "", brands: [], types: [], page: 1 });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      {/* Left Filter Sidebar */}
      <aside className="h-fit rounded-2xl border border-slate-line bg-white p-5 shadow-sm lg:sticky lg:top-28">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-line/70">
          <div className="flex items-center gap-2 font-display text-sm font-semibold text-navy">
            <Filter className="h-4 w-4 text-amber-600" />
            <span>Filter Products</span>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex items-center gap-1 text-xs font-medium text-steel hover:text-amber-600"
            >
              <X className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>

        {/* Search within category */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigate({ q: search, page: 1 });
          }}
          className="mt-4"
        >
          <label htmlFor="catalog-search" className="sr-only">
            Search within {categoryName}
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-muted" aria-hidden="true" />
            <input
              id="catalog-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search within ${categoryName}`}
              className="field pl-9 pr-3 text-xs"
            />
          </div>
          <div className="mt-2 flex justify-end">
            <button type="submit" className="text-xs font-semibold text-steel hover:text-amber-600">
              Search parts
            </button>
          </div>
        </form>

        {/* Brands Filter */}
        {facets.brands.length > 0 && (
          <div className="mt-5 border-t border-slate-line/70 pt-4">
            <button
              type="button"
              aria-expanded={brandsOpen}
              onClick={() => setBrandsOpen((v) => !v)}
              className="flex w-full items-center justify-between text-sm font-semibold text-navy"
            >
              <span>Brands</span>
              {brandsOpen ? <ChevronUp className="h-4 w-4 text-slate-muted" aria-hidden="true" /> : <ChevronDown className="h-4 w-4 text-slate-muted" aria-hidden="true" />}
            </button>
            {brandsOpen && (
              <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1 text-xs">
                {facets.brands.map((b) => {
                  const checked = selectedBrands.has(b.slug);
                  return (
                    <li key={b.slug}>
                      <label className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-1.5 py-1 hover:bg-mist">
                        <span className="flex items-center gap-2 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleBrand(b.slug)}
                            className="h-3.5 w-3.5 rounded border-slate-line text-navy focus:ring-amber"
                          />
                          <span className={`truncate ${checked ? "font-semibold text-navy" : "text-slate-ink"}`}>
                            {b.name}
                          </span>
                        </span>
                        <span className="shrink-0 text-slate-muted">({b.count.toLocaleString("en-US")})</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {/* Part Types Filter */}
        {facets.types.length > 0 && (
          <div className="mt-5 border-t border-slate-line/70 pt-4">
            <button
              type="button"
              aria-expanded={typesOpen}
              onClick={() => setTypesOpen((v) => !v)}
              className="flex w-full items-center justify-between text-sm font-semibold text-navy"
            >
              <span>Part Types</span>
              {typesOpen ? <ChevronUp className="h-4 w-4 text-slate-muted" aria-hidden="true" /> : <ChevronDown className="h-4 w-4 text-slate-muted" aria-hidden="true" />}
            </button>
            {typesOpen && (
              <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1 text-xs">
                {facets.types.map((t) => {
                  const checked = selectedTypes.has(t.slug);
                  return (
                    <li key={t.slug}>
                      <label className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-1.5 py-1 hover:bg-mist">
                        <span className="flex items-center gap-2 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleType(t.slug)}
                            className="h-3.5 w-3.5 rounded border-slate-line text-navy focus:ring-amber"
                          />
                          <span className={`truncate ${checked ? "font-semibold text-navy" : "text-slate-ink"}`}>
                            {t.name}
                          </span>
                        </span>
                        <span className="shrink-0 text-slate-muted">({t.count.toLocaleString("en-US")})</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </aside>

      {/* Main Product Boxes Grid */}
      <div aria-busy={isPending} className={isPending ? "opacity-60 transition-opacity" : ""}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl md:text-2xl">
            Listed part numbers <span className="text-base font-normal text-slate-muted">({total.toLocaleString()})</span>
          </h2>
          {pages > 1 && (
            <span className="text-xs font-medium text-slate-muted">
              Page {page} of {pages.toLocaleString()}
            </span>
          )}
        </div>

        {total === 0 ? (
          (initialQuery || search).trim() ? (
            <div className="space-y-6">
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                <article className="card-box flex flex-col justify-between p-5">
                  <div>
                    <div className="mb-4 flex h-28 items-center justify-center rounded-xl border border-slate-line/60 bg-gradient-to-br from-mist to-steel-100/40 text-navy">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-amber-600 shadow-sm ring-1 ring-slate-line/60">
                        <CategoryIcon name={categorySlug} className="h-6 w-6" />
                      </div>
                    </div>

                    <h3 className="text-base font-semibold leading-snug text-navy line-clamp-2">
                      {(initialQuery || search).trim()}
                    </h3>

                    <p className="mt-1 font-mono text-xs text-slate-muted">
                      {(initialQuery || search).trim()}
                    </p>

                    <span className="mt-2.5 inline-flex rounded-full bg-amber-100/80 px-2.5 py-0.5 text-xs font-medium text-navy">
                      {categoryName}
                    </span>

                    <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-amber-600">
                      <Clock className="h-3.5 w-3.5" />
                      <span>Available on request</span>
                    </p>
                  </div>

                  <div className="mt-4 border-t border-slate-line/70 pt-4">
                    <QuoteButton
                      className="inline-flex w-full items-center justify-center rounded-xl bg-amber py-2.5 text-xs font-semibold text-navy-900 shadow-sm transition-colors hover:bg-amber-600 hover:text-white"
                      product={(initialQuery || search).trim()}
                      mpn={(initialQuery || search).trim()}
                    >
                      Quote
                    </QuoteButton>
                  </div>
                </article>
              </div>

              {hasActiveFilters && (
                <div className="flex items-center justify-between rounded-2xl border border-slate-line bg-mist px-5 py-3 text-xs text-slate-muted">
                  <span>Part not found in listed {categoryName} records. Request a custom quote above or reset filters.</span>
                  <button type="button" onClick={clearAll} className="font-semibold text-steel hover:text-amber-600">
                    Reset filters
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-line bg-mist p-8 text-center">
              <p className="text-sm text-navy">
                No matching part numbers found for the current filters.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                {hasActiveFilters && (
                  <button type="button" onClick={clearAll} className="btn-secondary">
                    Reset filters
                  </button>
                )}
                <QuoteButton className="btn-primary">Request a quote anyway</QuoteButton>
              </div>
            </div>
          )
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((p) => (
              <article
                key={p.slug}
                className="card-box flex flex-col justify-between p-5"
              >
                <div>
                  <div className="mb-4 flex h-28 items-center justify-center rounded-xl border border-slate-line/60 bg-gradient-to-br from-mist to-steel-100/40 text-navy">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-amber-600 shadow-sm ring-1 ring-slate-line/60">
                      <CategoryIcon name={p.typeSlug || p.categorySlug} className="h-6 w-6" />
                    </div>
                  </div>

                  <h3 className="text-base font-semibold leading-snug text-navy line-clamp-2">
                    <Link href={`/categories/${p.slug}`} className="hover:text-steel">
                      {p.name}
                    </Link>
                  </h3>

                  <p className="mt-1 font-mono text-xs text-slate-muted">{p.mpn}</p>

                  {p.manufacturer && (
                    <span className="mt-2.5 inline-flex rounded-full bg-amber-100/80 px-2.5 py-0.5 text-xs font-medium text-navy">
                      {p.manufacturer}
                    </span>
                  )}

                  {p.type && <p className="mt-2 text-xs text-slate-muted">{p.type}</p>}

                  <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-amber-600">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Available on request</span>
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-line/70 pt-4">
                  <Link
                    href={`/categories/${p.slug}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-line bg-white py-2 text-xs font-semibold text-navy transition-colors hover:bg-mist"
                  >
                    <span>View</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <QuoteButton
                    className="inline-flex items-center justify-center rounded-xl bg-amber py-2 text-xs font-semibold text-navy-900 shadow-sm transition-colors hover:bg-amber-600 hover:text-white"
                    product={p.name}
                    mpn={p.mpn}
                  >
                    Quote
                  </QuoteButton>
                </div>
              </article>
            ))}
          </div>
        )}

        {pages > 1 && (
          <nav aria-label="Pagination" className="mt-8 flex items-center justify-between rounded-2xl border border-slate-line bg-white px-5 py-3 text-sm shadow-sm">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => navigate({ page: page - 1 })}
              className="font-semibold text-steel hover:text-amber-600 disabled:pointer-events-none disabled:opacity-40"
            >
              ← Previous
            </button>
            <span className="text-xs font-medium text-slate-muted">
              Page {page} of {pages.toLocaleString()}
            </span>
            <button
              type="button"
              disabled={page >= pages}
              onClick={() => navigate({ page: page + 1 })}
              className="font-semibold text-steel hover:text-amber-600 disabled:pointer-events-none disabled:opacity-40"
            >
              Next →
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
