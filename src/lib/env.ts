// Central place for configuration. Every service is optional so the site still runs
// (in demo mode) before the keys are added in Vercel.

export const env = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  // Accepts both the new key names and the ones the Vercel ↔ Supabase integration adds (ANON / SERVICE_ROLE).
  supabasePublishableKey:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
  supabaseSecretKey: process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  stripeSecretKey: process.env.STRIPE_SECRET_KEY ?? "",
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? "",
  bunnyLibraryId: process.env.BUNNY_LIBRARY_ID ?? "",
  bunnyTokenKey: process.env.BUNNY_TOKEN_KEY ?? "",
  /** Stream library API key (Bunny > Stream > library > API). Needed for uploading/deleting clips from /admin. */
  bunnyApiKey: process.env.BUNNY_API_KEY ?? "",
  /** Stream library CDN hostname, e.g. vz-xxxxxxxx-xxx.b-cdn.net (Bunny > Stream > library > API). Used for clip thumbnails. */
  bunnyCdnHostname: (process.env.BUNNY_CDN_HOSTNAME ?? "").replace(/^https?:\/\//, "").replace(/\/+$/, ""),
};

export const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabasePublishableKey);
export const isStripeConfigured = Boolean(env.stripeSecretKey);
export const isBunnyConfigured = Boolean(env.bunnyLibraryId && env.bunnyTokenKey);
export const isBunnyUploadConfigured = Boolean(env.bunnyLibraryId && env.bunnyApiKey);
