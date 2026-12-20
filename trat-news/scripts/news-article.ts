/**
 * npm run new:article -- koh-chang-new-year-preparation
 * สร้างไฟล์ข่าวเปล่า (status: draft) ในโฟลเดอร์ปี/เดือนที่ถูกต้อง พร้อมรหัส id ถัดไป
 */
import fs from "node:fs";
import path from "node:path";
import { FileContentRepository } from "../src/lib/content/repository";

const slug = process.argv[2];
if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error("ใช้: npm run new:article -- <slug>   (slug ใช้ a-z 0-9 และ - เท่านั้น)");
  process.exit(1);
}
const { articles } = new FileContentRepository().load();
const year = new Date().getFullYear();
const nums = articles.filter((a) => a.id.startsWith(`TN-${year}-`)).map((a) => Number(a.id.slice(-6)));
const id = `TN-${year}-${String(Math.max(0, ...nums) + 1).padStart(6, "0")}`;
const now = new Date();
const mm = String(now.getMonth() + 1).padStart(2, "0");
const dir = path.join("content", "articles", String(year), mm);
fs.mkdirSync(dir, { recursive: true });
const file = path.join(dir, `${slug}.md`);
if (fs.existsSync(file)) { console.error("มีไฟล์นี้แล้ว: " + file); process.exit(1); }
const iso = now.toISOString().slice(0, 19) + "+00:00";
fs.writeFileSync(file, `---
id: "${id}"
slug: ${slug}
type: news            # news | feature | video | gallery
status: draft         # draft → published เมื่อพร้อมเผยแพร่
title: ""
summary: ""
category: local       # ดู content/taxonomy/categories.json
district: mueang-trat # ลบบรรทัดนี้ถ้าเป็นข่าวระดับจังหวัด
tags: []
authors: [editorial-desk]
publishedAt: "${iso}" # ใส่ +07:00 ให้ตรงเวลาไทย
hero:
  src: /images/articles/xxx.webp
  alt: ""
  credit: ""
---

เนื้อข่าว (Markdown)
`);
console.log(`สร้างแล้ว: ${file}  (id ${id})`);
