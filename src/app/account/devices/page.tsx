import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AccountShell, card } from "@/components/AccountShell";
import { DeviceList } from "@/components/DeviceList";
import { currentDeviceKey, type DeviceView, listDevices, MAX_DEVICES, toView } from "@/lib/devices";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "อุปกรณ์ของฉัน — Learn2earns.net" };

export default function DevicesPage() {
  return (
    <AccountShell title="อุปกรณ์ของฉัน">
      <Suspense fallback={<p className="font-body text-body-md text-on-surface-variant">กำลังโหลด...</p>}>
        <Devices />
      </Suspense>
    </AccountShell>
  );
}

const demoDevices: DeviceView[] = [
  { id: "1", label: "Windows • Chrome", created_at: "2026-12-01T03:00:00Z", last_seen_at: "2026-12-19T04:00:00Z", current: true },
  { id: "2", label: "iPhone • Safari", created_at: "2026-12-05T12:00:00Z", last_seen_at: "2026-12-18T14:30:00Z", current: false },
];

async function Devices() {
  let devices = demoDevices;
  if (isSupabaseConfigured) {
    const {
      data: { user },
    } = await (await createClient()).auth.getUser();
    if (!user) redirect("/login?next=/account/devices");
    devices = toView(await listDevices(user.id), await currentDeviceKey());
  }
  const thisRegistered = devices.some((d) => d.current);

  return (
    <div className={`${card} flex flex-col gap-gutter-md`}>
      <div className="flex flex-col gap-gutter-xs">
        <h2 className="font-title text-title-lg text-on-surface">
          อุปกรณ์ที่ใช้เรียน ({devices.length}/{MAX_DEVICES} เครื่อง)
        </h2>
        <p className="font-body text-body-md text-on-surface-variant">
          บัญชีหนึ่งใช้เรียนได้ไม่เกิน {MAX_DEVICES} เครื่อง และดูคลิปได้ทีละ 1 เครื่อง หากต้องการเพิ่มเครื่องใหม่ ให้ลบเครื่องที่ไม่ใช้แล้วจากหน้านี้ก่อน
          (ลบได้จากเครื่องที่ลงทะเบียนไว้เท่านั้น)
        </p>
      </div>
      <DeviceList devices={devices} canRemove={thisRegistered} />
      {!thisRegistered && devices.length > 0 && (
        <p className="rounded-sm bg-warning-container text-on-warning-container px-gutter-md py-2 font-body text-body-sm">
          เครื่องนี้ยังไม่ได้ลงทะเบียน จึงลบอุปกรณ์จากเครื่องนี้ไม่ได้ ให้เปิดหน้านี้จากเครื่องที่ลงทะเบียนไว้
        </p>
      )}
    </div>
  );
}
