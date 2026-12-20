import Link from "next/link";
import type { ReactNode } from "react";
import type { Article } from "@/lib/content/schema";
import { paginate, PAGE_SIZE } from "@/lib/content/queries";
import { paths } from "@/lib/urls";
import { ArticleCard } from "./ArticleCard";
import { Pagination } from "./Pagination";

/** แปลง segment ของ [[...page]] เป็นเลขหน้า — คืน null ถ้ารูปแบบไม่ถูกต้อง (→ 404) */
export function parsePage(segments: string[] | undefined): number | null {
  if (!segments || segments.length === 0) return 1;
  if (segments.length > 1 || !/^\d+$/.test(segments[0]!)) return null;
  const n = Number(segments[0]);
  return n >= 2 ? n : null; // /1 ซ้ำกับหน้าแรกของรายการ → ไม่อนุญาต
}

/** สร้าง params ทุกหน้าของรายการ สำหรับ generateStaticParams */
export function pageParams(total: number) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return Array.from({ length: pages }, (_, i) => (i === 0 ? [] : [String(i + 1)]));
}

export function Listing({ title, description, crumbs, articles, page, href, aside }: {
  title: string; description?: string; crumbs: { label: string; href?: string }[];
  articles: Article[]; page: number; href: (p: number) => string; aside?: ReactNode;
}) {
  const p = paginate(articles, page);
  return (
    <main className="wrap pt-8 pb-14">
      <nav aria-label="เส้นทาง" className="mb-3.5 flex flex-wrap gap-x-2.5 text-sm text-mute">
        <Link href={paths.home} className="hover:text-brand">หน้าแรก</Link>
        {crumbs.map((c) => <span key={c.label} className="contents"><span aria-hidden>/</span>{c.href ? <Link href={c.href} className="hover:text-brand">{c.label}</Link> : <span className="text-fg">{c.label}</span>}</span>)}
      </nav>
      <div className="mb-8 border-b-[3px] border-fg pb-4">
        <h1 className="flex items-center gap-3 text-[clamp(30px,5vw,46px)] leading-[1.35] font-bold"><i className="inline-block size-4 shrink-0 bg-accent" aria-hidden />{title}</h1>
        {description && <p className="mt-2 max-w-[760px] text-lg text-mute">{description}</p>}
        {aside}
      </div>
      {p.items.length === 0 ? (
        <div className="border border-line bg-soft p-8"><h2 className="text-xl font-bold">ยังไม่มีข่าวในหมวดนี้</h2><p className="mt-1 text-mute">กลับมาดูใหม่เร็ว ๆ นี้ หรือดูข่าวล่าสุดทั้งหมด</p><Link href={paths.latest()} className="btn mt-4">ข่าวล่าสุด</Link></div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">{p.items.map((a, i) => <ArticleCard key={a.id} a={a} priority={i < 3} />)}</div>
      )}
      <Pagination page={p.page} totalPages={p.totalPages} href={href} />
    </main>
  );
}
