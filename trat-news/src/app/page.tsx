import Link from "next/link";
import { allArticles, countBy, districts, featured, navCategories, ofType } from "@/lib/content/queries";
import { buildMetadata } from "@/lib/seo";
import { paths } from "@/lib/urls";
import { site } from "@/lib/site";
import { ArticleCard, ArticleFeature, ArticleRow, Meta } from "@/components/ArticleCard";
import { Photo } from "@/components/Photo";
import { SectionHeading } from "@/components/SectionHeading";
import { SubscribeForm } from "@/components/SubscribeForm";
import { TipForm } from "@/components/TipForm";

export const revalidate = 300;
export const metadata = buildMetadata({ path: "/" });

export default function Home() {
  const all = allArticles();
  const used = new Set<string>();
  const take = (list: typeof all, n: number) => { const out = list.filter((a) => !used.has(a.id)).slice(0, n); out.forEach((a) => used.add(a.id)); return out; };

  const news = all.filter((a) => a.type !== "video");
  const heroLead = take(featured(), 1)[0] ?? take(news, 1)[0];
  const spotlight = take(featured(), 1)[0] ?? take(news, 1)[0];
  const picks = take(featured(8).length > 1 ? featured(8) : news, 4);
  const trio = take(news, 3);
  const latest = take(news, 6);
  const videos = ofType("video").slice(0, 4);
  const areaCounts = countBy(districts(), (a) => a.district?.slug);

  return (
    <main>
      {/* ── Hero ── */}
      <section className="bg-night pt-14 pb-6 text-white">
        <div className="wrap">
          <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
            <div>
              <div className="flex items-center gap-2.5 text-sm text-night-mute"><i className="inline-block size-3.5 bg-accent" aria-hidden />สำนักข่าวอิสระ จังหวัด{site.province}</div>
              <h1 className="my-5 text-[clamp(40px,7vw,68px)] leading-[1.3] font-bold">ข่าวตราด<br /><em className="text-accent not-italic">เห็นจากในพื้นที่</em></h1>
              <p className="max-w-[500px] text-lg text-night-mute">ข่าวด่วน ข่าวท้องถิ่น ภาพข่าวและคลิปจากนักข่าวที่ลงพื้นที่เอง ตั้งแต่เมืองตราดไปจนถึงเกาะกูด</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={paths.latest()} className="btn btn-accent !h-[50px] !px-7 max-xs:flex-1">อ่านข่าวล่าสุด</Link>
                <Link href={paths.tip} className="btn btn-ghost !h-[50px] !px-7 max-xs:flex-1">ส่งข่าวให้เรา</Link>
              </div>
            </div>
            {heroLead && (
              <Link href={paths.article(heroLead.slug)} className="group flex flex-col bg-paper text-fg">
                <div className="relative aspect-[16/10] overflow-hidden bg-line"><Photo src={heroLead.hero.src} alt={heroLead.hero.alt} sizes="(min-width:1024px) 45vw, 100vw" priority /></div>
                <div className="flex flex-col gap-2.5 px-5 pt-5 pb-5.5">
                  <div className="flex items-center gap-2.5"><span className="chip">{heroLead.category.name}</span><Meta a={heroLead} /></div>
                  <h2 className="title-link text-[25px] leading-[1.45] font-bold">{heroLead.title}</h2>
                  <span className="font-semibold text-brand">อ่านข่าวนี้ →</span>
                </div>
              </Link>
            )}
          </div>
          <div className="mt-10 flex flex-wrap gap-x-4.5 gap-y-2 border-t border-[#3a3835] pt-4.5 font-display text-sm font-semibold text-[#b8b3ac]">
            <span className="text-white">{districts().length} อำเภอ</span>
            {districts().map((d) => <Link key={d.slug} href={paths.district(d.slug)} className="hover:text-accent"><b className="mr-4.5 text-accent" aria-hidden>●</b>{d.name}</Link>)}
          </div>
        </div>
      </section>

      {/* ── ข่าวเด่น ── */}
      <section className="py-14" aria-labelledby="h-top">
        <div className="wrap">
          <SectionHeading id="h-top" title="ข่าวเด่นวันนี้" href={paths.latest()} linkText="ดูข่าวทั้งหมด" />
          <div className="mb-9 grid gap-9 lg:grid-cols-[2fr_1fr]">
            {spotlight && <ArticleFeature a={spotlight} />}
            <div>
              <h3 className="border-b border-line pb-2.5 text-xl font-bold">บรรณาธิการแนะนำ</h3>
              {picks.map((a) => <ArticleRow key={a.id} a={a} />)}
            </div>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">{trio.map((a) => <ArticleCard key={a.id} a={a} />)}</div>
        </div>
      </section>

      {/* ── ข่าวล่าสุด ── */}
      <section className="bg-soft py-14" id="latest" aria-labelledby="h-latest">
        <div className="wrap">
          <SectionHeading id="h-latest" title="ข่าวล่าสุด" href={paths.latest()} linkText="ดูข่าวทั้งหมด" />
          <ul className="mb-6 flex flex-wrap gap-2" aria-label="เลือกหมวดข่าว">
            {navCategories().map((c) => <li key={c.slug}><Link href={paths.category(c.slug)} className="inline-block rounded-full border border-line bg-paper px-4 py-1.5 font-display text-sm font-semibold hover:border-accent hover:text-brand">{c.name}</Link></li>)}
          </ul>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">{latest.map((a) => <ArticleCard key={a.id} a={a} />)}</div>
          <div className="mt-8 text-center"><Link href={paths.latest(1)} className="btn !h-12 !px-9">ดูข่าวเพิ่มเติม</Link></div>
        </div>
      </section>

      {/* ── อำเภอ ── */}
      <section className="py-14" aria-labelledby="h-area">
        <div className="wrap">
          <SectionHeading id="h-area" title="ติดตามข่าวตามอำเภอ" note="เลือกอำเภอเพื่อดูข่าวในพื้นที่" />
          <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
            {areaCounts.map(({ item, count }) => (
              <Link key={item.slug} href={paths.district(item.slug)} className="group flex items-center justify-between gap-2 border border-line bg-paper px-4 py-3.5 font-display text-xl leading-[1.4] font-bold transition hover:-translate-y-0.5 hover:border-accent hover:shadow-md">
                <span>{item.name}<small className="block text-xs font-medium text-mute">{count} ข่าว</small></span>
                <i aria-hidden className="text-base text-accent not-italic opacity-40 transition group-hover:translate-x-0.5 group-hover:opacity-100">→</i>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── วิดีโอ ── */}
      {videos.length > 0 && (
        <section className="bg-night py-14 text-white" aria-labelledby="h-video">
          <div className="wrap">
            <SectionHeading id="h-video" dark title="วิดีโอและภาพข่าว" href={site.social.facebook} linkText="ดูทั้งหมดบน Facebook" />
            <div className="grid gap-9 lg:grid-cols-[2fr_1fr]">
              <div className="[&_*]:!text-white [&_span.chip]:!text-night"><ArticleFeature a={videos[0]!} /></div>
              <div>{videos.slice(1).map((a) => <ArticleRow key={a.id} a={a} dark thumb />)}</div>
            </div>
          </div>
        </section>
      )}

      {/* ── ส่งข่าว ── */}
      <section className="bg-soft py-14" id="tip" aria-labelledby="h-tip">
        <div className="wrap grid items-start gap-8 lg:grid-cols-[5fr_6fr]">
          <div>
            <div className="flex items-center gap-2.5 text-sm text-mute"><i className="inline-block size-3.5 bg-accent" aria-hidden />ส่งข่าวถึงกองบรรณาธิการ</div>
            <h2 id="h-tip" className="my-2.5 text-[clamp(28px,4vw,40px)] leading-[1.4] font-bold">เห็นเหตุการณ์ในตราด<br />ส่งภาพและข้อมูลมาได้เลย</h2>
            <p className="mb-3.5 text-[17px] text-mute">แจ้งเบาะแส ภาพ หรือคลิปจากพื้นที่ของคุณ ทีมข่าวจะตรวจสอบก่อนนำเสนอ</p>
            <ol className="max-w-[460px] border-t border-line">
              {["กรอกรายละเอียดและช่องทางติดต่อ", "ทีมข่าวตรวจสอบข้อเท็จจริงกับแหล่งข่าว", "เผยแพร่ทางเว็บไซต์และเพจ พร้อมติดต่อกลับหากต้องการข้อมูลเพิ่ม"].map((t, i) => (
                <li key={t} className="flex gap-3.5 border-b border-line py-3"><b className="w-6 shrink-0 font-display text-[22px] text-brand">{i + 1}</b><span>{t}</span></li>
              ))}
            </ol>
          </div>
          <TipForm />
        </div>
      </section>

      {/* ── สมัครรับข่าว ── */}
      <section className="bg-accent text-night" id="subscribe" aria-labelledby="h-sub">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-3.5 py-6">
          <div><h2 id="h-sub" className="text-2xl leading-[1.5] font-bold">รับข่าวด่วนจากตราดทางอีเมล</h2><p className="text-[15px]">สรุปข่าวสำคัญส่งถึงคุณ ยกเลิกได้ทุกเมื่อ · <Link href={paths.page("privacy")} className="underline">นโยบายความเป็นส่วนตัว</Link></p></div>
          <div className="max-w-[520px] flex-1 basis-[380px]"><SubscribeForm /></div>
        </div>
      </section>
    </main>
  );
}
