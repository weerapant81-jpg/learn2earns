"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { signOut } from "@/app/actions/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";

const ghost =
  "inline-flex items-center justify-center px-gutter-md py-2 rounded-sm text-primary hover:bg-surface-variant transition-colors duration-state-change font-label text-label-lg cursor-pointer";
const solid =
  "inline-flex items-center justify-center px-gutter-md py-2 rounded-sm bg-primary text-on-primary hover:bg-primary-container transition-colors duration-state-change font-label text-label-lg";

export function HeaderAuth() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setSignedIn(Boolean(data.user)));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setSignedIn(Boolean(session)));
    return () => data.subscription.unsubscribe();
  }, []);

  if (signedIn) {
    return (
      <div className="flex items-center gap-gutter-sm shrink-0">
        <form action={signOut}>
          <button type="submit" className={ghost}>
            ออกจากระบบ
          </button>
        </form>
        <Link href="/account" className={solid}>
          คอร์สของฉัน
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-gutter-sm shrink-0">
      <Link href="/login?mode=login" className={ghost}>
        เข้าสู่ระบบ
      </Link>
      <Link href="/login" className={solid}>
        สมัครสมาชิก
      </Link>
    </div>
  );
}
