"use client";

import { useState } from "react";
import type { FileLink } from "@/lib/course-files";
import { sampleQuiz } from "@/lib/data";
import { formatFileSize } from "@/lib/filesize";
import { Icon } from "./Icon";

export function ClassroomTools({ title, summary, files = [] }: { title: string; summary?: string; files?: FileLink[] }) {
  const [tab, setTab] = useState<"notes" | "quiz">("notes");
  const [picked, setPicked] = useState<number | null>(null);
  const pickedChoice = picked === null ? null : sampleQuiz.choices[picked];

  const tabs = [
    { id: "notes" as const, icon: "description", label: "สรุปเนื้อหา & ชีท PDF" },
    { id: "quiz" as const, icon: "quiz", label: `ทำข้อสอบจำลอง (${sampleQuiz.total} ข้อ)` },
  ];

  return (
    <div>
      <div role="tablist" aria-label="เครื่องมือการเรียน" className="inline-flex flex-wrap items-center gap-gutter-xs p-1 rounded bg-surface-container border border-outline-variant">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded-sm transition-colors duration-state-change cursor-pointer ${
                active ? "bg-surface-container-lowest text-on-surface" : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <Icon name={t.icon} className={`text-title-md ${active ? "text-primary" : ""}`} />
              <span className="font-label text-label-lg">{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "notes" ? (
        <div role="tabpanel" className="pt-gutter-md">
          <div className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <h1 className="font-headline text-headline-sm text-on-surface">{title}</h1>
              {files.length > 0 && (
                <div className="flex flex-wrap gap-gutter-xs">
                  {files.map((f) =>
                    f.url ? (
                      <a
                        key={f.path}
                        href={f.url}
                        download
                        className="inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded-sm bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low"
                      >
                        <Icon name="download" className="text-title-md text-primary" />
                        <span className="font-label text-label-lg">{f.name}</span>
                        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">{formatFileSize(f.size)}</span>
                      </a>
                    ) : (
                      <span
                        key={f.path}
                        className="inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded-sm text-on-surface-variant border border-outline-variant"
                      >
                        <Icon name="picture_as_pdf" className="text-title-md" />
                        <span className="font-label text-label-lg">{f.name}</span>
                      </span>
                    ),
                  )}
                </div>
              )}
            </div>
            <p className="font-body text-body-md text-on-surface-variant text-balance">
              {summary ?? (files.length ? "ดาวน์โหลดสไลด์และชีท PDF ของบทนี้ได้จากปุ่มด้านบน" : "สรุปเนื้อหาของบทนี้จะแสดงที่นี่")}
            </p>
          </div>
        </div>
      ) : (
        <div role="tabpanel" className="pt-gutter-md">
          <div className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
              <span className="font-label text-label-lg text-primary">
                {sampleQuiz.title} • ข้อที่ 1 / {sampleQuiz.total}
              </span>
              <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">เวลาที่เหลือ {sampleQuiz.timeLeft}</span>
            </div>
            <p className="font-title text-title-md text-on-surface">{sampleQuiz.question}</p>
            <div className="grid grid-cols-1 gap-gutter-sm">
              {sampleQuiz.choices.map((c, i) => {
                const isPicked = picked === i;
                const style = isPicked
                  ? c.correct
                    ? "border-2 border-secondary bg-secondary-container"
                    : "border-2 border-error bg-error-container"
                  : "border border-outline-variant hover:border-primary bg-surface-container-lowest";
                return (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => setPicked(i)}
                    className={`text-left px-gutter-md py-3 rounded-sm font-body text-body-md text-on-surface cursor-pointer tabular-nums ${style}`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
            {pickedChoice && (
              <div
                role="status"
                className={`p-gutter-md rounded font-body text-body-md ${
                  pickedChoice.correct ? "bg-secondary-container text-on-secondary-container" : "bg-error-container text-on-error-container"
                }`}
              >
                {pickedChoice.correct ? "ถูกต้อง! " : "ยังไม่ถูก ลองอีกครั้ง — "}
                {sampleQuiz.explanation}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
