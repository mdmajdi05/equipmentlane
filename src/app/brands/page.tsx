import Link from "next/link";
import { Building2 } from "lucide-react";
import { StaticPage } from "@/components/StaticPage";
import { PAGES } from "@/content/pages";
import { brands } from "@/lib/products";
import { buildMetadata } from "@/lib/seo";

const page = PAGES.brands;
export const metadata = buildMetadata({ title: page.metaTitle, description: page.metaDescription, path: page.path, keywords: page.keywords });

export default function Page() {
  const topBrands = brands.slice(0, 24);
  return (
    <StaticPage page={page}>
      <section className="mt-10">
        <h2>Catalogued Manufacturers</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {topBrands.map((b) => (
            <div key={b.slug} className="card-box flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100/80 text-amber-600">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold text-navy">
                    {b.count.toLocaleString()} parts
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-navy">{b.name}</h3>
                {b.group && <p className="mt-0.5 text-xs font-medium text-steel">{b.group}</p>}
                {b.description && <p className="mt-2 text-xs leading-relaxed text-slate-muted line-clamp-2">{b.description}</p>}
              </div>
              <Link
                href={`/categories/turbine-engine-components?brand=${encodeURIComponent(b.slug)}`}
                className="mt-4 inline-block text-xs font-semibold text-steel hover:text-amber-600"
              >
                Browse {b.name} parts →
              </Link>
            </div>
          ))}
        </div>
      </section>
    </StaticPage>
  );
}
