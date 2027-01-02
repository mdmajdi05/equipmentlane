#!/usr/bin/env node
/**
 * Reduce the bundled fallback catalogue to a bounded number of products while keeping:
 * - proportional coverage of the highest-volume primary categories,
 * - the highest-volume brands (and at least ten listable brands),
 * - at least one page of products for every canonical category that is matched by product tags.
 *
 * The dynamic filter definitions (src/data/categories.js and src/data/brands.js) are never rewritten.
 * Run with --apply to update products.json/brands.json and rebuild the shards; without it the script
 * only reports the selection.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const dataDir = path.join(root, "src", "data");
const limit = Number(process.env.CATALOG_PRODUCT_LIMIT ?? 20_000);
const apply = process.argv.includes("--apply");
const MIN_PER_CATEGORY = Number(process.env.CATALOG_MIN_PER_CATEGORY ?? 40);
const MIN_PER_TOP_BRAND = Number(process.env.CATALOG_MIN_PER_TOP_BRAND ?? 20);
const TOP_BRAND_COUNT = Number(process.env.CATALOG_TOP_BRAND_COUNT ?? 25);

if (!Number.isInteger(limit) || limit < 1) throw new Error("CATALOG_PRODUCT_LIMIT must be a positive integer");

const slugify = (value) =>
  String(value ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const normKey = (value) =>
  String(value ?? "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function parseExportedRefs(fileName, exportName) {
  const text = fs.readFileSync(path.join(dataDir, fileName), "utf8");
  const marker = `export const ${exportName}`;
  const markerIndex = text.indexOf(marker);
  if (markerIndex < 0) return [];
  const eqIndex = text.indexOf("=", markerIndex + marker.length);
  const first = text.indexOf("[", eqIndex);
  const last = text.lastIndexOf("]");
  if (eqIndex < 0 || first < 0 || last < first) return [];
  const parsed = JSON.parse(text.slice(first, last + 1));
  if (!Array.isArray(parsed)) return [];
  const seen = new Set();
  const out = [];
  for (const item of parsed) {
    if (!item || typeof item !== "object" || typeof item.slug !== "string" || !item.slug.trim()) continue;
    const slug = item.slug.trim();
    if (seen.has(slug)) continue;
    seen.add(slug);
    out.push({ slug, name: typeof item.name === "string" && item.name.trim() ? item.name.trim() : slug });
  }
  return out;
}

const readJson = (name) => JSON.parse(fs.readFileSync(path.join(dataDir, name), "utf8"));
const products = readJson("products.json");
const rawCategories = readJson("categories.json");
const rawBrands = readJson("brands.json");

const canonicalCategories = parseExportedRefs("categories.js", "categories");
const canonicalBrands = parseExportedRefs("brands.js", "brands");
const canonicalCategorySet = new Set(canonicalCategories.map((item) => item.slug));
const canonicalBrandSet = new Set(canonicalBrands.map((item) => item.slug));

const brandAliasMap = new Map();
const canonicalBrandByNorm = new Map();
for (const brand of canonicalBrands) {
  const target = brand.slug;
  canonicalBrandByNorm.set(normKey(brand.slug), target);
  canonicalBrandByNorm.set(normKey(brand.name), target);
  if (!brandAliasMap.has(normKey(brand.slug))) brandAliasMap.set(normKey(brand.slug), target);
  if (!brandAliasMap.has(normKey(brand.name))) brandAliasMap.set(normKey(brand.name), target);
}
for (const brand of rawBrands) {
  const keys = [brand.slug, brand.name, ...(Array.isArray(brand.aliases) ? brand.aliases : [])].map(normKey).filter(Boolean);
  const target =
    keys.map((key) => canonicalBrandByNorm.get(key)).find(Boolean) ??
    (canonicalBrandSet.has(slugify(brand.slug)) ? slugify(brand.slug) : null);
  if (!target) continue;
  for (const key of keys) brandAliasMap.set(key, target);
}

const rows = [];
const seenSlugs = new Set();
for (let index = 0; index < products.length; index++) {
  const row = products[index];
  const manufacturer = row.manufacturer && !["various", "na", "n/a"].includes(String(row.manufacturer).trim().toLowerCase())
    ? String(row.manufacturer).trim()
    : null;
  const slug = row.slug ? slugify(row.slug) : slugify(`${manufacturer ?? "various"}-${row.partNumber ?? row.mpn ?? ""}`);
  if (!slug || seenSlugs.has(slug)) continue;
  seenSlugs.add(slug);

  const category = String(row.categorySlug ?? row.category ?? "").trim();
  const tags = Array.isArray(row.tags) ? row.tags.filter((tag) => typeof tag === "string") : [];
  const categorySlugs = new Set(
    [category, ...tags.map((tag) => tag.trim())].filter((value) => value && canonicalCategorySet.has(value)),
  );
  if (category) categorySlugs.add(category);

  const brandKey = slugify(manufacturer ?? "various");
  const brand =
    brandAliasMap.get(brandKey) ??
    brandAliasMap.get(normKey(manufacturer ?? "various")) ??
    (canonicalBrandSet.has(brandKey) ? brandKey : brandKey);

  rows.push({
    index,
    row,
    slug,
    category,
    categorySlugs,
    brand,
    brandCandidates: new Set([brandKey, normKey(manufacturer ?? "various"), normKey(row.manufacturerSlug ?? "")].filter(Boolean)),
  });
}

const categoryCounts = new Map();
const primaryCounts = new Map();
const brandCounts = new Map();
const directRowsByCategory = new Map();
const rowsByBrand = new Map();

for (const entry of rows) {
  if (entry.category) primaryCounts.set(entry.category, (primaryCounts.get(entry.category) ?? 0) + 1);
  brandCounts.set(entry.brand, (brandCounts.get(entry.brand) ?? 0) + 1);
  if (!rowsByBrand.has(entry.brand)) rowsByBrand.set(entry.brand, []);
  rowsByBrand.get(entry.brand).push(entry);
  for (const slug of entry.categorySlugs) {
    categoryCounts.set(slug, (categoryCounts.get(slug) ?? 0) + 1);
    if (!directRowsByCategory.has(slug)) directRowsByCategory.set(slug, []);
    directRowsByCategory.get(slug).push(entry);
  }
}

const topPrimaryCategories = new Set(
  [...primaryCounts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 12)
    .map(([slug]) => slug),
);
const topBrands = new Set(
  [...brandCounts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, TOP_BRAND_COUNT)
    .map(([slug]) => slug),
);

const selected = new Map();
const addEntry = (entry) => {
  if (!entry || selected.has(entry.slug) || selected.size >= limit) return false;
  selected.set(entry.slug, entry);
  return true;
};
const preferenceSort = (a, b) =>
  Number(topBrands.has(b.brand)) - Number(topBrands.has(a.brand)) ||
  (brandCounts.get(b.brand) ?? 0) - (brandCounts.get(a.brand) ?? 0) ||
  a.index - b.index;

// 1. Guarantee fallback coverage for every canonical category that local products match by tag.
let missingCanonicalCoverage = 0;
for (const category of canonicalCategories) {
  const list = directRowsByCategory.get(category.slug);
  if (!list?.length) continue;
  const sorted = [...list].sort(preferenceSort);
  let added = 0;
  for (const entry of sorted) {
    if (added >= MIN_PER_CATEGORY) break;
    if (selected.has(entry.slug)) {
      added++;
      continue;
    }
    if (addEntry(entry)) added++;
  }
  if (added === 0) missingCanonicalCoverage++;
}

// 2. Keep the highest-volume brands represented (at least ten brands whenever the source allows).
for (const brand of topBrands) {
  const list = rowsByBrand.get(brand) ?? [];
  const sorted = [...list].sort(
    (a, b) =>
      Number(topPrimaryCategories.has(b.category)) - Number(topPrimaryCategories.has(a.category)) ||
      (primaryCounts.get(b.category) ?? 0) - (primaryCounts.get(a.category) ?? 0) ||
      a.index - b.index,
  );
  let added = 0;
  for (const entry of sorted) {
    if (added >= MIN_PER_TOP_BRAND) break;
    if (selected.has(entry.slug)) {
      added++;
      continue;
    }
    if (addEntry(entry)) added++;
  }
}

// 3. Allocate the remaining budget proportionally across primary categories, preferring top brands.
let remaining = limit - selected.size;
if (remaining > 0) {
  const totalRows = rows.length;
  const primaryGroups = [...primaryCounts]
    .map(([slug, count]) => {
      const exact = (remaining * count) / totalRows;
      const quota = Math.floor(exact);
      return { slug, quota, remainder: exact - quota };
    })
    .sort((a, b) => b.remainder - a.remainder || b.quota - a.quota || a.slug.localeCompare(b.slug));
  let assigned = primaryGroups.reduce((sum, group) => sum + group.quota, 0);
  for (let i = 0; assigned < remaining; i++, assigned++) {
    primaryGroups[i % primaryGroups.length].quota++;
  }

  for (const group of primaryGroups.sort((a, b) => b.quota - a.quota || a.slug.localeCompare(b.slug))) {
    const candidates = rows
      .filter((entry) => entry.category === group.slug && !selected.has(entry.slug))
      .sort(preferenceSort);
    let taken = 0;
    for (const entry of candidates) {
      if (taken >= group.quota) break;
      if (addEntry(entry)) taken++;
    }
  }
}

// 4. Fill any budget left by exhausted category quotas.
if (selected.size < limit) {
  const candidates = rows
    .filter((entry) => !selected.has(entry.slug))
    .sort((a, b) =>
      preferenceSort(a, b) ||
      Number(topPrimaryCategories.has(b.category)) - Number(topPrimaryCategories.has(a.category)) ||
      (categoryCounts.get(b.category) ?? 0) - (categoryCounts.get(a.category) ?? 0),
    );
  for (const entry of candidates) {
    if (selected.size >= limit) break;
    addEntry(entry);
  }
}

const retained = [...selected.values()].sort((a, b) => a.index - b.index);
if (retained.length !== Math.min(limit, rows.length)) {
  throw new Error(`Unexpected retained product count (${retained.length}); refusing to write fallback data`);
}

const retainedCategoryCounts = new Map();
const retainedBrandKeySet = new Set();
const retainedBrandCounts = new Map();
for (const entry of retained) {
  if (entry.category) retainedCategoryCounts.set(entry.category, (retainedCategoryCounts.get(entry.category) ?? 0) + 1);
  for (const key of entry.brandCandidates) retainedBrandKeySet.add(key);
  const current = retainedBrandCounts.get(entry.brand) ?? { count: 0, name: entry.row.manufacturer ?? "Various" };
  current.count++;
  retainedBrandCounts.set(entry.brand, current);
}

const trimmedBrands = rawBrands
  .map((brand) => {
    const keys = [brand.slug, brand.name, ...(Array.isArray(brand.aliases) ? brand.aliases : [])]
      .map(normKey)
      .filter(Boolean);
    const matched = keys.some((key) => retainedBrandKeySet.has(key));
    if (!matched) return null;
    let count = 0;
    for (const entry of retained) {
      if (keys.some((key) => entry.brandCandidates.has(key))) count++;
    }
    return count > 0 ? { ...brand, count } : null;
  })
  .filter(Boolean)
  .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

if (trimmedBrands.length < 10) {
  console.warn(`[prune] Only ${trimmedBrands.length} local brands matched the retained products.`);
}

const retainedCategoryCoverage = new Map();
for (const entry of retained) {
  for (const slug of entry.categorySlugs) retainedCategoryCoverage.set(slug, (retainedCategoryCoverage.get(slug) ?? 0) + 1);
}
const droppedCoverage = [...categoryCounts.keys()].filter((slug) => !retainedCategoryCoverage.has(slug));

const updatedCategories = {
  ...rawCategories,
  productCategories: (rawCategories.productCategories ?? []).map((category) => ({
    ...category,
    partCount: retainedCategoryCounts.get(category.slug) ?? 0,
  })),
};

const summary = {
  originalProducts: products.length,
  uniqueProducts: rows.length,
  retainedProducts: retained.length,
  retainedPrimaryCategories: Object.fromEntries([...retainedCategoryCounts].sort((a, b) => b[1] - a[1])),
  retainedBrands: trimmedBrands.length,
  topBrands: trimmedBrands.slice(0, 25).map((brand) => ({ slug: brand.slug, name: brand.name, count: brand.count })),
  canonicalCategoriesWithLocalTags: categoryCounts.size,
  retainedCanonicalCategories: retainedCategoryCoverage.size,
  droppedCanonicalCoverage: droppedCoverage,
  missingCanonicalCoverage,
  apply,
};
if (droppedCoverage.length || missingCanonicalCoverage) {
  console.warn("[prune] Some canonical tag categories lost all local fallback rows:", droppedCoverage);
}
console.log(JSON.stringify(summary, null, 2));

if (!apply) {
  console.log("Dry run only. Re-run with --apply to trim the fallback catalogue and regenerate shards.");
  process.exit(0);
}

const outputs = new Map([
  ["products.json", retained.map((entry) => entry.row)],
  ["brands.json", trimmedBrands],
  ["categories.json", updatedCategories],
]);
const stagedFiles = [];
try {
  for (const [name, value] of outputs) {
    const target = path.join(dataDir, name);
    const staged = `${target}.${process.pid}.tmp`;
    fs.writeFileSync(staged, `${JSON.stringify(value)}\n`);
    stagedFiles.push([staged, target]);
  }
  for (const [staged, target] of stagedFiles) fs.renameSync(staged, target);
  execFileSync(process.execPath, [path.join(root, "scripts", "shard-products.mjs")], {
    cwd: root,
    stdio: "inherit",
  });
} catch (error) {
  for (const [staged] of stagedFiles) fs.rmSync(staged, { force: true });
  throw error;
}
