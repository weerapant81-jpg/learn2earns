import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

// Email confirmation, password reset and Google / Apple sign-in land here and are exchanged for a session.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = safeNext(url.searchParams.get("next"));

  // Supabase / Google / Apple send errors back as query params instead of a code.
  const providerError = url.searchParams.get("error_description") ?? url.searchParams.get("error");
  if (providerError) {
    console.error("[auth/callback] provider error:", providerError, url.searchParams.get("error_code"));
    return failed(url, providerError);
  }
  if (!isSupabaseConfigured) return failed(url, "Supabase not configured");
  if (!code) {
    console.error("[auth/callback] no code in callback URL");
    return failed(url, "missing code");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    // Most common: the PKCE code verifier cookie is missing (sign-in started on another domain, e.g. www vs apex,
    // or the site was built with keys from another Supabase project).
    console.error("[auth/callback] exchangeCodeForSession failed:", error.code, error.message);
    return failed(url, error.message);
  }

  // Google / Apple don't give us a phone number (Apple often not even a name): ask once.
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, phone")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profileError) console.error("[auth/callback] profile lookup failed:", profileError.message);
  if (!profile?.full_name || !profile?.phone) {
    return NextResponse.redirect(new URL(`/account/profile/edit?next=${encodeURIComponent(next)}`, url.origin));
  }
  return NextResponse.redirect(new URL(next, url.origin));
}

function failed(url: URL, reason: string) {
  const target = new URL("/login", url.origin);
  target.searchParams.set("error", "confirm");
  target.searchParams.set("reason", reason.slice(0, 200));
  return NextResponse.redirect(target);
}

function safeNext(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/";
}
