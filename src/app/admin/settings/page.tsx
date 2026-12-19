import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "ตั้งค่าเว็บไซต์ — Learn2earns.net", robots: { index: false } };

export default function AdminSettings() {
  return (
    <AdminShell title="ตั้งค่าเว็บไซต์">
      <Form />
    </AdminShell>
  );
}

async function Form() {
  return <SettingsForm initial={await getSettings()} />;
}
