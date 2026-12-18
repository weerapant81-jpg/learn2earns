import type Stripe from "stripe";
import { env } from "@/lib/env";
import { fulfillCheckout, revokeForRefund } from "@/lib/fulfillment";
import { getStripe } from "@/lib/stripe";
import { createServiceClient } from "@/lib/supabase/server";

// Stripe calls this after payment. Add the endpoint in Stripe Dashboard > Developers > Webhooks:
//   https://learn2earns.net/api/stripe/webhook
// events: checkout.session.completed, checkout.session.async_payment_succeeded,
//         checkout.session.async_payment_failed, checkout.session.expired, charge.refunded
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

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const result = await fulfillCheckout(event.data.object.id);
      if (result === "invalid") return new Response("Missing metadata", { status: 400 });
      break;
    }
    case "checkout.session.async_payment_failed":
    case "checkout.session.expired": {
      await createServiceClient()
        .from("orders")
        .update({ status: "failed" })
        .eq("stripe_session_id", event.data.object.id)
        .eq("status", "pending");
      break;
    }
    case "charge.refunded": {
      await revokeForRefund(event.data.object);
      break;
    }
  }

  return Response.json({ received: true });
}
