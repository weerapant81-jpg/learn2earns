import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { isSupabaseConfigured } from "@/lib/env";
import { createServiceClient } from "@/lib/supabase/server";

export const SETTINGS_TAG = "settings";

/** Social links and contact details, edited in /admin/settings. Empty values are hidden on the site. */
export type SiteSettings = {
  facebook: string;
  line: string;
  lineId: string;
  youtube: string;
  tiktok: string;
  instagram: string;
  email: string;
  phone: string;
  officeHours: string;
  /** Home page course intro: a Bunny Stream video ID or a YouTube link. */
  introVideo: string;
  introTitle: string;
  /** "What you get" sidebar items, one per line. */
  introBenefits: string;
};

export const emptySettings: SiteSettings = {
  facebook: "",
  line: "",
  lineId: "",
  youtube: "",
  tiktok: "",
  instagram: "",
  email: "",
  phone: "",
  officeHours: "",
  introVideo: "",
  introTitle: "",
  introBenefits: "",
};

export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(SETTINGS_TAG);
  cacheLife("hours");
  if (!isSupabaseConfigured) return emptySettings;
  const { data, error } = await createServiceClient().from("site_settings").select("data").eq("id", "main").maybeSingle();
  if (error) console.error("[settings]", error.message);
  return { ...emptySettings, ...((data?.data as Partial<SiteSettings>) ?? {}) };
}

export type SocialKey = "facebook" | "line" | "youtube" | "tiktok" | "instagram";
export const socialOrder: { key: SocialKey; label: string }[] = [
  { key: "facebook", label: "Facebook" },
  { key: "line", label: "LINE Official Account" },
  { key: "youtube", label: "YouTube" },
  { key: "tiktok", label: "TikTok" },
  { key: "instagram", label: "Instagram" },
];

export function socialLinks(s: SiteSettings) {
  return socialOrder.filter((x) => s[x.key]).map((x) => ({ ...x, href: s[x.key] }));
}
