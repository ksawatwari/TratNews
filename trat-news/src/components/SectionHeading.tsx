import Link from "next/link";
import type { ReactNode } from "react";

export function SectionHeading({ title, href, linkText, note, dark = false, id }: { title: string; href?: string; linkText?: string; note?: ReactNode; dark?: boolean; id?: string }) {
  return (
    <div className={`mb-7 flex flex-wrap items-end justify-between gap-x-3 gap-y-2 border-b-[3px] pb-2 ${dark ? "border-accent" : "border-fg"}`}>
      <h2 id={id} className="flex items-center gap-3 text-[clamp(26px,4vw,34px)] leading-[1.4] font-bold">
        <i className="inline-block size-3.5 shrink-0 bg-accent" aria-hidden />{title}
      </h2>
      {href ? <Link href={href} className="text-sm font-semibold hover:text-brand">{linkText ?? "ดูทั้งหมด"} →</Link> : note ? <span className={`text-sm ${dark ? "text-night-mute" : "text-mute"}`}>{note}</span> : null}
    </div>
  );
}
