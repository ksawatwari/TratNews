import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allArticlesForRouting, allArticles, getArticle, relatedTo } from "@/lib/content/queries";
import { buildMetadata } from "@/lib/seo";
import { absoluteUrl, site } from "@/lib/site";
import { formatDateTime } from "@/lib/format";
import { paths } from "@/lib/urls";
import { ArticleCard, ArticleRow } from "@/components/ArticleCard";
import { FontSize, ShareButtons } from "@/components/ArticleTools";
import { JsonLd } from "@/components/JsonLd";
import { Photo } from "@/components/Photo";
import { SectionHeading } from "@/components/SectionHeading";
import { SubscribeCta } from "@/components/SubscribeCta";
import type { Article } from "@/lib/content/schema";

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() { return allArticlesForRouting().map((a) => ({ slug: a.slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = getArticle((await params).slug);
  if (!a) return {};
  return buildMetadata({
    title: a.seo?.title ?? a.title, description: a.seo?.description ?? a.summary, path: paths.article(a.slug),
    image: a.hero.src.endsWith(".svg") ? undefined : a.hero.src, type: "article", noindex: a.seo?.noindex,
    publishedTime: a.publishedAt, modifiedTime: a.updatedAt ?? a.publishedAt,
  });
}

function Video({ a }: { a: Article }) {
  const v = a.video;
  if (!v) return null;
  if (v.provider === "youtube") {
    return (
      <div className="relative mb-6 aspect-video max-w-[720px] bg-night">
        <iframe className="absolute inset-0 size-full" src={`https://www.youtube-nocookie.com/embed/${v.ref}`} title={a.title} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      </div>
    );
  }
  return <a href={v.ref} target="_blank" rel="noopener" className="btn btn-accent mb-6">ดูวิดีโอบน Facebook</a>;
}

export default async function ArticlePage({ params }: Props) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  const url = absoluteUrl(paths.article(a.slug));
  const latest = allArticles().filter((x) => x.id !== a.id).slice(0, 4);
  const related = relatedTo(a, 3);
  const ratio = a.heroSize ? `${a.heroSize.width} / ${a.heroSize.height}` : "16 / 9";

  return (
    <main>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "NewsArticle", headline: a.title, description: a.summary, inLanguage: site.language,
        image: a.hero.src.endsWith(".svg") ? undefined : [absoluteUrl(a.hero.src)], datePublished: a.publishedAt, dateModified: a.updatedAt ?? a.publishedAt,
        articleSection: a.category.name, keywords: a.tags.map((t) => t.name).join(", ") || undefined, mainEntityOfPage: url,
        author: a.authors.map((x) => ({ "@type": "Person", name: x.name, url: absoluteUrl(paths.author(x.slug)) })),
        publisher: { "@type": "NewsMediaOrganization", name: site.name, logo: { "@type": "ImageObject", url: absoluteUrl("/images/brand/favicon.svg") } },
      }} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [["หน้าแรก", "/"], [a.category.name, paths.category(a.category.slug)], [a.title, paths.article(a.slug)]].map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: absoluteUrl(p!) })),
      }} />

      <article className="wrap pt-8 pb-14">
        <nav aria-label="เส้นทาง" className="mb-3.5 flex flex-wrap gap-x-2.5 text-sm text-mute">
          <Link href="/" className="hover:text-brand">หน้าแรก</Link><span aria-hidden>/</span>
          <Link href={paths.category(a.category.slug)} className="hover:text-brand">{a.category.name}</Link>
          {a.district && <><span aria-hidden>/</span><Link href={paths.district(a.district.slug)} className="hover:text-brand">{a.district.name}</Link></>}
        </nav>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href={paths.category(a.category.slug)} className="chip">{a.category.name}</Link>
          <span className="text-sm text-mute">{a.district?.name ?? `จังหวัด${site.province}`} · {formatDateTime(a.publishedAt)} · อ่าน {a.readingMinutes} นาที</span>
        </div>
        <h1 className="my-3 max-w-[960px] text-[clamp(30px,5vw,46px)] leading-[1.4] font-bold">{a.title}</h1>
        {(a.subtitle ?? a.summary) && <p className="max-w-[800px] text-[clamp(17px,2.2vw,20px)] leading-[1.7] text-mute">{a.subtitle ?? a.summary}</p>}

        <div className="my-5 flex flex-wrap items-center justify-between gap-3 border-y border-line py-3 text-mute">
          <span>โดย {a.authors.map((x, i) => <span key={x.slug}>{i > 0 && ", "}<Link href={paths.author(x.slug)} className="font-semibold text-fg hover:text-brand">{x.name}</Link></span>)}
            {a.updatedAt && <> · อัปเดต {formatDateTime(a.updatedAt)}</>}</span>
          <FontSize />
        </div>

        <figure className="m-0">
          <div className="relative max-h-[640px] w-full overflow-hidden bg-line" style={{ aspectRatio: ratio }}>
            <Photo src={a.hero.src} alt={a.hero.alt} sizes="(min-width:1280px) 1240px, 100vw" priority className="!transition-none group-hover:!scale-100" />
          </div>
          {(a.hero.caption || a.hero.credit) && <figcaption className="pt-2 text-[13px] text-mute">{a.hero.caption}{a.hero.caption && a.hero.credit ? " · " : ""}{a.hero.credit && `ภาพ: ${a.hero.credit}`}</figcaption>}
        </figure>

        <div className="mt-8 grid items-start gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div>
            {a.isSample && <p className="mb-6 max-w-[720px] border-l-2 border-line pl-2.5 text-[13px] text-mute">ข่าวตัวอย่างสำหรับออกแบบ · ข้อความใน [ ] คือจุดที่ต้องใส่ข้อมูลจริง</p>}
            <Video a={a} />
            <div id="article-body" className="article-body" dangerouslySetInnerHTML={{ __html: a.bodyHtml }} />

            {a.corrections.length > 0 && (
              <aside className="my-6 max-w-[720px] border-l-4 border-accent bg-soft p-4">
                <h2 className="font-display font-bold">การแก้ไขข้อมูล</h2>
                <ul className="mt-1 space-y-1 text-[15px]">{a.corrections.map((c) => <li key={c.at}><b>{formatDateTime(c.at)}</b> — {c.note}</li>)}</ul>
              </aside>
            )}
            {a.sources.length > 0 && (
              <p className="mb-6 max-w-[720px] text-sm text-mute">แหล่งข้อมูล: {a.sources.map((s, i) => <span key={s.name}>{i > 0 && ", "}{s.url ? <a href={s.url} rel="noopener nofollow" className="underline">{s.name}</a> : s.name}</span>)}</p>
            )}
            {a.tags.length > 0 && (
              <ul className="mb-6 flex max-w-[720px] flex-wrap gap-2">{a.tags.map((t) => <li key={t.slug}><Link href={paths.tag(t.slug)} className="inline-block rounded-full border border-line px-3.5 py-1 text-sm font-semibold hover:border-accent hover:text-brand">#{t.name}</Link></li>)}</ul>
            )}
            <ShareButtons url={url} title={a.title} />
          </div>

          <aside className="flex flex-col gap-7">
            <div>
              <h2 className="border-b-[3px] border-fg pb-2 text-xl font-bold">ข่าวล่าสุด</h2>
              {latest.map((x) => <ArticleRow key={x.id} a={x} />)}
            </div>
            <SubscribeCta />
          </aside>
        </div>
      </article>

      {related.length > 0 && (
        <section className="bg-soft py-14"><div className="wrap">
          <SectionHeading title="ข่าวที่เกี่ยวข้อง" />
          <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">{related.map((x) => <ArticleCard key={x.id} a={x} />)}</div>
        </div></section>
      )}
    </main>
  );
}
