"use client";

import { type ChangeEvent, useRef, useState } from "react";
import { Upload } from "tus-js-client";
import { deleteLessonVideo, removeVideo, startVideoUpload } from "@/app/actions/admin";
import { Icon } from "../Icon";
import { btnDanger, btnOutline, inputClass } from "./ui";

/**
 * A lesson's clip: upload a new file straight to Bunny Stream (resumable TUS upload),
 * paste an existing Bunny video ID, or delete the old clip.
 */
export function VideoField({
  videoId,
  lessonTitle,
  savedSlug,
  onChange,
  onSaved,
}: {
  videoId?: string;
  lessonTitle: string;
  /** Slug of the course as saved in the database (undefined for a new, unsaved course). */
  savedSlug?: string;
  onChange: (videoId: string) => void;
  /** Called after a delete that already updated the saved course. */
  onSaved?: () => void;
}) {
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const uploadRef = useRef<Upload | null>(null);

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("video/")) return setError("เลือกไฟล์วิดีโอ เช่น .mp4");
    setBusy(true);
    const ticket = await startVideoUpload(lessonTitle || file.name);
    if (!ticket.ok) {
      setBusy(false);
      return setError(ticket.error);
    }
    setProgress(0);
    const upload = new Upload(file, {
      endpoint: ticket.endpoint,
      retryDelays: [0, 3000, 10000, 30000],
      chunkSize: 50 * 1024 * 1024,
      headers: {
        AuthorizationSignature: ticket.signature,
        AuthorizationExpire: String(ticket.expires),
        VideoId: ticket.videoId,
        LibraryId: ticket.libraryId,
      },
      metadata: { filetype: file.type, title: lessonTitle || file.name },
      onProgress: (sent, total) => setProgress(Math.round((sent / total) * 100)),
      onError: (err) => {
        setBusy(false);
        setProgress(null);
        setError(`อัปโหลดไม่สำเร็จ: ${err.message}`);
      },
      onSuccess: () => {
        setBusy(false);
        setProgress(null);
        onChange(ticket.videoId);
      },
    });
    uploadRef.current = upload;
    upload.start();
  }

  function cancel() {
    uploadRef.current?.abort(true);
    setBusy(false);
    setProgress(null);
  }

  async function onDelete() {
    if (!videoId) return;
    if (!window.confirm("ลบคลิปนี้ออกจาก Bunny ถาวร? (กู้คืนไม่ได้)")) return;
    setBusy(true);
    setError(null);
    const result = savedSlug ? await deleteLessonVideo(savedSlug, videoId) : await removeVideo(videoId);
    setBusy(false);
    if (!result.ok) return setError(result.error);
    onChange("");
    onSaved?.();
  }

  return (
    <div className="flex flex-col gap-gutter-xs">
      <span className="font-label text-label-md text-on-surface">คลิปวิดีโอ (Bunny Stream)</span>
      <div className="flex flex-wrap items-center gap-gutter-xs">
        <input
          value={videoId ?? ""}
          onChange={(e) => onChange(e.target.value.trim())}
          placeholder="ยังไม่มีคลิป — อัปโหลด หรือวาง Video ID"
          className={`${inputClass} !w-auto flex-1 min-w-48 font-mono text-mono-md`}
          disabled={busy}
        />
        {progress === null ? (
          <label className={`${btnOutline} ${busy ? "pointer-events-none opacity-60" : ""}`}>
            <Icon name="upload" className="text-title-md" />
            {videoId ? "อัปโหลดคลิปใหม่แทน" : "อัปโหลดคลิป"}
            <input type="file" accept="video/*" className="sr-only" onChange={onFile} disabled={busy} />
          </label>
        ) : (
          <button type="button" className={btnOutline} onClick={cancel}>
            ยกเลิก ({progress}%)
          </button>
        )}
        {videoId && progress === null && (
          <button type="button" className={btnDanger} onClick={onDelete} disabled={busy}>
            <Icon name="delete" className="text-title-md" /> ลบคลิป
          </button>
        )}
      </div>
      {progress !== null && (
        <div className="h-2 rounded-full bg-surface-container overflow-hidden" aria-label={`อัปโหลด ${progress}%`}>
          <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}
      {error && <span className="font-body text-body-sm text-error">{error}</span>}
      <span className="font-body text-body-sm text-on-surface-variant">
        หลังอัปโหลดเสร็จ กด “บันทึกหลักสูตร” เพื่อผูกคลิปกับบทเรียน Bunny จะใช้เวลาประมวลผลคลิปสักครู่ก่อนเล่นได้
        {videoId ? " หากอัปโหลดคลิปใหม่แทน คลิปเดิมยังอยู่ใน Bunny กด ลบคลิป ก่อนถ้าต้องการลบทิ้ง" : ""}
      </span>
    </div>
  );
}
