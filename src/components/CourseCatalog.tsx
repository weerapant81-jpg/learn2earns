"use client";

import { type ReactNode, useEffect, useState } from "react";
import { myActiveCourseSlugs } from "@/app/actions/enrollments";
import { type Category, type Course, categoryFilters } from "@/lib/data";
import { CourseCard } from "./CourseCard";

export function CourseCatalog({ courses, intro }: { courses: Course[]; intro?: ReactNode }) {
  const [filter, setFilter] = useState<"all" | Category>("all");
  // Courses this member already owns show "เข้าห้องเรียน". Fetched after load so the page itself stays cacheable.
  const [owned, setOwned] = useState<string[]>([]);
  useEffect(() => {
    let alive = true;
    myActiveCourseSlugs()
      .then((slugs) => alive && setOwned(slugs))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  const visible = courses.filter((c) => filter === "all" || c.category === filter);
  // Only offer tabs for categories that have courses on sale; no tabs at all when there is just one.
  const tabs = categoryFilters.filter((f) => f.id === "all" || courses.some((c) => c.category === f.id));
  const showTabs = tabs.length > 2;

  return (
    <section id="catalog" className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-section scroll-mt-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg mb-gutter-xl">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-lg text-on-surface">หลักสูตรติวสอบแนะนำ</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            เลือกเส้นทางใบอนุญาตที่ต้องการ พร้อมสรุปสูตรและคลังข้อสอบเสมือนจริงในทุกคอร์ส
          </p>
        </div>
        {showTabs && (
          <div
            role="tablist"
            aria-label="หมวดหมู่คอร์สติวสอบ"
            className="inline-flex flex-wrap items-center gap-gutter-xs p-1 rounded bg-surface-container border border-outline-variant self-start md:self-auto"
          >
            {tabs.map((f) => {
              const active = f.id === filter;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(f.id)}
                  className={`inline-flex items-center px-gutter-md py-2 rounded-sm transition-colors duration-state-change cursor-pointer font-label text-label-lg ${
                    active ? "bg-surface-container-lowest text-primary" : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {f.id === "all" ? `${f.label} (${courses.length})` : f.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
      {intro}
      <div id="course-list" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch scroll-mt-20">
        {visible.map((course) => (
          <CourseCard key={course.slug} course={course} owned={owned.includes(course.slug)} />
        ))}
      </div>
    </section>
  );
}
