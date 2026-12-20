import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allArticles, paginate } from "@/lib/content/queries";
import { buildMetadata } from "@/lib/seo";
import { paths } from "@/lib/urls";
import { Listing, pageParams, parsePage } from "@/components/Listing";

export const revalidate = 300;
type Props = { params: Promise<{ page?: string[] }> };

export function generateStaticParams() { return pageParams(allArticles().length).map((page) => ({ page })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = parsePage((await params).page) ?? 1;
  return buildMetadata({ title: n > 1 ? `ข่าวล่าสุด หน้า ${n}` : "ข่าวล่าสุด", description: "ข่าวล่าสุดทั้งหมดจากจังหวัดตราด", path: paths.latest(n) });
}

export default async function Page({ params }: Props) {
  const n = parsePage((await params).page);
  if (n === null) notFound();
  const all = allArticles();
  if (n > paginate(all, n).totalPages) notFound();
  return <Listing title="ข่าวล่าสุด" description="ข่าวล่าสุดทั้งหมดจากจังหวัดตราด" crumbs={[{ label: "ข่าวล่าสุด" }]} articles={all} page={n} href={paths.latest} />;
}
