"use client";

import { useState } from "react";
import type { Course } from "@/lib/data";
import { Icon } from "./Icon";

export function CourseTabs({ course }: { course: Course }) {
  const [tab, setTab] = useState<"syllabus" | "benefits">("syllabus");
  const tabs = [
    { id: "syllabus" as const, label: `โครงสร้างบทเรียน (${course.lessonCount} บท)` },
    { id: "benefits" as const, label: "สิ่งที่ผู้เรียนจะได้รับ" },
  ];

  return (
    <div>
      <div role="tablist" aria-label="รายละเอียดหลักสูตร" className="flex items-center gap-gutter-lg border-b border-outline-variant">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`pb-3 border-b-2 cursor-pointer font-label text-label-lg ${
              tab === t.id ? "border-primary text-primary" : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "syllabus" ? (
        <div role="tabpanel" className="pt-gutter-lg flex flex-col gap-gutter-md">
          {course.sections.map((section) => (
            <div key={section.title} className="bg-surface-container-lowest border border-outline-variant rounded overflow-hidden">
              <div className="px-gutter-lg py-gutter-md bg-surface-container-low border-b border-outline-variant flex items-center justify-between gap-gutter-md">
                <h2 className="font-title text-title-md text-on-surface">{section.title}</h2>
                <span className="font-body text-body-sm text-on-surface-variant tabular-nums shrink-0">{section.summary}</span>
              </div>
              <div className="divide-y divide-outline-variant">
                {section.lessons.map((lesson) => (
                  <div key={lesson.title} className="px-gutter-lg py-3 flex items-center justify-between gap-gutter-md">
                    <div className="flex items-center gap-gutter-sm">
                      <Icon
                        name={lesson.freePreview ? "play_circle" : "lock"}
                        className={`text-title-md ${lesson.freePreview ? "text-secondary" : "text-on-surface-variant"}`}
                      />
                      <span className="font-body text-body-md text-on-surface">{lesson.title}</span>
                    </div>
                    {lesson.freePreview ? (
                      <span className="font-label text-label-md text-secondary shrink-0">ดูตัวอย่างฟรี</span>
                    ) : (
                      <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">{lesson.duration}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div role="tabpanel" className="pt-gutter-lg">
          <ul className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
            {course.benefits.map((b) => (
              <li key={b} className="flex items-start gap-gutter-sm">
                <Icon name="check_circle" className="text-secondary text-title-md" />
                <span className="font-body text-body-md text-on-surface">{b}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
