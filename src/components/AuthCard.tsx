"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useState } from "react";
import { isSupabaseConfigured } from "@/lib/env";
import { normalizeThaiPhone } from "@/lib/phone";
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

const socialBase =
  "w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-sm border transition-colors duration-state-change cursor-pointer font-label text-label-lg disabled:opacity-60";
const socialButton = `${socialBase} border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low`;
const appleButton = `${socialBase} border-black bg-black text-white hover:bg-inverse-surface`;

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

function AppleMark() {
  return (
    <svg width="16" height="18" viewBox="0 0 814 1000" aria-hidden="true" fill="currentColor">
      <path d="M788 341c-6 4-108 62-108 190 0 149 131 201 135 203-1 3-21 72-69 142-43 62-88 124-156 124s-86-40-164-40c-77 0-104 41-166 41s-106-57-156-127C46 792 0 666 0 546c0-193 125-295 249-295 66 0 121 43 162 43 40 0 102-46 177-46 29 0 131 3 200 93zM555 160c31-37 53-88 53-139 0-7-1-14-2-20-50 2-110 34-146 76-28 32-55 83-55 135 0 8 1 16 2 18 3 1 9 2 14 2 45 0 102-30 134-72z" />
    </svg>
  );
}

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
  const reason = params.get("reason");
  const initialError =
    params.get("error") === "confirm"
      ? `เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง${reason ? ` (รายละเอียด: ${reason})` : ""}`
      : null;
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
        const phone = normalizeThaiPhone(String(form.get("phone") ?? ""));
        if (!phone) {
          setError("กรอกเบอร์โทรศัพท์ให้ถูกต้อง เช่น 0812345678");
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, phone },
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

  async function onOAuth(provider: "google" | "apple") {
    setError(null);
    setNotice(null);
    if (!isSupabaseConfigured) {
      setNotice("โหมดตัวอย่าง: ระบบสมาชิกจะเปิดใช้งานเมื่อเชื่อมต่อ Supabase แล้ว");
      return;
    }
    setBusy(true);
    const { error } = await createClient().auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next ?? "/#catalog")}` },
    });
    if (error) {
      setBusy(false);
      setError(provider === "google" ? "เข้าสู่ระบบด้วย Google ไม่สำเร็จ กรุณาลองใหม่" : "เข้าสู่ระบบด้วย Apple ไม่สำเร็จ กรุณาลองใหม่");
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
          {next ? "เข้าสู่ระบบหรือสมัครสมาชิกก่อนดำเนินการต่อ" : "เข้าสู่ระบบหรือสมัครสมาชิกใหม่เพื่อเริ่มเรียนติวสอบ IC License"}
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

      <div className="flex flex-col gap-gutter-sm">
        <button type="button" disabled={busy} onClick={() => onOAuth("google")} className={socialButton}>
          <GoogleMark />
          {mode === "register" ? "สมัครด้วยบัญชี Google" : "เข้าสู่ระบบด้วย Google"}
        </button>
        <button type="button" disabled={busy} onClick={() => onOAuth("apple")} className={appleButton}>
          <AppleMark />
          {mode === "register" ? "สมัครด้วย Apple ID" : "เข้าสู่ระบบด้วย Apple"}
        </button>
      </div>

      <div className="flex items-center gap-gutter-sm" aria-hidden="true">
        <span className="flex-1 border-t border-outline-variant" />
        <span className="font-body text-body-sm text-on-surface-variant">หรือใช้อีเมล</span>
        <span className="flex-1 border-t border-outline-variant" />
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
        {mode === "register" && (
          <Field
            label="เบอร์โทรศัพท์มือถือ"
            name="phone"
            icon="call"
            type="tel"
            placeholder="0812345678"
            inputMode="tel"
            autoComplete="tel"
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

      <p className="font-body text-body-sm text-on-surface-variant text-center -mt-gutter-sm">
        การสมัครหรือเข้าสู่ระบบถือว่ายอมรับ{" "}
        <a href="/terms" className="text-primary hover:underline">ข้อกำหนดการใช้งาน</a> และ{" "}
        <a href="/privacy" className="text-primary hover:underline">นโยบายความเป็นส่วนตัว</a>
      </p>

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
