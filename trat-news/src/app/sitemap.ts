import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";
import { allArticlesForRouting, allPages, categories, districts, tags } from "@/lib/content/queries";
import { paths } from "@/lib/urls";

export const revalidate = 600;

export default function sitemap(): MetadataRoute.Sitemap {
  const arts = allArticlesForRouting();
  const newest = arts[0]?.updatedAt ?? arts[0]?.publishedAt;
  return [
    { url: absoluteUrl("/"), lastModified: newest, changeFrequency: "hourly", priority: 1 },
    { url: absoluteUrl(paths.latest()), lastModified: newest, changeFrequency: "hourly", priority: 0.9 },
    ...categories().map((c) => ({ url: absoluteUrl(paths.category(c.slug)), changeFrequency: "daily" as const, priority: 0.7 })),
    ...districts().map((d) => ({ url: absoluteUrl(paths.district(d.slug)), changeFrequency: "daily" as const, priority: 0.6 })),
    ...tags().map((t) => ({ url: absoluteUrl(paths.tag(t.slug)), changeFrequency: "weekly" as const, priority: 0.4 })),
    ...allPages().map((p) => ({ url: absoluteUrl(paths.page(p.slug)), lastModified: p.updatedAt, changeFrequency: "yearly" as const, priority: 0.3 })),
    ...arts.map((a) => ({ url: absoluteUrl(paths.article(a.slug)), lastModified: a.updatedAt ?? a.publishedAt, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
