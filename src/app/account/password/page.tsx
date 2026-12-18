"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { BackHeader } from "@/components/SiteHeader";
import { createClient } from "@/lib/supabase/client";

export default function NewPasswordPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password") ?? "");
    setBusy(true);
    const { error } = await createClient().auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setError("ตั้งรหัสผ่านไม่สำเร็จ ลิงก์อาจหมดอายุ กรุณาขอลิงก์ใหม่");
      return;
    }
    router.push("/account");
  }

  return (
    <>
      <BackHeader href="/" label="กลับหน้าหลัก" />
      <main className="flex-1 flex items-center justify-center px-gutter-md py-section">
        <form onSubmit={onSubmit} className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-md">
          <h1 className="font-headline text-headline-md text-on-surface">ตั้งรหัสผ่านใหม่</h1>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">รหัสผ่านใหม่ (อย่างน้อย 8 ตัวอักษร)</span>
            <input
              name="password"
              type="password"
              minLength={8}
              required
              autoComplete="new-password"
              className="w-full px-gutter-md py-2.5 rounded-sm border border-outline-variant text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </label>
          {error && <p role="alert" className="rounded-sm bg-error-container text-on-error-container px-gutter-md py-2 font-body text-body-sm">{error}</p>}
          <button type="submit" disabled={busy} className="w-full px-gutter-lg py-3 rounded-sm bg-primary text-on-primary font-label text-label-lg disabled:opacity-60 cursor-pointer">
            บันทึกรหัสผ่าน
          </button>
        </form>
      </main>
    </>
  );
}
