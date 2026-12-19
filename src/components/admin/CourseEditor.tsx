"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteCourse, saveCourse } from "@/app/actions/admin";
import type { Course, Lesson, Section } from "@/lib/data";
import { Icon } from "../Icon";
import { CourseFilesField } from "./CourseFilesField";
import { ImageUpload } from "./ImageUpload";
import { Alert, btnDanger, btnOutline, btnPrimary, card, Field, inputClass } from "./ui";
import { VideoField } from "./VideoField";

export const blankCourse: Course = {
  slug: "",
  category: "ic",
  badge: "IC License",
  badgeTone: "success",
  title: "",
  meta: "",
  description: "",
  longDescription: "",
  price: 0,
  hours: "",
  examCount: 0,
  lessonCount: 0,
  benefits: [],
  sections: [{ title: "ส่วนที่ 1", summary: "", lessons: [{ title: "บทที่ 1", duration: "" }] }],
  accessMonths: 12,
};

function move<T>(arr: T[], from: number, to: number) {
  if (to < 0 || to >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

const iconBtn = "w-8 h-8 inline-flex items-center justify-center rounded-sm text-on-surface-variant hover:bg-surface-container cursor-pointer disabled:opacity-30";

export function CourseEditor({
  initial,
  initialPublished = false,
  initialSort = 0,
  originalSlug,
  otherCourses,
  instructors,
}: {
  initial: Course;
  initialPublished?: boolean;
  initialSort?: number;
  originalSlug?: string;
  otherCourses: { slug: string; title: string }[];
  instructors: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [course, setCourse] = useState<Course>(initial);
  const [published, setPublished] = useState(initialPublished);
  const [sort, setSort] = useState(initialSort);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const set = <K extends keyof Course>(key: K, value: Course[K]) => setCourse((c) => ({ ...c, [key]: value }));
  const setSections = (fn: (s: Section[]) => Section[]) => setCourse((c) => ({ ...c, sections: fn(c.sections) }));
  const setSection = (i: number, patch: Partial<Section>) => setSections((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const setLessons = (i: number, fn: (l: Lesson[]) => Lesson[]) => setSections((s) => s.map((x, j) => (j === i ? { ...x, lessons: fn(x.lessons) } : x)));
  const setLesson = (i: number, k: number, patch: Partial<Lesson>) => setLessons(i, (l) => l.map((x, j) => (j === k ? { ...x, ...patch } : x)));

  function onSave() {
    setError(null);
    setNotice(null);
    start(async () => {
      const result = await saveCourse(course, { published, sort, originalSlug });
      if (!result.ok) return setError(result.error);
      setNotice("บันทึกแล้ว หน้าเว็บอัปเดตทันที");
      if (originalSlug !== course.slug) router.replace(`/admin/courses/${course.slug}`);
      else router.refresh();
    });
  }

  function onDelete() {
    if (!originalSlug) return;
    if (!window.confirm(`ลบหลักสูตร “${course.title}” ถาวร?\nผู้ที่ซื้อแล้วจะเข้าเรียนคอร์สนี้ไม่ได้ ถ้าเพียงต้องการเลิกขาย ให้ปิด “แสดงบนเว็บไซต์” แทน`)) return;
    start(async () => {
      const result = await deleteCourse(originalSlug);
      if (!result.ok) return setError(result.error);
      router.push("/admin/courses");
    });
  }

  const totalLessons = course.sections.reduce((n, s) => n + s.lessons.length, 0);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className={card}>
        <h2 className="font-headline text-title-lg text-on-surface">ข้อมูลหลักสูตร</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <Field label="ชื่อหลักสูตร *" className="md:col-span-2">
            <input value={course.title} onChange={(e) => set("title", e.target.value)} className={inputClass} />
          </Field>
          <Field label="รหัสคอร์สในลิงก์ (slug) *" hint={`ลิงก์: learn2earns.net/courses/${course.slug || "..."}`}>
            <input
              value={course.slug}
              onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
              placeholder="เช่น ic-plain-p1"
              className={`${inputClass} font-mono`}
            />
          </Field>
          <Field label="หมวดหมู่">
            <select value={course.category} onChange={(e) => set("category", e.target.value as Course["category"])} className={inputClass}>
              <option value="ic">IC License</option>
              <option value="cfp">CFP</option>
              <option value="bundle">แพ็กเกจเหมาสอบ</option>
            </select>
          </Field>
          <Field label="ราคาขาย (บาท) *">
            <input type="number" min={10} value={course.price || ""} onChange={(e) => set("price", Number(e.target.value))} className={inputClass} />
          </Field>
          <Field label="ราคาเต็มก่อนลด (บาท)" hint="เว้นว่างถ้าไม่มีส่วนลด">
            <input type="number" value={course.fullPrice ?? ""} onChange={(e) => set("fullPrice", e.target.value ? Number(e.target.value) : undefined)} className={inputClass} />
          </Field>
          <Field label="อายุการเข้าเรียน (เดือน)">
            <input type="number" min={1} value={course.accessMonths} onChange={(e) => set("accessMonths", Number(e.target.value))} className={inputClass} />
          </Field>
          <Field label="ผู้สอน">
            <select value={course.instructorId ?? ""} onChange={(e) => set("instructorId", e.target.value || undefined)} className={inputClass}>
              <option value="">— ไม่ระบุ —</option>
              {instructors.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="ป้ายหมวด (badge)" hint="เช่น IC License, CFP Module 1">
            <input value={course.badge} onChange={(e) => set("badge", e.target.value)} className={inputClass} />
          </Field>
          <Field label="สีป้าย">
            <select value={course.badgeTone} onChange={(e) => set("badgeTone", e.target.value as Course["badgeTone"])} className={inputClass}>
              <option value="success">เขียว</option>
              <option value="status">ส้ม</option>
            </select>
          </Field>
          <Field label="ป้ายพิเศษ" hint="เช่น ขายดี, ใหม่ (เว้นว่างได้)">
            <input value={course.tag ?? ""} onChange={(e) => set("tag", e.target.value || undefined)} className={inputClass} />
          </Field>
          <Field label="ข้อความใต้ชื่อบนการ์ด" hint="เช่น 45 บทเรียน • 1,200 ข้อสอบ">
            <input value={course.meta} onChange={(e) => set("meta", e.target.value)} className={inputClass} />
          </Field>
          <Field label="ชั่วโมงเรียนรวม" hint="เช่น 24 ชม.">
            <input value={course.hours} onChange={(e) => set("hours", e.target.value)} className={inputClass} />
          </Field>
          <Field label="จำนวนข้อสอบ">
            <input type="number" min={0} value={course.examCount} onChange={(e) => set("examCount", Number(e.target.value))} className={inputClass} />
          </Field>
          <Field label="จำนวนบทเรียนที่แสดง" hint={`เว้น 0 เพื่อนับอัตโนมัติ (ตอนนี้มี ${totalLessons} บท)`}>
            <input type="number" min={0} value={course.lessonCount} onChange={(e) => set("lessonCount", Number(e.target.value))} className={inputClass} />
          </Field>
          <Field label="คำอธิบายสั้น (บนการ์ด)" className="md:col-span-2">
            <textarea rows={2} value={course.description} onChange={(e) => set("description", e.target.value)} className={inputClass} />
          </Field>
          <Field label="รายละเอียดหลักสูตร (หน้าคอร์ส)" className="md:col-span-2">
            <textarea rows={5} value={course.longDescription} onChange={(e) => set("longDescription", e.target.value)} className={inputClass} />
          </Field>
          <Field label="สิ่งที่ผู้เรียนจะได้รับ" hint="บรรทัดละ 1 ข้อ" className="md:col-span-2">
            <textarea
              rows={4}
              value={course.benefits.join("\n")}
              onChange={(e) => set("benefits", e.target.value.split("\n"))}
              className={inputClass}
            />
          </Field>
          <div className="md:col-span-2 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">รูปปกหลักสูตร (ไม่บังคับ)</span>
            <ImageUpload value={course.coverUrl} onChange={(url) => set("coverUrl", url || undefined)} folder="courses" shape="wide" />
          </div>
          <div className="md:col-span-2 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">เอกสารประกอบการเรียน (PDF)</span>
            <CourseFilesField
              files={course.files ?? []}
              folder={originalSlug || course.slug || "new-course"}
              onChange={(files) => set("files", files.length ? files : undefined)}
            />
          </div>
          {course.category === "bundle" && (
            <fieldset className="md:col-span-2 flex flex-col gap-gutter-xs">
              <legend className="font-label text-label-md text-on-surface mb-gutter-xs">คอร์สที่อยู่ในแพ็กเกจ (ซื้อแพ็กเกจแล้วเปิดสิทธิ์คอร์สเหล่านี้ด้วย)</legend>
              {otherCourses
                .filter((c) => c.slug !== course.slug)
                .map((c) => (
                  <label key={c.slug} className="inline-flex items-center gap-gutter-sm font-body text-body-md">
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-primary"
                      checked={course.includes?.includes(c.slug) ?? false}
                      onChange={(e) =>
                        set("includes", e.target.checked ? [...(course.includes ?? []), c.slug] : (course.includes ?? []).filter((s) => s !== c.slug))
                      }
                    />
                    {c.title}
                  </label>
                ))}
            </fieldset>
          )}
        </div>
      </section>

      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-title-lg text-on-surface">บทเรียนและคลิป ({totalLessons} บท)</h2>
          <button
            type="button"
            className={btnOutline}
            onClick={() => setSections((s) => [...s, { title: `ส่วนที่ ${s.length + 1}`, summary: "", lessons: [] }])}
          >
            <Icon name="add" className="text-title-md" /> เพิ่มหมวด
          </button>
        </div>

        {course.sections.map((section, i) => (
          <div key={i} className="rounded border border-outline-variant bg-surface-container-low p-gutter-md flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-end gap-gutter-sm">
              <Field label={`หมวดที่ ${i + 1}`} className="flex-1 min-w-56">
                <input value={section.title} onChange={(e) => setSection(i, { title: e.target.value })} className={inputClass} />
              </Field>
              <Field label="สรุปหมวด" hint="เช่น 6 บทเรียน • 5.5 ชม." className="w-56">
                <input value={section.summary} onChange={(e) => setSection(i, { summary: e.target.value })} className={inputClass} />
              </Field>
              <div className="flex gap-1 pb-1">
                <button type="button" className={iconBtn} aria-label="เลื่อนหมวดขึ้น" disabled={i === 0} onClick={() => setSections((s) => move(s, i, i - 1))}>
                  <Icon name="arrow_upward" />
                </button>
                <button type="button" className={iconBtn} aria-label="เลื่อนหมวดลง" disabled={i === course.sections.length - 1} onClick={() => setSections((s) => move(s, i, i + 1))}>
                  <Icon name="arrow_downward" />
                </button>
                <button
                  type="button"
                  className={iconBtn}
                  aria-label="ลบหมวด"
                  onClick={() => {
                    if (section.lessons.length && !window.confirm("ลบหมวดนี้และบทเรียนทั้งหมดในหมวด? (คลิปใน Bunny จะไม่ถูกลบ)")) return;
                    setSections((s) => s.filter((_, j) => j !== i));
                  }}
                >
                  <Icon name="delete" />
                </button>
              </div>
            </div>

            {section.lessons.map((lesson, k) => (
              <div key={k} className="rounded-sm border border-outline-variant bg-surface-container-lowest p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex flex-wrap items-end gap-gutter-sm">
                  <Field label={`บทเรียน ${k + 1}`} className="flex-1 min-w-56">
                    <input value={lesson.title} onChange={(e) => setLesson(i, k, { title: e.target.value })} className={inputClass} />
                  </Field>
                  <Field label="ความยาว" className="w-28">
                    <input value={lesson.duration} onChange={(e) => setLesson(i, k, { duration: e.target.value })} placeholder="35:00" className={inputClass} />
                  </Field>
                  <label className="inline-flex items-center gap-gutter-xs pb-3 font-body text-body-md">
                    <input type="checkbox" className="w-4 h-4 accent-primary" checked={Boolean(lesson.freePreview)} onChange={(e) => setLesson(i, k, { freePreview: e.target.checked })} />
                    ดูฟรี
                  </label>
                  <div className="flex gap-1 pb-1">
                    <button type="button" className={iconBtn} aria-label="เลื่อนบทขึ้น" disabled={k === 0} onClick={() => setLessons(i, (l) => move(l, k, k - 1))}>
                      <Icon name="arrow_upward" />
                    </button>
                    <button type="button" className={iconBtn} aria-label="เลื่อนบทลง" disabled={k === section.lessons.length - 1} onClick={() => setLessons(i, (l) => move(l, k, k + 1))}>
                      <Icon name="arrow_downward" />
                    </button>
                    <button
                      type="button"
                      className={iconBtn}
                      aria-label="ลบบทเรียน"
                      onClick={() => {
                        if (!window.confirm(lesson.videoId ? "ลบบทเรียนนี้? คลิปใน Bunny จะยังอยู่ ถ้าต้องการลบคลิปด้วย ให้กด ลบคลิป ก่อน" : "ลบบทเรียนนี้?")) return;
                        setLessons(i, (l) => l.filter((_, j) => j !== k));
                      }}
                    >
                      <Icon name="delete" />
                    </button>
                  </div>
                </div>
                <VideoField
                  videoId={lesson.videoId}
                  lessonTitle={`${course.title} — ${lesson.title}`}
                  savedSlug={originalSlug}
                  onChange={(videoId) => setLesson(i, k, { videoId: videoId || undefined })}
                  onPick={(video) =>
                    setLesson(i, k, {
                      ...(video.thumbnailUrl ? { thumbnailUrl: video.thumbnailUrl } : {}),
                      ...(video.duration && !lesson.duration ? { duration: video.duration } : {}),
                    })
                  }
                  onSaved={() => router.refresh()}
                />
                <div className="flex flex-wrap items-start gap-gutter-sm">
                  <Field
                    label="ลิงก์ภาพ Thumbnail (จาก Bunny)"
                    hint="Bunny > Stream > เลือกคลิป > คัดลอก Thumbnail URL มาวาง (ต้องขึ้นต้นด้วย https://)"
                    className="flex-1 min-w-60"
                  >
                    <input
                      type="url"
                      value={lesson.thumbnailUrl ?? ""}
                      onChange={(e) => setLesson(i, k, { thumbnailUrl: e.target.value.trim() || undefined })}
                      placeholder="https://vz-xxxx.b-cdn.net/<video-id>/thumbnail.jpg"
                      className={`${inputClass} font-mono text-mono-md`}
                    />
                  </Field>
                  {lesson.thumbnailUrl && (
                    // eslint-disable-next-line @next/next/no-img-element -- Bunny thumbnail preview
                    <img src={lesson.thumbnailUrl} alt="ตัวอย่าง thumbnail" className="w-40 aspect-video rounded-sm object-cover border border-outline-variant bg-surface-container" />
                  )}
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">PDF ประกอบบทนี้ (สไลด์ / ชีท)</span>
                  <CourseFilesField
                    files={lesson.files ?? []}
                    folder={originalSlug || course.slug || "new-course"}
                    onChange={(files) => setLesson(i, k, { files: files.length ? files : undefined })}
                  />
                </div>
                <Field label="สรุปบทเรียน (แสดงใต้วิดีโอ)">
                  <textarea rows={2} value={lesson.summary ?? ""} onChange={(e) => setLesson(i, k, { summary: e.target.value || undefined })} className={inputClass} />
                </Field>
              </div>
            ))}
            <button
              type="button"
              className={`${btnOutline} self-start`}
              onClick={() => setLessons(i, (l) => [...l, { title: `บทที่ ${totalLessons + 1}`, duration: "" }])}
            >
              <Icon name="add" className="text-title-md" /> เพิ่มบทเรียน
            </button>
          </div>
        ))}
      </section>

      <section className={`${card} sticky bottom-0 z-20 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]`}>
        <div className="flex flex-wrap items-center gap-gutter-lg">
          <label className="inline-flex items-center gap-gutter-sm font-label text-label-lg">
            <input type="checkbox" className="w-4 h-4 accent-primary" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            แสดงบนเว็บไซต์ (เปิดขาย)
          </label>
          <label className="inline-flex items-center gap-gutter-sm font-body text-body-md">
            ลำดับ
            <input type="number" value={sort} onChange={(e) => setSort(Number(e.target.value))} className={`${inputClass} !w-20`} />
          </label>
          <div className="flex-1" />
          {originalSlug && (
            <button type="button" className={btnDanger} onClick={onDelete} disabled={pending}>
              ลบหลักสูตร
            </button>
          )}
          <button type="button" className={btnPrimary} onClick={onSave} disabled={pending}>
            {pending ? "กำลังบันทึก..." : "บันทึกหลักสูตร"}
          </button>
        </div>
        {error && <Alert kind="error">{error}</Alert>}
        {notice && <Alert kind="ok">{notice}</Alert>}
      </section>
    </div>
  );
}
