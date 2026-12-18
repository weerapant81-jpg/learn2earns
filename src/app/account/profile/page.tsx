import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileForm } from "@/components/ProfileForm";
import { BackHeader } from "@/components/SiteHeader";

export const metadata: Metadata = { title: "ข้อมูลผู้เรียน — Learn2earns.net" };

export default function ProfilePage() {
  return (
    <>
      <BackHeader href="/" label="กลับหน้าหลัก" />
      <main className="flex-1 flex items-center justify-center px-gutter-md py-section">
        <Suspense fallback={null}>
          <ProfileForm />
        </Suspense>
      </main>
    </>
  );
}
