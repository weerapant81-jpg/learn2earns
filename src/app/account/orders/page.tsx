import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AccountShell, card } from "@/components/AccountShell";
import { getCourse } from "@/lib/content";
import { formatBaht } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "ประวัติการชำระเงิน — Learn2earns.net" };

const statusLabel: Record<string, { text: string; className: string }> = {
  paid: { text: "ชำระแล้ว", className: "bg-secondary-container text-on-secondary-container" },
  pending: { text: "รอชำระ", className: "bg-warning-container text-on-warning-container" },
  failed: { text: "ไม่สำเร็จ", className: "bg-error-container text-on-error-container" },
  refunded: { text: "คืนเงินแล้ว", className: "bg-surface-variant text-on-surface-variant" },
};

export default function OrdersPage() {
  return (
    <AccountShell title="ประวัติการชำระเงิน">
      <Suspense fallback={<p className="font-body text-body-md text-on-surface-variant">กำลังโหลด...</p>}>
        <Orders />
      </Suspense>
    </AccountShell>
  );
}

type Order = { id: string; course_slug: string; amount_thb: number; payment_method: string; status: string; created_at: string };

async function Orders() {
  let orders: Order[] = [];
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/login?next=/account/orders");
    const { data } = await supabase
      .from("orders")
      .select("id, course_slug, amount_thb, payment_method, status, created_at")
      .eq("user_id", user.id)
      .neq("status", "pending")
      .order("created_at", { ascending: false });
    orders = data ?? [];
  }

  const titles = new Map(
    await Promise.all([...new Set(orders.map((o) => o.course_slug))].map(async (slug) => [slug, (await getCourse(slug))?.title ?? slug] as const)),
  );

  if (orders.length === 0) {
    return (
      <div className={card}>
        <p className="font-body text-body-md text-on-surface-variant">ยังไม่มีประวัติการชำระเงิน</p>
      </div>
    );
  }

  return (
    <div className={`${card} !p-0 overflow-x-auto`}>
      <table className="w-full text-left">
        <thead className="bg-surface-container-low border-b border-outline-variant">
          <tr className="font-label text-label-md text-on-surface-variant">
            <th className="px-gutter-md py-3">วันที่</th>
            <th className="px-gutter-md py-3">คอร์ส</th>
            <th className="px-gutter-md py-3">ช่องทาง</th>
            <th className="px-gutter-md py-3 text-right">ยอดเงิน</th>
            <th className="px-gutter-md py-3">สถานะ</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant font-body text-body-md text-on-surface">
          {orders.map((o) => {
            const status = statusLabel[o.status] ?? statusLabel.pending;
            return (
              <tr key={o.id}>
                <td className="px-gutter-md py-3 whitespace-nowrap tabular-nums">
                  {new Date(o.created_at).toLocaleDateString("th-TH", { dateStyle: "medium" })}
                </td>
                <td className="px-gutter-md py-3">{titles.get(o.course_slug) ?? o.course_slug}</td>
                <td className="px-gutter-md py-3 whitespace-nowrap">{o.payment_method === "promptpay" ? "PromptPay" : "บัตร"}</td>
                <td className="px-gutter-md py-3 text-right tabular-nums whitespace-nowrap">{formatBaht(o.amount_thb)}</td>
                <td className="px-gutter-md py-3">
                  <span className={`inline-block rounded-full px-gutter-sm py-0.5 font-label text-label-md whitespace-nowrap ${status.className}`}>
                    {status.text}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
