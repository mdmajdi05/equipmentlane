import Link from "next/link";
import { QuoteButton } from "@/components/QuoteButton";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbLd, faqLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import type { PageContent } from "@/content/pages";

export function StaticPage({ page, children }: { page: PageContent; children?: React.ReactNode }) {
  const crumbs = [{ name: "Home", path: "/" }, { name: page.h1, path: page.path }];
  return (
    <>
      <section className="border-b border-slate-line bg-mist">
        <div className="container-page py-10 md:py-14">
          <Breadcrumbs crumbs={crumbs} />
          <h1 className="mt-4 max-w-3xl">{page.h1}</h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-muted">{page.intro}</p>
        </div>
      </section>

      <div className="container-page grid gap-12 py-12 lg:grid-cols-[1fr_320px]">
        <article className="prose-copy">
          {page.sections.map((s) => (
            <section key={s.heading}>
              <h2>{s.heading}</h2>
              {s.body.map((p, i) => <p key={`paragraph-${i}-${p}`}>{p}</p>)}
            </section>
          ))}
          {children}
          <section className="mt-12">
            <h2>Frequently asked questions</h2>
            <div className="mt-4"><FaqAccordion faqs={page.faqs} /></div>
          </section>
        </article>
        <aside className="h-fit rounded-2xl border border-slate-line bg-white p-6 shadow-sm lg:sticky lg:top-28">
          <h2 className="text-lg">Need a part?</h2>
          <p className="mt-2 text-sm text-slate-muted">Send the part number and quantity. We reply with availability and terms.</p>
          <QuoteButton className="btn-primary mt-4 w-full" />
        </aside>
      </div>

      <JsonLd
        data={[
          { "@context": "https://schema.org", "@type": page.schemaType ?? "WebPage", name: page.h1, url: absoluteUrl(page.path), description: page.metaDescription },
          breadcrumbLd(crumbs),
          faqLd(page.faqs),
        ]}
      />
    </>
  );
}
