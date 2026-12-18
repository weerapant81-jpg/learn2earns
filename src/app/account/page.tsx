import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/components/Icon";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getCourse } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "คอร์สของฉัน — Learn2earns.net" };

export default function AccountPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin py-section flex flex-col gap-gutter-xl">
        <h1 className="font-headline text-headline-lg text-on-surface">คอร์สของฉัน</h1>
        <Suspense fallback={<p className="font-body text-body-md text-on-surface-variant">กำลังโหลด...</p>}>
          <MyCourses />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

async function MyCourses() {
  if (!isSupabaseConfigured) {
    return <p className="font-body text-body-md text-on-surface-variant">โหมดตัวอย่าง: หน้านี้จะแสดงคอร์สที่ซื้อแล้วเมื่อเชื่อมต่อ Supabase</p>;
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/account");

  const { data } = await supabase
    .from("enrollments")
    .select("course_slug, expires_at")
    .eq("user_id", user.id)
    .gt("expires_at", new Date().toISOString())
    .order("expires_at", { ascending: false });

  const seen = new Set<string>();
  const items = (data ?? []).filter((e) => !seen.has(e.course_slug) && seen.add(e.course_slug));

  if (items.length === 0) {
    return (
      <div className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col items-start gap-gutter-md">
        <p className="font-body text-body-md text-on-surface-variant">ยังไม่มีคอร์สที่ลงทะเบียน</p>
        <Link href="/#catalog" className="px-gutter-md py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-lg">
          เลือกคอร์สติวสอบ
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
      {items.map((e) => {
        const course = getCourse(e.course_slug);
        if (!course) return null;
        return (
          <Link
            key={e.course_slug}
            href={`/learn/${course.slug}`}
            className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-sm hover:border-primary transition-colors duration-state-change"
          >
            <span className="font-label text-label-md text-secondary">{course.badge}</span>
            <span className="font-headline text-title-lg text-on-surface">{course.title}</span>
            <span className="font-body text-body-sm text-on-surface-variant">
              เรียนได้ถึง {new Date(e.expires_at).toLocaleDateString("th-TH", { dateStyle: "long" })}
            </span>
            <span className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-primary">
              <Icon name="play_circle" className="text-title-md" /> เข้าห้องเรียน
            </span>
          </Link>
        );
      })}
    </div>
  );
}
