import Image from "next/image";

/** รูปข่าวแบบเติมเต็มกรอบ — ใช้ภายในกล่องที่มี aspect-ratio และ position:relative */
export function Photo({ src, alt, sizes, priority, className = "" }: { src: string; alt: string; sizes: string; priority?: boolean; className?: string }) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={src.endsWith(".svg")}
      className={`object-cover transition-transform duration-500 group-hover:scale-105 ${className}`}
    />
  );
}
