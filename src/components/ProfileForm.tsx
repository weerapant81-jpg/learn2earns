"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { type ChangeEvent, type FormEvent, useEffect, useState } from "react";
import { saveProfile } from "@/app/actions/profile";
import { isSupabaseConfigured } from "@/lib/env";
import { normalizeThaiPhone } from "@/lib/phone";
import { emptyProfile, genderLabel, profileColumns, type ProfileData } from "@/lib/profile";
import { createClient } from "@/lib/supabase/client";
import { normalizeThaiTaxId } from "@/lib/taxid";
import { Icon } from "./Icon";

const inputClass =
  "w-full px-gutter-md py-2.5 rounded-sm bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary read-only:bg-surface-container read-only:text-on-surface-variant";

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-gutter-xs">
      <span className="font-label text-label-md text-on-surface">{label}</span>
      {children}
      {hint && <span className="font-body text-body-sm text-on-surface-variant">{hint}</span>}
    </label>
  );
}

/** Member profile: photo, contact details and optional tax-invoice details. Also used right after Google / Apple sign-in. */
export function ProfileForm() {
  const router = useRouter();
  const params = useSearchParams();
  const nextParam = params.get("next");
  const onboarding = Boolean(nextParam);
  const next = nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/account/profile";

  const [profile, setProfile] = useState<ProfileData>(emptyProfile);
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [birth, setBirth] = useState({ d: "", m: "", y: "" }); // y = Buddhist era

  const set = <K extends keyof ProfileData>(key: K, value: ProfileData[K]) => setProfile((p) => ({ ...p, [key]: value }));

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return router.replace("/login?next=/account/profile/edit");
      setUserId(user.id);
      setEmail(user.email ?? "");
      const { data } = await supabase.from("profiles").select(profileColumns).eq("id", user.id).maybeSingle();
      const row = { ...emptyProfile, ...(data ?? {}) } as ProfileData;
      if (!row.full_name) row.full_name = String(user.user_metadata?.full_name ?? user.user_metadata?.name ?? "");
      if (!row.first_name && !row.last_name && row.full_name) {
        const [first, ...rest] = row.full_name.trim().split(/\s+/);
        row.first_name = first;
        row.last_name = rest.join(" ");
      }
      row.phone = row.phone.replace(/^0/, ""); // shown after a fixed +66 prefix
      if (row.birth_date) {
        const [y, m, d] = row.birth_date.split("-");
        setBirth({ d, m, y: String(Number(y) + 543) });
      }
      setProfile(row);
    });
  }, [router]);

  async function onPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return setError("รองรับเฉพาะไฟล์ JPG, PNG หรือ WebP");
    if (file.size > MAX_PHOTO_BYTES) return setError("รูปต้องมีขนาดไม่เกิน 2 MB");
    if (!isSupabaseConfigured || !userId) return setError("โหมดตัวอย่าง: ยังไม่ได้เชื่อมต่อ Supabase");
    setUploading(true);
    const supabase = createClient();
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `${userId}/avatar-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from("avatars").upload(path, file, { contentType: file.type });
    setUploading(false);
    if (upErr) return setError(`อัปโหลดรูปไม่สำเร็จ (รายละเอียด: ${upErr.message})`);
    set("avatar_url", supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl);
    setNotice("อัปโหลดรูปแล้ว กด บันทึก เพื่อยืนยัน");
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!profile.first_name.trim() || !profile.last_name.trim()) return setError("กรอกชื่อจริงและนามสกุล");
    if (!profile.gender) return setError("เลือกเพศ");
    if (!normalizeThaiPhone(profile.phone)) return setError("กรอกเบอร์โทรศัพท์ให้ถูกต้อง เช่น 812345678");
    let birthDate: string | null = null;
    if (birth.d || birth.m || birth.y) {
      const d = Number(birth.d), m = Number(birth.m), y = Number(birth.y) - 543;
      const date = new Date(Date.UTC(y, m - 1, d));
      if (!d || !m || !birth.y || date.getUTCDate() !== d || date.getUTCMonth() !== m - 1 || y < 1900 || date > new Date()) {
        return setError("วันเกิดไม่ถูกต้อง (ปีเป็น พ.ศ. เช่น 2530)");
      }
      birthDate = date.toISOString().slice(0, 10);
    }
    if (profile.wants_tax_invoice && !normalizeThaiTaxId(profile.tax_id)) {
      return setError("เลขประจำตัวผู้เสียภาษีต้องเป็นตัวเลข 13 หลักที่ถูกต้อง");
    }
    setBusy(true);
    const result = await saveProfile({ ...profile, birth_date: birthDate });
    setBusy(false);
    if (!result.ok) return setError(result.error);
    router.push(next);
    router.refresh();
  }

  function copyPersonalToTax() {
    setProfile((p) => ({
      ...p,
      tax_name: p.tax_name || `${p.first_name} ${p.last_name}`.trim(),
      tax_address: p.address,
      tax_phone: normalizeThaiPhone(p.phone) ?? p.phone,
    }));
  }

  const displayName = `${profile.first_name} ${profile.last_name}`.trim() || profile.full_name;
  const initial = displayName.charAt(0) || "?";

  return (
    <form
      onSubmit={onSubmit}
      className="w-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-lg"
    >
      <div className="flex flex-col gap-gutter-xs">
        <h2 className="font-headline text-title-lg text-on-surface">ข้อมูลทั่วไป</h2>
        <p className="font-body text-body-md text-on-surface-variant">
          {onboarding ? "กรอกครั้งเดียว ใช้สำหรับออกใบรับรองและติดต่อเรื่องการเรียน" : "แก้ไขข้อมูลพื้นฐาน เช่น ชื่อและรูปภาพที่ใช้ใน Learn2earns.net"}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-gutter-lg pb-gutter-lg border-b border-outline-variant">
        {profile.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element -- user photo from Supabase Storage
          <img src={profile.avatar_url} alt="รูปโปรไฟล์" className="w-24 h-24 rounded-full object-cover border border-outline-variant" />
        ) : (
          <span className="w-24 h-24 rounded-full bg-surface-variant text-primary flex items-center justify-center font-headline text-headline-lg">
            {initial}
          </span>
        )}
        <div className="flex flex-col gap-gutter-xs min-w-0">
          <span className="font-headline text-title-lg text-on-surface break-words">{displayName || "ผู้เรียน"}</span>
          <span className="font-body text-body-md text-on-surface-variant break-all">{email}</span>
          <label className="mt-gutter-xs inline-flex items-center gap-gutter-xs px-gutter-sm py-1.5 rounded-sm border border-primary font-label text-label-md text-primary hover:bg-surface-container-low cursor-pointer w-fit">
            <Icon name="photo_camera" className="text-title-md" />
            {uploading ? "กำลังอัปโหลด..." : profile.avatar_url ? "เปลี่ยนรูปโปรไฟล์" : "เพิ่มรูปโปรไฟล์"}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onPhoto} disabled={uploading} />
          </label>
          <span className="font-body text-body-sm text-on-surface-variant">JPG, PNG หรือ WebP ไม่เกิน 2 MB</span>
        </div>
      </div>

      <fieldset className="flex flex-col gap-gutter-md">
        <Field label="อีเมล" hint="ใช้เข้าสู่ระบบ แก้ไขไม่ได้">
          <input value={email} readOnly className={inputClass} />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <Field label="ชื่อจริง *">
            <input value={profile.first_name} onChange={(e) => set("first_name", e.target.value)} autoComplete="given-name" required className={inputClass} />
          </Field>
          <Field label="นามสกุล *">
            <input value={profile.last_name} onChange={(e) => set("last_name", e.target.value)} autoComplete="family-name" required className={inputClass} />
          </Field>
        </div>
        <p className="font-body text-body-sm text-on-surface-variant -mt-gutter-sm">ชื่อและนามสกุลนี้จะพิมพ์บนใบรับรอง</p>

        <div role="radiogroup" aria-label="เพศ" className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface">เพศ *</span>
          <div className="flex flex-wrap gap-gutter-lg">
            {(["female", "male", "unspecified"] as const).map((g) => (
              <label key={g} className="inline-flex items-center gap-gutter-xs font-body text-body-md text-on-surface cursor-pointer">
                <input type="radio" name="gender" checked={profile.gender === g} onChange={() => set("gender", g)} className="w-4 h-4 accent-primary" />
                {genderLabel[g]}
              </label>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface">วันเกิด</span>
          <div className="flex gap-gutter-sm">
            {([["d", "วัน", "01", 2], ["m", "เดือน", "01", 2], ["y", "ปี (พ.ศ.)", "2530", 4]] as const).map(([key, label, ph, len]) => (
              <label key={key} className="flex flex-col gap-gutter-xs">
                <span className="font-body text-body-sm text-on-surface-variant">{label}</span>
                <input
                  value={birth[key]}
                  onChange={(e) => setBirth((b) => ({ ...b, [key]: e.target.value.replace(/\D/g, "").slice(0, len) }))}
                  inputMode="numeric"
                  placeholder={ph}
                  className={`${inputClass} ${len === 4 ? "!w-24" : "!w-16"} text-center`}
                />
              </label>
            ))}
          </div>
        </div>

        <Field label="หมายเลขโทรศัพท์มือถือ *">
          <div className="flex">
            <span className="inline-flex items-center px-gutter-md rounded-l-sm border border-r-0 border-outline-variant bg-surface-container font-body text-body-md text-on-surface-variant">
              +66
            </span>
            <input
              value={profile.phone}
              onChange={(e) => set("phone", e.target.value)}
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="812345678"
              required
              className={`${inputClass} rounded-l-none`}
            />
          </div>
        </Field>
        <Field label="ที่อยู่">
          <textarea
            value={profile.address}
            onChange={(e) => set("address", e.target.value)}
            rows={3}
            autoComplete="street-address"
            placeholder="บ้านเลขที่ ถนน แขวง/ตำบล เขต/อำเภอ จังหวัด รหัสไปรษณีย์"
            className={inputClass}
          />
        </Field>
      </fieldset>

      <fieldset className="flex flex-col gap-gutter-md border-t border-outline-variant pt-gutter-lg">
        <label className="flex items-start gap-gutter-sm cursor-pointer">
          <input
            type="checkbox"
            checked={profile.wants_tax_invoice}
            onChange={(e) => set("wants_tax_invoice", e.target.checked)}
            className="mt-1 w-4 h-4 accent-primary"
          />
          <span className="flex flex-col">
            <span className="font-label text-label-lg text-on-surface">ต้องการใบกำกับภาษี</span>
            <span className="font-body text-body-sm text-on-surface-variant">กรอกครั้งเดียว ใช้ออกใบกำกับภาษีทุกครั้งที่ซื้อคอร์ส</span>
          </span>
        </label>

        {profile.wants_tax_invoice && (
          <div className="flex flex-col gap-gutter-md rounded bg-surface-container-low border border-outline-variant p-gutter-md">
            <button type="button" onClick={copyPersonalToTax} className="self-start font-label text-label-md text-primary hover:underline cursor-pointer">
              ใช้ชื่อ ที่อยู่ และเบอร์โทรเดียวกับข้อมูลส่วนตัว
            </button>
            <Field label="ชื่อบุคคลหรือชื่อบริษัท">
              <input value={profile.tax_name} onChange={(e) => set("tax_name", e.target.value)} required className={inputClass} />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <Field label="เลขประจำตัวผู้เสียภาษี (13 หลัก)">
                <input
                  value={profile.tax_id}
                  onChange={(e) => set("tax_id", e.target.value)}
                  inputMode="numeric"
                  maxLength={17}
                  placeholder="0105500000000"
                  required
                  className={inputClass}
                />
              </Field>
              <Field label="สำนักงานใหญ่ / สาขา" hint="บุคคลธรรมดาเว้นว่างได้">
                <input value={profile.tax_branch} onChange={(e) => set("tax_branch", e.target.value)} placeholder="สำนักงานใหญ่" className={inputClass} />
              </Field>
            </div>
            <Field label="ที่อยู่สำหรับออกใบกำกับภาษี">
              <textarea value={profile.tax_address} onChange={(e) => set("tax_address", e.target.value)} rows={3} required className={inputClass} />
            </Field>
            <Field label="เบอร์โทรศัพท์">
              <input value={profile.tax_phone} onChange={(e) => set("tax_phone", e.target.value)} type="tel" inputMode="tel" required className={inputClass} />
            </Field>
          </div>
        )}
      </fieldset>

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
      <button
        type="submit"
        disabled={busy || uploading}
        className="w-full px-gutter-lg py-3 rounded-sm bg-primary text-on-primary font-label text-label-lg disabled:opacity-60 cursor-pointer"
      >
        {busy ? "กำลังบันทึก..." : onboarding ? "บันทึกและไปต่อ" : "บันทึกข้อมูล"}
      </button>
    </form>
  );
}
