"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Clock, Search } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { QuoteButton } from "@/components/QuoteButton";
import type { Category } from "@/lib/types";

export function CategoriesExplorerClient({
  mainCategories,
  platformCategories,
}: {
  mainCategories: Category[];
  platformCategories: Category[];
}) {
  const [query, setQuery] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<string>("All");
  const [showAll, setShowAll] = useState(false);

  const groups = useMemo(() => {
    const set = new Set<string>();
    for (const c of platformCategories) {
      if (c.group) set.add(c.group);
    }
    return ["All", ...Array.from(set)];
  }, [platformCategories]);

  const filteredPlatforms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return platformCategories.filter((c) => {
      if (selectedGroup !== "All" && c.group !== selectedGroup) return false;
      if (!q) return true;
      return `${c.name} ${c.short} ${c.group ?? ""} ${c.maker ?? ""}`.toLowerCase().includes(q);
    });
  }, [platformCategories, query, selectedGroup]);

  return (
    <div className="space-y-16">
      {/* Main Product Categories */}
      <div>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-600">Core Catalogue</p>
            <h2 className="mt-1">Product Categories</h2>
          </div>
          <span className="text-sm text-slate-muted">{mainCategories.length} primary categories</span>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {mainCategories.map((c) => (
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
                <p className="mt-2 text-sm leading-relaxed text-slate-muted line-clamp-3">{c.short}</p>
                {c.subcategories.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {c.subcategories.slice(0, 3).map((sub, i) => (
                      <span
                        key={`subcategory-${i}-${sub}`}
                        className="max-w-full truncate rounded-md bg-mist px-2 py-0.5 text-[11px] font-medium text-slate-muted"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-steel group-hover:text-amber-600">
                Browse parts <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Platform & Specialty Categories from site-categories.json */}
      <div>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-600">Platforms &amp; Equipment</p>
            <h2 className="mt-1">Turbine &amp; Engine Platforms</h2>
          </div>
          <div className="relative w-full sm:w-72">
            <label htmlFor="platform-search" className="sr-only">
              Filter platforms and equipment
            </label>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-muted" aria-hidden="true" />
            <input
              id="platform-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter platforms (e.g. LM2500, Frame 5)..."
              className="field pl-9 text-xs"
            />
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {groups.map((g) => {
            const active = selectedGroup === g;
            return (
              <button
                key={g}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedGroup(g)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${active
                  ? "bg-navy text-white shadow-sm"
                  : "border border-slate-line bg-white text-slate-ink hover:bg-mist"
                  }`}
              >
                {g}
              </button>
            );
          })}
        </div>

        {filteredPlatforms.length === 0 ? (
          query.trim() ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <article className="card-box flex flex-col justify-between p-5">
                <div>
                  <div className="mb-4 flex h-24 items-center justify-center rounded-xl border border-slate-line/60 bg-gradient-to-br from-mist to-steel-100/40 text-navy">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-amber-600 shadow-sm ring-1 ring-slate-line/60">
                      <CategoryIcon name="package" className="h-6 w-6" />
                    </div>
                  </div>
                  <h3 className="text-base font-semibold text-navy line-clamp-2">{query.trim()}</h3>
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-amber-600">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Available on request</span>
                  </p>
                </div>
                <div className="mt-4 border-t border-slate-line/60 pt-4">
                  <QuoteButton
                    product={query.trim()}
                    mpn={query.trim()}
                    className="inline-flex w-full items-center justify-center rounded-xl bg-amber py-2.5 text-xs font-semibold text-navy-900 shadow-sm transition-colors hover:bg-amber-600 hover:text-white"
                  >
                    Quote
                  </QuoteButton>
                </div>
              </article>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-line bg-mist p-8 text-center">
              <p className="text-sm text-navy">
                No platforms are listed under “{selectedGroup}” yet.
              </p>
              <button
                type="button"
                onClick={() => setSelectedGroup("All")}
                className="btn-secondary mt-4 !rounded-full"
              >
                Show all platforms
              </button>
            </div>
          )
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(showAll || query.trim() ? filteredPlatforms : filteredPlatforms.slice(0, 36)).map((c) => (
              <Link
                key={c.slug}
                href={`/categories/${c.slug}`}
                className="card-box group flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-mist text-steel transition-colors group-hover:bg-navy group-hover:text-amber">
                      <CategoryIcon name={c.icon || c.slug} className="h-5 w-5" />
                    </div>
                    {c.group && (
                      <span className="rounded-full bg-steel-100/70 px-2.5 py-0.5 text-[11px] font-medium text-steel">
                        {c.group}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-navy group-hover:text-steel">{c.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-muted line-clamp-2">{c.short}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-line/60 pt-3 text-xs">
                  <span className="font-medium text-slate-muted">
                    {c.partCount && c.partCount > 0 ? `${c.partCount.toLocaleString()} listed` : "Request-based"}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-steel group-hover:text-amber-600">
                    Explore <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
        {filteredPlatforms.length > 36 && !query.trim() && (
          <div className="mt-6 text-center">
            <p className="mb-3 text-xs text-slate-muted">
              Showing {(showAll ? filteredPlatforms.length : 36).toLocaleString("en-US")} of {filteredPlatforms.length} matching platforms. Use the search box or group pills above to narrow down.
            </p>
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="btn-secondary !rounded-full"
            >
              {showAll ? "Show fewer platforms" : `Show all ${filteredPlatforms.length} platforms`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
