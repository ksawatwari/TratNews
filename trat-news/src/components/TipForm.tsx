"use client";
import { useState } from "react";
import { TipForm as TipSchema } from "@/lib/forms";

type State = "idle" | "sending" | "done" | "error";
const TYPES = ["ข่าวด่วน", "ข่าวท้องถิ่น", "ท่องเที่ยว", "ชายแดน", "อื่น ๆ"] as const;

export function TipForm() {
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const raw = Object.fromEntries(new FormData(e.currentTarget));
    const parsed = TipSchema.safeParse(raw);
    if (!parsed.success) { setState("error"); setMessage(parsed.error.issues[0]?.message ?? "กรุณากรอกข้อมูลให้ครบ"); return; }
    setState("sending"); setMessage("");
    try {
      const res = await fetch("/api/tip", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      if (res.ok) { setState("done"); return; }
      setState("error");
      setMessage(res.status === 503 ? "ระบบรับข่าวยังไม่เปิดใช้งาน กรุณาติดต่อกองบรรณาธิการทางช่องทางอื่น" : res.status === 429 ? "ส่งบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่" : "ส่งไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
    } catch { setState("error"); setMessage("เชื่อมต่อไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่"); }
  }

  if (state === "done") {
    return (
      <div role="status" className="flex flex-col items-start gap-3 border border-line bg-paper p-6">
        <h3 className="text-[26px] font-bold">ได้รับข่าวของคุณแล้ว</h3>
        <p className="text-mute">ทีมข่าวจะตรวจสอบและติดต่อกลับทางช่องทางที่ให้ไว้</p>
        <button className="btn" onClick={() => setState("idle")}>ส่งข่าวอีกเรื่อง</button>
      </div>
    );
  }
  const lab = "mb-1 block text-sm font-semibold";
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3.5 border border-line bg-paper p-6">
      <div><label htmlFor="tn" className={lab}>ชื่อ (ไม่บังคับ)</label><input id="tn" name="name" className="field" placeholder="ชื่อ-นามสกุล" autoComplete="name" /></div>
      <div><label htmlFor="tc" className={lab}>เบอร์โทรหรือ LINE ID</label><input id="tc" name="contact" className="field" placeholder="ใช้สำหรับติดต่อกลับเท่านั้น" /></div>
      <div><label htmlFor="tt" className={lab}>ประเภทข่าว</label>
        <select id="tt" name="type" className="field" defaultValue="ข่าวท้องถิ่น">{TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
      <div><label htmlFor="tx" className={lab}>รายละเอียดเหตุการณ์</label><textarea id="tx" name="detail" rows={4} className="field" placeholder="เกิดอะไรขึ้น ที่ไหน เมื่อไร" /></div>
      {/* honeypot — ซ่อนจากคนจริง */}
      <div aria-hidden className="absolute -left-[9999px]"><label>เว็บไซต์<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <p role="alert" className="min-h-0 text-sm font-semibold text-[#b3261e] dark:text-[#ff8a80]">{state === "error" ? message : ""}</p>
      <button className="btn btn-accent h-[46px] self-start px-7" disabled={state === "sending"}>{state === "sending" ? "กำลังส่ง…" : "ส่งข่าว"}</button>
    </form>
  );
}
