import Link from "next/link";
import { navCategories } from "@/lib/content/queries";
import { paths } from "@/lib/urls";

export default function NotFound() {
  return (
    <main className="wrap py-20">
      <h1 className="text-[clamp(32px,6vw,56px)] leading-[1.3] font-bold">ไม่พบหน้าที่คุณต้องการ</h1>
      <p className="mt-2 max-w-xl text-lg text-mute">ลิงก์อาจผิดหรือข่าวถูกย้ายแล้ว ลองค้นหาข่าวหรือเลือกหมวดด้านล่าง</p>
      <form action="/search" role="search" className="my-6 flex max-w-xl gap-2.5"><label htmlFor="nf-q" className="sr-only">ค้นหาข่าว</label><input id="nf-q" name="q" className="field" placeholder="ค้นหาข่าว" /><button className="btn">ค้นหา</button></form>
      <div className="flex flex-wrap gap-2"><Link href={paths.home} className="btn btn-accent">กลับหน้าแรก</Link>{navCategories().map((c) => <Link key={c.slug} href={paths.category(c.slug)} className="btn btn-ghost !text-fg !border-line">{c.name}</Link>)}</div>
    </main>
  );
}
