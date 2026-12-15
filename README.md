# EquipmentLane

Quotation-based B2B aviation spare parts site. Next.js 15 (App Router), TypeScript, Tailwind, Redux Toolkit, TanStack Query.

## Setup

```bash
npm install
cp .env.example .env.local      # set RFQ_WEBHOOK_URL and NEXT_PUBLIC_SITE_URL
npm run dev
```

## Loading your products

1. Put your JSON anywhere (for example `data-source/products.json`).
2. Shard it:

```bash
npm run data:shard -- data-source/products.json --write-categories
```

`--write-categories` rebuilds `src/data/categories.json` from the categories in your data.
Leave it off to keep the existing 12 categories (products in other categories are reported and skipped).

The script accepts a JSON array or `{ "products" | "items" | "data": [...] }`. Field names are detected
automatically; if yours differ, edit `FIELD_KEYS` at the top of `scripts/shard-products.mjs`.
Output goes to `src/data/shards/` (1,000 products per file plus a compact `index.json`).
Re-run it whenever the source JSON changes.

## Sitemaps for 50,000+ URLs

`/sitemap-index.xml` lists `/sitemap/0.xml` (site pages and categories) and one file per 5,000 products
(`SITEMAP_CHUNK_SIZE` in `src/lib/site.ts`). `robots.txt` points to the index. `/llms.txt` is generated from the categories.

## Before launch

- Set `RFQ_WEBHOOK_URL`; the quote form shows an error without it.
- Replace placeholder contact data in `src/lib/site.ts` (phone and address are `null` until verified).
- Review and extend page copy in `src/content/pages.ts`.
- Add real images, and replace `public/og-default.png` if you want different branding.
- Run `npm run typecheck` and `npm run build`.
