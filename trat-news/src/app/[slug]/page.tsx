import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allPages, getPage } from "@/lib/content/queries";
import { buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return allPages().map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getPage((await params).slug);
  return p ? buildMetadata({ title: p.title, description: p.description, path: `/${p.slug}` }) : {};
}

export default async function StaticPage({ params }: Props) {
  const p = getPage((await params).slug);
  if (!p) notFound();
  return (
    <main className="wrap pt-10 pb-16">
      <h1 className="mb-1 border-b-[3px] border-fg pb-3 text-[clamp(30px,5vw,44px)] font-bold">{p.title}</h1>
      <p className="mt-2 mb-6 text-sm text-mute">ปรับปรุงล่าสุด {formatDate(p.updatedAt)}</p>
      <div className="static-page" dangerouslySetInnerHTML={{ __html: p.bodyHtml }} />
    </main>
  );
}
