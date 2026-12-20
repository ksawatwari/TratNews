/**
 * ส่งข้อมูลฟอร์มไปยังปลายทางที่ตั้งใน env (Formspree / Make / Zapier / n8n / Apps Script)
 * เราไม่เก็บข้อมูลผู้อ่านเองบนเซิร์ฟเวอร์ — เว็บนี้ไม่มีฐานข้อมูล
 */
const hits = new Map<string, number[]>();

/** rate limit แบบง่ายในหน่วยความจำ (ต่อ instance) — กันสแปมเบื้องต้น ไม่ใช่การป้องกันเต็มรูปแบบ */
export function rateLimited(key: string, max = 5, windowMs = 10 * 60_000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > max;
}

export type ForwardResult = "ok" | "not_configured" | "failed";

export async function forward(url: string | undefined, kind: string, payload: Record<string, unknown>): Promise<ForwardResult> {
  if (!url) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`[dev] ${kind}`, payload);
      return "ok";
    }
    return "not_configured";
  }
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ kind, receivedAt: new Date().toISOString(), ...payload }),
      signal: AbortSignal.timeout(8000),
    });
    return res.ok ? "ok" : "failed";
  } catch {
    return "failed";
  }
}
