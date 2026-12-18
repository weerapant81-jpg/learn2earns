"use client";

import { useState } from "react";
import { sampleQuiz } from "@/lib/data";
import { Icon } from "./Icon";

export function ClassroomTools() {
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
              <h1 className="font-headline text-headline-sm text-on-surface">บทที่ 12: การคำนวณมูลค่าเงินตามเวลา (TVM)</h1>
              <button
                type="button"
                className="inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded-sm bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low cursor-pointer"
              >
                <Icon name="download" className="text-title-md text-primary" />
                <span className="font-label text-label-lg">ดาวน์โหลดสไลด์ PDF</span>
              </button>
            </div>
            <p className="font-body text-body-md text-on-surface-variant text-balance">
              บทนี้เน้นการตั้งค่าเครื่องคิดเลขการเงินโหมด BGN vs END สำหรับเงินงวด (Annuity Due และ Ordinary Annuity)
              รวมถึงการใช้ฟังก์ชัน CF และ NPV ในการแก้โจทย์วางแผนเกษียณ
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
