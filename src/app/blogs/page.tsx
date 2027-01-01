import Link from "next/link";
import { ArrowRight, BookOpen, Calendar, Clock } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { PAGES } from "@/content/pages";
import { formatDate, posts } from "@/lib/blog";
import { breadcrumbLd, buildMetadata, faqLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

const page = PAGES.resources;
export const metadata = buildMetadata({
  title: "Aviation Parts Procurement Blog | EquipmentLane",
  description: page.metaDescription,
  path: "/blogs",
  keywords: [
    "aviation parts procurement guides",
    "aircraft parts RFQ tips",
    "aircraft spare parts documentation",
    "aviation procurement resources",
    "aircraft parts blog",
  ],
});

export default function BlogsPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Blogs", path: "/blogs" },
  ];

  return (
    <>
      <section className="border-b border-slate-line bg-mist">
        <div className="container-page py-10 md:py-14">
          <Breadcrumbs crumbs={crumbs} />
          <h1 className="mt-4 max-w-3xl">Blogs &amp; Procurement Guides</h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-muted">{page.intro}</p>
        </div>
      </section>

      <section className="container-page py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-600">Articles</p>
            <h2 className="mt-1">Latest blogs</h2>
          </div>
          <span className="text-sm text-slate-muted">{posts.length} articles</span>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <article key={p.slug} className="card-box group flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex rounded-full bg-amber-100/80 px-3 py-1 text-xs font-semibold text-navy">
                    {p.category}
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mist text-steel transition-colors group-hover:bg-navy group-hover:text-amber">
                    <BookOpen className="h-5 w-5" />
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-semibold leading-snug text-navy group-hover:text-steel">
                  <Link href={`/blogs/${p.slug}`}>{p.title}</Link>
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-muted line-clamp-3">
                  {p.excerpt}
                </p>
              </div>

              <div className="mt-6 border-t border-slate-line/70 pt-4">
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(p.publishedAt)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    {p.readingMinutes} min read
                  </span>
                </div>
                <Link
                  href={`/blogs/${p.slug}`}
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-steel group-hover:text-amber-600"
                >
                  Read article <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-16 max-w-3xl">
          <h2>Frequently asked questions</h2>
          <div className="mt-4">
            <FaqAccordion faqs={page.faqs} />
          </div>
        </div>
      </section>

      <JsonLd
        data={[
          { "@context": "https://schema.org", "@type": "Blog", name: "EquipmentLane Blogs", url: absoluteUrl("/blogs"), description: page.metaDescription },
          breadcrumbLd(crumbs),
          faqLd(page.faqs),
        ]}
      />
    </>
  );
}
