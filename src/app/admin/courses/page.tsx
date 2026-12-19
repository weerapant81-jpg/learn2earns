import type { Metadata } from "next";
import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { btnPrimary, card } from "@/components/admin/ui";
import { Icon } from "@/components/Icon";
import { getContent } from "@/lib/content";
import { formatBaht } from "@/lib/data";

export const metadata: Metadata = { title: "จัดการหลักสูตร — Learn2earns.net", robots: { index: false } };

export default function AdminCourses() {
  return (
    <AdminShell
      title="หลักสูตรและบทเรียน"
      action={
        <Link href="/admin/courses/new" className={btnPrimary}>
          <Icon name="add" className="text-title-md" /> เพิ่มหลักสูตร
        </Link>
      }
    >
      <CourseList />
    </AdminShell>
  );
}

async function CourseList() {
  const { courses, fromDatabase } = await getContent();
  return (
    <>
      {!fromDatabase && (
        <p className="rounded-md bg-warning-container text-on-warning-container p-gutter-md font-body text-body-md">
          รายการนี้เป็นหลักสูตรตัวอย่าง ไปที่ <Link href="/admin" className="underline">ภาพรวม</Link> แล้วกดนำเข้าฐานข้อมูลก่อนแก้ไข
        </p>
      )}
      <div className={`${card} !p-0 overflow-x-auto`}>
        <table className="w-full text-left">
          <thead className="bg-surface-container-low border-b border-outline-variant font-label text-label-md text-on-surface-variant">
            <tr>
              <th className="px-gutter-md py-3">หลักสูตร</th>
              <th className="px-gutter-md py-3">บทเรียน / คลิป</th>
              <th className="px-gutter-md py-3 text-right">ราคา</th>
              <th className="px-gutter-md py-3">สถานะ</th>
              <th className="px-gutter-md py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant font-body text-body-md">
            {courses.map(({ item: c, published }) => {
              const lessons = c.sections.flatMap((s) => s.lessons);
              return (
                <tr key={c.slug}>
                  <td className="px-gutter-md py-3">
                    <div className="font-label text-label-lg text-on-surface">{c.title}</div>
                    <div className="font-mono text-mono-md text-on-surface-variant">{c.slug}</div>
                  </td>
                  <td className="px-gutter-md py-3 tabular-nums whitespace-nowrap">
                    {lessons.length} บท / {lessons.filter((l) => l.videoId).length} คลิป
                  </td>
                  <td className="px-gutter-md py-3 text-right tabular-nums whitespace-nowrap">{formatBaht(c.price)}</td>
                  <td className="px-gutter-md py-3">
                    <span
                      className={`inline-block rounded-full px-gutter-sm py-0.5 font-label text-label-md whitespace-nowrap ${
                        published ? "bg-secondary-container text-on-secondary-container" : "bg-surface-variant text-on-surface-variant"
                      }`}
                    >
                      {published ? "เปิดขาย" : "ซ่อน"}
                    </span>
                  </td>
                  <td className="px-gutter-md py-3 text-right">
                    {fromDatabase && (
                      <Link href={`/admin/courses/${c.slug}`} className="inline-flex items-center gap-1 font-label text-label-lg text-primary hover:underline">
                        <Icon name="edit" className="text-title-md" /> แก้ไข
                      </Link>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
