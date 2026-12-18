"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { isSupabaseConfigured } from "@/lib/env";
import { normalizeThaiPhone } from "@/lib/phone";
import { createClient } from "@/lib/supabase/client";

const inputClass =
  "w-full px-gutter-md py-2.5 rounded-sm bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary";

/** Asks for the certificate name and phone number (needed after Google / Apple sign-in). */
export function ProfileForm() {
  const router = useRouter();
  const params = useSearchParams();
  const nextParam = params.get("next");
  const next = nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/account";
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return router.replace("/login?next=/account/profile");
      const { data } = await supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle();
      setFullName(data?.full_name || String(user.user_metadata?.full_name ?? user.user_metadata?.name ?? ""));
      setPhone(data?.phone ?? "");
    });
  }, [router]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const normalized = normalizeThaiPhone(phone);
    if (!normalized) return setError("กรอกเบอร์โทรศัพท์ให้ถูกต้อง เช่น 0812345678");
    if (!fullName.trim()) return setError("กรอกชื่อ-นามสกุล");
    if (!isSupabaseConfigured) return setError("โหมดตัวอย่าง: ยังไม่ได้เชื่อมต่อ Supabase");
    setBusy(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { error } = user
      ? await supabase.from("profiles").update({ full_name: fullName.trim(), phone: normalized }).eq("id", user.id)
      : { error: new Error("no user") };
    setBusy(false);
    if (error) return setError("บันทึกไม่สำเร็จ กรุณาลองใหม่");
    router.push(next);
    router.refresh();
  }

  return (
    <form
      onSubmit={onSubmit}
      className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-md"
    >
      <div className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-md text-on-surface">ข้อมูลผู้เรียน</h1>
        <p className="font-body text-body-md text-on-surface-variant">กรอกครั้งเดียว ใช้สำหรับออกใบรับรองและติดต่อเรื่องการเรียน</p>
      </div>
      <label className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-md text-on-surface">ชื่อ-นามสกุล (สำหรับออกใบรับรอง)</span>
        <input value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" required className={inputClass} />
      </label>
      <label className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-md text-on-surface">เบอร์โทรศัพท์มือถือ</span>
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="0812345678"
          required
          className={inputClass}
        />
      </label>
      {error && (
        <p role="alert" className="rounded-sm bg-error-container text-on-error-container px-gutter-md py-2 font-body text-body-sm">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="w-full px-gutter-lg py-3 rounded-sm bg-primary text-on-primary font-label text-label-lg disabled:opacity-60 cursor-pointer"
      >
        {busy ? "กำลังบันทึก..." : "บันทึกและไปต่อ"}
      </button>
    </form>
  );
}
