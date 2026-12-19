import "server-only";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient, createServiceClient } from "@/lib/supabase/server";

export type AdminCheck = { status: "demo" } | { status: "signed-out" } | { status: "forbidden"; email: string } | { status: "ok"; userId: string; email: string };

/** Who is asking, and are they an admin? Admins are set in Supabase (profiles.is_admin). */
export async function checkAdmin(): Promise<AdminCheck> {
  if (!isSupabaseConfigured) return { status: "demo" };
  const {
    data: { user },
  } = await (await createClient()).auth.getUser();
  if (!user) return { status: "signed-out" };
  const { data } = await createServiceClient().from("profiles").select("is_admin").eq("id", user.id).maybeSingle();
  if (!data?.is_admin) return { status: "forbidden", email: user.email ?? "" };
  return { status: "ok", userId: user.id, email: user.email ?? "" };
}

/** For server actions: throws unless the caller is an admin. */
export async function requireAdmin() {
  const check = await checkAdmin();
  if (check.status !== "ok") throw new Error("ต้องเป็นผู้ดูแลระบบเท่านั้น");
  return check;
}
