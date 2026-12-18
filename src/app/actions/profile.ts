"use server";

import { isSupabaseConfigured } from "@/lib/env";
import { normalizeThaiPhone } from "@/lib/phone";
import { createClient, createServiceClient } from "@/lib/supabase/server";

export type SaveProfileResult = { ok: true } | { ok: false; error: string };

/**
 * Saves the learner's certificate name and phone. Uses upsert on the server so it also works
 * for accounts created before the profiles table / signup trigger existed (no row yet).
 */
export async function saveProfile(fullName: string, phone: string): Promise<SaveProfileResult> {
  if (!isSupabaseConfigured) return { ok: false, error: "โหมดตัวอย่าง: ยังไม่ได้เชื่อมต่อ Supabase" };
  const name = fullName.trim();
  const normalized = normalizeThaiPhone(phone);
  if (!name) return { ok: false, error: "กรอกชื่อ-นามสกุล" };
  if (!normalized) return { ok: false, error: "กรอกเบอร์โทรศัพท์ให้ถูกต้อง เช่น 0812345678" };

  const {
    data: { user },
  } = await (await createClient()).auth.getUser();
  if (!user) return { ok: false, error: "กรุณาเข้าสู่ระบบอีกครั้ง" };

  const { error } = await createServiceClient()
    .from("profiles")
    .upsert({ id: user.id, full_name: name, phone: normalized }, { onConflict: "id" });
  if (error) {
    console.error("[saveProfile] upsert failed:", error.code, error.message);
    return { ok: false, error: `บันทึกไม่สำเร็จ กรุณาลองใหม่ (รายละเอียด: ${error.message})` };
  }
  return { ok: true };
}
