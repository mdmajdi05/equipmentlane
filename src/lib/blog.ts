import blogJson from "@/data/blog.json";

export type BlogSection = { h2: string; paragraphs: string[]; list?: string[] };
export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  relatedCategorySlugs: string[];
  sections: BlogSection[];
};

export const posts = (blogJson as BlogPost[]).slice().sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
export const getPost = (slug: string) => posts.find((p) => p.slug === slug);
export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
