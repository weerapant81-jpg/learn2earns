"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { startCheckout } from "@/app/actions/checkout";
import { type Course, formatBaht } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";
import { Icon } from "./Icon";

type Method = "promptpay" | "card";

const methods: { id: Method; icon: string; title: string; detail: string }[] = [
  { id: "promptpay", icon: "qr_code_2", title: "Thai QR PromptPay", detail: "อนุมัติอัตโนมัติ เข้าเรียนได้ใน 10 วินาที" },
  { id: "card", icon: "credit_card", title: "บัตรเครดิต / เดบิต", detail: "รองรับ Visa, Mastercard, JCB" },
];

// Before Supabase/Stripe keys are set the card runs in demo mode (no real charge).
export function CheckoutCard({ course }: { course: Course }) {
  const [method, setMethod] = useState<Method>("promptpay");
  const [email, setEmail] = useState("");
  const [signedIn, setSignedIn] = useState<boolean | null>(isSupabaseConfigured ? null : false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    createClient()
      .auth.getUser()
      .then(({ data }) => {
        setSignedIn(Boolean(data.user));
        if (data.user?.email) setEmail(data.user.email);
      });
  }, []);

  function pay() {
    setError(null);
    if (!isSupabaseConfigured) {
      setSubmitted(true);
      return;
    }
    startTransition(async () => {
      const result = await startCheckout(course.slug, method);
      if (result?.error) setError(result.error);
    });
  }
  const shortName = course.badge.split("•").pop()?.trim() ?? course.title;

  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg">
      <div className="flex items-baseline justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
        <div className="flex flex-col">
          <span className="font-body text-body-sm text-on-surface-variant">ค่าลงทะเบียนเรียน</span>
          <div className="flex items-baseline gap-gutter-sm">
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">{formatBaht(course.price)}</span>
            {course.fullPrice && (
              <span className="font-body text-body-md text-on-surface-variant line-through tabular-nums">
                {formatBaht(course.fullPrice)}
              </span>
            )}
          </div>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md">
          เรียนได้ทันที
        </span>
      </div>

      <div className="flex flex-col gap-gutter-md">
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface">อีเมลผู้เรียน (สำหรับรับสิทธิ์เข้าห้องเรียน)</span>
          <div className="relative flex items-center">
            <Icon name="mail" className="text-title-lg text-on-surface-variant absolute left-3 pointer-events-none" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              readOnly={signedIn === true}
              placeholder={isSupabaseConfigured ? "เข้าสู่ระบบเพื่อใช้อีเมลของบัญชี" : "name@example.com"}
              className="w-full pl-10 pr-gutter-md py-2.5 rounded-sm bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
        </label>

        <div className="flex flex-col gap-gutter-sm" role="radiogroup" aria-label="เลือกช่องทางชำระเงิน">
          <span className="font-label text-label-md text-on-surface">เลือกช่องทางชำระเงิน</span>
          {methods.map((m) => {
            const selected = m.id === method;
            return (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  setMethod(m.id);
                  setSubmitted(false);
                }}
                className={`text-left rounded p-gutter-md flex items-center justify-between gap-gutter-md cursor-pointer ${
                  selected
                    ? "bg-surface-container-low border-2 border-primary"
                    : "bg-surface-container-lowest border border-outline-variant hover:border-primary"
                }`}
              >
                <div className="flex items-center gap-gutter-sm">
                  <Icon name={m.icon} className={`text-headline-md ${selected ? "text-primary" : "text-on-surface-variant"}`} />
                  <div className="flex flex-col">
                    <span className="font-label text-label-lg text-on-surface">{m.title}</span>
                    <span className="font-body text-body-sm text-on-surface-variant">{m.detail}</span>
                  </div>
                </div>
                <Icon
                  name={selected ? "radio_button_checked" : "radio_button_unchecked"}
                  className={`text-title-lg ${selected ? "text-primary" : "text-on-surface-variant"}`}
                />
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-surface-container-low rounded p-gutter-md flex flex-col gap-gutter-xs">
        <div className="flex items-center justify-between gap-gutter-md">
          <span className="font-body text-body-md text-on-surface-variant">คอร์ส {shortName}</span>
          <span className="font-body text-body-md text-on-surface tabular-nums">{formatBaht(course.price)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-body text-body-md text-on-surface-variant">ค่าธรรมเนียมระบบ</span>
          <span className="font-body text-body-md text-secondary">ฟรี</span>
        </div>
        <div className="border-t border-outline-variant pt-gutter-sm mt-gutter-xs flex items-center justify-between">
          <span className="font-title text-title-md text-on-surface">ยอดชำระสุทธิ</span>
          <span className="font-headline text-headline-sm text-primary tabular-nums">{formatBaht(course.price)}</span>
        </div>
      </div>

      {signedIn === false && isSupabaseConfigured ? (
        <Link
          href={`/login?next=/courses/${course.slug}`}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded-sm bg-primary text-on-primary hover:bg-primary-container transition-colors duration-state-change"
        >
          <Icon name="login" className="text-title-lg" />
          <span className="font-label text-label-lg">เข้าสู่ระบบ / สมัครสมาชิกเพื่อชำระเงิน</span>
        </Link>
      ) : (
        <button
          type="button"
          onClick={pay}
          disabled={pending || signedIn === null}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded-sm bg-primary text-on-primary hover:bg-primary-container transition-colors duration-state-change cursor-pointer disabled:opacity-60"
        >
          <Icon name="lock" className="text-title-lg" />
          <span className="font-label text-label-lg">{pending ? "กำลังไปหน้าชำระเงิน..." : "ชำระเงินและเริ่มเรียนทันที"}</span>
        </button>
      )}

      {error && (
        <p role="alert" className="rounded-sm bg-error-container text-on-error-container px-gutter-md py-2 font-body text-body-sm">
          {error}
        </p>
      )}

      {submitted && (
        <div role="status" className="bg-secondary-container text-on-secondary-container rounded p-gutter-md flex items-center gap-gutter-md">
          <Icon name="check_circle" className="text-headline-lg shrink-0" />
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg">
              {method === "promptpay" ? "สร้าง QR PromptPay สำเร็จ" : "เชื่อมต่อหน้าชำระด้วยบัตรสำเร็จ"}
            </span>
            <span className="font-body text-body-sm">
              สแกนชำระ {formatBaht(course.price)} เพื่อปลดล็อกห้องเรียน {shortName} ทันที (โหมดตัวอย่าง ยังไม่ตัดเงินจริง)
            </span>
            <Link href={`/learn/${course.slug}`} className="font-label text-label-md underline">
              ไปที่ห้องเรียน (ตัวอย่าง)
            </Link>
          </div>
        </div>
      )}

      <p className="font-body text-body-sm text-on-surface-variant text-center">
        รับประกันคุณภาพ • ออกใบกำกับภาษีเต็มรูปแบบได้หลังชำระเงิน
      </p>
    </div>
  );
}
