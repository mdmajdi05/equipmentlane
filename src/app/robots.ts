import type { MetadataRoute } from "next";
import { SITE, absoluteUrl } from "@/lib/site";

// Public crawlers (search and AI) are allowed; only API endpoints are disallowed.
// Keep /seo-details crawlable so crawlers can see its noindex response header.
// CSS, JS and images are intentionally NOT blocked. Crawler behaviour is not guaranteed.
export default function robots(): MetadataRoute.Robots {
  const disallow = ["/api/","seo-detils"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      { userAgent: ["Googlebot", "Bingbot"], allow: "/", disallow },
      { userAgent: ["OAI-SearchBot", "GPTBot", "PerplexityBot", "ClaudeBot", "Google-Extended"], allow: "/", disallow },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: SITE.url,
  };
}
