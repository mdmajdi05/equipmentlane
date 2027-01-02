import "server-only";
import {
  fsgCategories as localFsgCategories,
  getLocalManifestCategory,
  industries as localIndustries,
  manifest,
  partCategories as localPartCategories,
} from "./data";
import {
  getCatalogBrand,
  getCatalogBrands,
  getCatalogCategories,
  getCatalogCategory,
  getCatalogMainCategories,
  getCatalogProduct,
  getCatalogProductTotal,
  getCatalogProductsByCategory,
  getCatalogProductsForBrand,
  getCatalogRelatedProducts,
  getCatalogSiteCategories,
  getCatalogSitemapChunkCount,
  getCatalogSlugChunk,
  type CatalogProductsOptions,
  type CatalogProductsResult,
} from "./catalog";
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

export const fsgCategories: FsgCategory[] = localFsgCategories;
export const industries: IndustryItem[] = localIndustries;
export const partCategories = localPartCategories;

export type CategoryProductsOptions = CatalogProductsOptions;
export type CategoryProductsResult = CatalogProductsResult;

export async function getCategories(): Promise<Category[]> {
  return getCatalogMainCategories();
}

export async function getSiteCategories(): Promise<Category[]> {
  return getCatalogSiteCategories();
}

export async function getAllCategories(): Promise<Category[]> {
  return getCatalogCategories();
}

export async function getCategory(slug: string): Promise<Category | null> {
  return getCatalogCategory(slug);
}

export async function getBrands(): Promise<BrandWithStats[]> {
  return getCatalogBrands();
}

export async function getBrand(slug: string): Promise<BrandWithStats | null> {
  return getCatalogBrand(slug);
}

export async function getProductsForBrand(
  brand: BrandWithStats,
  limit = 8,
): Promise<{ categorySlug: string; categoryName: string; products: Product[] }[]> {
  return getCatalogProductsForBrand(brand, limit);
}

export function getManifestCategory(slug: string) {
  return getLocalManifestCategory(slug);
}

export async function getProductCount(): Promise<number> {
  return getCatalogProductTotal();
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return getCatalogProduct(slug);
}

export async function getProductsByCategory(
  categorySlug: string,
  pageOrOpts: number | CategoryProductsOptions = 1,
  pageSizeArg = 24,
): Promise<CategoryProductsResult> {
  const opts: CategoryProductsOptions =
    typeof pageOrOpts === "number" ? { page: pageOrOpts, pageSize: pageSizeArg } : pageOrOpts;
  return getCatalogProductsByCategory(categorySlug, opts);
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  return getCatalogRelatedProducts(product, limit);
}

/** Slugs for one sitemap chunk. Reads API product pages first, then the local fallback index. */
export async function getSlugChunk(chunk: number, size: number): Promise<string[]> {
  return getCatalogSlugChunk(chunk, size);
}

export async function getSitemapChunkCount(size: number): Promise<number> {
  return getCatalogSitemapChunkCount(size);
}

export { manifest };
