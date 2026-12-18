import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { QuoteMenu } from "@/components/QuoteMenu";
import { ChatWidget } from "@/components/ChatWidget";
import { JsonLd } from "@/components/JsonLd";
import { organizationLd, websiteLd } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { categories } from "@/lib/products";
import { IBM_Plex_Mono, Manrope } from "next/font/google";
import { GoogleTagManager } from "@next/third-parties/google";
import Script from "next/script";

const sans = Manrope({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

const display = Sora({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} | Aviation Spare Parts by Quotation`, template: `%s | ${SITE.name}` },
  description: "Request quotes for aircraft and engine spare parts. Submit a part number and quantity and our sales team responds with availability and terms.",
  verification: {
    google: "tWYAob5zFnfvyiON_H-tcuy7UUz0pAmo2wmew6jsqBA",
    other: { "msvalidate.01": "49F1D9786DD0EE7E989DEA3F617D7A53" }
  },
};

export const viewport: Viewport = { themeColor: "#142D4E", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const navCategories = categories.map((c) => ({ slug: c.slug, name: c.name }));
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${mono.variable}`}>
      <GoogleTagManager gtmId="GTM-5RJF58VW" />
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-white focus:p-3">
          Skip to content
        </a>
        <Providers>
          <Navbar categories={navCategories} />
          <main id="main">{children}</main>
          <Footer categories={navCategories} />
          <QuoteMenu />
          <ChatWidget categories={categories.map((c) => ({ slug: c.slug, name: c.name, short: c.short }))} />
        </Providers>
        <JsonLd data={[organizationLd(), websiteLd()]} />
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "zuz1l9avaa");
          `}
        </Script>
      </body>
    </html>
  );
}
