"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Building2, Search } from "lucide-react";

export type BrandCard = {
  slug: string;
  name: string;
  resolvedCount: number;
  group?: string;
  description?: string;
  topCategory?: string;
};

const INITIAL_VISIBLE = 24;

export function BrandsDirectory({ brands }: { brands: BrandCard[] }) {
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return brands;
    return brands.filter((b) =>
      `${b.name} ${b.slug} ${b.group ?? ""} ${b.description ?? ""} ${b.topCategory ?? ""}`.toLowerCase().includes(q),
    );
  }, [brands, query]);

  const isFiltering = query.trim().length > 0;
  const visible = filtered.slice(0, showAll || isFiltering ? filtered.length : INITIAL_VISIBLE);

  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-muted" aria-hidden="true" />
          <label htmlFor="brand-search" className="sr-only">
            Search manufacturers
          </label>
          <input
            id="brand-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search manufacturers or brands..."
            className="field pl-9 text-sm"
          />
        </div>
        <p className="text-sm text-slate-muted" role="status">
          Showing {visible.length.toLocaleString("en-US")} of {brands.length.toLocaleString("en-US")} manufacturers
        </p>
      </div>

      {visible.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-slate-line bg-mist p-8 text-center">
          <p className="text-sm text-navy">No manufacturers match “{query.trim()}”.</p>
          <p className="mt-1 text-xs text-slate-muted">Send us the part number and we will confirm the maker in your quotation.</p>
          <button type="button" onClick={() => setQuery("")} className="btn-secondary mt-4">
            Reset search
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {visible.map((b) => (
            <Link
              key={b.slug}
              href={`/brands/${b.slug}`}
              className="card-box group flex flex-col justify-between p-5 no-underline"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100/80 text-amber-600 transition-colors group-hover:bg-navy group-hover:text-white">
                    <Building2 className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold text-navy">
                    {b.resolvedCount.toLocaleString("en-US")} parts
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-navy group-hover:text-steel">{b.name}</h3>
                {b.group && <p className="mt-0.5 text-xs font-medium text-steel">{b.group}</p>}
                {b.description && <p className="mt-2 text-xs leading-relaxed text-slate-muted line-clamp-2">{b.description}</p>}
                {!b.description && b.topCategory && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-muted">Main category: {b.topCategory}</p>
                )}
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-steel group-hover:text-amber-600">
                Browse {b.name} parts
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      )}

      {!isFiltering && filtered.length > INITIAL_VISIBLE && (
        <div className="mt-6 text-center">
          <button type="button" onClick={() => setShowAll((v) => !v)} className="btn-secondary !rounded-full">
            {showAll ? "Show fewer manufacturers" : `Show all ${filtered.length.toLocaleString("en-US")} manufacturers`}
          </button>
        </div>
      )}
    </div>
  );
}
