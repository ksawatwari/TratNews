"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { relativeTime } from "@/lib/format";

interface Item { slug: string; title: string; summary: string; category: string; district: string; tags: string; publishedAt: string }

/** ค้นหาฝั่งผู้อ่านจากดัชนี /search-index.json — พอเพียงจนถึงหลักพันข่าว; ถัดไปควรย้ายไป Pagefind/Algolia (ดู docs/ROADMAP.md) */
export function SearchClient() {
  const q = (useSearchParams().get("q") ?? "").trim();
  const [index, setIndex] = useState<Item[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    fetch("/search-index.json").then((r) => r.json()).then((d: Item[]) => live && setIndex(d)).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, []);

  const results = useMemo(() => {
    if (!index || !q) return [];
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    return index
      .map((it) => {
        const title = it.title.toLowerCase();
        const rest = `${it.summary} ${it.category} ${it.district} ${it.tags}`.toLowerCase();
        if (!terms.every((t) => title.includes(t) || rest.includes(t))) return null;
        return { it, score: terms.reduce((s, t) => s + (title.includes(t) ? 3 : 1), 0) };
      })
      .filter((x): x is { it: Item; score: number } => !!x)
      .sort((a, b) => b.score - a.score || b.it.publishedAt.localeCompare(a.it.publishedAt));
  }, [index, q]);

  return (
    <>
      <h1 className="mb-6 border-b-[3px] border-fg pb-3 text-[clamp(28px,4vw,40px)] font-bold">{q ? `ผลการค้นหา “${q}”` : "ค้นหาข่าว"}</h1>
      <form action="/search" role="search" className="mb-8 flex max-w-xl gap-2.5">
        <label htmlFor="sq" className="sr-only">คำค้น</label>
        <input id="sq" name="q" defaultValue={q} className="field" placeholder="พิมพ์คำที่ต้องการหา เช่น ทุเรียน" />
        <button className="btn">ค้นหา</button>
      </form>
      {failed ? <p role="alert" className="font-semibold text-[#b3261e]">โหลดข้อมูลค้นหาไม่สำเร็จ กรุณาลองใหม่อีกครั้ง</p>
        : !q ? <p className="text-mute">พิมพ์คำค้นด้านบน เช่น ชื่ออำเภอ หมวดข่าว หรือหัวข้อที่สนใจ</p>
        : !index ? <p className="text-mute">กำลังค้นหา…</p>
        : results.length === 0 ? <div className="border border-line bg-soft p-6"><h2 className="font-bold">ไม่พบข่าวที่ตรงกับ “{q}”</h2><p className="text-mute">ลองใช้คำที่สั้นลง หรือเปลี่ยนคำค้น หรือ <Link href="/latest" className="underline">ดูข่าวล่าสุดทั้งหมด</Link></p></div>
        : <>
          <p className="mb-2 text-sm text-mute" aria-live="polite">พบ {results.length} ข่าว</p>
          <ul>{results.map(({ it }) => (
            <li key={it.slug} className="border-b border-line py-4">
              <Link href={`/news/${it.slug}`} className="group block">
                <small className="text-[13px] font-semibold text-brand">{it.category}{it.district ? ` · ${it.district}` : ""}</small>
                <h2 className="font-display text-xl leading-[1.5] font-semibold group-hover:underline">{it.title}</h2>
                <p className="text-mute">{it.summary}</p>
                <span className="text-sm text-mute">{relativeTime(it.publishedAt)}</span>
              </Link>
            </li>))}</ul>
        </>}
    </>
  );
}
