"use client";
import { useState } from "react";
import { SubscribeForm as SubSchema } from "@/lib/forms";

export function SubscribeForm() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = SubSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) { setState("error"); setMessage(parsed.error.issues[0]?.message ?? "อีเมลไม่ถูกต้อง"); return; }
    setState("sending");
    try {
      const res = await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      if (res.ok) { setState("done"); return; }
      setState("error");
      setMessage(res.status === 503 ? "ระบบสมัครรับข่าวยังไม่เปิดใช้งาน" : res.status === 429 ? "ส่งบ่อยเกินไป กรุณารอสักครู่" : "สมัครไม่สำเร็จ กรุณาลองใหม่");
    } catch { setState("error"); setMessage("เชื่อมต่อไม่ได้ กรุณาลองใหม่"); }
  }

  if (state === "done") return <p role="status" className="font-display text-[19px] font-bold">สมัครเรียบร้อย เราจะส่งข่าวด่วนถึงคุณ</p>;
  return (
    <div>
      <form onSubmit={onSubmit} noValidate className="flex flex-wrap gap-2.5 xs:flex-nowrap">
        <label htmlFor="se" className="sr-only">อีเมล</label>
        <input id="se" name="email" type="email" autoComplete="email" placeholder="อีเมลของคุณ" className="field border-transparent focus:border-night" />
        <div aria-hidden className="absolute -left-[9999px]"><label>เว็บไซต์<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <button className="btn flex-1" disabled={state === "sending"}>{state === "sending" ? "กำลังส่ง…" : "สมัครรับข่าว"}</button>
      </form>
      <p role="alert" className="mt-1.5 text-sm font-semibold">{state === "error" ? message : ""}</p>
    </div>
  );
}
