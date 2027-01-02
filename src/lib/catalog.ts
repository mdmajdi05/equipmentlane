import "server-only";
import {
  getCanonicalBrandMap,
  getCanonicalBrandSet,
  getCanonicalBrands,
  getCanonicalCategories,
  getCanonicalCategoryMap,
  getCanonicalCategorySet,
  getCanonicalFilterVersion,
  getLocalAllCategories,
  getLocalBrandMetadataMap,
  getLocalBrandStats,
  getLocalCategory,
  getLocalIndex,
  getLocalMainCategories,
  getLocalProductBySlug,
  getLocalRelatedProducts,
  getLocalSiteCategories,
  getLocalSlugChunk,
  localPlatformPattern,
  manifest,
  normKey,
  rowCategorySlugs,
  rowHasCategory,
} from "./data";
import type {
  BrandCategoryFacet,
  BrandWithStats,
  Category,
  FacetItem,
  Product,
  ProductSpec,
} from "./types";

type ApiPage<T> = {
  data: T[];
  pagination?: { page?: number; limit?: number; total?: number; totalPages?: number };
  totalPages?: number;
  meta?: { totalPages?: number; total?: number };
};

type ApiResult<T> = { ok: true; data: T } | { ok: false; notFound?: boolean };

type ApiCategory = {
  slug: string;
  name: string;
  description?: string;
  longDescription?: string;
  icon?: string;
  image?: string;
  features?: string[];
  productCount?: number;
};

type ApiBrand = {
  slug: string;
  name: string;
  description?: string;
  logoUrl?: string | null;
  productCount?: number;
};

type ApiProduct = Record<string, unknown>;

type ListEntry<T> = { items: T[]; loadedAt: number; source: "api" | "fallback" };
type ListState<T> = { cache?: ListEntry<T>; refresh?: Promise<ListEntry<T>>; retryAt: number };

export type CatalogProductsOptions = {
  page?: number;
  pageSize?: number;
  q?: string;
  brands?: string[];
  types?: string[];
};

export type CatalogProductsResult = {
  products: Product[];
  total: number;
  pages: number;
  facets: { brands: FacetItem[]; types: FacetItem[] };
  source: "api" | "fallback";
};

const API_PAGE_SIZE = 100;
const MAX_API_PAGES = 1_000;
const SNAPSHOT_TTL_MS = 5 * 60_000;
const SNAPSHOT_RETRY_MS = 60_000;
const PRODUCT_TOTAL_TTL_MS = 60_000;
const API_TIMEOUT_MS = envInt("CATALOG_API_TIMEOUT_MS", 8_000, 1_000, 120_000);
const API_SNAPSHOT_TIMEOUT_MS = envInt("CATALOG_API_SNAPSHOT_TIMEOUT_MS", 30_000, 5_000, 180_000);
const API_COOLDOWN_MS = envInt("CATALOG_API_COOLDOWN_MS", 30_000, 1_000, 10 * 60_000);
const API_REQUEST_INTERVAL_MS = envInt("CATALOG_API_REQUEST_INTERVAL_MS", 0, 0, 5_000);
const API_CONCURRENCY = envInt("CATALOG_API_CONCURRENCY", 10, 1, 16);
const API_MAX_ATTEMPTS = envInt("CATALOG_API_MAX_ATTEMPTS", 2, 1, 5);
const API_RETRY_BASE_MS = envInt("CATALOG_API_RETRY_BASE_MS", 400, 0, 5_000);

let productTotalCache: { total: number; loadedAt: number } | undefined;
let apiUnavailableUntil = 0;
let lastApiRequestAt = 0;
let apiRequestQueue = Promise.resolve();
let configWarningLogged = false;
let lastApiErrorAt = 0;
let activeApiRequests = 0;
type ApiWaiter = { resolve: (acquired: boolean) => void; signal?: AbortSignal; onAbort?: () => void };
const waitingApiRequests: ApiWaiter[] = [];
const slugChunkCache = new Map<string, { slugs: string[]; loadedAt: number }>();

function envInt(name: string, fallback: number, min: number, max: number) {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(value)));
}

function apiConfig() {
  const url = process.env.CATALOG_API_URL?.trim().replace(/\/+$/, "");
  const token = process.env.CATALOG_API_TOKEN?.trim();
  if (!url || !token) {
    if (!configWarningLogged) {
      configWarningLogged = true;
      console.warn(
        url || token
          ? "[catalog] Both CATALOG_API_URL and CATALOG_API_TOKEN are required for the external catalog; serving bundled fallback data."
          : "[catalog] CATALOG_API_URL and CATALOG_API_TOKEN are not configured; serving bundled fallback data.",
      );
    }
    return null;
  }
  return {
    base: url.endsWith("/api/v1") ? url : `${url}/api/v1`,
    token,
  };
}

function logApiFailure(message: string) {
  apiUnavailableUntil = Math.max(apiUnavailableUntil, Date.now() + API_COOLDOWN_MS);
  const now = Date.now();
  if (now - lastApiErrorAt < 10_000) return;
  lastApiErrorAt = now;
  console.error(`[catalog] External API request failed: ${message}`);
}

function isTimeoutError(error: unknown) {
  return error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
}

function describeError(error: unknown) {
  if (!(error instanceof Error)) return "unknown error";
  if (isTimeoutError(error)) return "request timed out";
  const cause = (error as Error & { cause?: { code?: string } }).cause;
  return cause?.code ? `${error.message} (${cause.code})` : error.message;
}

function isDynamicServerUsage(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const record = error as { digest?: unknown; message?: unknown };
  return (
    record.digest === "DYNAMIC_SERVER_USAGE" ||
    (typeof record.message === "string" && record.message.includes("Dynamic server usage"))
  );
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function throttleApiRequest() {
  if (API_REQUEST_INTERVAL_MS <= 0) return;
  const scheduled = apiRequestQueue.then(async () => {
    const delay = API_REQUEST_INTERVAL_MS - (Date.now() - lastApiRequestAt);
    if (delay > 0) await wait(delay);
    lastApiRequestAt = Date.now();
  });
  apiRequestQueue = scheduled.catch(() => undefined);
  await scheduled;
}

function acquireApiSlot(signal?: AbortSignal): Promise<boolean> {
  if (signal?.aborted) return Promise.resolve(false);
  if (activeApiRequests < API_CONCURRENCY) {
    activeApiRequests++;
    return Promise.resolve(true);
  }
  return new Promise<boolean>((resolve) => {
    const waiter: ApiWaiter = { resolve, signal };
    if (signal) {
      waiter.onAbort = () => {
        const index = waitingApiRequests.indexOf(waiter);
        if (index >= 0) waitingApiRequests.splice(index, 1);
        resolve(false);
      };
      signal.addEventListener("abort", waiter.onAbort, { once: true });
    }
    waitingApiRequests.push(waiter);
  });
}

function releaseApiSlot() {
  const next = waitingApiRequests.shift();
  if (!next) {
    activeApiRequests = Math.max(0, activeApiRequests - 1);
    return;
  }
  if (next.signal && next.onAbort) next.signal.removeEventListener("abort", next.onAbort);
  next.resolve(true);
}

function retryDelay(attempt: number) {
  return API_RETRY_BASE_MS * attempt + Math.floor(Math.random() * 150);
}

async function requestJson<T>(path: string, signal?: AbortSignal): Promise<ApiResult<T>> {
  const config = apiConfig();
  if (!config) return { ok: false };
  if (Date.now() < apiUnavailableUntil) return { ok: false };

  for (let attempt = 1; attempt <= API_MAX_ATTEMPTS; attempt++) {
    if (signal?.aborted) return { ok: false };
    const isLastAttempt = attempt === API_MAX_ATTEMPTS;
    await throttleApiRequest();
    const acquired = await acquireApiSlot(signal);
    if (!acquired) return { ok: false };
    try {
      if (signal?.aborted) return { ok: false };
      const timeout = AbortSignal.timeout(API_TIMEOUT_MS);
      const requestSignal = signal ? AbortSignal.any([signal, timeout]) : timeout;
      const response = await fetch(`${config.base}${path}`, {
        headers: { Authorization: `Bearer ${config.token}`, Accept: "application/json" },
        cache: "no-store",
        signal: requestSignal,
      });
      if (!response.ok) {
        if (response.status === 404) return { ok: false, notFound: true };
        const retryable = response.status === 408 || response.status === 429 || response.status >= 500;
        if (retryable && !isLastAttempt) {
          await wait(retryDelay(attempt));
          continue;
        }
        logApiFailure(`${path} returned HTTP ${response.status}`);
        return { ok: false };
      }
      apiUnavailableUntil = 0;
      return { ok: true, data: (await response.json()) as T };
    } catch (error) {
      if (isDynamicServerUsage(error)) throw error;
      if (signal?.aborted) return { ok: false };
      const timedOut = isTimeoutError(error);
      if (!timedOut && !isLastAttempt) {
        await wait(retryDelay(attempt));
        continue;
      }
      logApiFailure(`${path}: ${describeError(error)}`);
      return { ok: false };
    } finally {
      releaseApiSlot();
    }
  }
  return { ok: false };
}

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T | null> {
  const result = await requestJson<T>(path, signal);
  return result.ok ? result.data : null;
}

/* ───────────── value helpers ───────────── */

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function uniqueStrings(value: unknown): string[] {
  return [...new Set(strings(value).map((item) => item.trim()).filter(Boolean))];
}

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function slugify(value: unknown): string {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function num(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) return Number(value);
  return 0;
}

function normalizeSpecs(raw: unknown): ProductSpec[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw
      .map((item) => {
        if (!item || typeof item !== "object") return null;
        const record = item as Record<string, unknown>;
        const label = str(record.label) || str(record.name) || str(record.key);
        const value = Array.isArray(record.value) ? record.value.join(", ") : str(record.value);
        return label && value ? { label, value } : null;
      })
      .filter((item): item is ProductSpec => Boolean(item));
  }
  if (typeof raw === "object") {
    return Object.entries(raw as Record<string, unknown>)
      .filter(([, value]) => value !== null && value !== undefined && value !== "")
      .map(([label, value]) => ({
        label,
        value: Array.isArray(value) ? value.join(", ") : String(value),
      }));
  }
  return [];
}

function identitySpecs(raw: ApiProduct): ProductSpec[] {
  const crossReferences = strings(raw.crossReferences);
  const entries: [string, string][] = [
    ["NSN", str(raw.nsn)],
    ["CAGE code", str(raw.cage)],
    ["FSC", str(raw.fsc)],
    ["Cross references", crossReferences.join(", ")],
  ];
  return entries.filter(([, value]) => value).map(([label, value]) => ({ label, value }));
}

function unwrapData(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  if (record.data && typeof record.data === "object" && !Array.isArray(record.data)) {
    return record.data as Record<string, unknown>;
  }
  return record;
}

function readTotalPages(page: ApiPage<unknown>): number | null {
  const direct = Number(page.pagination?.totalPages ?? page.totalPages ?? page.meta?.totalPages);
  if (Number.isInteger(direct) && direct >= 1) return direct;
  const total = Number(page.pagination?.total ?? page.meta?.total);
  if (Number.isInteger(total) && total >= 0) {
    const limit = Number(page.pagination?.limit) || API_PAGE_SIZE;
    return Math.max(1, Math.ceil(total / limit));
  }
  return null;
}

/* ───────────── API mappings ───────────── */

function resolveBrandSlug(manufacturer: string, tags: string[], rawBrandSlug: unknown): string {
  const explicit = str(rawBrandSlug);
  if (explicit) return explicit;
  const canonical = getCanonicalBrandSet();
  const normalized = slugify(manufacturer || "various");
  if (canonical.size === 0 || canonical.has(normalized)) return normalized;
  for (const tag of tags) {
    if (canonical.has(tag)) return tag;
  }
  return normalized;
}

function toProduct(value: ApiProduct): Product {
  const categoryObjects = Array.isArray(value.categories) ? value.categories : [];
  const linkedCategorySlugs = categoryObjects
    .map((item) => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object" && "slug" in item) return String((item as { slug?: unknown }).slug ?? "");
      return "";
    })
    .map((item) => item.trim())
    .filter(Boolean);
  const linkedCategoryNames = categoryObjects
    .map((item) => (item && typeof item === "object" && "name" in item ? str((item as { name?: unknown }).name) : ""))
    .filter(Boolean);

  const rawTags = uniqueStrings(value.tags);
  const tags = uniqueStrings([...rawTags, ...linkedCategorySlugs]);
  const manufacturer = str(value.manufacturer) || "Various";
  const partNumber = str(value.partNumber);
  const categorySlug = str(value.categorySlug) || str(value.category) || linkedCategorySlugs[0] || "";
  const categoryName =
    getCanonicalCategoryMap().get(categorySlug) ||
    linkedCategoryNames[0] ||
    getLocalCategory(categorySlug)?.name ||
    categorySlug;
  const typeName = str(value.type);
  const typeSlug = str(value.typeSlug) || slugify(typeName);
  const name = str(value.displayTitle) || str(value.shortDescription) || partNumber;
  const specifications = normalizeSpecs(value.specifications);
  const existingLabels = new Set(specifications.map((item) => item.label.toLowerCase()));
  for (const spec of identitySpecs(value)) {
    if (!existingLabels.has(spec.label.toLowerCase())) specifications.push(spec);
  }

  return {
    slug: str(value.slug),
    name,
    mpn: partNumber,
    category: categoryName || categorySlug,
    categorySlug,
    type: typeName,
    typeSlug,
    manufacturer,
    manufacturerSlug: resolveBrandSlug(manufacturer, tags, value.brandSlug ?? value.manufacturerSlug),
    specifications,
    id: str(value.id) || undefined,
    description: str(value.description) || undefined,
    shortDescription: str(value.shortDescription) || undefined,
    condition: str(value.condition) || undefined,
    nsn: str(value.nsn) || undefined,
    cage: str(value.cage) || undefined,
    fsc: str(value.fsc) || undefined,
    fsg: str(value.fsg) || undefined,
    crossReferences: strings(value.crossReferences),
    tags,
    updatedAt: str(value.updatedAt) || str(value.createdAt) || undefined,
  };
}

function toApiCategory(value: Record<string, unknown>): ApiCategory | null {
  const slug = str(value.slug);
  if (!slug) return null;
  return {
    slug,
    name: str(value.name) || slug,
    description: str(value.description) || undefined,
    longDescription: str(value.longDescription) || undefined,
    icon: str(value.icon) || undefined,
    image: str(value.image) || undefined,
    features: uniqueStrings(value.features),
    productCount: num(value.productCount),
  };
}

function toApiBrand(value: Record<string, unknown>): ApiBrand | null {
  const slug = str(value.slug);
  if (!slug) return null;
  return {
    slug,
    name: str(value.name) || slug,
    description: str(value.description) || undefined,
    logoUrl: str(value.logoUrl) || undefined,
    productCount: num(value.productCount),
  };
}

function uniqueBySlug<T extends { slug: string }>(values: (T | null)[]): T[] {
  const bySlug = new Map<string, T>();
  for (const value of values) {
    if (value && value.slug && !bySlug.has(value.slug)) bySlug.set(value.slug, value);
  }
  return [...bySlug.values()];
}

async function fetchAllPages(entity: "categories" | "brands", signal?: AbortSignal): Promise<Record<string, unknown>[] | null> {
  const first = await getJson<ApiPage<Record<string, unknown>>>(`/${entity}?page=1&limit=${API_PAGE_SIZE}`, signal);
  if (!first || !Array.isArray(first.data)) return null;

  const totalPages = readTotalPages(first);
  if (totalPages !== null) {
    if (totalPages > MAX_API_PAGES) {
      logApiFailure(`${entity}: ${totalPages} pages exceeds the ${MAX_API_PAGES}-page safety limit`);
      return null;
    }
    if (totalPages === 1) return first.data;
    const pageNumbers = Array.from({ length: totalPages - 1 }, (_, index) => index + 2);
    const pages = await Promise.all(
      pageNumbers.map((pageNumber) =>
        getJson<ApiPage<Record<string, unknown>>>(`/${entity}?page=${pageNumber}&limit=${API_PAGE_SIZE}`, signal),
      ),
    );
    const all = [...first.data];
    for (const page of pages) {
      if (!page || !Array.isArray(page.data)) return null;
      all.push(...page.data);
    }
    return all;
  }

  if (first.data.length < API_PAGE_SIZE) return first.data;
  const all = [...first.data];
  for (let pageNumber = 2; pageNumber <= MAX_API_PAGES; pageNumber++) {
    const page = await getJson<ApiPage<Record<string, unknown>>>(
      `/${entity}?page=${pageNumber}&limit=${API_PAGE_SIZE}`,
      signal,
    );
    if (!page || !Array.isArray(page.data)) return null;
    if (!page.data.length) return all;
    all.push(...page.data);
    if (page.data.length < API_PAGE_SIZE) return all;
  }
  logApiFailure(`${entity}: pagination did not terminate within ${MAX_API_PAGES} pages`);
  return null;
}

function createListLoader<T extends { slug: string }>(
  entity: "categories" | "brands",
  mapValue: (value: Record<string, unknown>) => T | null,
) {
  const state: ListState<T> = { retryAt: 0 };
  const fallbackEntry = (): ListEntry<T> => ({ items: [], loadedAt: 0, source: "fallback" });

  async function loadFromApi(signal: AbortSignal): Promise<ListEntry<T> | null> {
    const raw = await fetchAllPages(entity, signal);
    if (!raw) return null;
    const items = uniqueBySlug(raw.map(mapValue));
    if (!items.length) return null;
    return { items, loadedAt: Date.now(), source: "api" };
  }

  function refresh(): Promise<ListEntry<T>> {
    if (state.refresh) return state.refresh;
    const pending = (async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), API_SNAPSHOT_TIMEOUT_MS);
      try {
        const entry = await loadFromApi(controller.signal);
        if (entry) {
          state.cache = entry;
          state.retryAt = 0;
          console.info(`[catalog] Loaded external ${entity}: ${entry.items.length} records`);
          return entry;
        }
      } catch (error) {
        if (isDynamicServerUsage(error)) throw error;
        console.error(`[catalog] External ${entity} fetch error: ${describeError(error)}`);
      } finally {
        clearTimeout(timer);
      }
      state.retryAt = Date.now() + SNAPSHOT_RETRY_MS;
      const entry = state.cache ?? fallbackEntry();
      if (entry.source === "fallback") {
        console.error(`[catalog] External ${entity} unavailable; serving bundled fallback data.`);
      }
      return entry;
    })();
    state.refresh = pending;
    const clear = () => {
      if (state.refresh === pending) state.refresh = undefined;
    };
    void pending.then(clear, clear);
    return pending;
  }

  async function get(): Promise<ListEntry<T>> {
    if (!apiConfig()) return fallbackEntry();
    if (state.cache && Date.now() - state.cache.loadedAt < SNAPSHOT_TTL_MS) return state.cache;
    if (Date.now() < state.retryAt) return state.cache ?? fallbackEntry();
    if (state.cache) {
      void refresh();
      return state.cache;
    }
    return refresh();
  }

  /** Return the cached API snapshot if present; otherwise start a background refresh and return fallback. */
  function getNonBlocking(): ListEntry<T> {
    if (!apiConfig()) return fallbackEntry();
    if (state.cache && Date.now() - state.cache.loadedAt < SNAPSHOT_TTL_MS) return state.cache;
    if (!state.refresh && Date.now() >= state.retryAt) {
      void refresh();
    }
    return state.cache ?? fallbackEntry();
  }

  return { get, getNonBlocking };
}

const categoryList = createListLoader<ApiCategory>("categories", toApiCategory);

async function getApiCategoryMap(): Promise<Map<string, ApiCategory> | null> {
  if (!apiConfig()) return null;
  const entry = await categoryList.get();
  if (entry.source !== "api") return null;
  return new Map(entry.items.map((item) => [item.slug, item]));
}

/* ───────────── local fallback category buckets ───────────── */

type CategoryBucket = { direct: Product[]; matched: Product[] };

let localBucketVersion = "";
let localBucketCache = new Map<string, CategoryBucket>();

function getLocalCategoryBuckets(): Map<string, CategoryBucket> {
  const version = getCanonicalFilterVersion();
  if (localBucketVersion === version && localBucketCache.size > 0) return localBucketCache;

  const rows = getLocalIndex().rows;
  const canonicalSet = getCanonicalCategorySet();
  const directBySlug = new Map<string, Product[]>();
  for (const row of rows) {
    for (const slug of rowCategorySlugs(row)) {
      const list = directBySlug.get(slug);
      if (list) list.push(row);
      else directBySlug.set(slug, [row]);
    }
  }

  const siteBySlug = new Map(getLocalSiteCategories().map((category) => [category.slug, category]));
  const slugs = new Set<string>([
    ...getCanonicalCategories().map((item) => item.slug),
    ...directBySlug.keys(),
  ]);
  const buckets = new Map<string, CategoryBucket>();

  for (const slug of slugs) {
    if (canonicalSet.size > 0 && !canonicalSet.has(slug)) continue;
    const direct = directBySlug.get(slug) ?? [];
    if (direct.length) {
      buckets.set(slug, { direct, matched: direct });
      continue;
    }
    const mappedSlugs = (siteBySlug.get(slug)?.categorySlugs ?? []).filter(
      (mapped) => mapped !== slug && (canonicalSet.size === 0 || canonicalSet.has(mapped)),
    );
    const seen = new Map<string, Product>();
    for (const mapped of mappedSlugs) {
      for (const row of directBySlug.get(mapped) ?? []) seen.set(row.slug, row);
    }
    let matched = [...seen.values()];
    const pattern = localPlatformPattern(slug);
    if (pattern && matched.length) {
      const narrowed = matched.filter((row) => pattern.test(`${row.mpn} ${row.name}`));
      if (narrowed.length) matched = narrowed;
    }
    buckets.set(slug, { direct, matched });
  }

  localBucketCache = buckets;
  localBucketVersion = version;
  return buckets;
}

/* ───────────── categories ───────────── */

type EnrichedCategories = {
  all: Category[];
  bySlug: Map<string, Category>;
  main: Category[];
  site: Category[];
};

async function buildCategories(): Promise<EnrichedCategories> {
  const canonical = getCanonicalCategories();
  const canonicalMap = getCanonicalCategoryMap();
  const canonicalSet = getCanonicalCategorySet();
  const apiMap = (await getApiCategoryMap()) ?? new Map<string, ApiCategory>();
  const buckets = getLocalCategoryBuckets();
  const localAll = getLocalAllCategories();
  const localBySlug = new Map(localAll.map((category) => [category.slug, category]));
  const siteMetaBySlug = new Map(getLocalSiteCategories().map((category) => [category.slug, category]));

  const effectiveCount = (slug: string): number => {
    const apiCount = num(apiMap.get(slug)?.productCount);
    if (apiCount > 0) return apiCount;
    const bucket = buckets.get(slug);
    if (bucket?.direct.length) return bucket.direct.length;
    const site = siteMetaBySlug.get(slug);
    const mapped = (site?.categorySlugs ?? []).filter(
      (item) => item !== slug && (canonicalSet.size === 0 || canonicalSet.has(item)),
    );
    for (const mappedSlug of mapped) {
      const mappedCount = num(apiMap.get(mappedSlug)?.productCount);
      if (mappedCount > 0) return mappedCount;
    }
    if (bucket?.matched.length) return bucket.matched.length;
    return 0;
  };

  const toCategory = (slug: string): Category => {
    const canonicalName = canonicalMap.get(slug) ?? slug;
    const local = localBySlug.get(slug);
    const api = apiMap.get(slug);
    const isSite = siteMetaBySlug.has(slug);
    const base: Category = local ?? {
      slug,
      name: canonicalName,
      short: "",
      subcategories: [],
      partCount: 0,
      icon: isSite ? "cog" : "package",
    };
    const subcategories = base.subcategories?.length ? base.subcategories : strings(api?.features);
    return {
      ...base,
      slug,
      name: canonicalName || base.name,
      short:
        base.short ||
        str(api?.description) ||
        `${canonicalName} spare parts and components available by written quotation.`,
      subcategories,
      icon: base.icon || str(api?.icon) || (isSite ? "cog" : "package"),
      partCount: effectiveCount(slug),
    };
  };

  const canonicalSlugs = canonical.map((item) => item.slug).filter((slug) => canonicalSet.has(slug));
  const allSlugs: string[] = [];
  const seen = new Set<string>();
  for (const local of localAll) {
    if (!canonicalSet.has(local.slug) || seen.has(local.slug)) continue;
    seen.add(local.slug);
    allSlugs.push(local.slug);
  }
  for (const slug of canonicalSlugs) {
    if (seen.has(slug)) continue;
    seen.add(slug);
    allSlugs.push(slug);
  }

  const all = allSlugs.map(toCategory);
  const bySlug = new Map(all.map((category) => [category.slug, category]));

  const mainSlugs: string[] = [];
  const seenMain = new Set<string>();
  for (const local of getLocalMainCategories()) {
    if (!canonicalSet.has(local.slug) || seenMain.has(local.slug)) continue;
    seenMain.add(local.slug);
    mainSlugs.push(local.slug);
  }
  for (const slug of canonicalSlugs) {
    if (seenMain.has(slug) || siteMetaBySlug.has(slug)) continue;
    seenMain.add(slug);
    mainSlugs.push(slug);
  }

  const siteSlugs: string[] = [];
  const seenSite = new Set<string>();
  for (const local of getLocalSiteCategories()) {
    if (!canonicalSet.has(local.slug) || seenSite.has(local.slug)) continue;
    seenSite.add(local.slug);
    siteSlugs.push(local.slug);
  }

  return {
    all,
    bySlug,
    main: mainSlugs.map((slug) => bySlug.get(slug)).filter((item): item is Category => Boolean(item)),
    site: siteSlugs.map((slug) => bySlug.get(slug)).filter((item): item is Category => Boolean(item)),
  };
}

export async function getCatalogCategories(): Promise<Category[]> {
  return (await buildCategories()).all;
}

export async function getCatalogMainCategories(): Promise<Category[]> {
  return (await buildCategories()).main;
}

export async function getCatalogSiteCategories(): Promise<Category[]> {
  return (await buildCategories()).site;
}

export async function getCatalogCategory(slug: string): Promise<Category | null> {
  return (await buildCategories()).bySlug.get(slug) ?? null;
}

/* ───────────── product helpers ───────────── */

function computeFacets(items: Product[]): { brands: FacetItem[]; types: FacetItem[] } {
  const brandMap = new Map<string, FacetItem>();
  const typeMap = new Map<string, FacetItem>();
  for (const product of items) {
    if (product.manufacturer && product.manufacturerSlug) {
      const existing = brandMap.get(product.manufacturerSlug);
      if (existing) existing.count++;
      else brandMap.set(product.manufacturerSlug, { slug: product.manufacturerSlug, name: product.manufacturer, count: 1 });
    }
    if (product.type && product.typeSlug) {
      const existing = typeMap.get(product.typeSlug);
      if (existing) existing.count++;
      else typeMap.set(product.typeSlug, { slug: product.typeSlug, name: product.type, count: 1 });
    }
  }
  return {
    brands: [...brandMap.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    types: [...typeMap.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
  };
}

function combineFacets(primary: Product[], secondary: Product[]): { brands: FacetItem[]; types: FacetItem[] } {
  const facets = computeFacets(primary);
  if (!facets.brands.length && !facets.types.length) return computeFacets(secondary);
  const brandMap = new Map(facets.brands.map((item) => [item.slug, { ...item }]));
  for (const item of computeFacets(secondary).brands) {
    if (!brandMap.has(item.slug)) brandMap.set(item.slug, item);
  }
  const typeMap = new Map(facets.types.map((item) => [item.slug, { ...item }]));
  for (const item of computeFacets(secondary).types) {
    if (!typeMap.has(item.slug)) typeMap.set(item.slug, item);
  }
  return {
    brands: [...brandMap.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    types: [...typeMap.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
  };
}

function matchesLocalFilters(
  product: Product,
  tokens: string[],
  brandKeys: Set<string>,
  typeKeys: Set<string>,
): boolean {
  if (brandKeys.size > 0) {
    const manufacturerSlug = normKey(product.manufacturerSlug ?? "");
    const manufacturer = normKey(product.manufacturer ?? "");
    if (!brandKeys.has(manufacturerSlug) && !brandKeys.has(manufacturer)) return false;
  }
  if (typeKeys.size > 0) {
    const typeSlug = normKey(product.typeSlug ?? "");
    const typeName = normKey(product.type ?? "");
    if (!typeKeys.has(typeSlug) && !typeKeys.has(typeName)) return false;
  }
  if (tokens.length) {
    const haystack = `${product.name} ${product.mpn} ${product.manufacturer ?? ""} ${product.type} ${product.category} ${(product.tags ?? []).join(" ")}`.toLowerCase();
    if (!tokens.every((token) => haystack.includes(token))) return false;
  }
  return true;
}

function queryLocalPool(
  pool: Product[],
  opts: CatalogProductsOptions,
): CatalogProductsResult {
  const page = Math.max(1, Math.floor(opts.page ?? 1));
  const pageSize = Math.max(1, Math.min(API_PAGE_SIZE, Math.floor(opts.pageSize ?? 24)));
  const tokens = (opts.q ?? "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const brandKeys = new Set((opts.brands ?? []).map((value) => normKey(value)).filter(Boolean));
  const typeKeys = new Set((opts.types ?? []).map((value) => normKey(value)).filter(Boolean));
  const filtered = pool.filter((product) => matchesLocalFilters(product, tokens, brandKeys, typeKeys));
  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, pages);
  const start = (safePage - 1) * pageSize;
  return {
    products: filtered.slice(start, start + pageSize),
    total,
    pages,
    facets: computeFacets(pool),
    source: "fallback",
  };
}

function productQueryPath(query: {
  page: number;
  limit: number;
  q?: string;
  category?: string;
  brand?: string;
  typeSlug?: string;
}) {
  const search = new URLSearchParams({ page: String(query.page), limit: String(query.limit) });
  if (query.q) search.set("q", query.q);
  if (query.category) search.set("category", query.category);
  if (query.brand) search.set("brand", query.brand);
  if (query.typeSlug) search.set("typeSlug", query.typeSlug);
  return `/products?${search.toString()}`;
}

function apiPageHasMore(result: ApiPage<unknown>, page: number, limit: number): boolean {
  const total = Number(result.pagination?.total ?? result.meta?.total);
  const totalPages = readTotalPages(result);
  return Number.isInteger(total)
    ? page * limit < total
    : totalPages !== null
      ? page < totalPages
      : result.data.length === limit;
}

function apiPageTotal(result: ApiPage<unknown>, page: number, limit: number): number {
  const total = Number(result.pagination?.total ?? result.meta?.total);
  if (Number.isInteger(total) && total >= 0) return total;
  const totalPages = readTotalPages(result);
  if (totalPages !== null) return totalPages * limit;
  return apiPageHasMore(result, page, limit) ? page * limit : (page - 1) * limit + result.data.length;
}

async function fetchApiCategoryProducts(
  apiCategory: string,
  opts: CatalogProductsOptions,
): Promise<{ products: Product[]; total: number; pages: number } | null> {
  const page = Math.max(1, Math.floor(opts.page ?? 1));
  const pageSize = Math.max(1, Math.min(API_PAGE_SIZE, Math.floor(opts.pageSize ?? 24)));
  const search = (opts.q ?? "").trim();
  const brandOptions: (string | undefined)[] = opts.brands?.length ? opts.brands : [undefined];
  const typeOptions: (string | undefined)[] = opts.types?.length ? opts.types : [undefined];

  if (brandOptions.length === 1 && typeOptions.length === 1) {
    const result = await getJson<ApiPage<ApiProduct>>(
      productQueryPath({
        page,
        limit: pageSize,
        q: search || undefined,
        category: apiCategory,
        brand: brandOptions[0],
        typeSlug: typeOptions[0],
      }),
    );
    if (!result || !Array.isArray(result.data)) return null;
    const products = result.data.map(toProduct).filter((item) => item.slug && item.mpn);
    const total = apiPageTotal(result, page, pageSize);
    if (!search && !brandOptions[0] && !typeOptions[0] && total === 0) return null;
    return {
      products,
      total,
      pages: Math.max(1, Math.ceil(total / pageSize)),
    };
  }

  const combinations = brandOptions.flatMap((brand) =>
    typeOptions.map((typeSlug) => ({ brand, typeSlug })),
  );
  const pages = await Promise.all(
    combinations.map((combination) =>
      getJson<ApiPage<ApiProduct>>(
        productQueryPath({
          page,
          limit: pageSize,
          q: search || undefined,
          category: apiCategory,
          brand: combination.brand,
          typeSlug: combination.typeSlug,
        }),
      ),
    ),
  );
  if (pages.some((item) => !item || !Array.isArray(item.data))) return null;

  const seen = new Set<string>();
  const products: Product[] = [];
  let total = 0;
  for (const result of pages) {
    total += apiPageTotal(result!, page, pageSize);
    for (const raw of result!.data) {
      const product = toProduct(raw);
      if (!product.slug || !product.mpn || seen.has(product.slug)) continue;
      seen.add(product.slug);
      products.push(product);
    }
  }
  if (!search && !opts.brands?.length && !opts.types?.length && total === 0) return null;
  return {
    products: products.slice(0, pageSize),
    total,
    pages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getCatalogProductsByCategory(
  categorySlug: string,
  options: CatalogProductsOptions = {},
): Promise<CatalogProductsResult> {
  const categories = await buildCategories();
  const category = categories.bySlug.get(categorySlug);
  if (!category) {
    return { products: [], total: 0, pages: 1, facets: { brands: [], types: [] }, source: "fallback" };
  }

  const buckets = getLocalCategoryBuckets();
  const bucket = buckets.get(categorySlug);
  const localPool = bucket?.matched ?? [];
  const localFacets = computeFacets(localPool);

  const apiMap = await getApiCategoryMap().catch(() => null);
  if (apiMap) {
    const directCount = num(apiMap.get(categorySlug)?.productCount);
    let queryCategory: string | null = null;
    let useLocalTagRows = false;

    if (directCount > 0) {
      queryCategory = categorySlug;
    } else if (bucket?.direct.length) {
      // Zero primary API count: match products through their canonical tags slug array.
      useLocalTagRows = true;
    } else {
      const site = getLocalCategory(categorySlug);
      const mapped = (site?.categorySlugs ?? []).filter((item) => item !== categorySlug);
      const apiMapped = mapped.find((item) => num(apiMap.get(item)?.productCount) > 0);
      if (apiMapped) queryCategory = apiMapped;
      else if (localPool.length) useLocalTagRows = true;
    }

    if (queryCategory && !useLocalTagRows) {
      const result = await fetchApiCategoryProducts(queryCategory, options);
      if (result) {
        const facets = localPool.length ? localFacets : combineFacets(result.products, []);
        return {
          ...result,
          facets,
          source: "api",
        };
      }
    }
  }

  return queryLocalPool(localPool, options);
}

export async function getCatalogProduct(slug: string): Promise<Product | null> {
  if (apiConfig()) {
    const result = await requestJson<unknown>(`/products/${encodeURIComponent(slug)}`);
    if (result.ok) {
      const raw = unwrapData(result.data);
      if (raw) return toProduct(raw);
    }
  }
  return getLocalProductBySlug(slug);
}

export async function getCatalogRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const categorySlug = product.categorySlug || product.category;
  if (apiConfig() && categorySlug) {
    const result = await getJson<ApiPage<ApiProduct>>(
      productQueryPath({ page: 1, limit: Math.min(100, Math.max(limit + 6, 12)), category: categorySlug }),
    );
    if (result && Array.isArray(result.data)) {
      const picks = result.data
        .map(toProduct)
        .filter((item) => item.slug && item.slug !== product.slug);
      if (picks.length) return picks.slice(0, limit);
    }
  }
  return getLocalRelatedProducts(product, limit);
}

export async function getCatalogProductTotal(): Promise<number> {
  if (!apiConfig()) return getLocalIndex().rows.length;
  if (productTotalCache && Date.now() - productTotalCache.loadedAt < PRODUCT_TOTAL_TTL_MS) {
    return productTotalCache.total;
  }
  const result = await getJson<ApiPage<ApiProduct>>("/products?page=1&limit=1");
  if (result && Array.isArray(result.data)) {
    const total = Number(result.pagination?.total ?? result.meta?.total);
    if (Number.isInteger(total) && total >= 0) {
      productTotalCache = { total, loadedAt: Date.now() };
      return total;
    }
  }
  return getLocalIndex().rows.length;
}

export async function getCatalogSlugChunk(chunk: number, size: number): Promise<string[]> {
  const safeChunk = Math.max(0, Math.floor(chunk));
  const safeSize = Math.max(1, Math.floor(size));
  const start = safeChunk * safeSize;

  if (apiConfig()) {
    const cacheKey = `${start}:${safeSize}`;
    const hit = slugChunkCache.get(cacheKey);
    if (hit && Date.now() - hit.loadedAt < SNAPSHOT_TTL_MS) return hit.slugs;

    const firstPage = Math.floor(start / API_PAGE_SIZE) + 1;
    const skip = start % API_PAGE_SIZE;
    const pagesNeeded = Math.ceil((skip + safeSize) / API_PAGE_SIZE);
    const pageNumbers = Array.from({ length: pagesNeeded }, (_, index) => firstPage + index);
    const pages = await Promise.all(
      pageNumbers.map((pageNumber) =>
        getJson<ApiPage<ApiProduct>>(`/products?page=${pageNumber}&limit=${API_PAGE_SIZE}`),
      ),
    );
    if (pages.every((page) => page && Array.isArray(page.data))) {
      const slugs: string[] = [];
      for (const page of pages) {
        for (const raw of page!.data) {
          const slug = str(raw.slug);
          if (slug) slugs.push(slug);
        }
      }
      const slice = slugs.slice(skip, skip + safeSize);
      if (slice.length) {
        if (slugChunkCache.size >= 24) {
          const oldest = [...slugChunkCache.entries()].sort((a, b) => a[1].loadedAt - b[1].loadedAt)[0];
          if (oldest) slugChunkCache.delete(oldest[0]);
        }
        slugChunkCache.set(cacheKey, { slugs: slice, loadedAt: Date.now() });
        return slice;
      }
    }
  }

  return getLocalSlugChunk(safeChunk, safeSize);
}

export async function getCatalogSitemapChunkCount(size: number): Promise<number> {
  return Math.ceil((await getCatalogProductTotal()) / Math.max(1, size));
}

/* ───────────── brands ───────────── */

function localStatsMaps() {
  const stats = getLocalBrandStats();
  const bySlug = new Map<string, BrandWithStats>();
  const byFacet = new Map<string, BrandWithStats>();
  for (const brand of stats) {
    bySlug.set(brand.slug, brand);
    bySlug.set(normKey(brand.slug), brand);
    if (brand.name) bySlug.set(normKey(brand.name), brand);
    for (const facet of brand.facetSlugs) byFacet.set(facet, brand);
  }
  return { stats, bySlug, byFacet };
}

function buildBrandResult(
  slug: string,
  canonicalName: string,
  raw?: ApiBrand,
  localMetaMap?: Map<string, unknown>,
): BrandWithStats {
  const { bySlug, byFacet } = localStatsMaps();
  const metaMap = localMetaMap ?? getLocalBrandMetadataMap();
  const localMeta = (metaMap.get(slug) ?? metaMap.get(normKey(slug))) as
    | {
        slug?: string;
        name?: string;
        count?: number;
        group?: string;
        categories?: string[];
        description?: string;
        aliases?: string[];
      }
    | undefined;
  const local = bySlug.get(slug) ?? bySlug.get(normKey(slug)) ?? byFacet.get(slug);
  const apiCount = num(raw?.productCount);
  const localCount = local?.resolvedCount ?? local?.count ?? localMeta?.count ?? 0;
  const resolvedCount = apiCount > 0 ? apiCount : localCount;

  const facetSlugs = local?.facetSlugs?.length ? local.facetSlugs : [slug];
  const categoryFacets: BrandCategoryFacet[] = local?.categoryFacets ?? [];
  const typeFacets: FacetItem[] = local?.typeFacets ?? [];

  return {
    slug,
    name: canonicalName || local?.name || localMeta?.name || raw?.name || slug,
    count: resolvedCount || local?.count || localMeta?.count || 0,
    group: local?.group ?? localMeta?.group,
    categories: local?.categories ?? localMeta?.categories,
    description: localMeta?.description ?? local?.description ?? raw?.description,
    aliases: local?.aliases ?? localMeta?.aliases,
    facetSlugs,
    categoryFacets,
    typeFacets,
    resolvedCount,
  };
}

export async function getCatalogBrand(slug: string): Promise<BrandWithStats | null> {
  const key = slug.toLowerCase();
  const canonicalMap = getCanonicalBrandMap();
  const canonicalName = canonicalMap.get(key);
  if (!canonicalName) return null;

  let apiBrand: ApiBrand | undefined;
  if (apiConfig()) {
    const result = await requestJson<unknown>(`/brands/${encodeURIComponent(key)}`);
    if (result.ok) {
      const raw = unwrapData(result.data);
      const mapped = raw ? toApiBrand(raw) : null;
      if (mapped) apiBrand = mapped;
    }
  }

  return buildBrandResult(key, canonicalName, apiBrand);
}

export async function getCatalogBrands(): Promise<BrandWithStats[]> {
  const canonical = getCanonicalBrands();
  const canonicalSet = getCanonicalBrandSet();
  const metaMap = getLocalBrandMetadataMap();
  const { bySlug, byFacet } = localStatsMaps();
  // Canonical brand filters come from src/data/brands.js. Full API brand paging requires
  // 180+ requests, so directory counts use the local 20k fallback while brand detail pages
  // fetch the live API record (GET /brands/{slug}) and products (GET /products?brand=...).
  const apiMap = new Map<string, ApiBrand>();

  const brands: BrandWithStats[] = [];
  for (const item of canonical) {
    if (!canonicalSet.has(item.slug)) continue;
    const raw = apiMap.get(item.slug);
    const meta = (metaMap.get(item.slug) ?? metaMap.get(normKey(item.slug))) as
      | {
          slug?: string;
          name?: string;
          count?: number;
          group?: string;
          categories?: string[];
          description?: string;
          aliases?: string[];
        }
      | undefined;
    const local = bySlug.get(item.slug) ?? bySlug.get(normKey(item.slug)) ?? byFacet.get(item.slug);
    const apiCount = num(raw?.productCount);
    const localCount = local?.resolvedCount ?? local?.count ?? meta?.count ?? 0;
    const resolvedCount = apiCount > 0 ? apiCount : localCount;
    const categoryFacets: BrandCategoryFacet[] = local?.categoryFacets ?? [];
    const typeFacets: FacetItem[] = local?.typeFacets ?? [];
    const facetSlugs = local?.facetSlugs?.length ? local.facetSlugs : [item.slug];
    brands.push({
      slug: item.slug,
      name: item.name || local?.name || meta?.name || raw?.name || item.slug,
      count: resolvedCount || local?.count || meta?.count || 0,
      group: local?.group ?? meta?.group,
      categories: local?.categories ?? meta?.categories,
      description: meta?.description ?? local?.description ?? raw?.description,
      aliases: local?.aliases ?? meta?.aliases,
      facetSlugs,
      categoryFacets,
      typeFacets,
      resolvedCount,
    });
  }
  return brands.sort((a, b) => b.resolvedCount - a.resolvedCount || a.name.localeCompare(b.name));
}

export async function getCatalogProductsForBrand(
  brand: BrandWithStats,
  limit = 8,
): Promise<{ categorySlug: string; categoryName: string; products: Product[] }[]> {
  if (apiConfig()) {
    const candidates = [...new Set([brand.slug, ...brand.facetSlugs].filter(Boolean))];
    for (const candidate of candidates) {
      const result = await getJson<ApiPage<ApiProduct>>(
        productQueryPath({ page: 1, limit: Math.min(100, Math.max(limit * 3, 24)), brand: candidate }),
      );
      if (!result || !Array.isArray(result.data)) break;
      if (!result.data.length) continue;
      const products = result.data.map(toProduct).filter((item) => item.slug);
      const groups = new Map<string, { categorySlug: string; categoryName: string; products: Product[] }>();
      for (const product of products) {
        const catSlug = product.categorySlug || "uncategorized";
        const group = groups.get(catSlug) ?? {
          categorySlug: catSlug,
          categoryName: product.category || catSlug,
          products: [],
        };
        if (group.products.length < 4) group.products.push(product);
        groups.set(catSlug, group);
      }
      const ordered = [...groups.values()]
        .sort((a, b) => b.products.length - a.products.length || a.categoryName.localeCompare(b.categoryName))
        .slice(0, 3);
      let remaining = limit;
      const out: { categorySlug: string; categoryName: string; products: Product[] }[] = [];
      for (const group of ordered) {
        if (remaining <= 0) break;
        const productsForGroup = group.products.slice(0, remaining);
        if (!productsForGroup.length) continue;
        out.push({ ...group, products: productsForGroup });
        remaining -= productsForGroup.length;
      }
      if (out.length) return out;
    }
  }

  const rows = getLocalIndex().rows;
  const brandKeys = new Set<string>([
    normKey(brand.slug),
    normKey(brand.name),
    ...brand.facetSlugs.map((item) => normKey(item)),
  ]);
  const matched = rows.filter((product) => {
    if (!product.manufacturerSlug && !product.manufacturer) return false;
    return (
      brandKeys.has(normKey(product.manufacturerSlug ?? "")) ||
      brandKeys.has(normKey(product.manufacturer ?? ""))
    );
  });
  const groups = new Map<string, { categorySlug: string; categoryName: string; products: Product[] }>();
  for (const product of matched) {
    const catSlug = product.categorySlug || "uncategorized";
    const group = groups.get(catSlug) ?? {
      categorySlug: catSlug,
      categoryName: product.category || catSlug,
      products: [],
    };
    if (group.products.length < 4) group.products.push(product);
    groups.set(catSlug, group);
  }
  const ordered = [...groups.values()]
    .sort((a, b) => b.products.length - a.products.length || a.categoryName.localeCompare(b.categoryName))
    .slice(0, 3);
  let remaining = limit;
  const out: { categorySlug: string; categoryName: string; products: Product[] }[] = [];
  for (const group of ordered) {
    if (remaining <= 0) break;
    const productsForGroup = group.products.slice(0, remaining);
    if (!productsForGroup.length) continue;
    out.push({ ...group, products: productsForGroup });
    remaining -= productsForGroup.length;
  }
  return out;
}

/* ───────────── diagnostics / manifest helpers ───────────── */

export function getCatalogManifest() {
  return manifest;
}
