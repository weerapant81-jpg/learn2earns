import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AccountShell, card } from "@/components/AccountShell";
import { Icon } from "@/components/Icon";
import { isSupabaseConfigured } from "@/lib/env";
import { emptyProfile, formatThaiDate, genderLabel, profileColumns, type ProfileData } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "โปรไฟล์ของฉัน — Learn2earns.net" };

export default function ProfilePage() {
  return (
    <AccountShell title="โปรไฟล์ของฉัน">
      <Suspense fallback={<p className="font-body text-body-md text-on-surface-variant">กำลังโหลด...</p>}>
        <ProfileView />
      </Suspense>
    </AccountShell>
  );
}

const demoProfile: ProfileData = { ...emptyProfile, full_name: "พิมพ์ชนก วงศ์สุวรรณ (ตัวอย่าง)", phone: "0812345678" };

async function ProfileView() {
  let profile = demoProfile;
  let email = "learner@example.com";
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/login?next=/account/profile");
    const { data } = await supabase.from("profiles").select(profileColumns).eq("id", user.id).maybeSingle();
    profile = { ...emptyProfile, ...(data ?? {}) } as ProfileData;
    email = user.email ?? "";
  }

  return (
    <>
      <section className={`${card} flex flex-col gap-gutter-lg`}>
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-title-lg text-on-surface">ข้อมูลพื้นฐาน</h2>
          <p className="font-body text-body-sm text-on-surface-variant">ข้อมูลบัญชีที่ใช้เข้าสู่ระบบและออกใบรับรอง</p>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-gutter-lg">
          {profile.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element -- user photo from Supabase Storage
            <img src={profile.avatar_url} alt="รูปโปรไฟล์" className="w-24 h-24 rounded-full object-cover border border-outline-variant" />
          ) : (
            <span className="w-24 h-24 rounded-full bg-surface-variant text-primary flex items-center justify-center font-headline text-headline-lg">
              {profile.full_name.trim().charAt(0) || "?"}
            </span>
          )}
          <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
            <span className="font-headline text-headline-md text-on-surface break-words">{profile.full_name || "ยังไม่ได้ระบุชื่อ"}</span>
            <span className="font-body text-body-md text-on-surface-variant break-all">{email}</span>
          </div>
          <Link
            href="/account/profile/edit"
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-2.5 rounded-sm border border-primary text-primary font-label text-label-lg hover:bg-surface-container-low self-start sm:self-center"
          >
            <Icon name="edit" className="text-title-md" /> แก้ไขโปรไฟล์
          </Link>
        </div>
      </section>

      <section className={`${card} flex flex-col gap-gutter-md`}>
        <h2 className="font-headline text-title-lg text-on-surface">ข้อมูลส่วนตัว</h2>
        <Rows
          rows={[
            ["ชื่อ-นามสกุล (บนใบรับรอง)", profile.full_name],
            ["เพศ", genderLabel[profile.gender] ?? ""],
            ["วันเกิด (พ.ศ.)", formatThaiDate(profile.birth_date)],
            ["หมายเลขโทรศัพท์มือถือ", profile.phone],
            ["อีเมล", email],
            ["ที่อยู่", profile.address],
          ]}
        />
      </section>

      <section className={`${card} flex flex-col gap-gutter-md`}>
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-title-lg text-on-surface">ข้อมูลใบกำกับภาษี</h2>
          {profile.wants_tax_invoice && (
            <span className="inline-flex items-center gap-gutter-xs rounded-full bg-secondary-container text-on-secondary-container px-gutter-sm py-1 font-label text-label-md">
              <Icon name="check_circle" className="text-title-md" /> ต้องการใบกำกับภาษี
            </span>
          )}
        </div>
        {profile.wants_tax_invoice ? (
          <Rows
            rows={[
              ["ชื่อบุคคล / บริษัท", profile.tax_name],
              ["เลขประจำตัวผู้เสียภาษี", profile.tax_id],
              ["สำนักงานใหญ่ / สาขา", profile.tax_branch],
              ["ที่อยู่", profile.tax_address],
              ["เบอร์โทรศัพท์", profile.tax_phone],
            ]}
          />
        ) : (
          <p className="font-body text-body-md text-on-surface-variant">
            ยังไม่ได้ขอใบกำกับภาษี หากต้องการ กด <Link href="/account/profile/edit" className="text-primary underline">แก้ไขโปรไฟล์</Link> แล้วเลือก “ต้องการใบกำกับภาษี”
          </p>
        )}
      </section>
    </>
  );
}

function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid grid-cols-1 sm:grid-cols-3 gap-x-gutter-lg gap-y-gutter-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="font-label text-label-lg text-on-surface-variant">{label}</dt>
          <dd className={`sm:col-span-2 font-body text-body-md whitespace-pre-line break-words ${value ? "text-on-surface" : "text-outline"}`}>
            {value || "ยังไม่มีข้อมูล"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
