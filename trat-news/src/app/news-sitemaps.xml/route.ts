import { allArticles } from "@/lib/content/queries";
import { absoluteUrl, site } from "@/lib/site";
import { paths } from "@/lib/urls";

/** Google News sitemap — ต้องมีเฉพาะข่าวที่เผยแพร่ภายใน 2 วันล่าสุด */
export const revalidate = 600;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function GET() {
  const cutoff = Date.now() - 2 * 86400_000;
  const urls = allArticles().filter((a) => Date.parse(a.publishedAt) >= cutoff && !a.seo?.noindex).map((a) => `
  <url>
    <loc>${absoluteUrl(paths.article(a.slug))}</loc>
    <news:news>
      <news:publication><news:name>${esc(site.name)}</news:name><news:language>${site.language}</news:language></news:publication>
      <news:publication_date>${a.publishedAt}</news:publication_date>
      <news:title>${esc(a.title)}</news:title>
    </news:news>
  </url>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${urls}
</urlset>`, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
