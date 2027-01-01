import type { Metadata } from "next";
import { SITE, absoluteUrl } from "@/lib/site";

export type FAQ = { q: string; a: string };

type PageMeta = {
  title: string; // aim for 50-60 chars
  description: string; // aim for 150-160 chars
  path: string;
  keywords?: string[];
  noindex?: boolean;
  ogType?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  image?: string;
};

/** Trim a title to <= 60 chars without cutting a word in half. */
export function clampTitle(title: string, max = 60) {
  if (title.length <= max) return title;
  const cut = title.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s|,:;-]+$/, "")}…`;
}

/** Trim a description to <= 158 chars at a sentence or word boundary. */
export function clampDescription(text: string, max = 158) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:-]+$/, "")}…`;
}

export function buildMetadata({
  title,
  description,
  path,
  keywords,
  noindex,
  ogType = "website",
  publishedTime,
  modifiedTime,
  image = "/og-default.png",
}: PageMeta): Metadata {
  const url = absoluteUrl(path);
  const imageUrl = image.startsWith("http") ? image : absoluteUrl(image);
  const desc = description;
  return {
    title: { absolute: title },
    description: desc,
    ...(keywords?.length ? { keywords } : {}),
    alternates: { canonical: url },
    robots: noindex
      ? { index: false, follow: true }
      : { index: true, follow: true, googleBot: { index: true, follow: true } },
    openGraph: {
      type: ogType,
      siteName: SITE.name,
      title,
      description: desc,
      url,
      ...(ogType === "article" && publishedTime ? { publishedTime } : {}),
      ...(ogType === "article" && modifiedTime ? { modifiedTime } : {}),
      images: [{ url: imageUrl, width: 1200, height: 630, alt: `${SITE.name} — ${title}` }],
    },
    twitter: { card: "summary_large_image", title, description: desc, images: [imageUrl] },
  };
}

export const organizationLd = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE.name,
  legalName: SITE.name,
  url: SITE.url,
  logo: absoluteUrl("/logo.png"),
  email: SITE.contact.email,
  ...(SITE.contact.phone
    ? {
      telephone: SITE.contact.phone,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "sales",
        email: SITE.contact.email,
        telephone: SITE.contact.phone,
        availableLanguage: ["English"],
      },
    }
    : {}),
  ...(SITE.contact.address
    ? {
      address: {
        "@type": "PostalAddress",
        streetAddress: SITE.contact.address.street,
        addressLocality: SITE.contact.address.city,
        addressRegion: SITE.contact.address.region,
        postalCode: SITE.contact.address.postalCode,
        addressCountry: SITE.contact.address.country,
      },
    }
    : {}),
});

export const websiteLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE.name,
  url: SITE.url,
  publisher: { "@type": "Organization", name: SITE.name, logo: absoluteUrl("/logo.png") },
});

export const breadcrumbLd = (crumbs: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map((c, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: c.name,
    item: absoluteUrl(c.path),
  })),
});

export const faqLd = (faqs: FAQ[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
});

/** No price, rating, review or availability fields: none are verified. */
export const productLd = (p: {
  name: string;
  mpn: string;
  description: string;
  path: string;
  manufacturer: string | null;
  category?: string;
  specifications?: { label: string; value: string }[];
}) => ({
  "@context": "https://schema.org",
  "@type": "Product",
  name: p.name,
  sku: p.mpn,
  mpn: p.mpn,
  description: p.description,
  url: absoluteUrl(p.path),
  ...(p.category ? { category: p.category } : {}),
  ...(p.manufacturer ? { brand: { "@type": "Brand", name: p.manufacturer }, manufacturer: { "@type": "Organization", name: p.manufacturer } } : {}),
  ...(p.specifications?.length
    ? {
      additionalProperty: p.specifications.slice(0, 12).map((s) => ({
        "@type": "PropertyValue",
        name: s.label,
        value: s.value,
      })),
    }
    : {}),
});

export const webPageLd = (p: { name: string; description: string; path: string; type?: string }) => ({
  "@context": "https://schema.org",
  "@type": p.type ?? "WebPage",
  name: p.name,
  description: p.description,
  url: absoluteUrl(p.path),
  isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url },
});

export const collectionLd = (name: string, path: string, items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name,
  url: absoluteUrl(path),
  mainEntity: {
    "@type": "ItemList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(it.path), name: it.name })),
  },
});
