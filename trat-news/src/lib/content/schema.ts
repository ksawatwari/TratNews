/**
 * Data Schema ของทั้งเว็บ — แหล่งความจริงเดียว (single source of truth)
 * ทุกไฟล์ใน /content ถูกตรวจด้วย schema นี้ตอน build ถ้าผิดรูปแบบ build จะล้มเหลว
 * (Vercel จะไม่ deploy เวอร์ชันที่ข้อมูลเสีย และเว็บเวอร์ชันก่อนหน้ายังออนไลน์ต่อ)
 */
import { z } from "zod";

/** slug: ตัวพิมพ์เล็ก ตัวเลข และขีด เท่านั้น — URL สั้น อ่านง่าย ไม่โดน percent-encode */
export const Slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug ใช้ได้เฉพาะ a-z 0-9 และ - (เช่น koh-chang-new-year)");

/** วันเวลาแบบ ISO 8601 ต้องมี timezone เสมอ เช่น 2026-12-20T09:30:00+07:00 */
export const IsoDateTime = z.iso.datetime({ offset: true });

/* ───────────────────────── Taxonomy ───────────────────────── */

export const Category = z.object({
  slug: Slug,
  name: z.string().min(1),
  nameEn: z.string().min(1),
  description: z.string().min(1),
  order: z.number().int().positive(),
  showInNav: z.boolean().default(true),
});

/** อำเภอ/พื้นที่ข่าว — ใส่ province ไว้เผื่อขยายไปจังหวัดอื่น */
export const District = z.object({
  slug: Slug,
  name: z.string().min(1),
  nameEn: z.string().min(1),
  province: z.string().min(1),
});

export const Author = z.object({
  slug: Slug,
  name: z.string().min(1),
  role: z.string().min(1),
  bio: z.string().default(""),
  avatar: z.string().startsWith("/").optional(),
  social: z
    .object({
      facebook: z.url().optional(),
      x: z.url().optional(),
      email: z.email().optional(),
    })
    .optional(),
});

export const Tag = z.object({ slug: Slug, name: z.string().min(1) });

/* ───────────────────────── Article ───────────────────────── */

export const ARTICLE_TYPES = ["news", "feature", "video", "gallery"] as const;
export const ARTICLE_STATUSES = ["draft", "scheduled", "published", "archived"] as const;

export const HeroImage = z.object({
  /** path ใต้ /public เช่น /images/articles/ferry.webp */
  src: z.string().startsWith("/images/"),
  alt: z.string().min(5, "alt ต้องอธิบายภาพ (อย่างน้อย 5 ตัวอักษร) เพื่อการเข้าถึงและ SEO"),
  caption: z.string().optional(),
  credit: z.string().optional(),
});

export const VideoRef = z.object({
  provider: z.enum(["youtube", "facebook"]),
  /** youtube: ใส่ videoId · facebook: ใส่ URL เต็มของวิดีโอ */
  ref: z.string().min(1),
  durationSec: z.number().int().positive().optional(),
});

export const SourceRef = z.object({ name: z.string().min(1), url: z.url().optional() });
export const Correction = z.object({ at: IsoDateTime, note: z.string().min(1) });

export const ArticleFrontmatter = z
  .object({
    /** รหัสถาวร ห้ามเปลี่ยน แม้แก้ slug — ใช้อ้างอิงข้ามระบบ (related, analytics, ฐานข้อมูลในอนาคต) */
    id: z.string().regex(/^TN-\d{4}-\d{6}$/, "id รูปแบบ TN-YYYY-NNNNNN เช่น TN-2026-000001"),
    slug: Slug.max(90),
    type: z.enum(ARTICLE_TYPES).default("news"),
    status: z.enum(ARTICLE_STATUSES).default("draft"),

    title: z.string().min(10).max(140),
    subtitle: z.string().max(200).optional(),
    summary: z.string().min(20).max(260),

    category: Slug,
    /** ไม่ใส่ = ข่าวระดับจังหวัด */
    district: Slug.optional(),
    tags: z.array(Slug).max(8).default([]),
    authors: z.array(Slug).min(1),

    publishedAt: IsoDateTime,
    updatedAt: IsoDateTime.optional(),

    hero: HeroImage,
    video: VideoRef.optional(),

    featured: z.boolean().default(false),
    breaking: z.boolean().default(false),
    /** ยิ่งมากยิ่งขึ้นก่อนในหน้าแรก (ภายในกลุ่มเดียวกัน) */
    priority: z.number().int().min(0).max(100).default(0),

    /** รหัสข่าวที่บรรณาธิการเลือกเป็น "ข่าวที่เกี่ยวข้อง" (ไม่ใส่ = ระบบคำนวณให้) */
    related: z.array(z.string()).max(6).default([]),
    sources: z.array(SourceRef).default([]),
    corrections: z.array(Correction).default([]),

    seo: z
      .object({
        title: z.string().max(70).optional(),
        description: z.string().max(170).optional(),
        noindex: z.boolean().default(false),
      })
      .optional(),

    /** ข่าวตัวอย่างสำหรับออกแบบ — จะมีป้ายบอกผู้อ่านชัดเจน ลบ field นี้เมื่อเป็นข่าวจริง */
    isSample: z.boolean().default(false),
  })
  .superRefine((a, ctx) => {
    if (a.type === "video" && !a.video) {
      ctx.addIssue({ code: "custom", path: ["video"], message: "ข่าว type: video ต้องมี field video" });
    }
    if (a.updatedAt && a.updatedAt < a.publishedAt) {
      ctx.addIssue({ code: "custom", path: ["updatedAt"], message: "updatedAt ต้องไม่เก่ากว่า publishedAt" });
    }
  });

/* ───────────────────────── Static pages ───────────────────────── */

export const PageFrontmatter = z.object({
  slug: Slug,
  title: z.string().min(2),
  description: z.string().min(10),
  updatedAt: IsoDateTime,
});

/* ───────────────────────── Types ───────────────────────── */

export type Category = z.infer<typeof Category>;
export type District = z.infer<typeof District>;
export type Author = z.infer<typeof Author>;
export type Tag = z.infer<typeof Tag>;
export type ArticleType = (typeof ARTICLE_TYPES)[number];
export type ArticleStatus = (typeof ARTICLE_STATUSES)[number];
export type ArticleMeta = z.infer<typeof ArticleFrontmatter>;
export type PageMeta = z.infer<typeof PageFrontmatter>;

/** ข่าวที่โหลดแล้ว: frontmatter + เนื้อหา + ข้อมูลที่ระบบคำนวณเพิ่ม + taxonomy ที่ resolve แล้ว */
export type Article = Omit<ArticleMeta, "category" | "district" | "tags" | "authors"> & {
  body: string;
  bodyHtml: string;
  readingMinutes: number;
  heroSize: { width: number; height: number } | null;
  category: Category;
  district: District | null;
  tags: Tag[];
  authors: Author[];
  /** path ของไฟล์ต้นทาง (ไว้ debug/แก้ไขผ่าน GitHub) */
  file: string;
};
