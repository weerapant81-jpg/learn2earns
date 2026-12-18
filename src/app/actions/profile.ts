"use server";

import { env, isSupabaseConfigured } from "@/lib/env";
import { normalizeThaiPhone } from "@/lib/phone";
import type { ProfileData } from "@/lib/profile";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { normalizeThaiTaxId } from "@/lib/taxid";

export type SaveProfileResult = { ok: true } | { ok: false; error: string };

const max = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);

/**
 * Saves the learner profile. Upserts on the server so it also works for accounts
 * created before the profiles table / signup trigger existed (no row yet).
 */
export async function saveProfile(input: Partial<ProfileData>): Promise<SaveProfileResult> {
  if (!isSupabaseConfigured) return { ok: false, error: "โหมดตัวอย่าง: ยังไม่ได้เชื่อมต่อ Supabase" };

  const firstName = max(input.first_name, 60);
  const lastName = max(input.last_name, 60);
  const fullName = firstName || lastName ? `${firstName} ${lastName}`.trim() : max(input.full_name, 120);
  const phone = normalizeThaiPhone(String(input.phone ?? ""));
  if (!fullName) return { ok: false, error: "กรอกชื่อและนามสกุล" };
  if (!phone) return { ok: false, error: "กรอกเบอร์โทรศัพท์ให้ถูกต้อง เช่น 0812345678" };

  const {
    data: { user },
  } = await (await createClient()).auth.getUser();
  if (!user) return { ok: false, error: "กรุณาเข้าสู่ระบบอีกครั้ง" };

  const row: Partial<ProfileData> & { id: string } = { id: user.id, full_name: fullName, phone };
  if (input.first_name !== undefined) Object.assign(row, { first_name: firstName, last_name: lastName });
  if (input.gender !== undefined) {
    if (!["", "female", "male", "unspecified"].includes(input.gender)) return { ok: false, error: "เพศไม่ถูกต้อง" };
    row.gender = input.gender;
  }
  if (input.birth_date !== undefined) {
    const bd = input.birth_date;
    if (bd && (!/^\d{4}-\d{2}-\d{2}$/.test(bd) || Number.isNaN(Date.parse(bd)) || bd > new Date().toISOString().slice(0, 10))) {
      return { ok: false, error: "วันเกิดไม่ถูกต้อง" };
    }
    row.birth_date = bd || null;
  }
  if (input.address !== undefined) row.address = max(input.address, 500);

  // Only accept photos stored in this member's own folder of our avatars bucket.
  if (input.avatar_url !== undefined) {
    const prefix = `${env.supabaseUrl}/storage/v1/object/public/avatars/${user.id}/`;
    const url = String(input.avatar_url);
    if (url && !url.startsWith(prefix)) return { ok: false, error: "รูปโปรไฟล์ไม่ถูกต้อง" };
    row.avatar_url = url;
  }

  if (input.wants_tax_invoice !== undefined) {
    row.wants_tax_invoice = Boolean(input.wants_tax_invoice);
    if (row.wants_tax_invoice) {
      const taxId = normalizeThaiTaxId(String(input.tax_id ?? ""));
      const taxPhone = normalizeThaiPhone(String(input.tax_phone ?? ""));
      const taxName = max(input.tax_name, 200);
      const taxAddress = max(input.tax_address, 500);
      if (!taxName) return { ok: false, error: "กรอกชื่อหรือชื่อบริษัทสำหรับออกใบกำกับภาษี" };
      if (!taxId) return { ok: false, error: "เลขประจำตัวผู้เสียภาษีต้องเป็นตัวเลข 13 หลักที่ถูกต้อง" };
      if (!taxAddress) return { ok: false, error: "กรอกที่อยู่สำหรับออกใบกำกับภาษี" };
      if (!taxPhone) return { ok: false, error: "กรอกเบอร์โทรสำหรับใบกำกับภาษีให้ถูกต้อง" };
      Object.assign(row, { tax_name: taxName, tax_id: taxId, tax_branch: max(input.tax_branch, 60), tax_address: taxAddress, tax_phone: taxPhone });
    }
  }

  const { error } = await createServiceClient().from("profiles").upsert(row, { onConflict: "id" });
  if (error) {
    console.error("[saveProfile] upsert failed:", error.code, error.message);
    return { ok: false, error: `บันทึกไม่สำเร็จ กรุณาลองใหม่ (รายละเอียด: ${error.message})` };
  }
  return { ok: true };
}
