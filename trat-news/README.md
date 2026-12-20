# ตราด NEWS

เว็บข่าวท้องถิ่นจังหวัดตราด — **Next.js 16 + Tailwind CSS v4 + TypeScript** · เนื้อหาเป็นไฟล์ใน Git · deploy ด้วย GitHub + Vercel

## เริ่มใช้งาน
```bash
npm install
npm run dev        # http://localhost:3000
npm run validate   # ตรวจ schema เนื้อหาทั้งหมด
npm run build      # validate + build production
```

## Deploy (GitHub + Vercel)
1. push โฟลเดอร์นี้ขึ้น GitHub (ราก repo ต้องมี `package.json`)
2. Vercel → **Add New → Project** → เลือก repo → Framework Preset จะเป็น **Next.js** อัตโนมัติ → Deploy
3. ตั้ง Environment Variables ตาม `.env.example` (อย่างน้อย `NEXT_PUBLIC_SITE_URL`, `TIP_WEBHOOK_URL`, `SUBSCRIBE_WEBHOOK_URL`)
4. ทุกครั้งที่ push ขึ้น `main` Vercel จะ deploy ให้เอง

> ถ้าเคยอัปโหลดเวอร์ชัน static เดิมไว้ใน repo เดียวกัน: ลบไฟล์เก่า (`index.html`, `article.html`, `assets/`, `vercel.json`) และเปลี่ยน Framework Preset ใน Vercel (Settings → Build & Development) จาก "Other" เป็น "Next.js"

## เอกสาร
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — โครงสร้าง, Data Schema, ข้อจำกัด
- [`docs/CONTENT-GUIDE.md`](docs/CONTENT-GUIDE.md) — วิธีเพิ่ม/แก้ข่าว
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — แผนขยายเป็นเว็บข่าวขนาดใหญ่

ข้อความใน `[ ]` คือจุดที่ต้องใส่ข้อมูลจริง
