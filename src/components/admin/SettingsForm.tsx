"use client";

import { type FormEvent, useState, useTransition } from "react";
import { saveSettings } from "@/app/actions/site";
import type { SiteSettings } from "@/lib/settings";
import { Icon } from "../Icon";
import { Alert, btnPrimary, card, Field, inputClass } from "./ui";

const socialFields: { key: keyof SiteSettings; label: string; placeholder: string }[] = [
  { key: "facebook", label: "Facebook Page", placeholder: "https://www.facebook.com/ชื่อเพจ" },
  { key: "line", label: "LINE Official Account (ลิงก์เพิ่มเพื่อน)", placeholder: "https://lin.ee/xxxxxxx" },
  { key: "youtube", label: "YouTube Channel", placeholder: "https://www.youtube.com/@ชื่อช่อง" },
  { key: "tiktok", label: "TikTok", placeholder: "https://www.tiktok.com/@ชื่อบัญชี" },
  { key: "instagram", label: "Instagram", placeholder: "https://www.instagram.com/ชื่อบัญชี" },
];

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const [s, setS] = useState(initial);
  const [pending, start] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (key: keyof SiteSettings, value: string) => setS((p) => ({ ...p, [key]: value }));

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setResult(null);
    start(async () => {
      const r = await saveSettings(s);
      setResult(r.ok ? { ok: true, text: "บันทึกแล้ว เว็บไซต์อัปเดตทันที" } : { ok: false, text: r.error });
    });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-lg">
      <section className={card}>
        <h2 className="font-headline text-title-lg text-on-surface">ลิงก์โซเชียลมีเดีย</h2>
        <p className="font-body text-body-sm text-on-surface-variant">ไอคอนจะแสดงบนเมนูด้านบนและ Footer เฉพาะช่องที่ใส่ลิงก์ไว้ ช่องไหนเว้นว่างจะไม่แสดง</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {socialFields.map((f) => (
            <Field key={f.key} label={f.label}>
              <input type="url" value={s[f.key]} onChange={(e) => set(f.key, e.target.value)} placeholder={f.placeholder} className={inputClass} />
            </Field>
          ))}
        </div>
      </section>
      <section className={card}>
        <h2 className="font-headline text-title-lg text-on-surface">ช่องทางติดต่อ (หน้า ติดต่อเรา)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <Field label="LINE ID" hint="เช่น @learn2earns">
            <input value={s.lineId} onChange={(e) => set("lineId", e.target.value)} className={inputClass} />
          </Field>
          <Field label="เบอร์โทรศัพท์">
            <input type="tel" value={s.phone} onChange={(e) => set("phone", e.target.value)} className={inputClass} />
          </Field>
          <Field label="อีเมลติดต่อ">
            <input type="email" value={s.email} onChange={(e) => set("email", e.target.value)} className={inputClass} />
          </Field>
          <Field label="เวลาทำการ" hint="เช่น จันทร์–ศุกร์ 9:00–18:00 น.">
            <input value={s.officeHours} onChange={(e) => set("officeHours", e.target.value)} className={inputClass} />
          </Field>
        </div>
      </section>
      {result && <Alert kind={result.ok ? "ok" : "error"}>{result.text}</Alert>}
      <button type="submit" className={`${btnPrimary} self-start`} disabled={pending}>
        <Icon name="save" className="text-title-md" /> {pending ? "กำลังบันทึก..." : "บันทึกการตั้งค่า"}
      </button>
    </form>
  );
}
