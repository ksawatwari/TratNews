/**
 * Content Repository — ชั้นเดียวที่ "รู้" ว่าข้อมูลมาจากไหน
 * ตอนนี้อ่านจากไฟล์ใน /content (Git เป็นฐานข้อมูล)
 * อนาคตถ้าย้ายไป CMS/ฐานข้อมูล (Sanity, Payload, Supabase ฯลฯ)
 * ให้เขียน implementation ใหม่ของ interface นี้ แล้วหน้าเว็บทั้งหมดไม่ต้องแก้
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { imageSize } from "image-size";
import { z } from "zod";
import {
  ArticleFrontmatter,
  Author,
  Category,
  District,
  PageFrontmatter,
  Tag,
  type Article,
  type PageMeta,
} from "./schema";

export interface ContentSnapshot {
  categories: Category[];
  districts: District[];
  authors: Author[];
  tags: Tag[];
  /** ข่าวทั้งหมดทุกสถานะ (ยังไม่กรอง) */
  articles: Article[];
  pages: (PageMeta & { bodyHtml: string })[];
}

export interface ContentRepository {
  load(): ContentSnapshot;
}

const ROOT = process.cwd();
const CONTENT = path.join(ROOT, "content");
const PUBLIC = path.join(ROOT, "public");

class ContentError extends Error {
  constructor(public problems: string[]) {
    super(`เนื้อหาไม่ถูกต้อง ${problems.length} จุด:\n` + problems.map((p) => "  • " + p).join("\n"));
  }
}

function readJson<T>(rel: string, schema: z.ZodType<T>, problems: string[]): T[] {
  const file = path.join(CONTENT, rel);
  const parsed = z.array(schema).safeParse(JSON.parse(fs.readFileSync(file, "utf8")));
  if (!parsed.success) {
    for (const i of parsed.error.issues) problems.push(`${rel} [${i.path.join(".")}] ${i.message}`);
    return [];
  }
  return parsed.data;
}

function walk(dir: string, ext: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p, ext) : p.endsWith(ext) ? [p] : [];
  });
}

/** gray-matter แปลง YAML date ที่ไม่ใส่ quote เป็น Date — แปลงกลับเป็น string ก่อนตรวจ */
function normalizeDates(v: unknown): unknown {
  if (v instanceof Date) return v.toISOString();
  if (Array.isArray(v)) return v.map(normalizeDates);
  if (v && typeof v === "object") {
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, normalizeDates(x)]));
  }
  return v;
}

function unique<T>(items: T[], key: (t: T) => string, label: string, problems: string[]) {
  const seen = new Set<string>();
  for (const it of items) {
    const k = key(it);
    if (seen.has(k)) problems.push(`${label} ซ้ำ: ${k}`);
    seen.add(k);
  }
}

function measureHero(src: string): { width: number; height: number } | null {
  if (src.endsWith(".svg")) return null;
  const file = path.join(PUBLIC, src);
  if (!fs.existsSync(file)) return null;
  const { width, height } = imageSize(fs.readFileSync(file));
  return width && height ? { width, height } : null;
}

function readingMinutes(md: string) {
  // ภาษาไทยไม่มีช่องว่างคั่นคำ ประมาณจากจำนวนตัวอักษร (~900 ตัวอักษร/นาที)
  return Math.max(1, Math.round(md.replace(/\s+/g, "").length / 900));
}

export class FileContentRepository implements ContentRepository {
  load(): ContentSnapshot {
    const problems: string[] = [];

    const categories = readJson("taxonomy/categories.json", Category, problems);
    const districts = readJson("taxonomy/districts.json", District, problems);
    const authors = readJson("taxonomy/authors.json", Author, problems);
    const tags = readJson("taxonomy/tags.json", Tag, problems);
    unique(categories, (c) => c.slug, "category slug", problems);
    unique(districts, (d) => d.slug, "district slug", problems);
    unique(authors, (a) => a.slug, "author slug", problems);
    unique(tags, (t) => t.slug, "tag slug", problems);

    const catBy = new Map(categories.map((c) => [c.slug, c]));
    const disBy = new Map(districts.map((d) => [d.slug, d]));
    const autBy = new Map(authors.map((a) => [a.slug, a]));
    const tagBy = new Map(tags.map((t) => [t.slug, t]));

    const articles: Article[] = [];

    for (const file of walk(path.join(CONTENT, "articles"), ".md")) {
      const rel = path.relative(ROOT, file);
      const { data, content } = matter(fs.readFileSync(file, "utf8"));
      const res = ArticleFrontmatter.safeParse(normalizeDates(data));
      if (!res.success) {
        for (const i of res.error.issues) problems.push(`${rel} [${i.path.join(".") || "-"}] ${i.message}`);
        continue;
      }
      const m = res.data;

      const category = catBy.get(m.category);
      if (!category) problems.push(`${rel} category ไม่มีในระบบ: "${m.category}"`);
      const district = m.district ? disBy.get(m.district) : null;
      if (m.district && !district) problems.push(`${rel} district ไม่มีในระบบ: "${m.district}"`);
      const art = m.authors.map((s) => autBy.get(s) ?? (problems.push(`${rel} author ไม่มีในระบบ: "${s}"`), null));
      const tg = m.tags.map((s) => tagBy.get(s) ?? (problems.push(`${rel} tag ไม่มีในระบบ: "${s}" (เพิ่มใน content/taxonomy/tags.json ก่อน)`), null));
      if (!fs.existsSync(path.join(PUBLIC, m.hero.src))) problems.push(`${rel} ไม่พบไฟล์ภาพ: public${m.hero.src}`);

      // โครงสร้างโฟลเดอร์ต้องตรงกับวันที่เผยแพร่ (articles/YYYY/MM/) เพื่อให้หาไฟล์ง่ายเมื่อข่าวมีเป็นหมื่น
      const [y, mo] = m.publishedAt.slice(0, 7).split("-");
      if (!rel.split(path.sep).join("/").includes(`content/articles/${y}/${mo}/`)) {
        problems.push(`${rel} ควรอยู่ใน content/articles/${y}/${mo}/ ตามวันที่เผยแพร่`);
      }
      if (path.basename(file, ".md") !== m.slug) problems.push(`${rel} ชื่อไฟล์ต้องตรงกับ slug (${m.slug}.md)`);

      if (!category) continue;
      articles.push({
        ...m,
        category,
        district: district ?? null,
        tags: tg.filter((t): t is Tag => !!t),
        authors: art.filter((a): a is Author => !!a),
        body: content.trim(),
        bodyHtml: marked.parse(content.trim(), { async: false }) as string,
        readingMinutes: readingMinutes(content),
        heroSize: measureHero(m.hero.src),
        file: rel,
      });
    }

    unique(articles, (a) => a.id, "article id", problems);
    unique(articles, (a) => a.slug, "article slug", problems);
    const ids = new Set(articles.map((a) => a.id));
    for (const a of articles) for (const r of a.related) if (!ids.has(r)) problems.push(`${a.file} related ไม่พบข่าว id: ${r}`);

    const pages: ContentSnapshot["pages"] = [];
    for (const file of walk(path.join(CONTENT, "pages"), ".md")) {
      const rel = path.relative(ROOT, file);
      const { data, content } = matter(fs.readFileSync(file, "utf8"));
      const res = PageFrontmatter.safeParse(normalizeDates(data));
      if (!res.success) {
        for (const i of res.error.issues) problems.push(`${rel} [${i.path.join(".")}] ${i.message}`);
        continue;
      }
      pages.push({ ...res.data, bodyHtml: marked.parse(content.trim(), { async: false }) as string });
    }
    unique(pages, (p) => p.slug, "page slug", problems);

    if (problems.length) throw new ContentError(problems);
    return { categories: categories.sort((a, b) => a.order - b.order), districts, authors, tags, articles, pages };
  }
}

/** จุดสลับ implementation ในอนาคต */
export const repository: ContentRepository = new FileContentRepository();
