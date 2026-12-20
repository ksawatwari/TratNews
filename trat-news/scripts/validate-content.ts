/** npm run validate — ตรวจเนื้อหาทั้งหมดโดยไม่ต้อง build (ใช้ใน CI และก่อน commit) */
import { FileContentRepository } from "../src/lib/content/repository";

try {
  const s = new FileContentRepository().load();
  const byStatus = s.articles.reduce<Record<string, number>>((m, a) => ((m[a.status] = (m[a.status] ?? 0) + 1), m), {});
  console.log(`✓ เนื้อหาถูกต้อง — ข่าว ${s.articles.length} (${Object.entries(byStatus).map(([k, v]) => `${k}:${v}`).join(", ")}), หมวด ${s.categories.length}, อำเภอ ${s.districts.length}, ผู้เขียน ${s.authors.length}, แท็ก ${s.tags.length}, หน้า ${s.pages.length}`);
} catch (e) {
  console.error("✗ " + (e instanceof Error ? e.message : e));
  process.exit(1);
}
