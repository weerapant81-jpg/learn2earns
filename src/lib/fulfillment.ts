import "server-only";
import type Stripe from "stripe";
import { getCourse } from "@/lib/content";
import { unlockedSlugs } from "@/lib/data";
import { grantEnrollment } from "@/lib/enrollments";
import { getStripe } from "@/lib/stripe";
import { createServiceClient } from "@/lib/supabase/server";

/**
 * granted: access is open. pending: checkout finished but the money is not confirmed yet (async methods).
 * unpaid: the buyer left or the session expired without paying. invalid: unknown session, wrong user or wrong course.
 */
export type FulfillResult = "granted" | "pending" | "unpaid" | "invalid";

/**
 * Opens course access for a Checkout Session. Stripe's recommended pattern:
 * one idempotent function, called from the webhook AND from the page the buyer lands on,
 * so access opens right away even if the webhook is late. Safe to call many times.
 *
 * Pass expectedUserId from the landing page so one learner can't use another learner's session id,
 * and expectedCourseSlug so a paid session for one course can't open a different course's classroom.
 */
export async function fulfillCheckout(
  sessionId: string,
  expectedUserId?: string,
  expectedCourseSlug?: string,
): Promise<FulfillResult> {
  let session: Stripe.Checkout.Session;
  try {
    session = await getStripe().checkout.sessions.retrieve(sessionId);
  } catch {
    return "invalid";
  }

  const userId = session.metadata?.user_id;
  const course = await getCourse(session.metadata?.course_slug ?? "");
  if (!userId || !course) return "invalid";
  if (expectedUserId && expectedUserId !== userId) return "invalid";
  if (expectedCourseSlug && !unlockedSlugs(course).includes(expectedCourseSlug)) return "invalid";
  // Buyer pressed back / closed the page, or the session timed out.
  if (session.status !== "complete") return "unpaid";
  // Checkout finished but an async method has not confirmed the money yet; the webhook opens access later.
  if (session.payment_status === "unpaid") return "pending";

  await grantEnrollment({ userId, course, stripeSessionId: session.id });

  const paymentIntent = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
  if (paymentIntent) {
    await createServiceClient()
      .from("orders")
      .update({ stripe_payment_intent: paymentIntent })
      .eq("stripe_session_id", session.id);
  }
  return "granted";
}

/** Closes access for a refunded payment (full refund only). */
export async function revokeForRefund(charge: Stripe.Charge) {
  if (!charge.refunded) return; // partial refund: keep access, decide by hand
  const paymentIntent = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
  if (!paymentIntent) return;

  const admin = createServiceClient();
  const { data: order } = await admin
    .from("orders")
    .select("stripe_session_id")
    .eq("stripe_payment_intent", paymentIntent)
    .maybeSingle();
  if (!order?.stripe_session_id) return;

  await admin
    .from("enrollments")
    .update({ expires_at: new Date().toISOString() })
    .eq("stripe_session_id", order.stripe_session_id);
  await admin.from("orders").update({ status: "refunded" }).eq("stripe_session_id", order.stripe_session_id);
}
