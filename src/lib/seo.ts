import type { Metadata } from "next";
import { SITE, absoluteUrl } from "@/lib/site";

export type FAQ = { q: string; a: string };

type PageMeta = {
  title: string; // aim for 50-60 chars
  description: string; // aim for 150-160 chars
  path: string;
  keywords?: string[];
  noindex?: boolean;
};

export function buildMetadata({ title, description, path, keywords, noindex }: PageMeta): Metadata {
  const url = absoluteUrl(path);
  return {
    title: { absolute: title },
    description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: { canonical: url },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: SITE.name,
      title,
      description,
      url,
      images: [{ url: absoluteUrl("/og-default.png"), width: 1200, height: 630, alt: `${SITE.name} aviation spare parts` }],
    },
    twitter: { card: "summary_large_image", title, description, images: [absoluteUrl("/og-default.png")] },
  };
}

export const organizationLd = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE.name,
  url: SITE.url,
  email: SITE.contact.email,
  ...(SITE.contact.phone ? { telephone: SITE.contact.phone } : {}),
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
export const productLd = (p: { name: string; mpn: string; description: string; path: string; manufacturer: string | null }) => ({
  "@context": "https://schema.org",
  "@type": "Product",
  name: p.name,
  mpn: p.mpn,
  description: p.description,
  url: absoluteUrl(p.path),
  ...(p.manufacturer ? { brand: { "@type": "Brand", name: p.manufacturer } } : {}),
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
