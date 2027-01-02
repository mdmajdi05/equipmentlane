import { SITE, absoluteUrl, formattedPhone } from "@/lib/site";
import { getCategories } from "@/lib/products";
import { posts } from "@/lib/blog";

export const dynamic = "force-dynamic";

export async function GET() {
  const categories = await getCategories();
  const lines = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.name} (${SITE.domain}) is a quotation-based B2B website for aviation and aircraft spare parts. Buyers submit a request for quote with a part number and quantity; there is no online checkout and no fixed pricing.`,
    "",
    "## Business context",
    "- Model: request-for-quote (RFQ) and inquiry handling for aircraft and engine spare parts.",
    "- Availability, condition, certification paperwork and manufacturer relationships are confirmed per quotation, not assumed from the website.",
    `- Contact: ${SITE.contact.email} | ${formattedPhone()}`,
    `- Location: ${SITE.contact.address.city}, ${SITE.contact.address.region}, ${SITE.contact.address.country}`,
    "",
    "## Main pages",
    `- [Home](${absoluteUrl("/")})`,
    `- [Products](${absoluteUrl("/categories")})`,
    `- [Brands and Manufacturers](${absoluteUrl("/brands")})`,
    `- [About Us](${absoluteUrl("/about-us")})`,
    `- [Request a Quote](${absoluteUrl("/request-a-quote")})`,
    `- [Quality and Compliance](${absoluteUrl("/quality-compliance")})`,
    `- [Industries We Serve](${absoluteUrl("/industries")})`,
    `- [Blogs](${absoluteUrl("/blogs")})`,
    `- [FAQ](${absoluteUrl("/faq")})`,
    `- [Contact Us](${absoluteUrl("/contact-us")})`,
    "",
    "## Product categories",
    ...categories.map((c) => `- [${c.name}](${absoluteUrl(`/categories/${c.slug}`)}): ${c.short}`),
    "",
    "## Articles",
    ...posts.map((p) => `- [${p.title}](${absoluteUrl(`/blogs/${p.slug}`)}): ${p.description}`),
    "",
    "## Machine-readable",
    `- [XML sitemap index](${absoluteUrl("/sitemap.xml")})`,
    `- [HTML sitemap](${absoluteUrl("/html-sitemap")})`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
