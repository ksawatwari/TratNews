import { site } from "./site";

const tz = site.timezone;
const dateFmt = new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "long", year: "numeric", timeZone: tz });
const dateTimeFmt = new Intl.DateTimeFormat("th-TH", {
  day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: tz,
});
const longDateFmt = new Intl.DateTimeFormat("th-TH", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: tz });

export const formatDate = (iso: string) => dateFmt.format(new Date(iso));
export const formatDateTime = (iso: string) => dateTimeFmt.format(new Date(iso)) + " น.";
export const formatLongDate = (d: Date) => longDateFmt.format(d);

export function formatDuration(sec: number) {
  const m = Math.floor(sec / 60);
  return `${m}:${String(sec % 60).padStart(2, "0")}`;
}

export function relativeTime(iso: string, now = Date.now()) {
  const mins = Math.floor((now - Date.parse(iso)) / 60000);
  if (mins < 1) return "เมื่อสักครู่";
  if (mins < 60) return `${mins} นาทีที่แล้ว`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} ชั่วโมงที่แล้ว`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "เมื่อวานนี้";
  if (days < 7) return `${days} วันที่แล้ว`;
  return formatDate(iso);
}
