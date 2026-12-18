import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Email confirmation, password reset and Google / Apple sign-in land here and are exchanged for a session.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = safeNext(url.searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Google / Apple don't give us a phone number (Apple often not even a name): ask once.
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, phone")
        .eq("id", data.user.id)
        .maybeSingle();
      if (!profile?.full_name || !profile?.phone) {
        return NextResponse.redirect(new URL(`/account/profile?next=${encodeURIComponent(next)}`, url.origin));
      }
      return NextResponse.redirect(new URL(next, url.origin));
    }
  }
  return NextResponse.redirect(new URL("/login?error=confirm", url.origin));
}

function safeNext(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/";
}
