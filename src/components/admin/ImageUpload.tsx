"use client";

import { type ChangeEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Icon } from "../Icon";
import { btnOutline } from "./ui";

/** Uploads an image to the public "media" bucket (admins only) and returns its URL. */
export function ImageUpload({
  value,
  onChange,
  folder,
  shape = "square",
}: {
  value?: string;
  onChange: (url: string) => void;
  folder: string;
  shape?: "square" | "wide" | "round";
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return setError("รองรับ JPG, PNG หรือ WebP");
    if (file.size > 5 * 1024 * 1024) return setError("ไฟล์ต้องไม่เกิน 5 MB");
    setBusy(true);
    const supabase = createClient();
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `${folder}/${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from("media").upload(path, file, { contentType: file.type });
    setBusy(false);
    if (upErr) return setError(`อัปโหลดไม่สำเร็จ (${upErr.message})`);
    onChange(supabase.storage.from("media").getPublicUrl(path).data.publicUrl);
  }

  const box = shape === "wide" ? "w-48 aspect-video rounded-sm" : shape === "round" ? "w-24 h-24 rounded-full" : "w-24 h-24 rounded-sm";
  return (
    <div className="flex items-center gap-gutter-md">
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element -- uploaded image preview
        <img src={value} alt="" className={`${box} object-cover border border-outline-variant`} />
      ) : (
        <span className={`${box} border border-dashed border-outline-variant bg-surface-container flex items-center justify-center text-on-surface-variant`}>
          <Icon name="image" className="text-headline-md" />
        </span>
      )}
      <div className="flex flex-col gap-gutter-xs">
        <div className="flex gap-gutter-xs">
          <label className={btnOutline}>
            <Icon name="upload" className="text-title-md" />
            {busy ? "กำลังอัปโหลด..." : value ? "เปลี่ยนรูป" : "อัปโหลดรูป"}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onFile} disabled={busy} />
          </label>
          {value && (
            <button type="button" className={btnOutline} onClick={() => onChange("")}>
              เอาออก
            </button>
          )}
        </div>
        {error && <span className="font-body text-body-sm text-error">{error}</span>}
      </div>
    </div>
  );
}
