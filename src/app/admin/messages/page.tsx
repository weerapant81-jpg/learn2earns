import type { Metadata } from "next";
import { connection } from "next/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { MessageActions } from "@/components/admin/MessageActions";
import { card } from "@/components/admin/ui";
import { isSupabaseConfigured } from "@/lib/env";
import { createServiceClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "ข้อความติดต่อ — Learn2earns.net", robots: { index: false } };

type Message = { id: string; name: string; email: string; phone: string; topic: string; message: string; status: "new" | "read"; created_at: string };

export default function AdminMessages() {
  return (
    <AdminShell title="ข้อความติดต่อ">
      <List />
    </AdminShell>
  );
}

async function List() {
  await connection();
  let messages: Message[] = [];
  if (isSupabaseConfigured) {
    const { data, error } = await createServiceClient()
      .from("contact_messages")
      .select("id, name, email, phone, topic, message, status, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) return <p className="font-body text-body-md text-error">โหลดข้อความไม่สำเร็จ: {error.message}</p>;
    messages = data ?? [];
  }
  if (messages.length === 0) {
    return (
      <div className={card}>
        <p className="font-body text-body-md text-on-surface-variant">ยังไม่มีข้อความจากหน้า ติดต่อเรา</p>
      </div>
    );
  }
  const unread = messages.filter((m) => m.status === "new").length;
  return (
    <div className="flex flex-col gap-gutter-md">
      <p className="font-body text-body-md text-on-surface-variant">
        ทั้งหมด {messages.length} ข้อความ • ยังไม่อ่าน {unread}
      </p>
      {messages.map((m) => (
        <article key={m.id} className={`${card} ${m.status === "new" ? "border-primary" : ""}`}>
          <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-0.5">
              <span className="font-title text-title-md text-on-surface">
                {m.status === "new" && <span className="mr-gutter-xs rounded-full bg-primary text-on-primary px-2 py-0.5 font-label text-label-md">ใหม่</span>}
                {m.name}
                {m.topic && <span className="font-body text-body-sm text-on-surface-variant"> • {m.topic}</span>}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                <a href={`mailto:${m.email}`} className="text-primary hover:underline">
                  {m.email}
                </a>
                {m.phone && (
                  <>
                    {" • "}
                    <a href={`tel:${m.phone}`} className="text-primary hover:underline">
                      {m.phone}
                    </a>
                  </>
                )}
                {" • "}
                {new Date(m.created_at).toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Bangkok" })}
              </span>
            </div>
            <MessageActions id={m.id} status={m.status} />
          </div>
          <p className="font-body text-body-md text-on-surface whitespace-pre-wrap">{m.message}</p>
        </article>
      ))}
    </div>
  );
}
