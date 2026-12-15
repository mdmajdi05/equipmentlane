// Indexable, non-product pages. Used by the sitemap, HTML sitemap and navigation.
export const STATIC_ROUTES = [
  { path: "/", label: "Home", priority: 1 },
  { path: "/about-us", label: "About Us", priority: 0.7 },
  { path: "/categories", label: "Categories", priority: 0.9 },
  { path: "/brands", label: "Brands and Manufacturers", priority: 0.6 },
  { path: "/industries", label: "Industries We Serve", priority: 0.6 },
  { path: "/quality-compliance", label: "Quality and Compliance", priority: 0.6 },
  { path: "/blogs", label: "Blogs", priority: 0.6 },
  { path: "/faq", label: "FAQ", priority: 0.6 },
  { path: "/contact-us", label: "Contact Us", priority: 0.7 },
  { path: "/request-a-quote", label: "Request a Quote", priority: 0.9 },
  { path: "/html-sitemap", label: "Sitemap", priority: 0.2 },
] as const;
