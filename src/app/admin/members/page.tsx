import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { MemberDevicesTool } from "@/components/admin/MemberDevicesTool";

export const metadata: Metadata = { title: "สมาชิกและอุปกรณ์ — Learn2earns.net", robots: { index: false } };

export default function AdminMembers() {
  return (
    <AdminShell title="สมาชิกและอุปกรณ์">
      <MemberDevicesTool />
    </AdminShell>
  );
}
