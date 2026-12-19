"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { updateMessage } from "@/app/actions/site";
import { Icon } from "../Icon";
import { btnDanger, btnOutline } from "./ui";

export function MessageActions({ id, status }: { id: string; status: "new" | "read" }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (action: "read" | "new" | "delete") =>
    start(async () => {
      if (action === "delete" && !window.confirm("ลบข้อความนี้?")) return;
      await updateMessage(id, action);
      router.refresh();
    });
  return (
    <div className="flex flex-wrap gap-gutter-xs">
      <button type="button" className={btnOutline} disabled={pending} onClick={() => run(status === "new" ? "read" : "new")}>
        <Icon name={status === "new" ? "mark_email_read" : "mark_email_unread"} className="text-title-md" />
        {status === "new" ? "อ่านแล้ว" : "ยังไม่อ่าน"}
      </button>
      <button type="button" className={btnDanger} disabled={pending} onClick={() => run("delete")}>
        <Icon name="delete" className="text-title-md" /> ลบ
      </button>
    </div>
  );
}
