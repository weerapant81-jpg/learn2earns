"use server";

import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

/** Slugs of courses the signed-in member can open right now (not expired). Empty when signed out. */
export async function myActiveCourseSlugs(): Promise<string[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];
  const { data } = await supabase
    .from("enrollments")
    .select("course_slug")
    .eq("user_id", user.id)
    .gt("expires_at", new Date().toISOString());
  return [...new Set((data ?? []).map((r) => r.course_slug as string))];
}
