/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig = {
  poweredByHeader: false,
  // ให้ไฟล์ข่าวและรูปถูกรวมไปกับฟังก์ชันบน Vercel (จำเป็นต่อ ISR / ข่าวตั้งเวลาเผยแพร่)
  outputFileTracingIncludes: { "/**": ["./content/**/*", "./public/images/**/*"] },
  images: {
    formats: ["image/avif", "image/webp"],
    // ถ้าอนาคตย้ายรูปไป CDN/Blob ให้เพิ่มโดเมนที่นี่
    remotePatterns: [],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default nextConfig;
