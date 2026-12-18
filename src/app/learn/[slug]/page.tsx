import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClassroomTools } from "@/components/ClassroomTools";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import { courses, getCourse, sampleLessons } from "@/lib/data";

export const metadata: Metadata = { title: "ห้องเรียนออนไลน์ — Learn2earns.net" };

export function generateStaticParams() {
  return courses.map((c) => ({ slug: c.slug }));
}

const lessonIcon = {
  done: { name: "check_circle", className: "text-secondary", filled: true },
  current: { name: "play_circle", className: "text-primary", filled: true },
  todo: { name: "radio_button_unchecked", className: "text-on-surface-variant", filled: false },
  quiz: { name: "quiz", className: "text-on-surface-variant", filled: false },
};

// Demo classroom with sample progress. Real enrollment checks and video come in the next phase.
export default async function ClassroomPage(props: PageProps<"/learn/[slug]">) {
  const { slug } = await props.params;
  const course = getCourse(slug);
  if (!course) notFound();
  const done = 16;
  const total = course.lessonCount;
  const percent = Math.round((done / total) * 100);

  return (
    <>
      <header className="sticky top-0 z-30 bg-surface border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin h-16 flex items-center justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-md min-w-0">
            <Logo compact />
            <span className="text-outline-variant hidden sm:inline">/</span>
            <span className="font-label text-label-lg text-on-surface truncate">{course.title}</span>
          </div>
          <div className="flex items-center gap-gutter-lg shrink-0">
            <div className="hidden md:flex items-center gap-gutter-sm bg-surface-container-low border border-outline-variant rounded-full px-gutter-md py-1.5">
              <Icon name="trending_up" className="text-secondary text-title-md" />
              <span className="font-label text-label-md text-on-surface tabular-nums">
                ความคืบหน้า {percent}% ({done}/{total} บท)
              </span>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <span className="w-8 h-8 rounded-full bg-surface-variant text-primary flex items-center justify-center font-label text-label-md">พ</span>
              <span className="font-label text-label-md text-on-surface hidden sm:inline">พิมพ์ชนก ว.</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
            <div className="bg-inverse-surface rounded-md overflow-hidden border border-outline-variant">
              <div className="relative aspect-video bg-gradient-to-br from-inverse-surface to-primary flex items-center justify-center">
                <button
                  type="button"
                  aria-label="เล่นวิดีโอบทเรียน"
                  className="w-16 h-16 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container transition-colors duration-state-change cursor-pointer"
                >
                  <Icon name="play_arrow" className="text-headline-lg" filled />
                </button>
              </div>
              <div className="px-gutter-md py-3 bg-inverse-surface text-inverse-on-surface flex flex-wrap items-center justify-between gap-gutter-md border-t border-outline">
                <div className="flex items-center gap-gutter-md">
                  <span className="font-mono text-mono-md tabular-nums">14:20 / 48:20</span>
                  <span className="font-body text-body-sm">บทที่ 12: โจทย์ Annuity และกระแสเงินสดไม่เท่ากัน</span>
                </div>
                <div className="flex items-center gap-gutter-sm">
                  <button type="button" className="px-2.5 py-1 rounded-sm bg-surface-container-high text-on-surface font-mono text-mono-md cursor-pointer">1.25x</button>
                  <button type="button" className="px-2.5 py-1 rounded-sm bg-surface-container-high text-on-surface font-label text-label-md cursor-pointer">HD 1080p</button>
                </div>
              </div>
            </div>
            <ClassroomTools />
          </div>

          <aside className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
            <div className="p-gutter-md bg-surface-container-low border-b border-outline-variant flex items-center justify-between">
              <h2 className="font-title text-title-md text-on-surface">เนื้อหาบทเรียนทั้งหมด</h2>
              <span className="font-label text-label-md text-secondary tabular-nums">
                {done}/{total} เสร็จสิ้น
              </span>
            </div>
            <div className="divide-y divide-outline-variant">
              {sampleLessons.map((lesson) => {
                const icon = lessonIcon[lesson.state];
                const current = lesson.state === "current";
                return (
                  <button
                    key={lesson.title}
                    type="button"
                    className={`w-full text-left px-gutter-md py-3 flex items-start gap-gutter-sm cursor-pointer ${
                      current ? "bg-surface-variant" : "hover:bg-surface-container-low"
                    }`}
                  >
                    <Icon name={icon.name} className={`${icon.className} text-title-md shrink-0 mt-0.5`} filled={icon.filled} />
                    <div className="flex flex-col gap-0.5">
                      <span className={current ? "font-label text-label-lg text-primary" : "font-body text-body-md text-on-surface"}>
                        {lesson.title}
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant tabular-nums">{lesson.meta}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}
