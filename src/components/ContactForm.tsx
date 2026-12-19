"use client";

import { type FormEvent, useState, useTransition } from "react";
import { sendContactMessage } from "@/app/actions/site";
import { Icon } from "./Icon";

const input =
  "w-full px-gutter-md py-2.5 rounded-sm bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary";
const topics = ["สอบถามคอร์สเรียน", "การชำระเงิน / ใบกำกับภาษี", "ปัญหาการเข้าเรียน / อุปกรณ์", "อื่น ๆ"];

export function ContactForm() {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const get = (k: string) => String(f.get(k) ?? "");
    setError(null);
    start(async () => {
      const r = await sendContactMessage({
        name: get("name"),
        email: get("email"),
        phone: get("phone"),
        topic: get("topic"),
        message: get("message"),
        website: get("website"),
      });
      if (!r.ok) return setError(r.error);
      form.reset();
      setSent(true);
    });
  }

  if (sent) {
    return (
      <div role="status" className="flex flex-col items-center gap-gutter-sm text-center py-gutter-xl">
        <Icon name="mark_email_read" className="text-[48px] text-secondary" />
        <p className="font-title text-title-lg text-on-surface">ส่งข้อความเรียบร้อยแล้ว</p>
        <p className="font-body text-body-md text-on-surface-variant">ทีมงานจะติดต่อกลับทางอีเมลหรือโทรศัพท์โดยเร็วที่สุด</p>
        <button type="button" onClick={() => setSent(false)} className="mt-gutter-sm font-label text-label-lg text-primary underline cursor-pointer">
          ส่งข้อความอีกครั้ง
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-md">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface">ชื่อ-นามสกุล *</span>
          <input name="name" required maxLength={120} className={input} autoComplete="name" />
        </label>
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface">เบอร์โทรศัพท์</span>
          <input name="phone" type="tel" maxLength={40} className={input} autoComplete="tel" />
        </label>
      </div>
      <label className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-md text-on-surface">อีเมล *</span>
        <input name="email" type="email" required maxLength={200} className={input} autoComplete="email" />
      </label>
      <label className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-md text-on-surface">เรื่องที่ติดต่อ</span>
        <select name="topic" className={input} defaultValue={topics[0]}>
          {topics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-md text-on-surface">ข้อความ *</span>
        <textarea name="message" required rows={5} maxLength={4000} className={input} />
      </label>
      {/* Spam trap: hidden from people, often filled by bots */}
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {error && (
        <p role="alert" className="rounded-sm bg-error-container text-on-error-container px-gutter-md py-2 font-body text-body-sm">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-sm bg-primary text-on-primary hover:bg-primary-container font-label text-label-lg disabled:opacity-60 cursor-pointer"
      >
        <Icon name="send" className="text-title-md" />
        {pending ? "กำลังส่ง..." : "ส่งข้อความถึงทีมงาน"}
      </button>
    </form>
  );
}
