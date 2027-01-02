import "server-only";
import fs from "node:fs";
import path from "node:path";
import categoriesJson from "@/data/categories.json";
import siteCategoriesJson from "@/data/site-categories.json";
import manifestJson from "@/data/products-manifest.json";
import brandsJson from "@/data/brands.json";
import { shardLoaders, slugIndexLoaders } from "./product-shards";
import type {
  BrandCategoryFacet,
  BrandItem,
  BrandWithStats,
  Category,
  FacetItem,
  FsgCategory,
  IndustryItem,
  Product,
} from "./types";

export type {
  BrandCategoryFacet,
  BrandItem,
  BrandWithStats,
  Category,
  FacetItem,
  FsgCategory,
  IndustryItem,
  Product,
};

export type RefItem = { slug: string; name: string };

type ManifestCategory = {
  name: string;
  count: number;
  shards: number;
  updatedAt: string;
  brands: FacetItem[];
  types: FacetItem[];
};

export type Manifest = {
  shardSize: number;
  total: number;
  updatedAt: string;
  order: string[];
  categories: Record<string, ManifestCategory>;
  brands: Record<string, { name: string; count: number; types: FacetItem[] }>;
};

type RawProductCategory = {
  id?: string;
  slug: string;
  name: string;
  description?: string;
  short?: string;
  features?: string[];
  subcategories?: string[];
  icon?: string;
  partCount?: number;
  longDescription?: string[];
  applications?: string[];
  rfqChecklist?: string[];
  faqs?: [string, string][];
};

type RawSiteCategory = {
  id?: string;
  slug: string;
  name: string;
  group?: string;
  maker?: string;
  description?: string;
  intro?: string;
  partCount?: number;
  icon?: string;
  features?: string[];
  categorySlugs?: string[];
};

const rawCats = categoriesJson as unknown as {
  fsgCategories: FsgCategory[];
  industries: IndustryItem[];
  productCategories: RawProductCategory[];
  partCategories: { slug: string; name: string; partCount: number }[];
};
const rawSiteCats = siteCategoriesJson as unknown as RawSiteCategory[];
const rawBrands = brandsJson as unknown as BrandItem[];

export const manifest = manifestJson as unknown as Manifest;
export const fsgCategories: FsgCategory[] = rawCats.fsgCategories ?? [];
export const industries: IndustryItem[] = rawCats.industries ?? [];
export const partCategories = rawCats.partCategories ?? [];

const DATA_DIR = path.join(process.cwd(), "src", "data");

export const normKey = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/* ───────────── dynamic canonical filters (src/data/categories.js, brands.js) ───────────── */

const canonicalCache = new Map<string, { signature: string; items: RefItem[] }>();
const derivedCache = new Map<string, { version: string; value: unknown }>();

function fileSignature(fileName: string): string {
  try {
    const stat = fs.statSync(path.join(DATA_DIR, fileName));
    return `${stat.mtimeMs}:${stat.size}`;
  } catch {
    return "missing";
  }
}

export function getCanonicalFilterVersion(): string {
  return `${fileSignature("categories.js")}|${fileSignature("brands.js")}`;
}

function parseExportedRefs(fileName: string, exportName: string): RefItem[] {
  try {
    const filePath = path.join(DATA_DIR, fileName);
    const text = fs.readFileSync(filePath, "utf8");
    const marker = `export const ${exportName}`;
    const markerIndex = text.indexOf(marker);
    if (markerIndex < 0) return [];
    const eqIndex = text.indexOf("=", markerIndex + marker.length);
    if (eqIndex < 0) return [];
    const first = text.indexOf("[", eqIndex);
    const last = text.lastIndexOf("]");
    if (first < 0 || last < first) return [];
    const parsed: unknown = JSON.parse(text.slice(first, last + 1));
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const items: RefItem[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const record = item as { slug?: unknown; name?: unknown };
      if (typeof record.slug !== "string" || !record.slug.trim()) continue;
      const slug = record.slug.trim();
      if (seen.has(slug)) continue;
      seen.add(slug);
      const name = typeof record.name === "string" && record.name.trim() ? record.name.trim() : slug;
      items.push({ slug, name });
    }
    return items;
  } catch {
    return [];
  }
}

function readCanonicalList(fileName: string, exportName: string, fallback: () => RefItem[]): RefItem[] {
  const signature = fileSignature(fileName);
  const cacheKey = `${fileName}:${exportName}`;
  if (signature !== "missing") {
    const hit = canonicalCache.get(cacheKey);
    if (hit && hit.signature === signature) return hit.items;
    const items = parseExportedRefs(fileName, exportName);
    if (items.length) {
      canonicalCache.set(cacheKey, { signature, items });
      return items;
    }
  }
  return fallback();
}

const fallbackCanonicalCategories = (): RefItem[] => {
  const items: RefItem[] = [];
  const seen = new Set<string>();
  const add = (slug: string, name: string) => {
    if (!slug || seen.has(slug)) return;
    seen.add(slug);
    items.push({ slug, name: name || slug });
  };
  for (const c of rawSiteCats) add(c.slug, c.name);
  for (const c of rawCats.productCategories ?? []) add(c.slug, c.name);
  return items;
};

const fallbackCanonicalBrands = (): RefItem[] => {
  const seen = new Set<string>();
  const items: RefItem[] = [];
  for (const b of rawBrands) {
    if (!b.slug || seen.has(b.slug)) continue;
    seen.add(b.slug);
    items.push({ slug: b.slug, name: b.name || b.slug });
  }
  return items;
};

export const getCanonicalCategories = () => readCanonicalList("categories.js", "categories", fallbackCanonicalCategories);
export const getCanonicalBrands = () => readCanonicalList("brands.js", "brands", fallbackCanonicalBrands);

function derived<T>(key: string, build: () => T): T {
  const version = getCanonicalFilterVersion();
  const hit = derivedCache.get(key);
  if (hit && hit.version === version) return hit.value as T;
  const value = build();
  derivedCache.set(key, { version, value });
  return value;
}

export function getCanonicalCategorySet(): Set<string> {
  return derived("canonicalCategorySet", () => new Set(getCanonicalCategories().map((item) => item.slug)));
}

export function getCanonicalCategoryMap(): Map<string, string> {
  return derived("canonicalCategoryMap", () => new Map(getCanonicalCategories().map((item) => [item.slug, item.name])));
}

export function getCanonicalBrandSet(): Set<string> {
  return derived("canonicalBrandSet", () => new Set(getCanonicalBrands().map((item) => item.slug)));
}

export function getCanonicalBrandMap(): Map<string, string> {
  return derived("canonicalBrandMap", () => new Map(getCanonicalBrands().map((item) => [item.slug, item.name])));
}

export function categoryTagSlugs(tags: unknown): string[] {
  if (!Array.isArray(tags)) return [];
  const canonical = getCanonicalCategorySet();
  const out: string[] = [];
  const seen = new Set<string>();
  for (const tag of tags) {
    if (typeof tag !== "string") continue;
    const slug = tag.trim();
    if (!slug || seen.has(slug)) continue;
    if (canonical.size > 0 && !canonical.has(slug)) continue;
    seen.add(slug);
    out.push(slug);
  }
  return out;
}

export function rowCategorySlugs(row: Pick<Product, "categorySlug" | "tags">): string[] {
  return [...new Set([row.categorySlug, ...categoryTagSlugs(row.tags)].filter(Boolean))];
}

export function rowHasCategory(row: Pick<Product, "categorySlug" | "tags">, slug: string): boolean {
  return row.categorySlug === slug || categoryTagSlugs(row.tags).includes(slug);
}

/* ───────────── local category definitions ───────────── */

const siteSlugSet = new Set(rawSiteCats.map((c) => c.slug));
const productSlugSet = new Set((rawCats.productCategories ?? []).map((c) => c.slug));

function buildMainCategories(): Category[] {
  const canonical = getCanonicalCategorySet();
  const items: Category[] = [];
  for (const c of rawCats.productCategories ?? []) {
    if (canonical.size > 0 && !canonical.has(c.slug)) continue;
    const m = manifest.categories[c.slug];
    items.push({
      slug: c.slug,
      name: c.name,
      short: c.short ?? c.description ?? "",
      subcategories: c.subcategories ?? c.features ?? [],
      partCount: m?.count ?? c.partCount ?? 0,
      icon: c.icon ?? "package",
      longDescription: c.longDescription ?? [],
      applications: c.applications ?? [],
      rfqChecklist: c.rfqChecklist ?? [],
      faqs: c.faqs ?? [],
    });
  }
  for (const item of getCanonicalCategories()) {
    if (productSlugSet.has(item.slug) || siteSlugSet.has(item.slug)) continue;
    items.push({
      slug: item.slug,
      name: item.name,
      short: `${item.name} spare parts and components available by written quotation.`,
      subcategories: [],
      partCount: 0,
      icon: "settings",
      longDescription: [],
      applications: [],
      rfqChecklist: [],
      faqs: [],
    });
  }
  return items;
}

function buildSiteCategories(): Category[] {
  const canonical = getCanonicalCategorySet();
  const items: Category[] = [];
  for (const c of rawSiteCats) {
    if (canonical.size > 0 && !canonical.has(c.slug)) continue;
    items.push({
      slug: c.slug,
      name: c.name,
      short: c.description ?? "",
      intro: c.intro,
      subcategories: c.features ?? [],
      group: c.group,
      maker: c.maker,
      partCount: c.partCount ?? 0,
      icon: c.icon ?? "cog",
      categorySlugs: c.categorySlugs ?? [],
    });
  }
  return items;
}

export function getLocalMainCategories(): Category[] {
  return derived("localMainCategories", buildMainCategories);
}

export function getLocalSiteCategories(): Category[] {
  return derived("localSiteCategories", buildSiteCategories);
}

export function getLocalCategory(slug: string): Category | undefined {
  return getLocalMainCategories().find((c) => c.slug === slug)
    ?? getLocalSiteCategories().find((c) => c.slug === slug);
}

export function getLocalAllCategories(): Category[] {
  const seen = new Set<string>();
  const out: Category[] = [];
  for (const c of [...getLocalMainCategories(), ...getLocalSiteCategories()]) {
    if (seen.has(c.slug)) continue;
    seen.add(c.slug);
    out.push(c);
  }
  return out;
}

/* ───────────── local brand metadata / stats ───────────── */

const manifestBrandKeysByNorm = new Map<string, string>();
for (const key of Object.keys(manifest.brands)) manifestBrandKeysByNorm.set(normKey(key), key);

const categoryNameBySlug = new Map<string, string>();
for (const slug of Object.keys(manifest.categories)) {
  categoryNameBySlug.set(slug, rawCats.productCategories?.find((c) => c.slug === slug)?.name ?? slug);
}

function buildBrandStats(brand: BrandItem): BrandWithStats {
  const candidates = new Set<string>([normKey(brand.slug), normKey(brand.name)]);
  for (const alias of brand.aliases ?? []) candidates.add(normKey(alias));

  const facetSlugs = new Set<string>();
  for (const candidate of candidates) {
    const match = manifestBrandKeysByNorm.get(candidate);
    if (match) facetSlugs.add(match);
  }

  const categoryFacets: BrandCategoryFacet[] = [];
  const typeMap = new Map<string, FacetItem>();
  for (const [catSlug, cat] of Object.entries(manifest.categories)) {
    let count = 0;
    const matchedFacets: string[] = [];
    for (const facet of cat.brands) {
      if (facetSlugs.has(facet.slug)) {
        count += facet.count;
        matchedFacets.push(facet.slug);
      }
    }
    if (count > 0) {
      categoryFacets.push({
        slug: catSlug,
        name: categoryNameBySlug.get(catSlug) ?? catSlug,
        count,
        facetSlugs: matchedFacets,
      });
    }
  }
  for (const facetSlug of facetSlugs) {
    const info = manifest.brands[facetSlug];
    if (!info) continue;
    for (const type of info.types ?? []) {
      const existing = typeMap.get(type.slug);
      if (existing) existing.count += type.count;
      else typeMap.set(type.slug, { ...type });
    }
  }

  const resolvedCount = categoryFacets.reduce((sum, c) => sum + c.count, 0);
  return {
    ...brand,
    facetSlugs: [...facetSlugs],
    categoryFacets: categoryFacets.sort((a, b) => b.count - a.count),
    typeFacets: [...typeMap.values()].sort((a, b) => b.count - a.count),
    resolvedCount: resolvedCount || brand.count,
  };
}

// Source data contains a few non-manufacturer rows (two-letter codes, test rows).
const NON_MANUFACTURER_SLUGS = new Set(["various", "zzz"]);
function isListableBrand(brand: BrandItem) {
  if (!brand.count || brand.count <= 0) return false;
  if (NON_MANUFACTURER_SLUGS.has(brand.slug)) return false;
  const compactName = brand.name.replace(/[^A-Za-z0-9]/g, "");
  return compactName.length > 2 || brand.slug === "ge";
}

export function getLocalBrandStats(): BrandWithStats[] {
  return derived("localBrandStats", () =>
    rawBrands
      .filter(isListableBrand)
      .map(buildBrandStats)
      .sort((a, b) => b.resolvedCount - a.resolvedCount),
  );
}

export function getLocalBrandMetadataMap(): Map<string, BrandItem> {
  return derived("localBrandMetadataMap", () => {
    const map = new Map<string, BrandItem>();
    for (const brand of rawBrands) {
      if (!brand.slug) continue;
      map.set(brand.slug, brand);
      map.set(normKey(brand.slug), brand);
      if (brand.name) map.set(normKey(brand.name), brand);
      for (const alias of brand.aliases ?? []) {
        if (alias) map.set(normKey(alias), brand);
      }
    }
    return map;
  });
}

/* ───────────── local fallback product index ───────────── */

type LocalIndex = {
  rows: Product[];
  directCategories: Set<string>;
  bySlug: Map<string, Product>;
};

let localIndexCache: LocalIndex | undefined;

export function getLocalIndex(): LocalIndex {
  if (localIndexCache) return localIndexCache;
  const rows: Product[] = [];
  for (const catSlug of manifest.order) {
    const mc = manifest.categories[catSlug];
    if (!mc) continue;
    for (let shard = 0; shard < mc.shards; shard++) {
      const loader = shardLoaders[`${catSlug}-${shard}`];
      if (!loader) continue;
      for (const p of loader()) {
        rows.push({
          ...p,
          categorySlug: p.categorySlug || catSlug,
          tags: Array.isArray(p.tags) ? p.tags : [],
          specifications: Array.isArray(p.specifications) ? p.specifications : [],
        });
      }
    }
  }
  const directCategories = new Set<string>();
  const bySlug = new Map<string, Product>();
  for (const row of rows) {
    bySlug.set(row.slug, row);
    for (const slug of rowCategorySlugs(row)) directCategories.add(slug);
  }
  localIndexCache = { rows, directCategories, bySlug };
  return localIndexCache;
}

export function getLocalProductBySlug(slug: string): Product | null {
  for (const catSlug of manifest.order) {
    const getIndex = slugIndexLoaders[catSlug];
    if (!getIndex) continue;
    const slugs = getIndex();
    const idx = slugs.indexOf(slug);
    if (idx !== -1) {
      const shardNo = Math.floor(idx / manifest.shardSize);
      const loader = shardLoaders[`${catSlug}-${shardNo}`];
      if (!loader) return null;
      return loader().find((p) => p.slug === slug) ?? null;
    }
  }
  return null;
}

export function getLocalRelatedProducts(product: Product, limit = 4): Product[] {
  const catSlug = product.categorySlug || product.category;
  const loader = shardLoaders[`${catSlug}-0`];
  const pool = loader ? loader().filter((p) => p.slug !== product.slug) : [];
  const items = pool.length ? pool : getLocalIndex().rows.filter((p) => p.slug !== product.slug);
  if (items.length <= limit) return items;

  const picks: Product[] = [];
  const seen = new Set<string>([product.slug]);
  const addFrom = (source: Product[]) => {
    if (!source.length || picks.length >= limit) return;
    const need = limit - picks.length;
    const step = Math.max(1, Math.floor(source.length / need));
    for (let i = 0; i < source.length && picks.length < limit; i += step) {
      const item = source[i];
      if (seen.has(item.slug)) continue;
      seen.add(item.slug);
      picks.push(item);
    }
  };

  addFrom(items.filter((p) => p.typeSlug === product.typeSlug && p.manufacturerSlug === product.manufacturerSlug));
  addFrom(items.filter((p) => p.typeSlug === product.typeSlug));
  addFrom(items.filter((p) => p.manufacturerSlug && p.manufacturerSlug === product.manufacturerSlug));
  addFrom(items);
  return picks.slice(0, limit);
}

export function getLocalSlugChunk(chunk: number, size: number): string[] {
  const start = chunk * size;
  const end = start + size;
  const out: string[] = [];
  let cursor = 0;

  for (const catSlug of manifest.order) {
    const mc = manifest.categories[catSlug];
    if (!mc) continue;
    const catEnd = cursor + mc.count;
    if (catEnd > start && cursor < end) {
      const getIndex = slugIndexLoaders[catSlug];
      if (getIndex) {
        const slugs = getIndex();
        const sliceStart = Math.max(0, start - cursor);
        const sliceEnd = Math.min(slugs.length, end - cursor);
        out.push(...slugs.slice(sliceStart, sliceEnd));
      }
    }
    cursor = catEnd;
    if (cursor >= end) break;
  }

  return out;
}

export function getLocalProductRowsForChunk(offset: number, limit: number): Product[] {
  const { rows } = getLocalIndex();
  return rows.slice(Math.max(0, offset), Math.max(0, offset) + Math.max(0, limit));
}

export function getLocalManifestCategory(slug: string): ManifestCategory | undefined {
  return manifest.categories[slug];
}

export function localPlatformPattern(categorySlug: string): RegExp | null {
  const slug = categorySlug.toLowerCase();
  const model = slug.match(/^(lm(?:s)?\d{3,4}|ft8|rb211)/i)?.[1];
  const platform = model
    ? model.toLowerCase()
    : (() => {
      const frame = slug.match(/^ge-frame-(\d+[a-z]?)/i)?.[1];
      return frame ? `frame ${frame.toLowerCase()}` : "";
    })();
  if (!platform) return null;
  return new RegExp(`(^|[^a-z0-9])${platform.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`, "i");
}
