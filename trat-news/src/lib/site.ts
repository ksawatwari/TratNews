/** ค่าคงที่ระดับเว็บ — แก้ที่เดียว */
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const site = {
  name: "ตราด NEWS",
  nameEn: "Trat News",
  tagline: "ข่าวตราด เห็นจากในพื้นที่",
  description: "เว็บไซต์ข่าวท้องถิ่นจังหวัดตราด ข่าวด่วน ข่าวตามอำเภอ วิดีโอและภาพข่าว จากนักข่าวที่ลงพื้นที่เอง",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? (vercelHost ? `https://${vercelHost}` : "http://localhost:3000")).replace(/\/$/, ""),
  locale: "th_TH",
  language: "th",
  timezone: "Asia/Bangkok",
  province: "ตราด",
  social: { facebook: "https://www.facebook.com/" },
  /** true = ยังเป็นเว็บตัวอย่าง แสดงข้อความ "เนื้อหาตัวอย่าง" ที่ footer — ตั้งเป็น false เมื่อเปิดใช้จริง */
  sampleContent: true,
  defaultOgImage: "/images/brand/og-default.png",
} as const;

export const absoluteUrl = (path: string) => (path.startsWith("http") ? path : `${site.url}${path}`);
