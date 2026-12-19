"use server";

import { requireAdmin } from "@/lib/admin";
import { currentDeviceKey, type DeviceView, listDevices, toView } from "@/lib/devices";
import { createClient, createServiceClient } from "@/lib/supabase/server";

type Result = { ok: true } | { ok: false; error: string };

async function signedInUser() {
  const {
    data: { user },
  } = await (await createClient()).auth.getUser();
  return user;
}

/** Removes one of the member's devices. Only allowed from a device that is itself registered. */
export async function removeDevice(deviceId: string): Promise<Result> {
  const user = await signedInUser();
  if (!user) return { ok: false, error: "กรุณาเข้าสู่ระบบ" };
  const key = await currentDeviceKey();
  const devices = await listDevices(user.id);
  if (!devices.some((d) => d.device_key === key)) {
    return { ok: false, error: "ลบอุปกรณ์ได้จากเครื่องที่ลงทะเบียนไว้แล้วเท่านั้น" };
  }
  const target = devices.find((d) => d.id === deviceId);
  if (!target) return { ok: false, error: "ไม่พบอุปกรณ์นี้" };
  const db = createServiceClient();
  const { error } = await db.from("user_devices").delete().eq("id", target.id).eq("user_id", user.id);
  if (error) return { ok: false, error: error.message };
  await db.from("playback_locks").delete().eq("user_id", user.id).eq("device_key", target.device_key);
  return { ok: true };
}

/** Makes this device the one allowed to play (any other device's player stops at its next check). */
export async function claimPlayback(): Promise<Result> {
  const user = await signedInUser();
  if (!user) return { ok: false, error: "กรุณาเข้าสู่ระบบ" };
  const key = await currentDeviceKey();
  if (!key) return { ok: false, error: "no device" };
  const { error } = await createServiceClient()
    .from("playback_locks")
    .upsert({ user_id: user.id, device_key: key, claimed_at: new Date().toISOString() }, { onConflict: "user_id" });
  return error ? { ok: false, error: error.message } : { ok: true };
}

/** Is this device still the one allowed to play? */
export async function playbackStatus(): Promise<{ active: boolean }> {
  const user = await signedInUser();
  if (!user) return { active: false };
  const key = await currentDeviceKey();
  const { data } = await createServiceClient().from("playback_locks").select("device_key").eq("user_id", user.id).maybeSingle();
  // No lock yet (e.g. cleared by an admin): let this device keep playing.
  return { active: !data || data.device_key === key };
}

export type MemberDevices = { ok: true; userId: string; email: string; devices: DeviceView[] } | { ok: false; error: string };

/** Admin: find a member by email and list their devices. */
export async function adminFindMemberDevices(email: string): Promise<MemberDevices> {
  try {
    await requireAdmin();
    const clean = email.trim().toLowerCase();
    if (!clean) return { ok: false, error: "กรอกอีเมลสมาชิก" };
    const { data: userId, error } = await createServiceClient().rpc("user_id_by_email", { p_email: clean });
    if (error) throw error;
    if (!userId) return { ok: false, error: "ไม่พบสมาชิกที่ใช้อีเมลนี้" };
    return { ok: true, userId: userId as string, email: clean, devices: toView(await listDevices(userId as string), "") };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

/** Admin: remove one device (deviceId) or all devices of a member. */
export async function adminRemoveDevices(userId: string, deviceId?: string): Promise<Result> {
  try {
    await requireAdmin();
    const db = createServiceClient();
    let q = db.from("user_devices").delete().eq("user_id", userId);
    if (deviceId) q = q.eq("id", deviceId);
    const { error } = await q;
    if (error) throw error;
    await db.from("playback_locks").delete().eq("user_id", userId);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}
