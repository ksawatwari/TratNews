"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLinks({ items }: { items: { href: string; label: string }[] }) {
  const pathname = usePathname();
  return (
    <>
      {items.map((i) => {
        const on = i.href === "/latest" ? pathname === "/latest" || pathname.startsWith("/latest/") : pathname === i.href || pathname.startsWith(i.href + "/");
        return (
          <Link key={i.href} href={i.href} aria-current={on ? "page" : undefined}
            className={`border-b-4 px-0.5 py-3 text-[15px] font-semibold whitespace-nowrap font-display hover:text-brand ${on ? "border-accent" : "border-transparent"}`}>
            {i.label}
          </Link>
        );
      })}
    </>
  );
}
