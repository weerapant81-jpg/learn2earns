"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useState } from "react";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";
import { Icon } from "./Icon";

type Mode = "register" | "login";

const inputClass =
  "w-full py-2.5 rounded-sm bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary";

function Field({
  label,
  icon,
  aside,
  ...props
}: { label: string; icon?: string; aside?: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-gutter-xs">
      <div className="flex items-center justify-between">
        <span className="font-label text-label-md text-on-surface">{label}</span>
        {aside}
      </div>
      <div className="relative flex items-center">
        {icon && <Icon name={icon} className="text-title-lg text-on-surface-variant absolute left-3 pointer-events-none" />}
        <input {...props} className={`${inputClass} ${icon ? "pl-10" : "px-gutter-md"} pr-gutter-md`} />
      </div>
    </label>
  );
}

const primaryButton =
  "w-full mt-gutter-xs inline-flex items-center justify-center px-gutter-lg py-3 rounded-sm bg-primary text-on-primary hover:bg-primary-container transition-colors duration-state-change cursor-pointer font-label text-label-lg disabled:opacity-60";

function safeNext(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : null;
}

export function AuthCard({ readMode = false }: { readMode?: boolean }) {
  return readMode ? <AuthCardFromUrl /> : <AuthCardInner initialMode="register" next={null} />;
}

function AuthCardFromUrl() {
  const params = useSearchParams();
  const mode = params.get("mode") === "login" ? "login" : "register";
  const next = safeNext(params.get("next"));
  const initialError = params.get("error") === "confirm" ? "ลิงก์ยืนยันหมดอายุหรือไม่ถูกต้อง กรุณาเข้าสู่ระบบอีกครั้ง" : null;
  return <AuthCardInner key={mode} initialMode={next ? "login" : mode} next={next} initialError={initialError} />;
}

function AuthCardInner({
  initialMode,
  next,
  initialError = null,
}: {
  initialMode: Mode;
  next: string | null;
  initialError?: string | null;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const [notice, setNotice] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!isSupabaseConfigured) {
      setNotice("โหมดตัวอย่าง: ระบบสมาชิกจะเปิดใช้งานเมื่อเชื่อมต่อ Supabase แล้ว");
      return;
    }
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const supabase = createClient();
    setBusy(true);
    try {
      if (mode === "register") {
        const fullName = String(form.get("full_name") ?? "").trim();
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next ?? "/#catalog")}`,
          },
        });
        if (error) throw error;
        if (!data.session) {
          setNotice("สมัครสำเร็จ! กรุณากดลิงก์ยืนยันในอีเมลของคุณเพื่อเริ่มใช้งาน");
          return;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      router.push(next ?? "/#catalog");
      router.refresh();
    } catch (err) {
      setError(translateError(err));
    } finally {
      setBusy(false);
    }
  }

  async function onReset() {
    setError(null);
    const emailInput = document.querySelector<HTMLInputElement>('form input[name="email"]');
    const email = emailInput?.value.trim();
    if (!email) {
      setError("กรอกอีเมลก่อน แล้วกด ลืมรหัสผ่าน? อีกครั้ง");
      return;
    }
    if (!isSupabaseConfigured) return;
    await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/account/password`,
    });
    setNotice("ส่งลิงก์ตั้งรหัสผ่านใหม่ไปที่อีเมลแล้ว");
  }

  return (
    <div className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-xs text-center">
        <h1 className="font-headline text-headline-md text-on-surface">ยินดีต้อนรับสู่ Learn2earns.net</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          {next ? "เข้าสู่ระบบหรือสมัครสมาชิกก่อนดำเนินการต่อ" : "เข้าสู่ระบบหรือสมัครสมาชิกใหม่เพื่อเริ่มเรียน IC & CFP"}
        </p>
      </div>

      <div role="tablist" aria-label="ประเภทบัญชี" className="grid grid-cols-2 p-1 rounded bg-surface-container border border-outline-variant">
        {(["register", "login"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => {
              setMode(m);
              setError(null);
              setNotice(null);
            }}
            className={`py-2 rounded-sm font-label text-label-lg cursor-pointer ${
              mode === m ? "bg-surface-container-lowest text-primary" : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {m === "register" ? "สมัครสมาชิกใหม่" : "เข้าสู่ระบบ"}
          </button>
        ))}
      </div>

      <form key={mode} className="flex flex-col gap-gutter-md" onSubmit={onSubmit}>
        {mode === "register" && (
          <Field
            label="ชื่อ-นามสกุล (สำหรับออกใบรับรอง)"
            name="full_name"
            type="text"
            placeholder="เช่น พิมพ์ชนก วงศ์สุวรรณ"
            autoComplete="name"
            required
          />
        )}
        <Field label="อีเมลผู้เรียน" name="email" icon="mail" type="email" placeholder="name@example.com" inputMode="email" autoComplete="email" required />
        <Field
          label={mode === "register" ? "รหัสผ่าน (อย่างน้อย 8 ตัวอักษร)" : "รหัสผ่าน"}
          name="password"
          icon="lock"
          type="password"
          placeholder="••••••••"
          minLength={mode === "register" ? 8 : undefined}
          autoComplete={mode === "register" ? "new-password" : "current-password"}
          required
          aside={
            mode === "login" ? (
              <button type="button" onClick={onReset} className="font-body text-body-sm text-primary hover:underline cursor-pointer">
                ลืมรหัสผ่าน?
              </button>
            ) : undefined
          }
        />
        {error && (
          <p role="alert" className="rounded-sm bg-error-container text-on-error-container px-gutter-md py-2 font-body text-body-sm">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="rounded-sm bg-secondary-container text-on-secondary-container px-gutter-md py-2 font-body text-body-sm">
            {notice}
          </p>
        )}
        <button type="submit" disabled={busy} className={primaryButton}>
          {busy ? "กำลังดำเนินการ..." : mode === "register" ? "สมัครสมาชิกและเลือกคอร์สเรียน" : "เข้าสู่ห้องเรียน"}
        </button>
      </form>

      <div className="border-t border-outline-variant pt-gutter-md text-center">
        <p className="font-body text-body-sm text-on-surface-variant">
          รองรับการเรียนผ่านคอมพิวเตอร์ iPad และมือถือ • ซิงค์ความคืบหน้าอัตโนมัติ
        </p>
      </div>
    </div>
  );
}

function translateError(err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  if (/invalid login credentials/i.test(message)) return "อีเมลหรือรหัสผ่านไม่ถูกต้อง";
  if (/already registered|already been registered/i.test(message)) return "อีเมลนี้สมัครสมาชิกแล้ว กรุณาเข้าสู่ระบบ";
  if (/email not confirmed/i.test(message)) return "กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ (ตรวจสอบกล่องจดหมาย)";
  if (/password/i.test(message)) return "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร";
  return "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง";
}
