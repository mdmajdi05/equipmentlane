import { SITEMAP_CHUNK_SIZE, absoluteUrl } from "@/lib/site";
import { getSitemapChunkCount } from "@/lib/products";

export const dynamic = "force-dynamic";

export async function GET() {
  const chunks = await getSitemapChunkCount(SITEMAP_CHUNK_SIZE);
  const lastmod = new Date(process.env.CONTENT_LAST_MODIFIED ?? "2026-12-14").toISOString();
  const entries = Array.from({ length: chunks + 1 }, (_, id) => id)
    .map((id) => `  <sitemap>\n    <loc>${absoluteUrl(`/sitemap/${id}.xml`)}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>`)
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</sitemapindex>\n`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
