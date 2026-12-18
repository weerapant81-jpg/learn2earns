import "server-only";
import { createHash } from "node:crypto";
import { env, isBunnyConfigured } from "@/lib/env";

/**
 * Signed Bunny Stream embed URL (embed view token authentication).
 * token = SHA256_HEX(token_security_key + video_id + expiration)
 * https://bunny.net/docs/stream/token-authentication
 */
export function signedEmbedUrl(videoId: string, ttlSeconds = 60 * 60 * 4) {
  if (!isBunnyConfigured) return null;
  const expires = Math.floor(Date.now() / 1000) + ttlSeconds;
  const token = createHash("sha256").update(env.bunnyTokenKey + videoId + expires).digest("hex");
  return `https://player.mediadelivery.net/embed/${env.bunnyLibraryId}/${videoId}?token=${token}&expires=${expires}`;
}
