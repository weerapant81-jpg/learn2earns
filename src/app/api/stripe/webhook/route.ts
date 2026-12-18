import type Stripe from "stripe";
import { getCourse } from "@/lib/data";
import { grantEnrollment } from "@/lib/enrollments";
import { env } from "@/lib/env";
import { getStripe } from "@/lib/stripe";
import { createServiceClient } from "@/lib/supabase/server";

// Stripe calls this after payment. Add the endpoint in Stripe Dashboard > Developers > Webhooks:
//   https://<your-domain>/api/stripe/webhook
// events: checkout.session.completed, checkout.session.async_payment_succeeded, checkout.session.async_payment_failed
export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature || !env.stripeWebhookSecret) {
    return new Response("Webhook not configured", { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(await request.text(), signature, env.stripeWebhookSecret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  const session = event.data.object as Stripe.Checkout.Session;

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      if (session.payment_status !== "paid") break; // PromptPay may confirm later via async_payment_succeeded
      const userId = session.metadata?.user_id;
      const course = getCourse(session.metadata?.course_slug ?? "");
      if (!userId || !course) return new Response("Missing metadata", { status: 400 });
      await grantEnrollment({ userId, course, stripeSessionId: session.id });
      break;
    }
    case "checkout.session.async_payment_failed":
    case "checkout.session.expired": {
      await createServiceClient()
        .from("orders")
        .update({ status: "failed" })
        .eq("stripe_session_id", session.id)
        .eq("status", "pending");
      break;
    }
  }

  return Response.json({ received: true });
}
