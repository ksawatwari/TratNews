"use client";
import { useEffect, useState } from "react";
import { formatLongDate } from "@/lib/format";

export function TodayDate() {
  const [text, setText] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setText(formatLongDate(new Date())), 0);
    return () => clearTimeout(t);
  }, []);
  return <span className="min-h-[1.5em]">{text}</span>;
}
