export type ProductSpec = {
  label: string;
  value: string;
};

export type Product = {
  slug: string;
  name: string;
  mpn: string;
  category: string;
  categorySlug: string;
  type: string;
  typeSlug: string;
  manufacturer: string | null;
  manufacturerSlug: string | null;
  specifications: ProductSpec[];
  id?: string;
  description?: string;
  shortDescription?: string;
  condition?: string;
  nsn?: string;
  cage?: string;
  fsc?: string;
  fsg?: string;
  crossReferences?: string[];
  tags?: string[];
  updatedAt?: string;
  sample?: boolean;
};

export type Category = {
  slug: string;
  name: string;
  short: string;
  subcategories: string[];
  group?: string;
  maker?: string;
  partCount?: number;
  icon?: string;
  categorySlugs?: string[];
  intro?: string;
  longDescription?: string[];
  applications?: string[];
  rfqChecklist?: string[];
  faqs?: [string, string][];
};

export type FacetItem = {
  slug: string;
  name: string;
  count: number;
};

export type BrandItem = {
  name: string;
  slug: string;
  count: number;
  group?: string;
  categories?: string[];
  description?: string;
  aliases?: string[];
};

export type BrandCategoryFacet = FacetItem & { facetSlugs: string[] };

export type BrandWithStats = BrandItem & {
  facetSlugs: string[];
  categoryFacets: BrandCategoryFacet[];
  typeFacets: FacetItem[];
  resolvedCount: number;
};

export type IndustryItem = {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  longDescription: string;
  partCount: number;
  keyParts: string[];
  categorySlugs: string[];
  platformSlugs: string[];
  rfqNote: string;
};

export type FsgCategory = {
  id: string;
  name: string;
  fsg: string;
  fsc: string;
  description: string;
  icon: string;
  partCount: number;
};
