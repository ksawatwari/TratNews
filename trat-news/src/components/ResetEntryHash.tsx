"use client";

import { useEffect } from "react";

/**
 * ลิงก์ที่ถูกแชร์ต่อกันมักติด #tip / #subscribe มาด้วย (copy URL หลังกดเมนู)
 * ทำให้คนเปิดลิงก์จากข้างนอกแล้วถูกพาไปกลางหน้าแทนที่จะเห็นหัวเว็บ
 * → ถ้าเข้ามาจากภายนอก (LINE, Facebook, พิมพ์/วางลิงก์ ฯลฯ) ให้ตัด hash ทิ้งแล้วกลับขึ้นบนสุด
 * การกดเมนู "ส่งข่าว" ภายในเว็บยังทำงานปกติ เพราะเป็น client-side navigation ไม่ผ่านโหลดหน้าใหม่
 */
const ENTRY_HASHES = new Set(["#tip", "#subscribe"]);

export function ResetEntryHash() {
  useEffect(() => {
    if (!ENTRY_HASHES.has(window.location.hash)) return;
    let internal = false;
    try {
      internal = !!document.referrer && new URL(document.referrer).origin === window.location.origin;
    } catch {}
    if (internal) return;
    history.replaceState(null, "", window.location.pathname + window.location.search);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);
  return null;
}
