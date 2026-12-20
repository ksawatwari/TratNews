/**
 * Query layer — หน้าเว็บทุกหน้าเรียกข้อมูลผ่านไฟล์นี้เท่านั้น (ไม่อ่านไฟล์เอง)
 * ทุกฟังก์ชันคืนเฉพาะข่าวที่ "เผยแพร่แล้ว" เสมอ
 */
import { repository, type ContentSnapshot } from "./repository";
import type { Article, ArticleType, Author, Category, District, Tag } from "./schema";

let cache: ContentSnapshot | null = null;
function snap(): ContentSnapshot {
  // ใน dev โหลดใหม่ทุกครั้งเพื่อให้แก้ไฟล์แล้วเห็นผลทันที, ตอน build โหลดครั้งเดียว
  if (process.env.NODE_ENV === "development") return repository.load();
  return (cache ??= repository.load());
}

export const PAGE_SIZE = 12;

const byNewest = (a: Article, b: Article) => b.publishedAt.localeCompare(a.publishedAt);

function isVisible(a: Article, now: number): boolean {
  if (process.env.SHOW_DRAFTS === "1" && process.env.NODE_ENV !== "production") return true;
  return (a.status === "published" || a.status === "scheduled") && Date.parse(a.publishedAt) <= now;
}

/** ข่าวที่เผยแพร่แล้ว เรียงใหม่→เก่า */
export function allArticles(): Article[] {
  const now = Date.now();
  return snap().articles.filter((a) => isVisible(a, now)).sort(byNewest);
}

/** ข่าวที่ถูกเก็บถาวร (archived) ยังเปิดอ่านได้ด้วยลิงก์ แต่ไม่ขึ้นในรายการ */
export function allArticlesForRouting(): Article[] {
  const now = Date.now();
  return snap().articles.filter((a) => a.status === "archived" || isVisible(a, now));
}

export const getArticle = (slug: string) => allArticlesForRouting().find((a) => a.slug === slug);

export const categories = (): Category[] => snap().categories;
export const districts = (): District[] => snap().districts;
export const authors = (): Author[] => snap().authors;
export const tags = (): Tag[] => snap().tags;
export const navCategories = () => categories().filter((c) => c.showInNav);

export const getCategory = (slug: string) => categories().find((c) => c.slug === slug);
export const getDistrict = (slug: string) => districts().find((d) => d.slug === slug);
export const getAuthor = (slug: string) => authors().find((a) => a.slug === slug);
export const getTag = (slug: string) => tags().find((t) => t.slug === slug);
export const getPage = (slug: string) => snap().pages.find((p) => p.slug === slug);
export const allPages = () => snap().pages;

export const inCategory = (slug: string) => allArticles().filter((a) => a.category.slug === slug);
export const inDistrict = (slug: string) => allArticles().filter((a) => a.district?.slug === slug);
export const withTag = (slug: string) => allArticles().filter((a) => a.tags.some((t) => t.slug === slug));
export const byAuthor = (slug: string) => allArticles().filter((a) => a.authors.some((x) => x.slug === slug));
export const ofType = (type: ArticleType) => allArticles().filter((a) => a.type === type);

export const breaking = () => allArticles().filter((a) => a.breaking).slice(0, 4);

/** กลุ่มข่าวเด่นหน้าแรก: featured ก่อน (ตาม priority แล้วตามเวลา) */
export function featured(limit = 6): Article[] {
  return allArticles()
    .filter((a) => a.featured)
    .sort((a, b) => b.priority - a.priority || byNewest(a, b))
    .slice(0, limit);
}

export function paginate<T>(items: T[], page: number, size = PAGE_SIZE) {
  const totalPages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, page), totalPages);
  return { items: items.slice((current - 1) * size, current * size), page: current, totalPages, total: items.length };
}

/** ข่าวที่เกี่ยวข้อง: ใช้ที่บรรณาธิการเลือกก่อน ที่เหลือให้คะแนนจาก tag / หมวด / อำเภอ */
export function relatedTo(article: Article, limit = 3): Article[] {
  const all = allArticles().filter((a) => a.id !== article.id);
  const picked = article.related.flatMap((id) => all.find((a) => a.id === id) ?? []);
  if (picked.length >= limit) return picked.slice(0, limit);
  const score = (a: Article) =>
    (a.category.slug === article.category.slug ? 2 : 0) +
    (a.district && a.district.slug === article.district?.slug ? 1 : 0) +
    a.tags.filter((t) => article.tags.some((x) => x.slug === t.slug)).length * 3;
  const rest = all
    .filter((a) => !picked.some((p) => p.id === a.id))
    .map((a) => ({ a, s: score(a) }))
    .sort((x, y) => y.s - x.s || byNewest(x.a, y.a))
    .map((x) => x.a);
  return [...picked, ...rest].slice(0, limit);
}

/** รายการสำหรับหน้า tag/หมวด/อำเภอ ที่ใช้เมนูกรอง: นับจำนวนข่าวต่อหมวด */
export function countBy<T extends { slug: string }>(items: T[], pick: (a: Article) => string | undefined) {
  const all = allArticles();
  return items.map((i) => ({ item: i, count: all.filter((a) => pick(a) === i.slug).length }));
}
