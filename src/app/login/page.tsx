import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/AuthCard";
import { BackHeader } from "@/components/BackHeader";

export const metadata: Metadata = { title: "สมัครสมาชิกและเข้าสู่ระบบ — Learn2earns.net" };

export default function LoginPage() {
  return (
    <>
      <BackHeader href="/" label="กลับหน้าหลัก" />
      <main className="flex-1 flex items-center justify-center px-gutter-md py-section">
        <Suspense fallback={<AuthCard />}>
          <AuthCard readMode />
        </Suspense>
      </main>
      <footer className="py-gutter-md text-center border-t border-outline-variant bg-surface-container-low">
        <span className="font-body text-body-sm text-on-surface-variant">
          © 2026 Learn2earns.net — สถาบันติวสอบ IC License &amp; CFP ออนไลน์
        </span>
      </footer>
    </>
  );
}
