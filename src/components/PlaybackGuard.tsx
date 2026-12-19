"use client";

import { useCallback, useEffect, useState } from "react";
import { claimPlayback, playbackStatus } from "@/app/actions/devices";
import { Icon } from "./Icon";

const CHECK_MS = 15_000;

/**
 * One device plays at a time: opening a lesson claims playback for this device, and the player
 * here is removed as soon as another device claims it.
 */
export function PlaybackGuard({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState(true);

  const claim = useCallback(async () => {
    await claimPlayback();
    setActive(true);
  }, []);

  // Opening the lesson claims playback for this device.
  useEffect(() => {
    claimPlayback();
  }, []);

  useEffect(() => {
    if (!active) return;
    let stopped = false;
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      const r = await playbackStatus();
      if (!stopped && !r.active) setActive(false);
    };
    const timer = window.setInterval(check, CHECK_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [active]);

  if (active) return <>{children}</>;
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-gutter-md bg-inverse-surface/95 p-gutter-lg text-center text-inverse-on-surface">
      <Icon name="devices" className="text-headline-lg" />
      <p className="font-title text-title-md">บัญชีนี้กำลังดูคลิปอยู่บนอุปกรณ์อื่น</p>
      <p className="font-body text-body-sm max-w-md">
        ดูคลิปได้ทีละ 1 เครื่อง ถ้าต้องการดูต่อบนเครื่องนี้ กดปุ่มด้านล่าง วิดีโอบนเครื่องอื่นจะหยุดเล่น
      </p>
      <button
        type="button"
        onClick={claim}
        className="px-gutter-lg py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-lg cursor-pointer"
      >
        ดูต่อบนเครื่องนี้
      </button>
    </div>
  );
}
