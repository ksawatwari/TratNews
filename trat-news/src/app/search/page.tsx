import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { SearchClient } from "./SearchClient";

export const metadata = buildMetadata({ title: "ค้นหาข่าว", path: "/search", noindex: true });

export default function SearchPage() {
  return <main className="wrap pt-8 pb-14"><Suspense fallback={<p className="text-mute">กำลังโหลด…</p>}><SearchClient /></Suspense></main>;
}
