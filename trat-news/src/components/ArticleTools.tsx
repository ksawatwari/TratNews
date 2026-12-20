"use client";
import { useState } from "react";

/** ปุ่มปรับขนาดตัวอักษรของเนื้อข่าว */
export function FontSize() {
  const sizes = [{ v: 17, l: "เล็ก", s: 14 }, { v: 19, l: "ปกติ", s: 18 }, { v: 22, l: "ใหญ่", s: 22 }];
  const [cur, setCur] = useState(19);
  return (
    <div className="flex items-center gap-1.5 text-sm">
      <span>ขนาดตัวอักษร</span>
      {sizes.map((z) => (
        <button key={z.v} aria-label={`ตัวอักษร${z.l}`} aria-pressed={cur === z.v} style={{ fontSize: z.s }}
          onClick={() => { setCur(z.v); document.getElementById("article-body")?.style.setProperty("--body-size", `${z.v}px`); }}
          className={`size-10 rounded-sm border font-semibold ${cur === z.v ? "border-night bg-night text-white" : "border-line bg-paper"}`}>ก</button>
      ))}
    </div>
  );
}

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const cls = "btn !h-9 !px-4 !text-sm";
  return (
    <div className="flex max-w-[720px] flex-wrap items-center gap-2.5 border-t border-line pt-3.5">
      <b className="font-display">แชร์ข่าวนี้</b>
      <a className={cls} rel="noopener" target="_blank" href={`https://www.facebook.com/sharer/sharer.php?u=${u}`}>Facebook</a>
      <a className={cls} rel="noopener" target="_blank" href={`https://social-plugins.line.me/lineit/share?url=${u}`}>LINE</a>
      <a className={cls} rel="noopener" target="_blank" href={`https://twitter.com/intent/tweet?url=${u}&text=${encodeURIComponent(title)}`}>X</a>
      <button className={cls} onClick={async () => { try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {} }}>
        {copied ? "คัดลอกแล้ว" : "คัดลอกลิงก์"}
      </button>
    </div>
  );
}
