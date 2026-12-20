import type { Metadata } from "next";
import { absoluteUrl, site } from "./site";

interface Opts {
  title?: string;
  description?: string;
  path: string;
  image?: string;
  type?: "website" | "article";
  noindex?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
}

/** สร้าง metadata มาตรฐาน (canonical + Open Graph + Twitter) ให้ทุกหน้า */
export function buildMetadata({ title, description = site.description, path, image, type = "website", noindex, publishedTime, modifiedTime }: Opts): Metadata {
  const img = absoluteUrl(image ?? site.defaultOgImage);
  const fullTitle = title ? `${title} — ${site.name}` : `${site.name} — ${site.tagline}`;
  return {
    title: title ?? { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type, locale: site.locale, siteName: site.name, title: fullTitle, description, url: absoluteUrl(path),
      images: [{ url: img }], ...(type === "article" ? { publishedTime, modifiedTime } : {}),
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [img] },
  };
}
