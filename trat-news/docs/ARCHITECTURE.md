# สถาปัตยกรรมและ Data Schema

## ภาพรวม
Next.js (App Router) + Tailwind CSS v4 + TypeScript — เนื้อหาเป็นไฟล์ใน Git, deploy อัตโนมัติผ่าน GitHub → Vercel ไม่ต้องใช้บริการอื่น

```
content/                      ← "ฐานข้อมูล" (แก้ผ่าน GitHub ได้เลย)
  taxonomy/                   ← หมวด · อำเภอ · ผู้เขียน · แท็ก (JSON)
  articles/YYYY/MM/<slug>.md  ← ข่าว: frontmatter (metadata) + เนื้อ Markdown
  pages/*.md                  ← หน้าคงที่ (เกี่ยวกับเรา, นโยบาย)
public/images/                ← รูปภาพ
src/lib/content/
  schema.ts                   ← Zod schema = แหล่งความจริงเดียว
  repository.ts               ← อ่าน+ตรวจไฟล์ (สลับเป็น CMS/DB ได้ที่นี่ที่เดียว)
  queries.ts                  ← ฟังก์ชันค้นข้อมูลที่หน้าเว็บใช้ (latest, byCategory, related …)
src/app/                      ← เส้นทาง (route) ทั้งหมด
src/components/               ← UI ที่ใช้ซ้ำ
scripts/                      ← validate-content, new-article
```

หลักการ: **หน้าเว็บไม่อ่านไฟล์เอง** → เรียก `queries.ts` เท่านั้น, **ไม่มี path ตายตัว** → ใช้ `urls.ts`, **ข้อมูลผิดรูปแบบ = build ล้ม** (เว็บเวอร์ชันเดิมยังออนไลน์)

## ความสัมพันธ์ของข้อมูล
```
Article ──category──▶ Category   (1 ข่าว : 1 หมวด)
        ──district──▶ District   (0..1; ไม่ใส่ = ข่าวระดับจังหวัด)
        ──authors───▶ Author     (1..n)
        ──tags──────▶ Tag        (0..8; ต้องมีใน tags.json ก่อน กันแท็กซ้ำความหมาย)
        ──related───▶ Article.id (0..6; ไม่ใส่ = ระบบคำนวณจาก tag/หมวด/อำเภอ)
```

## Article (frontmatter)
| field | ชนิด | หมายเหตุ |
|---|---|---|
| `id` | `TN-YYYY-NNNNNN` | รหัสถาวร ห้ามเปลี่ยน (แม้เปลี่ยน slug) |
| `slug` | a-z0-9- | ต้องตรงกับชื่อไฟล์; URL = `/news/<slug>` |
| `type` | news · feature · video · gallery | `video` ต้องมี `video` |
| `status` | draft · scheduled · published · archived | แสดงเฉพาะ published/scheduled ที่ถึงเวลาแล้ว |
| `title` `subtitle` `summary` | text | summary ใช้เป็น meta description + RSS |
| `category` `district` `tags` `authors` | slug | ตรวจอ้างอิงตอน build |
| `publishedAt` `updatedAt` | ISO 8601 + timezone | `2026-12-20T09:30:00+07:00` |
| `hero` | {src, alt, caption?, credit?} | alt บังคับ; ขนาดภาพอ่านจากไฟล์อัตโนมัติ |
| `video` | {provider, ref, durationSec?} | youtube (videoId) / facebook (URL) |
| `featured` `breaking` `priority` | bool, bool, 0–100 | คุมหน้าแรก/แถบข่าวด่วน |
| `sources` `corrections` | list | แหล่งข้อมูล / บันทึกการแก้ไข (แสดงท้ายข่าว) |
| `seo` | {title?, description?, noindex?} | override เมื่อจำเป็น |
| `isSample` | bool | ป้ายข่าวตัวอย่าง — ลบเมื่อเป็นข่าวจริง |

**ตั้งเวลาเผยแพร่:** ตั้ง `status: published` + `publishedAt` ในอนาคต หน้าต่าง ๆ ปรับตัวเองภายใน ~5 นาทีหลังถึงเวลา (ISR `revalidate = 300`) ไม่ต้อง deploy ซ้ำ

## URL
`/` · `/latest[/2]` · `/news/<slug>` · `/category/<slug>[/2]` · `/district/<slug>[/2]` · `/tag/<slug>[/2]` · `/author/<slug>[/2]` · `/search?q=` · `/about` `/privacy` `/editorial-policy` · `/feed.xml` · `/sitemap.xml` · `/news-sitemap.xml` (Google News)

## SEO ที่ติดตั้งแล้ว
canonical, Open Graph/Twitter, JSON-LD (NewsArticle, BreadcrumbList, NewsMediaOrganization, WebSite+SearchAction), sitemap, news-sitemap, RSS, robots

## ข้อจำกัดที่ต้องรู้ (ตอบตรง ๆ)
- **ข่าวเป็นไฟล์ใน Git** ทำงานดีถึงหลักพัน ข่าว (build ยังเร็ว) แต่ **ไม่เหมาะกับนักข่าวหลายคนที่ไม่ใช้ GitHub** และไม่เหมาะเมื่อมีข่าวหลายหมื่นชิ้น → ดู `ROADMAP.md`
- **ยังไม่มียอดอ่าน** (เว็บ static ไม่มีฐานข้อมูล) จึงไม่มี "อ่านมากที่สุด" — ใช้ "บรรณาธิการแนะนำ" แทน จนกว่าจะต่อ analytics
- ฟอร์มส่งข่าว/สมัครอีเมล **ส่งต่อไปยังบริการภายนอกผ่าน webhook** (ตั้ง `TIP_WEBHOOK_URL`, `SUBSCRIBE_WEBHOOK_URL`) ถ้าไม่ตั้ง บน production จะแจ้งผู้ใช้ว่ายังไม่เปิดรับ (ไม่หลอกว่าส่งแล้ว)
- เนื้อข่าว Markdown ถูกแปลงเป็น HTML โดยไม่ sanitize เพราะมาจากทีมงานผ่าน Git — **ถ้าวันหน้าเปิดให้บุคคลภายนอกเขียนเนื้อหา ต้องเพิ่ม sanitize ก่อน**
