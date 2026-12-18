"use server";

import { redirect } from "next/navigation";
import { getCourse } from "@/lib/data";
import { env, isStripeConfigured, isSupabaseConfigured } from "@/lib/env";
import { getStripe } from "@/lib/stripe";
import { createClient, createServiceClient } from "@/lib/supabase/server";

export type CheckoutResult = { error: string } | undefined;

const allowedMethods = ["promptpay", "card"] as const;
type Method = (typeof allowedMethods)[number];

/** Creates a Stripe Checkout session for one course and sends the learner to pay. */
export async function startCheckout(slug: string, method: string): Promise<CheckoutResult> {
  const course = getCourse(slug);
  if (!course) return { error: "ไม่พบคอร์สนี้" };
  if (!allowedMethods.includes(method as Method)) return { error: "ช่องทางชำระเงินไม่ถูกต้อง" };
  if (!isSupabaseConfigured || !isStripeConfigured) {
    return { error: "ระบบชำระเงินยังไม่เปิดใช้งาน (โหมดตัวอย่าง)" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/courses/${slug}`);

  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    allowed_payment_method_types: [method as Method], // PromptPay must also be turned on in Stripe Dashboard > Settings > Payment methods
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "thb",
          unit_amount: course.price * 100,
          product_data: { name: course.title },
        },
      },
    ],
    customer_email: user.email,
    client_reference_id: user.id,
    metadata: { user_id: user.id, course_slug: course.slug },
    success_url: `${env.siteUrl}/learn/${course.slug}?paid=1`,
    cancel_url: `${env.siteUrl}/courses/${course.slug}`,
  });

  const { error } = await createServiceClient().from("orders").insert({
    user_id: user.id,
    course_slug: course.slug,
    amount_thb: course.price,
    payment_method: method,
    stripe_session_id: session.id,
  });
  if (error) return { error: "บันทึกคำสั่งซื้อไม่สำเร็จ กรุณาลองใหม่" };

  if (!session.url) return { error: "สร้างหน้าชำระเงินไม่สำเร็จ กรุณาลองใหม่" };
  redirect(session.url);
}
