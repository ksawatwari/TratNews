import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { byAuthor, getAuthor, authors, paginate } from "@/lib/content/queries";
import { buildMetadata } from "@/lib/seo";
import { paths } from "@/lib/urls";
import { Listing, pageParams, parsePage } from "@/components/Listing";

export const revalidate = 300;
type Props = { params: Promise<{ slug: string; page?: string[] }> };

export function generateStaticParams() {
  return authors().flatMap((x) => pageParams(byAuthor(x.slug).length).map((page) => ({ slug: x.slug, page })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, page } = await params;
  const item = getAuthor(slug);
  const n = parsePage(page);
  if (!item || n === null) return {};
  const title = item.name;
  return buildMetadata({ title: n > 1 ? `${title} หน้า ${n}` : title, description: item.bio || item.role, path: paths.author(slug, n) });
}

export default async function Page({ params }: Props) {
  const { slug, page } = await params;
  const item = getAuthor(slug);
  const n = parsePage(page);
  if (!item || n === null) notFound();
  const all = byAuthor(slug);
  if (n > paginate(all, n).totalPages) notFound();
  const title = item.name;
  return (
    <Listing title={title} description={item.bio || item.role} crumbs={[{ label: "ผู้เขียน" }, { label: title }]} articles={all} page={n} href={(p) => paths.author(slug, p)} />
  );
}
