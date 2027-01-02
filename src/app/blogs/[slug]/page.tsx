import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { QuoteButton } from "@/components/QuoteButton";
import { formatDate, getPost, posts } from "@/lib/blog";
import { getCategories } from "@/lib/products";
import { breadcrumbLd, buildMetadata, clampDescription, clampTitle } from "@/lib/seo";
import { SITE, absoluteUrl } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => posts.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) return {};
  const fullTitle = `${post.title} | ${SITE.name}`;
  return buildMetadata({
    title: fullTitle.length <= 60 ? fullTitle : clampTitle(post.title, 60),
    description: clampDescription(post.description),
    path: `/blogs/${post.slug}`,
    keywords: [post.title, post.category, "aviation parts procurement", "aircraft parts sourcing"],
    ogType: "article",
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
  });
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const path = `/blogs/${post.slug}`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Blogs", path: "/blogs" },
    { name: post.title, path },
  ];
  const categories = await getCategories();
  const related = post.relatedCategorySlugs
    .map((s) => categories.find((c) => c.slug === s))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <>
      <section className="border-b border-slate-line bg-mist">
        <div className="container-page py-10 md:py-14">
          <Breadcrumbs crumbs={crumbs} />
          <span className="mt-4 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-navy">
            {post.category}
          </span>
          <h1 className="mt-3 max-w-3xl">{post.title}</h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-muted">{post.excerpt}</p>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-muted">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              Published {formatDate(post.publishedAt)}
              {post.updatedAt !== post.publishedAt && ` · Updated ${formatDate(post.updatedAt)}`}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {post.readingMinutes} min read
            </span>
          </div>
        </div>
      </section>

      <div className="container-page grid gap-12 py-12 lg:grid-cols-[1fr_320px]">
        <article className="prose-copy max-w-3xl">
          {post.sections.map((s) => (
            <section key={s.h2}>
              <h2>{s.h2}</h2>
              {s.paragraphs.map((t, i) => (
                <p key={`paragraph-${i}-${t}`}>{t}</p>
              ))}
              {(s.list?.length ?? 0) > 0 && (
                <ul className="list-disc space-y-2 pl-6 text-slate-ink">
                  {s.list?.map((li, i) => (
                    <li key={`list-item-${i}-${li}`}>{li}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
          <div className="mt-10 border-t border-slate-line pt-6">
            <Link href="/blogs" className="inline-flex items-center gap-1.5 text-sm font-semibold text-steel hover:text-amber-600">
              <ArrowLeft className="h-4 w-4" />
              Back to all blogs
            </Link>
          </div>
        </article>

        <aside className="h-fit space-y-6 lg:sticky lg:top-28">
          <div className="rounded-2xl border border-slate-line bg-white p-6 shadow-sm">
            <h2 className="text-lg md:!text-lg">Need a part?</h2>
            <p className="mt-2 text-sm text-slate-muted">
              Send the part number and quantity. We reply with availability and terms.
            </p>
            <QuoteButton className="btn-primary mt-4 w-full" />
          </div>
          {related.length > 0 && (
            <div className="rounded-2xl border border-slate-line bg-white p-6 shadow-sm">
              <h2 className="text-lg md:!text-lg">Related categories</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {related.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/categories/${c.slug}`} className="text-steel hover:text-amber-600">
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            description: post.description,
            image: [absoluteUrl("/og-default.png")],
            articleSection: post.category,
            datePublished: post.publishedAt,
            dateModified: post.updatedAt,
            timeRequired: `PT${post.readingMinutes}M`,
            mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(path) },
            author: { "@type": "Organization", name: SITE.name, url: SITE.url },
            publisher: { "@type": "Organization", name: SITE.name, logo: { "@type": "ImageObject", url: absoluteUrl("/logo.png") } },
          },
        ]}
      />
    </>
  );
}
