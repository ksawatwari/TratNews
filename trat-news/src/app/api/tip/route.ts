import { TipForm } from "@/lib/forms";
import { forward, rateLimited } from "@/lib/forward";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited(`tip:${ip}`)) return Response.json({ ok: false, error: "rate_limited" }, { status: 429 });

  const parsed = TipForm.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ ok: false, error: "invalid", issues: parsed.error.issues.map((i) => i.message) }, { status: 400 });
  // honeypot ถูกกรอก = บอท: ตอบสำเร็จเงียบ ๆ แต่ไม่ส่งต่อ
  if (parsed.data.website) return Response.json({ ok: true });

  const { website: _omit, ...data } = parsed.data;
  void _omit;
  const result = await forward(process.env.TIP_WEBHOOK_URL, "tip", data);
  if (result === "ok") return Response.json({ ok: true });
  return Response.json({ ok: false, error: result }, { status: result === "not_configured" ? 503 : 502 });
}
