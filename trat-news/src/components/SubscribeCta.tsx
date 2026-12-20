import Link from "next/link";
import { paths } from "@/lib/urls";

export function SubscribeCta() {
  return (
    <div className="flex flex-col items-start gap-2.5 bg-accent p-5 text-night">
      <h2 className="text-[21px] font-bold">รับข่าวด่วนจากตราด</h2>
      <p className="text-[15px]">สรุปข่าวสำคัญส่งถึงอีเมลของคุณ</p>
      <Link href={paths.subscribe} className="btn">สมัครรับข่าว</Link>
    </div>
  );
}
