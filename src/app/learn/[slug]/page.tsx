import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ClassroomTools } from "@/components/ClassroomTools";
import { CourseFilesCard } from "@/components/CourseFilesCard";
import { DeviceList } from "@/components/DeviceList";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import { PlaybackGuard } from "@/components/PlaybackGuard";
import { signedEmbedUrl } from "@/lib/bunny";
import { getCourse, getCourses } from "@/lib/content";
import { signedFileLinks } from "@/lib/course-files";
import { type Course, getLessons } from "@/lib/data";
import { checkDevice, type DeviceView, MAX_DEVICES } from "@/lib/devices";
import { hasActiveEnrollment } from "@/lib/enrollments";
import { isStripeConfigured, isSupabaseConfigured } from "@/lib/env";
import { fulfillCheckout } from "@/lib/fulfillment";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "ห้องเรียนออนไลน์ — Learn2earns.net",
};

export async function generateStaticParams() {
  return (await getCourses()).map((c) => ({ slug: c.slug }));
}

export default async function ClassroomPage(props: PageProps<"/learn/[slug]">) {
  const { slug } = await props.params;
  const course = await getCourse(slug);
  if (!course) notFound();

  return (
    <Suspense fallback={<ClassroomHeader course={course} learner="" />}>
      <Classroom course={course} searchParams={props.searchParams} />
    </Suspense>
  );
}

type Access = { demo: boolean; enrolled: boolean; learner: string; userId?: string; paymentPending?: boolean };

async function getAccess(course: Course, sessionId?: string): Promise<Access> {
  if (!isSupabaseConfigured) return { demo: true, enrolled: true, learner: "พิมพ์ชนก ว. (ตัวอย่าง)" };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/learn/${course.slug}`);
  const [alreadyEnrolled, profile] = await Promise.all([
    hasActiveEnrollment(user.id, course.slug),
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
  ]);
  let enrolled = alreadyEnrolled;
  let paymentPending = false;
  // Just back from Stripe: open access now instead of waiting for the webhook.
  if (!enrolled && sessionId && isStripeConfigured) {
    const result = await fulfillCheckout(sessionId, user.id, course.slug);
    enrolled = result === "granted";
    paymentPending = result === "pending";
  }
  return {
    demo: false,
    enrolled,
    paymentPending,
    userId: user.id,
    learner: profile.data?.full_name || user.email || "",
  };
}

async function Classroom({ course, searchParams }: { course: Course; searchParams: PageProps<"/learn/[slug]">["searchParams"] }) {
  const sp = await searchParams;
  const sessionId = typeof sp.session_id === "string" ? sp.session_id : undefined;
  const access = await getAccess(course, sessionId);
  // Enrolled members watch on at most MAX_DEVICES registered devices.
  const device = !access.demo && access.enrolled && access.userId ? await checkDevice(access.userId) : null;
  if (device?.status === "limit") {
    return (
      <>
        <ClassroomHeader course={course} learner={access.learner} />
        <DeviceLimit devices={device.devices} />
      </>
    );
  }
  const guardPlayback = !access.demo && access.enrolled;
  const lessons = getLessons(course);
  const current = lessons[Number(sp.lesson) - 1] ?? lessons[0];
  const canWatch = access.enrolled || Boolean(current.freePreview);
  const embedUrl = canWatch && current.videoId ? signedEmbedUrl(current.videoId) : null;
  const justPaid = Boolean(access.paymentPending);
  const [files, lessonFiles] = await Promise.all([
    access.enrolled ? signedFileLinks(course.files) : (course.files ?? []),
    canWatch ? signedFileLinks(current.files) : [],
  ]);

  return (
    <>
      <ClassroomHeader course={course} learner={access.learner} lessonInfo={`บทที่ ${current.number}/${lessons.length}`} />
      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-lg flex flex-col gap-gutter-lg">
        {justPaid && (
          <div
            role="status"
            className="rounded bg-secondary-container text-on-secondary-container p-gutter-md flex items-center gap-gutter-sm"
          >
            <Icon name="hourglass_top" className="text-title-lg" />
            <span className="font-body text-body-md">
              กำลังตรวจสอบการชำระเงิน หากชำระแล้วระบบจะเปิดสิทธิ์ให้ภายในไม่กี่วินาที{" "}
              <Link
                href={`/learn/${course.slug}?session_id=${encodeURIComponent(sessionId ?? "")}`}
                className="underline font-label text-label-lg"
              >
                รีเฟรชหน้านี้
              </Link>
            </span>
          </div>
        )}
        {!access.enrolled && !justPaid && (
          <div className="rounded bg-warning-container text-on-warning-container p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
            <span className="font-body text-body-md">คุณยังไม่ได้ลงทะเบียนคอร์สนี้ ดูได้เฉพาะบทเรียนตัวอย่างฟรี</span>
            <Link
              href={`/courses/${course.slug}`}
              className="px-gutter-md py-2 rounded-sm bg-primary text-on-primary font-label text-label-lg"
            >
              สมัครเรียนคอร์สนี้
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
            <div className="bg-inverse-surface rounded-md overflow-hidden border border-outline-variant">
              <div className="relative aspect-video bg-gradient-to-br from-inverse-surface to-primary flex items-center justify-center">
                {!embedUrl && current.thumbnailUrl && (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element -- Bunny thumbnail */}
                    <img src={current.thumbnailUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />
                    <span className="absolute inset-0 bg-black/50" aria-hidden />
                  </>
                )}
                {embedUrl ? (
                  guardPlayback ? (
                    <PlaybackGuard>
                      <iframe
                        src={embedUrl}
                        title={current.title}
                        className="absolute inset-0 w-full h-full"
                        allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
                        allowFullScreen
                      />
                    </PlaybackGuard>
                  ) : (
                    <iframe
                      src={embedUrl}
                      title={current.title}
                      className="absolute inset-0 w-full h-full"
                      allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                    />
                  )
                ) : canWatch ? (
                  <div className="relative flex flex-col items-center gap-gutter-sm text-inverse-on-surface">
                    <span className="w-16 h-16 rounded-full bg-primary text-on-primary flex items-center justify-center">
                      <Icon name="play_arrow" className="text-headline-lg" filled />
                    </span>
                    <span className="font-body text-body-sm">{access.demo ? "ตัวอย่างหน้าจอวิดีโอ" : "วิดีโอบทนี้กำลังจะเปิดให้ชม"}</span>
                  </div>
                ) : (
                  <div className="relative flex flex-col items-center gap-gutter-sm text-inverse-on-surface">
                    <Icon name="lock" className="text-headline-lg" />
                    <span className="font-body text-body-md">บทนี้สำหรับผู้ลงทะเบียนเรียน</span>
                  </div>
                )}
              </div>
              <div className="px-gutter-md py-3 bg-inverse-surface text-inverse-on-surface flex flex-wrap items-center justify-between gap-gutter-md border-t border-outline">
                <div className="flex items-center gap-gutter-md">
                  <span className="font-mono text-mono-md tabular-nums">{current.duration}</span>
                  <span className="font-body text-body-sm">{current.title}</span>
                </div>
              </div>
            </div>
            {canWatch && <ClassroomTools title={current.title} summary={current.summary} files={lessonFiles} />}
          </div>

          <div className="lg:col-span-4 flex flex-col gap-gutter-lg">
            <CourseFilesCard
              files={files}
              locked={!access.enrolled}
              note={access.enrolled ? "ดาวน์โหลดเก็บไว้ก่อนเริ่มเรียนได้เลย" : "ดาวน์โหลดได้หลังลงทะเบียนเรียน"}
            />
            <aside className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
              <div className="p-gutter-md bg-surface-container-low border-b border-outline-variant flex items-center justify-between">
                <h2 className="font-title text-title-md text-on-surface">เนื้อหาบทเรียนทั้งหมด</h2>
                <span className="font-label text-label-md text-secondary tabular-nums">{lessons.length} บท</span>
              </div>
              <nav className="divide-y divide-outline-variant">
                {lessons.map((lesson) => {
                  const isCurrent = lesson.number === current.number;
                  const locked = !access.enrolled && !lesson.freePreview;
                  const icon = locked ? "lock" : isCurrent ? "play_circle" : "radio_button_unchecked";
                  return (
                    <Link
                      key={lesson.number}
                      href={`/learn/${course.slug}?lesson=${lesson.number}`}
                      aria-current={isCurrent ? "page" : undefined}
                      className={`w-full text-left px-gutter-md py-3 flex items-start gap-gutter-sm ${
                        isCurrent ? "bg-surface-variant" : "hover:bg-surface-container-low"
                      }`}
                    >
                      <Icon
                        name={icon}
                        filled={isCurrent && !locked}
                        className={`text-title-md shrink-0 mt-0.5 ${isCurrent && !locked ? "text-primary" : "text-on-surface-variant"}`}
                      />
                      <div className="flex flex-col gap-0.5">
                        <span className={isCurrent ? "font-label text-label-lg text-primary" : "font-body text-body-md text-on-surface"}>
                          {lesson.title}
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                          {lesson.duration} นาที
                          {lesson.freePreview && !access.enrolled ? " • ดูฟรี" : ""}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </nav>
            </aside>
          </div>
        </div>
      </main>
    </>
  );
}

function DeviceLimit({ devices }: { devices: DeviceView[] }) {
  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-xl flex flex-col gap-gutter-lg">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-sm text-primary">
          <Icon name="devices" className="text-headline-md" />
          <h1 className="font-headline text-headline-sm text-on-surface">อุปกรณ์ครบ {MAX_DEVICES} เครื่องแล้ว</h1>
        </div>
        <p className="font-body text-body-md text-on-surface-variant">
          บัญชีนี้ใช้เรียนได้ไม่เกิน {MAX_DEVICES} เครื่อง และลงทะเบียนครบแล้ว หากต้องการเรียนบนเครื่องนี้
          ให้เปิดเว็บจากเครื่องที่ลงทะเบียนไว้ แล้วไปที่
          <strong> บัญชีของฉัน &gt; อุปกรณ์ของฉัน </strong>
          เพื่อลบเครื่องที่ไม่ใช้แล้ว จากนั้นกลับมาเปิดหน้านี้อีกครั้ง
        </p>
        <DeviceList devices={devices} canRemove={false} />
        <p className="font-body text-body-sm text-on-surface-variant">ไม่มีเครื่องเดิมแล้ว? ติดต่อทีมงานเพื่อล้างรายการอุปกรณ์ให้</p>
      </div>
    </main>
  );
}

function ClassroomHeader({ course, learner, lessonInfo }: { course: Course; learner: string; lessonInfo?: string }) {
  return (
    <header className="sticky top-0 z-30 bg-surface border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin h-16 flex items-center justify-between gap-gutter-lg">
        <div className="flex items-center gap-gutter-md min-w-0">
          <Logo compact />
          <span className="text-outline-variant hidden sm:inline">/</span>
          <span className="font-label text-label-lg text-on-surface truncate">{course.title}</span>
        </div>
        <div className="flex items-center gap-gutter-lg shrink-0">
          {lessonInfo && (
            <div className="hidden md:flex items-center gap-gutter-sm bg-surface-container-low border border-outline-variant rounded-full px-gutter-md py-1.5">
              <Icon name="trending_up" className="text-secondary text-title-md" />
              <span className="font-label text-label-md text-on-surface tabular-nums">{lessonInfo}</span>
            </div>
          )}
          {learner && (
            <div className="flex items-center gap-gutter-sm">
              <span className="w-8 h-8 rounded-full bg-surface-variant text-primary flex items-center justify-center font-label text-label-md">
                {learner.charAt(0)}
              </span>
              <span className="font-label text-label-md text-on-surface hidden sm:inline">{learner}</span>
            </div>
          )}
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-sm border border-outline-variant bg-surface-container-lowest px-gutter-md py-1.5 font-label text-label-md text-on-surface hover:text-primary"
          >
            <Icon name="logout" className="text-title-md" />
            <span className="hidden sm:inline">ออกจากห้องเรียน</span>
            <span className="sr-only sm:hidden">ออกจากห้องเรียน</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
