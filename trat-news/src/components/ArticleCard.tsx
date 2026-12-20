import Link from "next/link";
import type { Article } from "@/lib/content/schema";
import { paths } from "@/lib/urls";
import { formatDuration } from "@/lib/format";
import { Photo } from "./Photo";
import { TimeAgo } from "./TimeAgo";

export function Meta({ a, className = "" }: { a: Article; className?: string }) {
  return (
    <span className={`text-sm text-mute ${className}`}>
      {a.district?.name ?? `จ.${"ตราด"}`} · <TimeAgo iso={a.publishedAt} />
    </span>
  );
}

function PlayBadge({ sec }: { sec?: number }) {
  return (
    <>
      <span aria-hidden className="absolute top-1/2 left-1/2 size-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent after:absolute after:top-1/2 after:left-1/2 after:ml-[-5px] after:-translate-y-1/2 after:border-y-[11px] after:border-l-[18px] after:border-y-transparent after:border-l-night" />
      {sec ? <span className="absolute right-2.5 bottom-2.5 bg-night px-2 text-[13px] text-white">{formatDuration(sec)}</span> : null}
    </>
  );
}

/** การ์ดมาตรฐาน: รูปบน ข้อความล่าง */
export function ArticleCard({ a, priority = false }: { a: Article; priority?: boolean }) {
  return (
    <Link href={paths.article(a.slug)} className="group flex flex-col border border-line bg-paper transition hover:-translate-y-0.5 hover:border-accent hover:shadow-lg motion-reduce:hover:translate-y-0">
      <div className="relative aspect-[16/10] overflow-hidden bg-line">
        <Photo src={a.hero.src} alt={a.hero.alt} sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" priority={priority} />
        <span className="chip absolute top-2.5 left-2.5 !bg-white">{a.category.name}</span>
        {a.type === "video" && <PlayBadge sec={a.video?.durationSec} />}
      </div>
      <div className="flex flex-col gap-2 p-4">
        <h3 className="title-link text-[19px] leading-[1.5] font-semibold">{a.title}</h3>
        <Meta a={a} />
      </div>
    </Link>
  );
}

/** แถวแนวนอนขนาดเล็ก: ใช้ในแถบข้าง / รายการแนะนำ / ผลค้นหา */
export function ArticleRow({ a, dark = false, thumb = false }: { a: Article; dark?: boolean; thumb?: boolean }) {
  return (
    <Link href={paths.article(a.slug)} className={`group flex items-start gap-3.5 border-b py-3.5 ${dark ? "border-[#3a3835]" : "border-line"}`}>
      {thumb && (
        <div className="relative aspect-video w-28 shrink-0 overflow-hidden bg-line sm:w-36">
          <Photo src={a.hero.src} alt="" sizes="144px" />
        </div>
      )}
      <div className="flex min-w-0 flex-col gap-0.5">
        <small className={`text-[13px] font-semibold ${dark ? "text-accent" : "text-brand"}`}>{a.category.name}{a.district ? ` · ${a.district.name}` : ""}</small>
        <span className="title-link font-display text-base leading-[1.55] font-semibold">{a.title}</span>
      </div>
    </Link>
  );
}

/** ข่าวเด่นขนาดใหญ่ */
export function ArticleFeature({ a, priority = false }: { a: Article; priority?: boolean }) {
  return (
    <Link href={paths.article(a.slug)} className="group flex flex-col gap-3.5">
      <div className="relative aspect-video overflow-hidden bg-line">
        <Photo src={a.hero.src} alt={a.hero.alt} sizes="(min-width:1024px) 60vw, 100vw" priority={priority} />
        {a.type === "video" && <PlayBadge sec={a.video?.durationSec} />}
      </div>
      <div className="flex items-center gap-2.5"><span className="chip">{a.category.name}</span><Meta a={a} /></div>
      <h3 className="title-link text-[clamp(26px,3.6vw,34px)] leading-[1.4] font-bold">{a.title}</h3>
      <p className="max-w-[680px] text-[17px] text-mute">{a.summary}</p>
    </Link>
  );
}
