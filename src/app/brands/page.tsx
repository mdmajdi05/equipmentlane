import { BrandsDirectory } from "@/components/BrandsDirectory";
import { StaticPage } from "@/components/StaticPage";
import { PAGES } from "@/content/pages";
import { getBrands } from "@/lib/products";
import { buildMetadata } from "@/lib/seo";

const page = PAGES.brands;
export const metadata = buildMetadata({ title: page.metaTitle, description: page.metaDescription, path: page.path, keywords: page.keywords });

const GENERIC_DESCRIPTION = /part numbers\. Availability and documentation are confirmed by quote\.$/;

export const dynamic = "force-dynamic";

export default async function Page() {
  const brands = await getBrands();
  const directory = brands.map((b) => ({
    slug: b.slug,
    name: b.name,
    resolvedCount: b.resolvedCount,
    group: b.group,
    description: b.description && !GENERIC_DESCRIPTION.test(b.description) ? b.description : undefined,
    topCategory: b.categoryFacets[0]?.name,
  }));

  return (
    <StaticPage page={page}>
      <section className="mt-10">
        <h2>Catalogued Manufacturers</h2>
        <p className="mt-3 text-sm text-slate-muted">
          Browse the manufacturer index to see listed part numbers by brand. Every listing is a reference only;
          availability, condition and documentation are confirmed in a written quotation.
        </p>
        <BrandsDirectory brands={directory} />
      </section>
    </StaticPage>
  );
}
