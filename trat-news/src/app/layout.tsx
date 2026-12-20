import type { Metadata, Viewport } from "next";
import "./globals.css";
import { site } from "@/lib/site";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { ResetEntryHash } from "@/components/ResetEntryHash";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — ${site.tagline}`, template: `%s — ${site.name}` },
  description: site.description,
  applicationName: site.name,
  alternates: { types: { "application/rss+xml": "/feed.xml" } },
  openGraph: { type: "website", locale: site.locale, siteName: site.name, images: [site.defaultOgImage] },
};
export const viewport: Viewport = { themeColor: "#0E0E0E", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={site.language}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- App Router: layout ใช้ได้ทุกหน้า */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anuphan:wght@500;600;700&family=IBM+Plex+Sans+Thai:wght@400;500;600&display=swap" />
      </head>
      <body className="flex min-h-dvh flex-col">
        <JsonLd data={{ "@context": "https://schema.org", "@type": "NewsMediaOrganization", name: site.name, url: site.url, logo: `${site.url}/images/brand/favicon.svg`, sameAs: [site.social.facebook] }} />
        <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: site.url, inLanguage: site.language, potentialAction: { "@type": "SearchAction", target: `${site.url}/search?q={search_term_string}`, "query-input": "required name=search_term_string" } }} />
        <ResetEntryHash />
        <Header />
        <div id="main" className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
