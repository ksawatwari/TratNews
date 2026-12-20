/** ข้อมูลโครงสร้างสำหรับ Google (schema.org) — ข้อมูลมาจากระบบเราเอง จึงปลอดภัยต่อการฝัง */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
