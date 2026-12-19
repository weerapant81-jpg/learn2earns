"use client";

import { type ChangeEvent, useState } from "react";
import type { CourseFile } from "@/lib/data";
import { formatFileSize } from "@/lib/filesize";
import { createClient } from "@/lib/supabase/client";
import { Icon } from "../Icon";
import { btnOutline } from "./ui";

const BUCKET = "course-files";
const MAX_BYTES = 50 * 1024 * 1024;

/** Keeps object keys ASCII-safe; the original (Thai) name is kept separately for display and download. */
function safeKey(name: string) {
  const base = name
    .replace(/\.pdf$/i, "")
    .normalize("NFKD")
    .replace(/[^A-Za-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${Date.now()}-${base || "file"}.pdf`;
}

/** Several PDF handouts per course, uploaded to the private "course-files" bucket (admins only). */
export function CourseFilesField({
  files,
  folder,
  onChange,
}: {
  files: CourseFile[];
  folder: string;
  onChange: (files: CourseFile[]) => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onPick(e: ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!picked.length) return;
    setError(null);
    const supabase = createClient();
    const added: CourseFile[] = [];
    const problems: string[] = [];
    for (const file of picked) {
      if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) {
        problems.push(`${file.name}: รองรับเฉพาะ PDF`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        problems.push(`${file.name}: ไฟล์ใหญ่เกิน 50 MB`);
        continue;
      }
      setBusy(`กำลังอัปโหลด ${file.name}...`);
      const dir =
        folder
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, "-")
          .replace(/^-+|-+$/g, "") || "course";
      const path = `${dir}/${safeKey(file.name)}`;
      const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: "application/pdf" });
      if (upErr) problems.push(`${file.name}: ${upErr.message}`);
      else added.push({ name: file.name, path, size: file.size });
    }
    setBusy(null);
    if (added.length) onChange([...files, ...added]);
    if (problems.length) setError(`อัปโหลดไม่สำเร็จบางไฟล์ — ${problems.join(" • ")}`);
  }

  async function remove(index: number) {
    const file = files[index];
    if (!window.confirm(`ลบไฟล์ "${file.name}" ออกจากหลักสูตร? (ไฟล์จะถูกลบถาวร)`)) return;
    setBusy("กำลังลบไฟล์...");
    const { error: delErr } = await createClient().storage.from(BUCKET).remove([file.path]);
    setBusy(null);
    if (delErr) return setError(`ลบไม่สำเร็จ (${delErr.message})`);
    onChange(files.filter((_, i) => i !== index));
  }

  function move(index: number, dir: -1 | 1) {
    const next = [...files];
    const [f] = next.splice(index, 1);
    next.splice(index + dir, 0, f);
    onChange(next);
  }

  function rename(index: number, name: string) {
    onChange(files.map((f, i) => (i === index ? { ...f, name } : f)));
  }

  return (
    <div className="flex flex-col gap-gutter-sm">
      {files.length > 0 && (
        <ul className="flex flex-col divide-y divide-outline-variant rounded-sm border border-outline-variant bg-surface-container-lowest">
          {files.map((f, i) => (
            <li key={f.path} className="flex flex-wrap items-center gap-gutter-sm px-gutter-md py-2">
              <Icon name="picture_as_pdf" className="text-title-lg text-error shrink-0" />
              <input
                value={f.name}
                onChange={(e) => rename(i, e.target.value)}
                aria-label="ชื่อไฟล์ที่ผู้เรียนเห็น"
                className="flex-1 min-w-40 bg-transparent font-body text-body-md text-on-surface focus:outline-none focus:underline"
              />
              <span className="font-body text-body-sm text-on-surface-variant tabular-nums">{formatFileSize(f.size)}</span>
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  aria-label="เลื่อนขึ้น"
                  className="p-1 text-on-surface-variant disabled:opacity-30 cursor-pointer"
                >
                  <Icon name="arrow_upward" className="text-title-md" />
                </button>
                <button
                  type="button"
                  onClick={() => move(i, 1)}
                  disabled={i === files.length - 1}
                  aria-label="เลื่อนลง"
                  className="p-1 text-on-surface-variant disabled:opacity-30 cursor-pointer"
                >
                  <Icon name="arrow_downward" className="text-title-md" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(i)}
                  disabled={Boolean(busy)}
                  aria-label={`ลบ ${f.name}`}
                  className="p-1 text-error cursor-pointer"
                >
                  <Icon name="delete" className="text-title-md" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center gap-gutter-sm">
        <label className={`${btnOutline} ${busy ? "pointer-events-none opacity-60" : ""}`}>
          <Icon name="upload_file" className="text-title-md" />
          {busy ?? "อัปโหลดไฟล์ PDF (เลือกได้หลายไฟล์)"}
          <input type="file" accept="application/pdf,.pdf" multiple className="sr-only" onChange={onPick} disabled={Boolean(busy)} />
        </label>
        <span className="font-body text-body-sm text-on-surface-variant">
          ไฟล์ละไม่เกิน 50 MB • ดาวน์โหลดได้เฉพาะผู้ลงทะเบียน • กด “บันทึกหลักสูตร” หลังอัปโหลด
        </span>
      </div>
      {error && <span className="font-body text-body-sm text-error">{error}</span>}
    </div>
  );
}
