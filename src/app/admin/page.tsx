import type { Metadata } from "next";
import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { ImportSampleButton } from "@/components/admin/ImportSampleButton";
import { card } from "@/components/admin/ui";
import { Icon } from "@/components/Icon";
import { getContent } from "@/lib/content";
import { isBunnyUploadConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "ผู้ดูแลระบบ — Learn2earns.net", robots: { index: false } };

export default function AdminHome() {
  return (
    <AdminShell title="ภาพรวม">
      <Overview />
    </AdminShell>
  );
}

async function Overview() {
  const content = await getContent();
  const published = content.courses.filter((c) => c.published).length;
  const lessons = content.courses.reduce((n, c) => n + c.item.sections.reduce((m, s) => m + s.lessons.length, 0), 0);
  const withVideo = content.courses.reduce((n, c) => n + c.item.sections.reduce((m, s) => m + s.lessons.filter((l) => l.videoId).length, 0), 0);
  const stats = [
    { label: "หลักสูตรที่เปิดขาย", value: `${published} / ${content.courses.length}`, href: "/admin/courses", icon: "video_library" },
    { label: "บทเรียนที่มีคลิปแล้ว", value: `${withVideo} / ${lessons}`, href: "/admin/courses", icon: "movie" },
    { label: "ติวเตอร์", value: String(content.instructors.length), href: "/admin/instructors", icon: "groups" },
  ];

  return (
    <>
      {!content.fromDatabase && (
        <section className={`${card} border-primary`}>
          <h2 className="font-headline text-title-lg text-on-surface">เริ่มต้นใช้งาน</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            ตอนนี้หน้าเว็บยังแสดงหลักสูตรตัวอย่างที่อยู่ในโค้ด กดปุ่มด้านล่างครั้งเดียวเพื่อคัดลอกเข้าฐานข้อมูล แล้วแก้ไข เพิ่ม หรือลบได้จากหน้านี้
          </p>
          <ImportSampleButton />
        </section>
      )}
      {!isBunnyUploadConfigured && (
        <div className="rounded-md bg-warning-container text-on-warning-container p-gutter-md font-body text-body-md">
          ยังอัปโหลดคลิปจากหน้านี้ไม่ได้ ต้องใส่ <code className="font-mono">BUNNY_API_KEY</code> ใน Vercel ก่อน (ดู README)
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className={`${card} hover:border-primary transition-colors duration-state-change`}>
            <Icon name={s.icon} className="text-headline-md text-primary" />
            <span className="font-headline text-headline-md text-on-surface tabular-nums">{s.value}</span>
            <span className="font-body text-body-md text-on-surface-variant">{s.label}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
