import type { Metadata } from "next";
import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { btnPrimary, card } from "@/components/admin/ui";
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icon";
import { getContent } from "@/lib/content";

export const metadata: Metadata = { title: "จัดการทีมติวเตอร์ — Learn2earns.net", robots: { index: false } };

export default function AdminInstructors() {
  return (
    <AdminShell
      title="ทีมติวเตอร์"
      action={
        <Link href="/admin/instructors/new" className={btnPrimary}>
          <Icon name="add" className="text-title-md" /> เพิ่มติวเตอร์
        </Link>
      }
    >
      <List />
    </AdminShell>
  );
}

async function List() {
  const { instructors, courses, fromDatabase } = await getContent();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
      {instructors.map(({ item: i, published }) => {
        const taught = courses.filter((c) => c.item.instructorId === i.id).length;
        const body = (
          <>
            <Avatar initial={i.initial} photoUrl={i.photoUrl} className="w-16 h-16 text-headline-md" />
            <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">{i.displayName || i.name}</span>
              <span className="font-body text-body-sm text-on-surface-variant">{i.headline}</span>
              <span className="font-body text-body-sm text-on-surface-variant">
                {taught} หลักสูตร • {published ? "แสดงบนเว็บ" : "ซ่อน"}
              </span>
            </div>
          </>
        );
        return fromDatabase ? (
          <Link key={i.id} href={`/admin/instructors/${i.id}`} className={`${card} !flex-row items-center hover:border-primary`}>
            {body}
            <Icon name="chevron_right" className="text-on-surface-variant" />
          </Link>
        ) : (
          <div key={i.id} className={`${card} !flex-row items-center`}>
            {body}
          </div>
        );
      })}
    </div>
  );
}
