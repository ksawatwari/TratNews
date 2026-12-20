import Link from "next/link";
import { site } from "@/lib/site";
import { paths } from "@/lib/urls";
import { navCategories } from "@/lib/content/queries";
import { Logo } from "./Header";

export function Footer() {
  const col = "flex flex-col gap-1";
  const h = "mb-1.5 font-display text-[15px] font-semibold text-white";
  const a = "hover:text-accent";
  return (
    <footer className="mt-auto bg-night pt-9 pb-5 text-[15px] text-night-mute">
      <div className="wrap">
        <div className="flex flex-wrap items-start justify-between gap-x-14 gap-y-6">
          <div className="max-w-[300px]">
            <Link href={paths.home} className="mb-2 block"><Logo size={30} light /></Link>
            <p className="text-sm">ข่าวจากพื้นที่จังหวัด{site.province} โดยนักข่าวที่ลงพื้นที่เอง</p>
          </div>
          <div><p className={h}>หมวดข่าว</p><div className={col}>{navCategories().map((c) => <Link key={c.slug} href={paths.category(c.slug)} className={a}>{c.name}</Link>)}</div></div>
          <div><p className={h}>ตราด NEWS</p><div className={col}>
            <Link href={paths.page("about")} className={a}>เกี่ยวกับเรา</Link>
            <Link href={paths.page("editorial-policy")} className={a}>นโยบายกองบรรณาธิการ</Link>
            <Link href={paths.page("privacy")} className={a}>นโยบายความเป็นส่วนตัว</Link>
          </div></div>
          <div><p className={h}>ติดต่อ</p><div className={col}>
            <Link href={paths.tip} className={a}>ส่งข่าวถึงเรา</Link>
            <a href="/feed.xml" className={a}>RSS</a>
            <a href={site.social.facebook} rel="noopener" className={a}>Facebook</a>
          </div></div>
        </div>
        <div className="mt-6 flex flex-wrap justify-between gap-x-6 gap-y-1.5 border-t border-[#3a3835] pt-3.5 text-[13px]">
          <span>© {new Date().getFullYear() + 543} {site.name} สงวนลิขสิทธิ์</span>
          {site.sampleContent && <span>ข่าวและภาพในเว็บนี้เป็นเนื้อหาตัวอย่างเพื่อการออกแบบ</span>}
        </div>
      </div>
    </footer>
  );
}
