"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteInstructor, saveInstructor } from "@/app/actions/admin";
import type { Instructor } from "@/lib/data";
import { Icon } from "../Icon";
import { ImageUpload } from "./ImageUpload";
import { Alert, btnDanger, btnOutline, btnPrimary, card, Field, inputClass } from "./ui";

export const blankInstructor: Instructor = {
  id: "",
  shortName: "",
  name: "",
  displayName: "",
  initial: "",
  headline: "",
  headlineTone: "primary",
  bio: "",
  cardBio: "",
  metrics: [],
  history: [],
  credentials: [],
};

const iconBtn = "w-8 h-8 inline-flex items-center justify-center rounded-sm text-on-surface-variant hover:bg-surface-container cursor-pointer";

export function InstructorEditor({
  initial,
  initialPublished = true,
  initialSort = 0,
  originalId,
}: {
  initial: Instructor;
  initialPublished?: boolean;
  initialSort?: number;
  originalId?: string;
}) {
  const router = useRouter();
  const [inst, setInst] = useState<Instructor>(initial);
  const [published, setPublished] = useState(initialPublished);
  const [sort, setSort] = useState(initialSort);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const set = <K extends keyof Instructor>(key: K, value: Instructor[K]) => setInst((x) => ({ ...x, [key]: value }));

  function onSave() {
    setError(null);
    setNotice(null);
    start(async () => {
      const result = await saveInstructor(inst, { published, sort, originalId });
      if (!result.ok) return setError(result.error);
      setNotice("บันทึกแล้ว หน้าเว็บอัปเดตทันที");
      if (originalId !== inst.id) router.replace(`/admin/instructors/${inst.id}`);
      else router.refresh();
    });
  }

  function onDelete() {
    if (!originalId) return;
    if (!window.confirm(`ลบติวเตอร์ “${inst.displayName || inst.name}”? หลักสูตรที่ผูกกับติวเตอร์นี้จะไม่แสดงผู้สอน`)) return;
    start(async () => {
      const result = await deleteInstructor(originalId);
      if (!result.ok) return setError(result.error);
      router.push("/admin/instructors");
    });
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className={card}>
        <h2 className="font-headline text-title-lg text-on-surface">ข้อมูลติวเตอร์</h2>
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface">รูปติวเตอร์</span>
          <ImageUpload value={inst.photoUrl} onChange={(url) => set("photoUrl", url || undefined)} folder="instructors" shape="round" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <Field label="ชื่อเต็มพร้อมคุณวุฒิ *" hint="เช่น วีระพันธ์ เต็มดวง, CFP">
            <input value={inst.name} onChange={(e) => set("name", e.target.value)} className={inputClass} />
          </Field>
          <Field label="รหัสในลิงก์ *" hint={`ลิงก์: learn2earns.net/instructors/${inst.id || "..."}`}>
            <input
              value={inst.id}
              onChange={(e) => set("id", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
              placeholder="เช่น weerapan"
              className={`${inputClass} font-mono`}
            />
          </Field>
          <Field label="ชื่อที่แสดงบนการ์ด" hint="เช่น อ.วีระพันธ์ เต็มดวง">
            <input value={inst.displayName} onChange={(e) => set("displayName", e.target.value)} className={inputClass} />
          </Field>
          <Field label="ชื่อย่อในแท็บ" hint="เช่น อ.วีระพันธ์ (CFP®)">
            <input value={inst.shortName} onChange={(e) => set("shortName", e.target.value)} className={inputClass} />
          </Field>
          <Field label="หัวข้อความเชี่ยวชาญ" hint="เช่น CFP® Certified Financial Planner">
            <input value={inst.headline} onChange={(e) => set("headline", e.target.value)} className={inputClass} />
          </Field>
          <Field label="ตำแหน่ง / บทบาท">
            <input value={inst.role ?? ""} onChange={(e) => set("role", e.target.value || undefined)} className={inputClass} />
          </Field>
          <Field label="สีหัวข้อ">
            <select value={inst.headlineTone} onChange={(e) => set("headlineTone", e.target.value as Instructor["headlineTone"])} className={inputClass}>
              <option value="primary">น้ำตาลแดง</option>
              <option value="secondary">เขียว</option>
            </select>
          </Field>
          <Field label="อักษรย่อ (ใช้เมื่อไม่มีรูป)">
            <input value={inst.initial} maxLength={2} onChange={(e) => set("initial", e.target.value)} className={`${inputClass} !w-24`} />
          </Field>
          <Field label="แนะนำตัวสั้น (บนการ์ดหน้าแรก)" className="md:col-span-2">
            <textarea rows={2} value={inst.cardBio} onChange={(e) => set("cardBio", e.target.value)} className={inputClass} />
          </Field>
          <Field label="ประวัติโดยละเอียด (หน้าโปรไฟล์)" className="md:col-span-2">
            <textarea rows={5} value={inst.bio} onChange={(e) => set("bio", e.target.value)} className={inputClass} />
          </Field>
        </div>
      </section>

      <ListEditor
        title="ตัวเลขเด่น"
        hint="เช่น 8+ ปี / ประสบการณ์สาย Wealth (ใส่เฉพาะตัวเลขที่ตรวจสอบได้)"
        items={inst.metrics}
        empty={{ value: "", label: "" }}
        onChange={(v) => set("metrics", v)}
        fields={[
          { key: "value", label: "ตัวเลข", width: "w-40" },
          { key: "label", label: "คำอธิบาย" },
        ]}
      />
      <ListEditor
        title="ประวัติการทำงาน"
        items={inst.history}
        empty={{ title: "", period: "", detail: "" }}
        onChange={(v) => set("history", v)}
        fields={[
          { key: "title", label: "ตำแหน่ง — องค์กร" },
          { key: "period", label: "ช่วงเวลา", width: "w-40" },
          { key: "detail", label: "รายละเอียด", textarea: true },
        ]}
      />
      <ListEditor
        title="ใบอนุญาตและคุณวุฒิ"
        items={inst.credentials}
        empty={{ title: "", issuer: "", icon: "verified" as const }}
        onChange={(v) => set("credentials", v)}
        fields={[
          { key: "title", label: "ชื่อใบอนุญาต / ปริญญา" },
          { key: "issuer", label: "ออกโดย" },
        ]}
      />

      <section className={`${card} sticky bottom-0 z-20 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]`}>
        <div className="flex flex-wrap items-center gap-gutter-lg">
          <label className="inline-flex items-center gap-gutter-sm font-label text-label-lg">
            <input type="checkbox" className="w-4 h-4 accent-primary" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            แสดงบนเว็บไซต์
          </label>
          <label className="inline-flex items-center gap-gutter-sm font-body text-body-md">
            ลำดับ
            <input type="number" value={sort} onChange={(e) => setSort(Number(e.target.value))} className={`${inputClass} !w-20`} />
          </label>
          <div className="flex-1" />
          {originalId && (
            <button type="button" className={btnDanger} onClick={onDelete} disabled={pending}>
              ลบติวเตอร์
            </button>
          )}
          <button type="button" className={btnPrimary} onClick={onSave} disabled={pending}>
            {pending ? "กำลังบันทึก..." : "บันทึกติวเตอร์"}
          </button>
        </div>
        {error && <Alert kind="error">{error}</Alert>}
        {notice && <Alert kind="ok">{notice}</Alert>}
      </section>
    </div>
  );
}

type FieldDef<T> = { key: keyof T & string; label: string; width?: string; textarea?: boolean };

function ListEditor<T extends Record<string, unknown>>({
  title,
  hint,
  items,
  empty,
  fields,
  onChange,
}: {
  title: string;
  hint?: string;
  items: T[];
  empty: T;
  fields: FieldDef<T>[];
  onChange: (items: T[]) => void;
}) {
  return (
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div>
          <h2 className="font-headline text-title-lg text-on-surface">{title}</h2>
          {hint && <p className="font-body text-body-sm text-on-surface-variant">{hint}</p>}
        </div>
        <button type="button" className={btnOutline} onClick={() => onChange([...items, { ...empty }])}>
          <Icon name="add" className="text-title-md" /> เพิ่ม
        </button>
      </div>
      {items.length === 0 && <p className="font-body text-body-md text-on-surface-variant">ยังไม่มีรายการ</p>}
      {items.map((item, i) => (
        <div key={i} className="flex flex-wrap items-end gap-gutter-sm rounded-sm border border-outline-variant p-gutter-md">
          {fields.map((f) => (
            <Field key={f.key} label={f.label} className={f.textarea ? "basis-full" : (f.width ?? "flex-1 min-w-48")}>
              {f.textarea ? (
                <textarea
                  rows={2}
                  value={String(item[f.key] ?? "")}
                  onChange={(e) => onChange(items.map((x, j) => (j === i ? { ...x, [f.key]: e.target.value } : x)))}
                  className={inputClass}
                />
              ) : (
                <input
                  value={String(item[f.key] ?? "")}
                  onChange={(e) => onChange(items.map((x, j) => (j === i ? { ...x, [f.key]: e.target.value } : x)))}
                  className={inputClass}
                />
              )}
            </Field>
          ))}
          <button type="button" className={iconBtn} aria-label="ลบรายการ" onClick={() => onChange(items.filter((_, j) => j !== i))}>
            <Icon name="delete" />
          </button>
        </div>
      ))}
    </section>
  );
}
