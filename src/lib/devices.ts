import "server-only";
import { cookies, headers } from "next/headers";
import { DEVICE_COOKIE } from "@/lib/device-cookie";
import { createServiceClient } from "@/lib/supabase/server";

/** Most devices a member can register for watching lessons. */
export const MAX_DEVICES = 2;

export type Device = { id: string; device_key: string; label: string; created_at: string; last_seen_at: string };
export type DeviceView = Omit<Device, "device_key"> & { current: boolean };

export async function currentDeviceKey() {
  return (await cookies()).get(DEVICE_COOKIE)?.value ?? "";
}

/** Short, human label from the user agent, e.g. "Windows • Chrome". */
export function deviceLabel(ua: string) {
  const os = /iPhone/.test(ua)
    ? "iPhone"
    : /iPad/.test(ua)
      ? "iPad"
      : /Android/.test(ua)
        ? "Android"
        : /Windows/.test(ua)
          ? "Windows"
          : /Mac OS X|Macintosh/.test(ua)
            ? "Mac"
            : /Linux/.test(ua)
              ? "Linux"
              : "อุปกรณ์อื่น";
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\//.test(ua)
      ? "Opera"
      : /SamsungBrowser/.test(ua)
        ? "Samsung Internet"
        : /Line\//.test(ua)
          ? "LINE"
          : /Chrome\/|CriOS/.test(ua)
            ? "Chrome"
            : /Firefox\/|FxiOS/.test(ua)
              ? "Firefox"
              : /Safari\//.test(ua)
                ? "Safari"
                : "เบราว์เซอร์";
  return `${os} • ${browser}`;
}

export function toView(devices: Device[], key: string): DeviceView[] {
  return devices.map(({ device_key, ...d }) => ({ ...d, current: device_key === key }));
}

export async function listDevices(userId: string): Promise<Device[]> {
  const { data, error } = await createServiceClient()
    .from("user_devices")
    .select("id, device_key, label, created_at, last_seen_at")
    .eq("user_id", userId)
    .order("created_at");
  if (error) throw error;
  return data ?? [];
}

export type DeviceCheck = { status: "ok"; key: string } | { status: "limit"; devices: DeviceView[] } | { status: "no-key" };

/**
 * Registers this browser for the member if there is room, or refuses when they already have
 * MAX_DEVICES other devices. A known device just gets its last-seen time updated.
 */
export async function checkDevice(userId: string): Promise<DeviceCheck> {
  const key = await currentDeviceKey();
  if (!key) return { status: "no-key" };
  const db = createServiceClient();
  const devices = await listDevices(userId);
  const label = deviceLabel((await headers()).get("user-agent") ?? "");
  const known = devices.find((d) => d.device_key === key);
  if (known) {
    await db.from("user_devices").update({ last_seen_at: new Date().toISOString(), label }).eq("id", known.id);
    return { status: "ok", key };
  }
  if (devices.length >= MAX_DEVICES) return { status: "limit", devices: toView(devices, key) };
  const { error } = await db.from("user_devices").insert({ user_id: userId, device_key: key, label });
  // A parallel request may have registered it a moment ago.
  if (error && error.code !== "23505") throw error;
  return { status: "ok", key };
}
