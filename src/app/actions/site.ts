"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { isSupabaseConfigured } from "@/lib/env";
import { parseIntroVideo } from "@/lib/intro";
import { emptySettings, SETTINGS_TAG, type SiteSettings } from "@/lib/settings";
import { createClient, createServiceClient } from "@/lib/supabase/server";

type Result = { ok: true } | { ok: false; error: string };

const str = (v: unknown, max = 500) =>
  String(v ?? "")
    .trim()
    .slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function httpsOrEmpty(v: unknown) {
  const s = str(v);
  if (!s) return "";
  try {
    const url = new URL(s);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Admin: save social links and contact details shown on the site. */
export async function saveSettings(input: Partial<SiteSettings>): Promise<Result> {
  try {
    await requireAdmin();
    const next: SiteSettings = { ...emptySettings };
    for (const key of ["facebook", "line", "youtube", "tiktok", "instagram"] as const) {
      const url = httpsOrEmpty(input[key]);
      if (url === null) return { ok: false, error: `ลิงก์ ${key} ต้องขึ้นต้นด้วย https://` };
      next[key] = url;
    }
    next.lineId = str(input.lineId, 60);
    next.email = str(input.email, 200);
    if (next.email && !EMAIL.test(next.email)) return { ok: false, error: "อีเมลติดต่อไม่ถูกต้อง" };
    next.phone = str(input.phone, 40);
    next.officeHours = str(input.officeHours, 120);
    next.introVideo = str(input.introVideo, 300);
    if (next.introVideo && !parseIntroVideo(next.introVideo)) {
      return { ok: false, error: "วิดีโอแนะนำต้องเป็น Video ID ของ Bunny หรือลิงก์ YouTube" };
    }
    next.introTitle = str(input.introTitle, 120);
    next.introBenefits = str(input.introBenefits, 3000)
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 12)
      .join("\n");
    const { error } = await createServiceClient()
      .from("site_settings")
      .upsert({ id: "main", data: next, updated_at: new Date().toISOString() }, { onConflict: "id" });
    if (error) throw error;
    updateTag(SETTINGS_TAG);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export type ContactInput = { name: string; email: string; phone: string; topic: string; message: string; website?: string };

/** Public contact form: stores the message for admins to read in /admin/messages. */
export async function sendContactMessage(input: ContactInput): Promise<Result> {
  // Hidden "website" field: real visitors leave it empty, simple bots fill it in.
  if (str(input.website)) return { ok: true };
  const row = {
    name: str(input.name, 120),
    email: str(input.email, 200).toLowerCase(),
    phone: str(input.phone, 40),
    topic: str(input.topic, 80),
    message: str(input.message, 4000),
  };
  if (!row.name || !row.message) return { ok: false, error: "กรุณากรอกชื่อและข้อความ" };
  if (!EMAIL.test(row.email)) return { ok: false, error: "กรุณากรอกอีเมลให้ถูกต้อง เพื่อให้ทีมงานตอบกลับได้" };
  if (!isSupabaseConfigured) return { ok: true };
  try {
    const {
      data: { user },
    } = await (await createClient()).auth.getUser();
    const db = createServiceClient();
    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count } = await db
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("email", row.email)
      .gte("created_at", since);
    if ((count ?? 0) >= 3) return { ok: false, error: "ส่งข้อความหลายครั้งเกินไป กรุณารอสักครู่แล้วลองใหม่" };
    const { error } = await db.from("contact_messages").insert({ ...row, user_id: user?.id ?? null });
    if (error) throw error;
    return { ok: true };
  } catch (e) {
    console.error("[contact]", e);
    return { ok: false, error: "ส่งข้อความไม่สำเร็จ กรุณาลองใหม่อีกครั้ง" };
  }
}

/** Admin: mark a message read/new, or delete it. */
export async function updateMessage(id: string, action: "read" | "new" | "delete"): Promise<Result> {
  try {
    await requireAdmin();
    const db = createServiceClient().from("contact_messages");
    const { error } = action === "delete" ? await db.delete().eq("id", id) : await db.update({ status: action }).eq("id", id);
    if (error) throw error;
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}
