import Link from "next/link";
import { site } from "@/lib/site";
import { paths } from "@/lib/urls";
import { breaking, navCategories } from "@/lib/content/queries";
import { NavLinks } from "./NavLinks";
import { TodayDate } from "./TodayDate";

export function Logo({ size = 34, light = false }: { size?: number; light?: boolean }) {
  return (
    <span className={`flex font-display leading-[1.35] font-bold ${light ? "text-white" : ""}`} style={{ fontSize: size }}>
      <span className="pr-2.5">ตราด</span>
      <b className="bg-accent px-3 tracking-wider text-night">NEWS</b>
    </span>
  );
}

export function Header() {
  const nav = [{ href: paths.latest(), label: "ข่าวล่าสุด" }, ...navCategories().map((c) => ({ href: paths.category(c.slug), label: c.name }))];
  const hot = breaking();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-accent focus:p-3 focus:text-night">ข้ามไปยังเนื้อหา</a>
      <div className="bg-night text-[13px] text-night-mute">
        <div className="wrap flex flex-wrap justify-between gap-x-6 gap-y-1 py-1.5">
          <TodayDate />
          <span className="flex flex-wrap gap-x-5 gap-y-1 text-white">
            <Link href={paths.tip}>ส่งข่าวถึงเรา</Link>
            <a href={site.social.facebook} rel="noopener">Facebook</a>
            <Link href={paths.page("about")}>ติดต่อกองบรรณาธิการ</Link>
          </span>
        </div>
      </div>
      <header className="wrap flex flex-wrap items-center justify-between gap-x-7 gap-y-3.5 py-4">
        <Link href={paths.home} aria-label={`${site.name} หน้าแรก`}><Logo /></Link>
        <form action="/search" role="search" className="flex flex-1 basis-[300px] justify-end gap-2.5">
          <label htmlFor="site-q" className="sr-only">ค้นหาข่าว</label>
          <input id="site-q" name="q" type="search" className="field max-w-[380px]" placeholder="ค้นหาข่าว เช่น ทุเรียน เกาะช้าง" />
          <button className="btn" type="submit">ค้นหา</button>
          <Link href={paths.tip} className="btn btn-accent hidden sm:inline-flex">ส่งข่าว</Link>
        </form>
      </header>
      <nav aria-label="หมวดข่าว" className="border-y-2 border-b border-t-fg border-b-line">
        <div className="wrap flex gap-x-6 overflow-x-auto [scrollbar-width:none]"><NavLinks items={nav} /></div>
      </nav>
      {hot.length > 0 && (
        <div className="bg-accent text-night">
          <div className="wrap flex flex-wrap items-center gap-x-3.5 gap-y-1.5 py-2 text-[15px]">
            <b className="bg-night px-3 font-display text-sm text-white">ข่าวด่วน</b>
            <span className="flex flex-wrap gap-x-2">
              {hot.map((a, i) => (
                <span key={a.id}>{i > 0 && <span aria-hidden className="pr-2">•</span>}<Link href={paths.article(a.slug)} className="hover:underline">{a.title}</Link></span>
              ))}
            </span>
          </div>
        </div>
      )}
    </>
  );
}
