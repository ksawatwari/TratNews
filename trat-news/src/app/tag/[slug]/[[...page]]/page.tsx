import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { withTag, getTag, tags, paginate } from "@/lib/content/queries";
import { buildMetadata } from "@/lib/seo";
import { paths } from "@/lib/urls";
import { Listing, pageParams, parsePage } from "@/components/Listing";

export const revalidate = 300;
type Props = { params: Promise<{ slug: string; page?: string[] }> };

export function generateStaticParams() {
  return tags().flatMap((x) => pageParams(withTag(x.slug).length).map((page) => ({ slug: x.slug, page })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, page } = await params;
  const item = getTag(slug);
  const n = parsePage(page);
  if (!item || n === null) return {};
  const title = `#${item.name}`;
  return buildMetadata({ title: n > 1 ? `${title} หน้า ${n}` : title, description: `ข่าวที่เกี่ยวข้องกับ ${item.name}`, path: paths.tag(slug, n) });
}

export default async function Page({ params }: Props) {
  const { slug, page } = await params;
  const item = getTag(slug);
  const n = parsePage(page);
  if (!item || n === null) notFound();
  const all = withTag(slug);
  if (n > paginate(all, n).totalPages) notFound();
  const title = `#${item.name}`;
  return (
    <Listing title={title} description={`ข่าวที่เกี่ยวข้องกับ ${item.name}`} crumbs={[{ label: "แท็ก" }, { label: title }]} articles={all} page={n} href={(p) => paths.tag(slug, p)} />
  );
}
