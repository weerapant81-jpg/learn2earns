import "server-only";
import { type Course, unlockedSlugs } from "@/lib/data";
import { createClient, createServiceClient } from "@/lib/supabase/server";

/** Does this user currently have access to the course? */
export async function hasActiveEnrollment(userId: string, courseSlug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("enrollments")
    .select("id")
    .eq("user_id", userId)
    .eq("course_slug", courseSlug)
    .gt("expires_at", new Date().toISOString())
    .limit(1);
  return Boolean(data && data.length > 0);
}

/** Grant access after a successful payment. Safe to call more than once for the same session. */
export async function grantEnrollment(params: { userId: string; course: Course; stripeSessionId: string }) {
  const admin = createServiceClient();
  const expires = new Date();
  expires.setMonth(expires.getMonth() + params.course.accessMonths);

  const rows = unlockedSlugs(params.course).map((slug) => ({
    user_id: params.userId,
    course_slug: slug,
    expires_at: expires.toISOString(),
    stripe_session_id: params.stripeSessionId,
  }));

  const { error } = await admin.from("enrollments").upsert(rows, { onConflict: "stripe_session_id,course_slug" });
  if (error) throw error;

  await admin
    .from("orders")
    .update({ status: "paid", paid_at: new Date().toISOString() })
    .eq("stripe_session_id", params.stripeSessionId);
}
