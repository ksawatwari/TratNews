import { allArticles } from "@/lib/content/queries";

export const revalidate = 600;

export function GET() {
  const data = allArticles().filter((a) => !a.seo?.noindex).map((a) => ({
    slug: a.slug, title: a.title, summary: a.summary, category: a.category.name,
    district: a.district?.name ?? "", tags: a.tags.map((t) => t.name).join(" "), publishedAt: a.publishedAt,
  }));
  return Response.json(data, { headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" } });
}
