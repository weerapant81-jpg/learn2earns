"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { removeDevice } from "@/app/actions/devices";
import type { DeviceView } from "@/lib/devices";
import { Icon } from "./Icon";

export function formatSeen(iso: string) {
  return new Date(iso).toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Bangkok" });
}

function deviceIcon(label: string) {
  return /iPhone|Android/.test(label) ? "smartphone" : /iPad/.test(label) ? "tablet_mac" : "computer";
}

/** The member's registered devices, with remove buttons when this browser is one of them. */
export function DeviceList({ devices, canRemove }: { devices: DeviceView[]; canRemove: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function onRemove(d: DeviceView) {
    const msg = d.current
      ? "ลบเครื่องนี้ออก? ถ้าจะเรียนบนเครื่องนี้อีก ระบบจะลงทะเบียนใหม่ (ถ้ายังไม่ครบจำนวน)"
      : `ลบ "${d.label}" ออกจากอุปกรณ์ที่ลงทะเบียน?`;
    if (!window.confirm(msg)) return;
    setError(null);
    start(async () => {
      const r = await removeDevice(d.id);
      if (!r.ok) setError(r.error);
      else router.refresh();
    });
  }

  if (devices.length === 0) {
    return (
      <p className="font-body text-body-md text-on-surface-variant">
        ยังไม่มีอุปกรณ์ที่ลงทะเบียน ระบบจะลงทะเบียนให้อัตโนมัติเมื่อเข้าห้องเรียนครั้งแรก
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-gutter-sm">
      <ul className="flex flex-col divide-y divide-outline-variant rounded-sm border border-outline-variant">
        {devices.map((d) => (
          <li key={d.id} className="flex flex-wrap items-center gap-gutter-md px-gutter-md py-3">
            <Icon name={deviceIcon(d.label)} className="text-headline-sm text-primary shrink-0" />
            <div className="flex-1 min-w-48 flex flex-col">
              <span className="font-label text-label-lg text-on-surface">
                {d.label}
                {d.current && (
                  <span className="ml-gutter-xs rounded-full bg-secondary-container text-on-secondary-container px-2 py-0.5 text-label-md">
                    เครื่องนี้
                  </span>
                )}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                ลงทะเบียน {formatSeen(d.created_at)} • ใช้ล่าสุด {formatSeen(d.last_seen_at)}
              </span>
            </div>
            {canRemove && (
              <button
                type="button"
                onClick={() => onRemove(d)}
                disabled={pending}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-sm border border-error text-error hover:bg-error-container font-label text-label-lg disabled:opacity-60 cursor-pointer"
              >
                <Icon name="delete" className="text-title-md" /> ลบ
              </button>
            )}
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="font-body text-body-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
