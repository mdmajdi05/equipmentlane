import { SITEMAP_CHUNK_SIZE, absoluteUrl } from "@/lib/site";
import { getBrands, getCategories, getSitemapChunkCount, getSlugChunk } from "@/lib/products";
import { STATIC_ROUTES } from "@/lib/routes";
import { posts } from "@/lib/blog";

export const dynamic = "force-dynamic";

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function urlEntry(url: string, lastmod: string, priority: number) {
  return `  <url>\n    <loc>${escapeXml(url)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <priority>${priority.toFixed(1)}</priority>\n  </url>`;
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!id.endsWith(".xml")) {
    return new Response("Not Found", { status: 404 });
  }

  const rawId = id.slice(0, -4);
  if (!/^\d+$/.test(rawId)) {
    return new Response("Not Found", { status: 404 });
  }

  const chunkId = Number(rawId);
  const chunks = await getSitemapChunkCount(SITEMAP_CHUNK_SIZE);
  if (chunkId < 0 || chunkId > chunks) {
    return new Response("Not Found", { status: 404 });
  }

  const defaultLastmod = new Date(process.env.CONTENT_LAST_MODIFIED ?? "2026-12-14").toISOString();

  let urls: string[];
  if (chunkId === 0) {
    const [categories, brands] = await Promise.all([getCategories(), getBrands()]);
    urls = [
      ...STATIC_ROUTES.map((r) => urlEntry(absoluteUrl(r.path), defaultLastmod, r.priority)),
      ...categories.map((c) => urlEntry(absoluteUrl(`/categories/${c.slug}`), defaultLastmod, 0.8)),
      ...brands.map((b) => urlEntry(absoluteUrl(`/brands/${b.slug}`), defaultLastmod, 0.6)),
      ...posts.map((p) => urlEntry(absoluteUrl(`/blogs/${p.slug}`), new Date(p.updatedAt).toISOString(), 0.6)),
    ];
  } else {
    const slugs = await getSlugChunk(chunkId - 1, SITEMAP_CHUNK_SIZE);
    urls = slugs.map((slug) => urlEntry(absoluteUrl(`/categories/${slug}`), defaultLastmod, 0.5));
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
