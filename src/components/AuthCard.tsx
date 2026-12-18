"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Icon } from "./Icon";

type Mode = "register" | "login";

const inputClass =
  "w-full py-2.5 rounded-sm bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary";

function Field({ label, icon, aside, ...props }: { label: string; icon?: string; aside?: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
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

// UI only for now: sign-up and login will be connected to Supabase Auth in the next phase.
export function AuthCard({ readMode = false }: { readMode?: boolean }) {
  return readMode ? <AuthCardFromUrl /> : <AuthCardInner initialMode="register" />;
}

function AuthCardFromUrl() {
  const params = useSearchParams();
  return <AuthCardInner key={params.get("mode")} initialMode={params.get("mode") === "login" ? "login" : "register"} />;
}

function AuthCardInner({ initialMode }: { initialMode: Mode }) {
  const [mode, setMode] = useState<Mode>(initialMode);

  return (
    <div className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-xs text-center">
        <h1 className="font-headline text-headline-md text-on-surface">ยินดีต้อนรับสู่ Learn2earns.net</h1>
        <p className="font-body text-body-md text-on-surface-variant">เข้าสู่ระบบหรือสมัครสมาชิกใหม่เพื่อเริ่มเรียน IC &amp; CFP</p>
      </div>

      <div role="tablist" aria-label="ประเภทบัญชี" className="grid grid-cols-2 p-1 rounded bg-surface-container border border-outline-variant">
        {(["register", "login"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={`py-2 rounded-sm font-label text-label-lg cursor-pointer ${
              mode === m ? "bg-surface-container-lowest text-primary" : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {m === "register" ? "สมัครสมาชิกใหม่" : "เข้าสู่ระบบ"}
          </button>
        ))}
      </div>

      {mode === "register" ? (
        <form className="flex flex-col gap-gutter-md" onSubmit={(e) => e.preventDefault()}>
          <Field label="ชื่อ-นามสกุล (สำหรับออกใบรับรอง)" type="text" placeholder="เช่น พิมพ์ชนก วงศ์สุวรรณ" autoComplete="name" />
          <Field label="อีเมลผู้เรียน" icon="mail" type="email" placeholder="name@example.com" inputMode="email" autoComplete="email" />
          <Field label="รหัสผ่าน (อย่างน้อย 8 ตัวอักษร)" icon="lock" type="password" placeholder="••••••••" minLength={8} autoComplete="new-password" />
          <button
            type="submit"
            className="w-full mt-gutter-xs inline-flex items-center justify-center px-gutter-lg py-3 rounded-sm bg-primary text-on-primary hover:bg-primary-container transition-colors duration-state-change cursor-pointer font-label text-label-lg"
          >
            สมัครสมาชิกและเลือกคอร์สเรียน
          </button>
        </form>
      ) : (
        <form className="flex flex-col gap-gutter-md" onSubmit={(e) => e.preventDefault()}>
          <Field label="อีเมลผู้เรียน" icon="mail" type="email" placeholder="name@example.com" inputMode="email" autoComplete="email" />
          <Field
            label="รหัสผ่าน"
            icon="lock"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            aside={
              <a href="#reset" className="font-body text-body-sm text-primary hover:underline">
                ลืมรหัสผ่าน?
              </a>
            }
          />
          <button
            type="submit"
            className="w-full mt-gutter-xs inline-flex items-center justify-center px-gutter-lg py-3 rounded-sm bg-primary text-on-primary hover:bg-primary-container transition-colors duration-state-change cursor-pointer font-label text-label-lg"
          >
            เข้าสู่ห้องเรียน
          </button>
        </form>
      )}

      <div className="border-t border-outline-variant pt-gutter-md text-center">
        <p className="font-body text-body-sm text-on-surface-variant">
          รองรับการเรียนผ่านคอมพิวเตอร์ iPad และมือถือ • ซิงค์ความคืบหน้าอัตโนมัติ
        </p>
      </div>
    </div>
  );
}
