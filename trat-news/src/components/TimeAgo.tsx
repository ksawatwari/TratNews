"use client";
import { useEffect, useState } from "react";
import { formatDate, relativeTime } from "@/lib/format";

/** เวลาแบบ "2 ชั่วโมงที่แล้ว" — หน้าเว็บเป็น static จึงคำนวณฝั่งผู้อ่านเพื่อไม่ให้ค้างตามเวลา build */
export function TimeAgo({ iso, className }: { iso: string; className?: string }) {
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setLabel(relativeTime(iso));
    const first = setTimeout(tick, 0);
    const every = setInterval(tick, 60_000);
    return () => { clearTimeout(first); clearInterval(every); };
  }, [iso]);
  return <time dateTime={iso} className={className} suppressHydrationWarning>{label ?? formatDate(iso)}</time>;
}
