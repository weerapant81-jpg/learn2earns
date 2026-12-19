"use client";

import { type FormEvent, useEffect, useState } from "react";
import { listBunnyVideos } from "@/app/actions/admin";
import type { BunnyVideo } from "@/lib/bunny";
import { Icon } from "../Icon";
import { btnOutline, inputClass } from "./ui";

const statusLabel: Record<BunnyVideo["status"], string> = {
  ready: "พร้อมเล่น",
  processing: "กำลังประมวลผล",
  error: "ผิดพลาด",
};

/** Browse the clips already in the Bunny Stream library and pick one for a lesson. */
export function BunnyPicker({ selectedId, onPick, onClose }: { selectedId?: string; onPick: (video: BunnyVideo) => void; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [videos, setVideos] = useState<BunnyVideo[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listBunnyVideos(search, page).then((r) => {
      if (cancelled) return;
      setLoading(false);
      if (!r.ok) return setError(r.error);
      setError(null);
      setTotal(r.total);
      setVideos((prev) => (page === 1 ? r.videos : [...prev, ...r.videos]));
    });
    return () => {
      cancelled = true;
    };
  }, [search, page]);

  function onSearch(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setPage(1);
    setSearch(query.trim());
  }

  return (
    <div className="rounded-md border border-outline-variant bg-surface-container-low p-gutter-md flex flex-col gap-gutter-sm">
      <div className="flex flex-wrap items-center gap-gutter-xs">
        <form onSubmit={onSearch} className="flex flex-1 min-w-48 gap-gutter-xs">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ค้นหาชื่อคลิปใน Bunny" className={inputClass} />
          <button type="submit" className={btnOutline} aria-label="ค้นหา">
            <Icon name="search" className="text-title-md" />
          </button>
        </form>
        <button type="button" className={btnOutline} onClick={onClose}>
          ปิด
        </button>
      </div>

      {error && <span className="font-body text-body-sm text-error">{error}</span>}
      {!error && !loading && videos.length === 0 && (
        <span className="font-body text-body-sm text-on-surface-variant">{search ? "ไม่พบคลิปที่ค้นหา" : "ยังไม่มีคลิปในคลัง Bunny"}</span>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-sm max-h-[28rem] overflow-y-auto">
        {videos.map((v) => {
          const selected = v.videoId === selectedId;
          return (
            <button
              key={v.videoId}
              type="button"
              onClick={() => onPick(v)}
              className={`text-left rounded-sm border bg-surface-container-lowest overflow-hidden hover:border-primary cursor-pointer ${
                selected ? "border-primary ring-1 ring-primary" : "border-outline-variant"
              }`}
            >
              <div className="relative aspect-video bg-inverse-surface flex items-center justify-center">
                {v.thumbnailUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- Bunny CDN thumbnail
                  <img src={v.thumbnailUrl} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <Icon name="movie" className="text-headline-md text-inverse-on-surface" />
                )}
                {v.duration && (
                  <span className="absolute bottom-1 right-1 rounded-sm bg-black/70 px-1.5 py-0.5 font-mono text-[11px] text-white tabular-nums">{v.duration}</span>
                )}
              </div>
              <div className="p-gutter-xs flex flex-col gap-0.5">
                <span className="font-label text-label-md text-on-surface line-clamp-2">{v.title || v.videoId}</span>
                <span className={`font-body text-body-sm ${v.status === "error" ? "text-error" : "text-on-surface-variant"}`}>
                  {selected ? "✓ เลือกอยู่ • " : ""}
                  {statusLabel[v.status]}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {loading && <span className="font-body text-body-sm text-on-surface-variant">กำลังโหลดรายการคลิป…</span>}
      {!loading && videos.length < total && (
        <button
          type="button"
          className={`${btnOutline} self-center`}
          onClick={() => {
            setLoading(true);
            setPage((p) => p + 1);
          }}
        >
          โหลดเพิ่ม ({videos.length}/{total})
        </button>
      )}
    </div>
  );
}
