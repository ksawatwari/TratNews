import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { inDistrict, getDistrict, districts, paginate } from "@/lib/content/queries";
import { buildMetadata } from "@/lib/seo";
import { paths } from "@/lib/urls";
import { Listing, pageParams, parsePage } from "@/components/Listing";

export const revalidate = 300;
type Props = { params: Promise<{ slug: string; page?: string[] }> };

export function generateStaticParams() {
  return districts().flatMap((x) => pageParams(inDistrict(x.slug).length).map((page) => ({ slug: x.slug, page })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, page } = await params;
  const item = getDistrict(slug);
  const n = parsePage(page);
  if (!item || n === null) return {};
  const title = `ข่าว${item.name}`;
  return buildMetadata({ title: n > 1 ? `${title} หน้า ${n}` : title, description: `ข่าวจากอำเภอ${item.name} จังหวัด${item.province}`, path: paths.district(slug, n) });
}

export default async function Page({ params }: Props) {
  const { slug, page } = await params;
  const item = getDistrict(slug);
  const n = parsePage(page);
  if (!item || n === null) notFound();
  const all = inDistrict(slug);
  if (n > paginate(all, n).totalPages) notFound();
  const title = `ข่าว${item.name}`;
  return (
    <Listing title={title} description={`ข่าวจากอำเภอ${item.name} จังหวัด${item.province}`} crumbs={[{ label: "ข่าวตามอำเภอ" }, { label: title }]} articles={all} page={n} href={(p) => paths.district(slug, p)} />
  );
}
