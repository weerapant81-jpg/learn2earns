import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { checkAdmin } from "@/lib/admin";
import { Icon } from "../Icon";
import { Logo } from "../Logo";
import { AdminNav } from "./AdminNav";

/** Layout + access check for every /admin page. Children render only for admins. */
export function AdminShell({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <>
      <header className="sticky top-0 z-30 bg-surface border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin h-16 flex items-center justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-md">
            <Logo compact />
            <span className="px-gutter-sm py-0.5 rounded-full bg-primary text-on-primary font-label text-label-md">ผู้ดูแลระบบ</span>
          </div>
          <Link href="/" className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-on-surface hover:text-primary">
            <Icon name="open_in_new" className="text-title-md" /> ดูหน้าเว็บ
          </Link>
        </div>
      </header>
      <div className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <aside className="lg:col-span-3 lg:sticky lg:top-24">
          <Suspense fallback={null}>
            <AdminNav />
          </Suspense>
        </aside>
        <main className="lg:col-span-9 flex flex-col gap-gutter-lg min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <h1 className="font-headline text-headline-lg text-on-surface">{title}</h1>
            {action}
          </div>
          <Suspense fallback={<p className="font-body text-body-md text-on-surface-variant">กำลังโหลด...</p>}>
            <Gate>{children}</Gate>
          </Suspense>
        </main>
      </div>
    </>
  );
}

async function Gate({ children }: { children: React.ReactNode }) {
  const check = await checkAdmin();
  if (check.status === "signed-out") redirect("/login?next=/admin");
  if (check.status === "demo") {
    return <Notice>โหมดตัวอย่าง: ระบบผู้ดูแลจะใช้ได้เมื่อเชื่อมต่อ Supabase แล้ว</Notice>;
  }
  if (check.status === "forbidden") {
    return (
      <Notice>
        บัญชี {check.email} ยังไม่มีสิทธิ์ผู้ดูแลระบบ ให้เจ้าของเว็บเปิดสิทธิ์ใน Supabase (ดู README หัวข้อ “ตั้งผู้ดูแลระบบ”)
      </Notice>
    );
  }
  return <>{children}</>;
}

function Notice({ children }: { children: React.ReactNode }) {
  return <div className="rounded-md bg-warning-container text-on-warning-container p-gutter-lg font-body text-body-md">{children}</div>;
}
