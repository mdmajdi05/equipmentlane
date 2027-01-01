import "server-only";
import categoriesJson from "@/data/categories.json";
import siteCategoriesJson from "@/data/site-categories.json";
import manifestJson from "@/data/products-manifest.json";
import brandsJson from "@/data/brands.json";
import { shardLoaders, slugIndexLoaders } from "./product-shards";
import type { BrandItem, Category, FacetItem, FsgCategory, IndustryItem, Product } from "./types";

export type { BrandItem, Category, FacetItem, FsgCategory, IndustryItem, Product };

type ManifestCategory = {
  name: string;
  count: number;
  shards: number;
  updatedAt: string;
  brands: FacetItem[];
  types: FacetItem[];
};

type Manifest = {
  shardSize: number;
  total: number;
  updatedAt: string;
  order: string[];
  categories: Record<string, ManifestCategory>;
  brands: Record<string, { name: string; count: number; types: FacetItem[] }>;
};

const manifest = manifestJson as unknown as Manifest;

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

export const fsgCategories: FsgCategory[] = rawCats.fsgCategories ?? [];
export const industries: IndustryItem[] = rawCats.industries ?? [];
export const partCategories = rawCats.partCategories ?? [];
const rawBrands = brandsJson as unknown as BrandItem[];

const normKey = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const categories: Category[] = (rawCats.productCategories ?? []).map((c) => {
  const m = manifest.categories[c.slug];
  return {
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
  };
});

export const siteCategories: Category[] = (siteCategoriesJson as unknown as RawSiteCategory[]).map((c) => ({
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
}));

export const allCategories: Category[] = [...categories, ...siteCategories];

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug) ?? siteCategories.find((c) => c.slug === slug);
}

export type BrandCategoryFacet = FacetItem & { facetSlugs: string[] };

export type BrandWithStats = BrandItem & {
  facetSlugs: string[];
  categoryFacets: BrandCategoryFacet[];
  typeFacets: FacetItem[];
  resolvedCount: number;
};

const manifestBrandKeysByNorm = new Map<string, string>();
for (const key of Object.keys(manifest.brands)) {
  manifestBrandKeysByNorm.set(normKey(key), key);
}
const categoryNameBySlug = new Map<string, string>();
for (const mSlug of Object.keys(manifest.categories)) {
  categoryNameBySlug.set(mSlug, rawCats.productCategories.find((c) => c.slug === mSlug)?.name ?? mSlug);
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

export const brands: BrandWithStats[] = rawBrands
  .filter(isListableBrand)
  .map(buildBrandStats)
  .sort((a, b) => b.resolvedCount - a.resolvedCount);

export function getBrand(slug: string): BrandWithStats | undefined {
  const key = slug.toLowerCase();
  return brands.find((b) => b.slug === key) ?? brands.find((b) => b.facetSlugs.includes(key));
}

export async function getProductsForBrand(
  brand: BrandWithStats,
  limit = 8,
): Promise<{ categorySlug: string; categoryName: string; products: Product[] }[]> {
  const result: { categorySlug: string; categoryName: string; products: Product[] }[] = [];
  if (!brand.facetSlugs.length) return result;
  for (const cat of brand.categoryFacets.slice(0, 3)) {
    const mc = manifest.categories[cat.slug];
    if (!mc) continue;
    const picked: Product[] = [];
    const maxShards = Math.min(mc.shards, 3);
    for (let s = 0; s < maxShards && picked.length < 4; s++) {
      const loader = shardLoaders[`${cat.slug}-${s}`];
      if (!loader) continue;
      for (const p of loader()) {
        if (p.manufacturerSlug && brand.facetSlugs.includes(p.manufacturerSlug)) {
          picked.push(p);
          if (picked.length >= 4) break;
        }
      }
    }
    if (picked.length) result.push({ categorySlug: cat.slug, categoryName: cat.name, products: picked });
    if (result.reduce((sum, r) => sum + r.products.length, 0) >= limit) break;
  }
  return result;
}

export function getManifestCategory(slug: string): ManifestCategory | undefined {
  return manifest.categories[slug];
}

export async function getProductCount() {
  return manifest.total;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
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

function getPlatformKeywords(cat: Category): string[] {
  const slug = cat.slug.toLowerCase();
  if (/^lm\d+/.test(slug) || /^lms\d+/.test(slug)) return [slug];
  if (slug.startsWith("ge-frame-")) return [slug.replace("ge-", "").replace(/-/g, " ")];
  if (slug === "ft8" || slug === "rb211" || slug === "trent" || slug === "cfm56" || slug === "v2500" || slug === "pt6" || slug === "pw100") {
    return [slug];
  }
  return [];
}

function matchesFilter(p: Product, q: string, brandSet: Set<string>, typeSet: Set<string>): boolean {
  if (brandSet.size > 0 && (!p.manufacturerSlug || !brandSet.has(p.manufacturerSlug))) return false;
  if (typeSet.size > 0 && !typeSet.has(p.typeSlug)) return false;
  if (q) {
    const hay = `${p.name} ${p.mpn} ${p.manufacturer ?? ""} ${p.type}`.toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

function computeFacets(items: Product[]): { brands: FacetItem[]; types: FacetItem[] } {
  const brandMap = new Map<string, FacetItem>();
  const typeMap = new Map<string, FacetItem>();
  for (const p of items) {
    if (p.manufacturer && p.manufacturerSlug) {
      const existing = brandMap.get(p.manufacturerSlug);
      if (existing) existing.count++;
      else brandMap.set(p.manufacturerSlug, { slug: p.manufacturerSlug, name: p.manufacturer, count: 1 });
    }
    if (p.type && p.typeSlug) {
      const existing = typeMap.get(p.typeSlug);
      if (existing) existing.count++;
      else typeMap.set(p.typeSlug, { slug: p.typeSlug, name: p.type, count: 1 });
    }
  }
  return {
    brands: [...brandMap.values()].sort((a, b) => b.count - a.count),
    types: [...typeMap.values()].sort((a, b) => b.count - a.count),
  };
}

export type CategoryProductsOptions = {
  page?: number;
  pageSize?: number;
  q?: string;
  brands?: string[];
  types?: string[];
};

export async function getProductsByCategory(
  categorySlug: string,
  pageOrOpts: number | CategoryProductsOptions = 1,
  pageSizeArg = 24,
) {
  const opts: CategoryProductsOptions =
    typeof pageOrOpts === "number" ? { page: pageOrOpts, pageSize: pageSizeArg } : pageOrOpts;
  const page = Math.max(1, opts.page ?? 1);
  const pageSize = Math.max(1, opts.pageSize ?? 24);
  const q = (opts.q ?? "").trim().toLowerCase();
  const brandSet = new Set((opts.brands ?? []).filter(Boolean));
  const typeSet = new Set((opts.types ?? []).filter(Boolean));
  const hasFilters = Boolean(q || brandSet.size > 0 || typeSet.size > 0);

  const mCat = manifest.categories[categorySlug];
  if (mCat) {
    if (!hasFilters) {
      const total = mCat.count;
      const pages = Math.max(1, Math.ceil(total / pageSize));
      const safePage = Math.min(page, pages);
      const start = (safePage - 1) * pageSize;
      const end = Math.min(start + pageSize, total);
      const products: Product[] = [];

      if (start < total) {
        const firstShard = Math.floor(start / manifest.shardSize);
        const lastShard = Math.floor((end - 1) / manifest.shardSize);
        for (let s = firstShard; s <= lastShard; s++) {
          const loader = shardLoaders[`${categorySlug}-${s}`];
          if (!loader) continue;
          const shardItems = loader();
          const shardStart = s * manifest.shardSize;
          const sliceFrom = Math.max(0, start - shardStart);
          const sliceTo = Math.min(shardItems.length, end - shardStart);
          products.push(...shardItems.slice(sliceFrom, sliceTo));
        }
      }

      return {
        products,
        total,
        pages,
        facets: { brands: mCat.brands, types: mCat.types },
      };
    }

    // Filtered query across shards of this category
    const allInCat: Product[] = [];
    for (let s = 0; s < mCat.shards; s++) {
      const loader = shardLoaders[`${categorySlug}-${s}`];
      if (!loader) continue;
      const items = loader();
      for (const p of items) {
        if (matchesFilter(p, q, brandSet, typeSet)) allInCat.push(p);
      }
    }
    const total = allInCat.length;
    const pages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(page, pages);
    const products = allInCat.slice((safePage - 1) * pageSize, safePage * pageSize);
    return {
      products,
      total,
      pages,
      facets: { brands: mCat.brands, types: mCat.types },
    };
  }

  // Site-category (e.g., lm2500, lm6000, ge-frame-5, etc.)
  const sCat = siteCategories.find((c) => c.slug === categorySlug);
  if (!sCat) {
    return { products: [], total: 0, pages: 1, facets: { brands: [], types: [] } };
  }

  const targetSlugs = sCat.categorySlugs?.length ? sCat.categorySlugs : ["turbine-engine-components"];
  const keywords = getPlatformKeywords(sCat);
  const pool: Product[] = [];

  for (const cSlug of targetSlugs) {
    const mc = manifest.categories[cSlug];
    if (!mc) continue;
    // Cap shards scanned per category for site-category aggregation to keep SSR fast
    const maxShards = keywords.length > 0 ? Math.min(mc.shards, 6) : Math.min(mc.shards, 2);
    for (let s = 0; s < maxShards; s++) {
      const loader = shardLoaders[`${cSlug}-${s}`];
      if (!loader) continue;
      for (const p of loader()) {
        if (keywords.length > 0) {
          const nameLower = p.name.toLowerCase();
          if (!keywords.some((kw) => nameLower.includes(kw))) continue;
        }
        pool.push(p);
      }
    }
  }

  // Fallback to first shard of primary category if keyword matched nothing
  if (pool.length === 0 && targetSlugs[0]) {
    const fallbackLoader = shardLoaders[`${targetSlugs[0]}-0`];
    if (fallbackLoader) pool.push(...fallbackLoader().slice(0, 120));
  }

  const facets = computeFacets(pool);
  const filtered = hasFilters ? pool.filter((p) => matchesFilter(p, q, brandSet, typeSet)) : pool;
  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, pages);
  const products = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return { products, total, pages, facets };
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const catSlug = product.categorySlug || product.category;
  const loader = shardLoaders[`${catSlug}-0`];
  if (!loader) return [];
  const items = loader().filter((p) => p.slug !== product.slug);
  if (items.length <= limit) return items;

  const picks: Product[] = [];
  const seen = new Set<string>([product.slug]);
  const addFrom = (pool: Product[]) => {
    if (!pool.length || picks.length >= limit) return;
    const need = limit - picks.length;
    const step = Math.max(1, Math.floor(pool.length / need));
    for (let i = 0; i < pool.length && picks.length < limit; i += step) {
      const item = pool[i];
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

/** Slugs for one sitemap chunk. Reads compact slug index only. */
export async function getSlugChunk(chunk: number, size: number): Promise<string[]> {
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

export async function getSitemapChunkCount(size: number) {
  return Math.ceil(manifest.total / size);
}
