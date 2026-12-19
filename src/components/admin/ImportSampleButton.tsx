"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { importSampleContent } from "@/app/actions/admin";
import { Alert, btnPrimary } from "./ui";

export function ImportSampleButton() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-gutter-sm items-start">
      <button
        type="button"
        className={btnPrimary}
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await importSampleContent();
            if (!r.ok) return setError(r.error);
            router.refresh();
          })
        }
      >
        {pending ? "กำลังนำเข้า..." : "นำหลักสูตรและติวเตอร์ที่แสดงอยู่ตอนนี้เข้าฐานข้อมูล"}
      </button>
      {error && <Alert kind="error">{error}</Alert>}
    </div>
  );
}
