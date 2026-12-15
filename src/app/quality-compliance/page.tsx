import { StaticPage } from "@/components/StaticPage";
import { PAGES } from "@/content/pages";
import { buildMetadata } from "@/lib/seo";

const page = PAGES.quality;
export const metadata = buildMetadata({ title: page.metaTitle, description: page.metaDescription, path: page.path });
export default function Page() { return <StaticPage page={page} />; }
