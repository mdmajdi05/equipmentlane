/**
 * Splits the full product catalogue into small shards so the server never has to load and parse
 * a single 90 MB file. Run it after the catalogue source changes:
 *
 *   node scripts/shard-products.mjs [path/to/products.json] [--shard-size=1000]
 *
 * Input   a JSON array, or an object with the array under `products`, `items` or `data`.
 *         Field names are detected from FIELD_KEYS below (first match wins). Edit them if your JSON differs.
 *         Nothing is invented: a missing manufacturer or spec stays empty and is not shown.
 *         Price, stock and condition are deliberately NOT carried over (quotation-only site).
 *
 * Reads   the path argument, else data-source/products.json, src/data/products.json, data/products.json
 * Writes  src/data/categories/<category>-<n>.json    SHARD_SIZE products per shard, original order kept
 *         src/data/categories-index/<category>.json  slugs in shard order (slug -> shard lookup)
 *         src/data/products-manifest.json          counts, last-modified dates and facet counts
 *         src/lib/product-shards.ts                generated lazy loaders (static require paths)
 *
 * Categories are derived from the data, so rows are never dropped for an unknown category.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

// ---- configure here if your JSON uses different key names (first match wins) ----
const FIELD_KEYS = {
  name: ["displayTitle", "name", "title", "productName", "product_name", "shortDescription", "description"],
  mpn: ["mpn", "partNumber", "part_number", "partNo", "part_no", "pn", "sku", "number"],
  category: ["category", "categoryName", "category_name", "mainCategory", "main_category"],
  type: ["subcategory", "subCategory", "sub_category", "subcategoryName", "type"],
  manufacturer: ["manufacturer", "brand", "make", "oem"],
  specifications: ["specifications", "specs", "attributes", "technicalSpecs"],
  updatedAt: ["updatedAt", "updated_at", "lastModified", "modified"],
};
// ---------------------------------------------------------------------------------

const BASE_DATE = "2025-01-01T00:00:00.000Z";
const args = process.argv.slice(2);
const SHARD_SIZE = Number(args.find((a) => a.startsWith("--shard-size="))?.split("=")[1] ?? 1000);
const candidates = [args.find((a) => !a.startsWith("--")), "data-source/products.json", "src/data/products.json", "data/products.json"].filter(Boolean);
const input = candidates.find((p) => existsSync(p));
if (!input) throw new Error(`products.json not found. Tried: ${candidates.join(", ")}`);

const slugify = (s) =>
  String(s).toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const pick = (obj, keys) => {
  for (const k of keys) {
    const v = obj[k];
    if (v !== undefined && v !== null && String(v).trim() !== "") return v;
  }
  return null;
};
const filled = (v) => v !== undefined && v !== null && String(v).trim() !== "";

// Normalise specifications into [{label, value}].
const normSpecs = (v) => {
  if (!v) return [];
  if (Array.isArray(v)) {
    return v
      .map((s) => (s && typeof s === "object" ? { label: String(s.label ?? s.name ?? s.key ?? ""), value: String(s.value ?? "") } : null))
      .filter((s) => s && s.label && s.value);
  }
  if (typeof v === "object") {
    return Object.entries(v)
      .filter(([, val]) => val !== null && val !== "")
      .map(([label, value]) => ({ label, value: Array.isArray(value) ? value.join(", ") : String(value) }));
  }
  return [];
};

// Identification fields only.
const idSpecs = (row) =>
  [
    ["NSN", row.nsn],
    ["CAGE code", row.cage],
    ["FSC", row.fsc],
    ["Cross references", Array.isArray(row.crossReferences) ? row.crossReferences.join(", ") : row.crossReferences],
  ]
    .filter(([, v]) => filled(v))
    .map(([label, value]) => ({ label, value: String(value) }));

const cleanMfr = (m) => (m && !["various", "na", "n/a"].includes(String(m).trim().toLowerCase()) ? String(m).trim() : null);
const validDate = (d) => (d && !Number.isNaN(Date.parse(d)) ? new Date(d).toISOString() : BASE_DATE);

// ---- read + clean ----
const raw = JSON.parse(readFileSync(input, "utf8"));
const rows = Array.isArray(raw) ? raw : raw.products ?? raw.items ?? raw.data;
if (!Array.isArray(rows)) throw new Error("Could not find a products array. Expected a JSON array or { products | items | data: [...] }.");
console.log(`Read ${rows.length} products from ${input}`);

const skipped = { noName: 0, noMpn: 0, noCategory: 0, duplicate: 0 };
const seen = new Set();
const products = [];

for (const row of rows) {
  const name = pick(row, FIELD_KEYS.name);
  const mpn = pick(row, FIELD_KEYS.mpn);
  const catName = pick(row, FIELD_KEYS.category);
  if (!name) { skipped.noName++; continue; }
  if (!mpn) { skipped.noMpn++; continue; }
  if (!catName) { skipped.noCategory++; continue; }

  const slug = (row.slug ? slugify(row.slug) : slugify(`${name}-${mpn}`)).slice(0, 120);
  if (seen.has(slug)) { skipped.duplicate++; continue; }
  seen.add(slug);

  const typeName = String(pick(row, FIELD_KEYS.type) ?? catName).trim();
  const manufacturer = cleanMfr(pick(row, FIELD_KEYS.manufacturer));
  const tags = Array.isArray(row.tags)
    ? [...new Set(row.tags.filter((tag) => typeof tag === "string").map((tag) => tag.trim()).filter(Boolean))]
    : [];

  products.push({
    slug,
    name: String(name).trim(),
    mpn: String(mpn).trim(),
    category: String(catName).trim(),
    categorySlug: filled(row.categorySlug) ? String(row.categorySlug).trim() : slugify(catName),
    type: typeName,
    typeSlug: slugify(typeName),
    manufacturer,
    manufacturerSlug: manufacturer ? slugify(manufacturer) : null,
    specifications: [...idSpecs(row), ...normSpecs(pick(row, FIELD_KEYS.specifications))],
    id: filled(row.id) ? String(row.id).trim() : undefined,
    description: filled(row.description) ? String(row.description).trim() : undefined,
    shortDescription: filled(row.shortDescription) ? String(row.shortDescription).trim() : undefined,
    condition: filled(row.condition) ? String(row.condition).trim() : undefined,
    nsn: filled(row.nsn) ? String(row.nsn).trim() : undefined,
    cage: filled(row.cage) ? String(row.cage).trim() : undefined,
    fsc: filled(row.fsc) ? String(row.fsc).trim() : undefined,
    fsg: filled(row.fsg) ? String(row.fsg).trim() : undefined,
    crossReferences: Array.isArray(row.crossReferences) ? row.crossReferences.filter((item) => typeof item === "string") : [],
    tags,
    updatedAt: validDate(pick(row, FIELD_KEYS.updatedAt)),
    sample: false,
  });
}

// ---- output dirs ----
for (const dir of ["src/data/categories", "src/data/categories-index"]) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
}
mkdirSync("src/lib", { recursive: true });

const byCategory = new Map();
for (const p of products) {
  if (!byCategory.has(p.categorySlug)) byCategory.set(p.categorySlug, []);
  byCategory.get(p.categorySlug).push(p);
}

const bump = (map, slug, name) => {
  const e = map.get(slug);
  if (e) e.count++;
  else map.set(slug, { slug, name, count: 1 });
};
const sorted = (map) => [...map.values()].sort((a, b) => b.count - a.count);

const manifest = { shardSize: SHARD_SIZE, total: products.length, updatedAt: BASE_DATE, order: [], categories: {}, brands: {} };
const brandTypes = new Map();
const brandCounts = new Map();
const loaders = [];
const indexLoaders = [];

for (const [cat, list] of byCategory) {
  const shards = Math.ceil(list.length / SHARD_SIZE);
  const brands = new Map();
  const types = new Map();
  let updatedAt = BASE_DATE;
  for (const p of list) {
    bump(types, p.typeSlug, p.type);
    if (p.updatedAt > updatedAt) updatedAt = p.updatedAt;
    if (p.manufacturerSlug) {
      bump(brands, p.manufacturerSlug, p.manufacturer);
      if (!brandCounts.has(p.manufacturerSlug)) brandCounts.set(p.manufacturerSlug, { name: p.manufacturer, count: 0 });
      brandCounts.get(p.manufacturerSlug).count++;
      if (!brandTypes.has(p.manufacturerSlug)) brandTypes.set(p.manufacturerSlug, new Map());
      bump(brandTypes.get(p.manufacturerSlug), p.typeSlug, p.type);
    }
  }
  if (updatedAt > manifest.updatedAt) manifest.updatedAt = updatedAt;
  manifest.order.push(cat);
  manifest.categories[cat] = { name: list[0].category, count: list.length, shards, updatedAt, brands: sorted(brands), types: sorted(types) };

  for (let i = 0; i < shards; i++) {
    const key = `${cat}-${i}`;
    writeFileSync(`src/data/categories/${key}.json`, JSON.stringify(list.slice(i * SHARD_SIZE, (i + 1) * SHARD_SIZE)));
    loaders.push(`  ${JSON.stringify(key)}: () => require("../data/categories/${key}.json"),`);
  }
  writeFileSync(`src/data/categories-index/${cat}.json`, JSON.stringify(list.map((p) => p.slug)));
  indexLoaders.push(`  ${JSON.stringify(cat)}: () => require("../data/categories-index/${cat}.json"),`);
}

for (const [slug, { name, count }] of brandCounts) manifest.brands[slug] = { name, count, types: sorted(brandTypes.get(slug)) };
writeFileSync("src/data/products-manifest.json", JSON.stringify(manifest));

writeFileSync(
  "src/lib/product-shards.ts",
  `/* eslint-disable @typescript-eslint/no-require-imports */
// GENERATED by scripts/shard-products.mjs. Do not edit by hand.
// Static require() paths keep each shard a separate lazily-evaluated module: a shard is parsed
// only when a request needs it, instead of parsing the whole catalogue on every cold start.
import "server-only";
import type { Product } from "./types";

export const shardLoaders: Record<string, () => Product[]> = {
${loaders.join("\n")}
};

export const slugIndexLoaders: Record<string, () => string[]> = {
${indexLoaders.join("\n")}
};
`,
);

console.log(`Wrote ${loaders.length} shards, ${indexLoaders.length} slug indexes, manifest (${products.length} of ${rows.length} products kept).`);
const problems = [];
if (skipped.noName) problems.push(`${skipped.noName} without a name`);
if (skipped.noMpn) problems.push(`${skipped.noMpn} without a part number`);
if (skipped.noCategory) problems.push(`${skipped.noCategory} without a category`);
if (skipped.duplicate) problems.push(`${skipped.duplicate} duplicates (same slug)`);
if (problems.length) console.log("Skipped:\n  " + problems.join("\n  "));