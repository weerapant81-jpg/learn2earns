"use client";

import { type FormEvent, useState, useTransition } from "react";
import { adminFindMemberDevices, adminRemoveDevices, type MemberDevices } from "@/app/actions/devices";
import { formatSeen } from "../DeviceList";
import { Icon } from "../Icon";
import { Alert, btnDanger, btnOutline, btnPrimary, card, inputClass } from "./ui";

/** Look up a member by email and remove their registered devices (e.g. lost or replaced phone). */
export function MemberDevicesTool() {
  const [email, setEmail] = useState("");
  const [result, setResult] = useState<MemberDevices | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function lookup(target: string) {
    start(async () => setResult(await adminFindMemberDevices(target)));
  }

  function onSearch(e: FormEvent) {
    e.preventDefault();
    setNotice(null);
    lookup(email);
  }

  function remove(deviceId?: string) {
    if (!result?.ok) return;
    const msg = deviceId ? "ลบอุปกรณ์นี้ของสมาชิก?" : `ล้างอุปกรณ์ทั้งหมดของ ${result.email}?`;
    if (!window.confirm(msg)) return;
    start(async () => {
      const r = await adminRemoveDevices(result.userId, deviceId);
      if (!r.ok) return setNotice(`ไม่สำเร็จ: ${r.error}`);
      setNotice(deviceId ? "ลบอุปกรณ์แล้ว" : "ล้างอุปกรณ์ทั้งหมดแล้ว สมาชิกเข้าเรียนจากเครื่องใหม่ได้ทันที");
      setResult(await adminFindMemberDevices(result.email));
    });
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className={card}>
        <p className="font-body text-body-md text-on-surface-variant">
          สมาชิกหนึ่งคนเรียนได้ไม่เกิน 2 เครื่อง หากสมาชิกเปลี่ยนเครื่องหรือทำเครื่องหาย ค้นหาด้วยอีเมลแล้วลบเครื่องเก่าให้ได้ที่นี่
        </p>
        <form onSubmit={onSearch} className="flex flex-wrap gap-gutter-sm">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="อีเมลของสมาชิก"
            className={`${inputClass} !w-auto flex-1 min-w-60`}
          />
          <button type="submit" className={btnPrimary} disabled={pending}>
            <Icon name="search" className="text-title-md" /> ค้นหา
          </button>
        </form>
      </section>

      {result && !result.ok && <Alert kind="error">{result.error}</Alert>}
      {notice && <Alert kind={notice.startsWith("ไม่สำเร็จ") ? "error" : "ok"}>{notice}</Alert>}

      {result?.ok && (
        <section className={card}>
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-title-lg text-on-surface">
              {result.email} ({result.devices.length} เครื่อง)
            </h2>
            {result.devices.length > 0 && (
              <button type="button" className={btnDanger} onClick={() => remove()} disabled={pending}>
                <Icon name="restart_alt" className="text-title-md" /> ล้างทั้งหมด
              </button>
            )}
          </div>
          {result.devices.length === 0 ? (
            <p className="font-body text-body-md text-on-surface-variant">ยังไม่มีอุปกรณ์ที่ลงทะเบียน</p>
          ) : (
            <ul className="flex flex-col divide-y divide-outline-variant rounded-sm border border-outline-variant">
              {result.devices.map((d) => (
                <li key={d.id} className="flex flex-wrap items-center gap-gutter-md px-gutter-md py-3">
                  <div className="flex-1 min-w-48 flex flex-col">
                    <span className="font-label text-label-lg text-on-surface">{d.label}</span>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      ลงทะเบียน {formatSeen(d.created_at)} • ใช้ล่าสุด {formatSeen(d.last_seen_at)}
                    </span>
                  </div>
                  <button type="button" className={btnOutline} onClick={() => remove(d.id)} disabled={pending}>
                    <Icon name="delete" className="text-title-md" /> ลบ
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
