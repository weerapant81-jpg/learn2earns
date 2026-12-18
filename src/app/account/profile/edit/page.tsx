import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountShell } from "@/components/AccountShell";
import { ProfileForm } from "@/components/ProfileForm";

export const metadata: Metadata = { title: "แก้ไขโปรไฟล์ — Learn2earns.net" };

export default function EditProfilePage() {
  return (
    <AccountShell title="แก้ไขโปรไฟล์">
      <Suspense fallback={null}>
        <ProfileForm />
      </Suspense>
    </AccountShell>
  );
}
