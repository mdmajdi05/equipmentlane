import Link from "next/link";
import { CategoryIcon } from "@/components/CategoryIcon";
import { StaticPage } from "@/components/StaticPage";
import { PAGES } from "@/content/pages";
import { industries } from "@/lib/products";
import { buildMetadata } from "@/lib/seo";

const page = PAGES.industries;
export const metadata = buildMetadata({ title: page.metaTitle, description: page.metaDescription, path: page.path, keywords: page.keywords });

export default function Page() {
  return (
    <StaticPage page={page}>
      <section className="mt-10">
        <h2>Sectors &amp; Applications</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {industries.map((ind) => (
            <div key={ind.id} className="card-box flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100/80 text-amber-600">
                    <CategoryIcon name={ind.icon} className="h-5 w-5" />
                  </div>
                  {ind.partCount > 0 && (
                    <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold text-navy">
                      {ind.partCount.toLocaleString()} parts
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-base font-semibold text-navy">{ind.name}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-muted">{ind.description}</p>
                {ind.keyParts?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {ind.keyParts.slice(0, 4).map((kp, i) => (
                      <span key={`key-part-${i}-${kp}`} className="rounded-lg bg-mist px-2 py-0.5 text-[11px] font-medium text-slate-ink">
                        {kp}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              {ind.categorySlugs?.[0] && (
                <Link
                  href={`/categories/${ind.categorySlugs[0]}`}
                  className="mt-4 inline-block text-xs font-semibold text-steel hover:text-amber-600"
                >
                  Explore related parts →
                </Link>
              )}
            </div>
          ))}
        </div>
      </section>
    </StaticPage>
  );
}
