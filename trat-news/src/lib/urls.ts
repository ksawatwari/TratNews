/** เส้นทาง URL ทั้งหมดของเว็บอยู่ที่นี่ — ห้ามเขียน path ตายตัวในคอมโพเนนต์ */
export const paths = {
  home: "/",
  latest: (page = 1) => (page > 1 ? `/latest/${page}` : "/latest"),
  article: (slug: string) => `/news/${slug}`,
  category: (slug: string, page = 1) => (page > 1 ? `/category/${slug}/${page}` : `/category/${slug}`),
  district: (slug: string, page = 1) => (page > 1 ? `/district/${slug}/${page}` : `/district/${slug}`),
  tag: (slug: string, page = 1) => (page > 1 ? `/tag/${slug}/${page}` : `/tag/${slug}`),
  author: (slug: string, page = 1) => (page > 1 ? `/author/${slug}/${page}` : `/author/${slug}`),
  search: (q?: string) => (q ? `/search?q=${encodeURIComponent(q)}` : "/search"),
  page: (slug: string) => `/${slug}`,
  tip: "/#tip",
  subscribe: "/#subscribe",
} as const;
