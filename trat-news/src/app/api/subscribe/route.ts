import { SubscribeForm } from "@/lib/forms";
import { forward, rateLimited } from "@/lib/forward";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited(`sub:${ip}`)) return Response.json({ ok: false, error: "rate_limited" }, { status: 429 });

  const parsed = SubscribeForm.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ ok: false, error: "invalid", issues: parsed.error.issues.map((i) => i.message) }, { status: 400 });
  if (parsed.data.website) return Response.json({ ok: true });

  const result = await forward(process.env.SUBSCRIBE_WEBHOOK_URL, "subscribe", { email: parsed.data.email });
  if (result === "ok") return Response.json({ ok: true });
  return Response.json({ ok: false, error: result }, { status: result === "not_configured" ? 503 : 502 });
}
