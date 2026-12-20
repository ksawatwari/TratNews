import Link from "next/link";

export function Pagination({ page, totalPages, href }: { page: number; totalPages: number; href: (p: number) => string }) {
  if (totalPages <= 1) return null;
  const nums = Array.from({ length: totalPages }, (_, i) => i + 1).filter((n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1);
  const cls = "inline-flex h-10 min-w-10 items-center justify-center border border-line px-3 font-display text-sm font-semibold hover:border-accent";
  return (
    <nav aria-label="เลือกหน้า" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && <Link href={href(page - 1)} rel="prev" className={cls}>← ก่อนหน้า</Link>}
      {nums.map((n, i) => (
        <span key={n} className="contents">
          {i > 0 && n - (nums[i - 1] ?? 0) > 1 && <span aria-hidden className="px-1 text-mute">…</span>}
          <Link href={href(n)} aria-current={n === page ? "page" : undefined} className={`${cls} ${n === page ? "!border-night !bg-night text-white" : ""}`}>{n}</Link>
        </span>
      ))}
      {page < totalPages && <Link href={href(page + 1)} rel="next" className={cls}>ถัดไป →</Link>}
    </nav>
  );
}
