import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { DEVICE_COOKIE } from "@/lib/device-cookie";
import { env, isSupabaseConfigured } from "@/lib/env";


/** Gives each browser a random, long-lived device key (used for the 2-device limit). */
function ensureDeviceCookie(request: NextRequest, response: NextResponse) {
  if (request.cookies.get(DEVICE_COOKIE)?.value) return response;
  const key = crypto.randomUUID();
  request.cookies.set(DEVICE_COOKIE, key);
  const next = NextResponse.next({ request });
  response.cookies.getAll().forEach((c) => next.cookies.set(c));
  next.cookies.set(DEVICE_COOKIE, key, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 400 });
  return next;
}

/** Refreshes the Supabase session cookie on each request. */
export async function updateSession(request: NextRequest) {
  return ensureDeviceCookie(request, await refreshSession(request));
}

async function refreshSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!isSupabaseConfigured) return response;

  const supabase = createServerClient(env.supabaseUrl, env.supabasePublishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  await supabase.auth.getUser();
  return response;
}
