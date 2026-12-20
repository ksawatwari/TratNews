import { z } from "zod";

/** schema ของฟอร์มรับข้อมูลจากผู้อ่าน — ใช้ร่วมกันทั้งฝั่งหน้าเว็บและ API */
export const TipForm = z.object({
  name: z.string().trim().max(100).optional().default(""),
  contact: z.string().trim().min(3, "กรุณากรอกเบอร์โทรหรือ LINE ID").max(100),
  type: z.enum(["ข่าวด่วน", "ข่าวท้องถิ่น", "ท่องเที่ยว", "ชายแดน", "อื่น ๆ"]),
  detail: z.string().trim().min(10, "กรุณาบอกรายละเอียดอย่างน้อย 10 ตัวอักษร").max(4000),
  /** honeypot: คนจริงมองไม่เห็นช่องนี้ ถ้ามีค่า = บอท */
  website: z.string().max(0).optional().default(""),
});
export type TipFormInput = z.input<typeof TipForm>;

export const SubscribeForm = z.object({
  email: z.email("กรุณากรอกอีเมลให้ถูกต้อง เช่น name@example.com").max(200),
  website: z.string().max(0).optional().default(""),
});
export type SubscribeFormInput = z.input<typeof SubscribeForm>;
