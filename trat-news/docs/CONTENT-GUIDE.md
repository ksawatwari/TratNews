# คู่มือบรรณาธิการ: เพิ่มข่าวใหม่

## วิธีที่ 1 — ผ่านเว็บ GitHub (ไม่ต้องลงโปรแกรม)
1. อัปโหลดรูปไปที่ `public/images/articles/` (แนะนำ .webp กว้าง 1280px ขึ้นไป)
2. ไปที่ `content/articles/ปี/เดือน/` → **Add file → Create new file** ตั้งชื่อ `<slug>.md`
3. คัดลอกโครงจาก `docs/article-template.md` กรอกให้ครบ
4. **Commit** → Vercel deploy ให้อัตโนมัติ (ถ้า schema ผิด build จะล้มและเว็บเก่ายังออนไลน์ ดู log ที่ Vercel/GitHub Actions)

## วิธีที่ 2 — ในเครื่อง
```bash
npm install
npm run new:article -- koh-chang-new-year-preparation   # สร้างไฟล์ + id ถัดไปให้
npm run validate                                          # ตรวจก่อน commit
npm run dev                                               # ดูตัวอย่าง http://localhost:3000
```

## เช็กลิสต์ก่อนเปลี่ยนเป็น `published`
- [ ] `title` / `summary` ตรวจข้อเท็จจริงแล้ว · [ ] `hero.alt` อธิบายภาพจริง · [ ] `credit` ระบุผู้ถ่าย/แหล่งภาพ
- [ ] `category` `district` `authors` ถูกต้อง · [ ] `publishedAt` มี `+07:00`
- [ ] ลบ `isSample: true` · [ ] ใส่ `sources` ถ้ามีแหล่งอ้างอิง

## แก้ข่าวที่เผยแพร่แล้ว
แก้เนื้อหา → ตั้ง `updatedAt` → เพิ่มรายการใน `corrections` (วันเวลา + สิ่งที่แก้) **ห้ามเปลี่ยน `id`** ถ้าเปลี่ยน slug ให้ตั้ง redirect ใน `next.config.mjs`

## เพิ่มหมวด / อำเภอ / ผู้เขียน / แท็ก
แก้ไฟล์ใน `content/taxonomy/` แล้ว commit (หมวดใหม่จะขึ้นเมนูและ sitemap เอง)

## ข่าวด่วน
ใส่ `breaking: true` (ขึ้นแถบส้มทุกหน้า) — **อย่าลืมเอาออกเมื่อหมดความด่วน**
