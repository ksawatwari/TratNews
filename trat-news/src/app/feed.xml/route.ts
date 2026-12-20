import { allArticles } from "@/lib/content/queries";
import { absoluteUrl, site } from "@/lib/site";
import { paths } from "@/lib/urls";

export const revalidate = 600;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function GET() {
  const items = allArticles().slice(0, 30).map((a) => `
    <item>
      <title>${esc(a.title)}</title>
      <link>${absoluteUrl(paths.article(a.slug))}</link>
      <guid isPermaLink="false">${a.id}</guid>
      <pubDate>${new Date(a.publishedAt).toUTCString()}</pubDate>
      <category>${esc(a.category.name)}</category>
      <description>${esc(a.summary)}</description>
    </item>`).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>${esc(site.name)}</title>
  <link>${site.url}</link>
  <description>${esc(site.description)}</description>
  <language>${site.language}</language>${items}
</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
