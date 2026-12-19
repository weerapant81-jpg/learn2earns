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

const streamApi = () => `https://video.bunnycdn.com/library/${env.bunnyLibraryId}/videos`;

/** Creates an empty video in the library and returns its id (GUID). */
export async function createVideo(title: string) {
  const res = await fetch(streamApi(), {
    method: "POST",
    headers: { AccessKey: env.bunnyApiKey, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) throw new Error(`Bunny create video failed: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { guid: string };
  return data.guid;
}

/** Deletes a video from the library. A video that is already gone counts as deleted. */
export async function deleteVideo(videoId: string) {
  const res = await fetch(`${streamApi()}/${encodeURIComponent(videoId)}`, {
    method: "DELETE",
    headers: { AccessKey: env.bunnyApiKey, Accept: "application/json" },
  });
  if (!res.ok && res.status !== 404) throw new Error(`Bunny delete video failed: ${res.status} ${await res.text()}`);
}

/**
 * Pre-signed credentials so the admin's browser can upload the file straight to Bunny with TUS
 * (the API key never leaves the server). signature = SHA256(library_id + api_key + expiration + video_id)
 */
export function tusUploadCredentials(videoId: string, ttlSeconds = 60 * 60 * 6) {
  const expires = Math.floor(Date.now() / 1000) + ttlSeconds;
  const signature = createHash("sha256").update(env.bunnyLibraryId + env.bunnyApiKey + expires + videoId).digest("hex");
  return { endpoint: "https://video.bunnycdn.com/tusupload", libraryId: env.bunnyLibraryId, videoId, expires, signature };
}

export type BunnyVideo = {
  videoId: string;
  title: string;
  /** "mm:ss" (or "h:mm:ss"), empty while Bunny is still processing. */
  duration: string;
  status: "ready" | "processing" | "error";
  thumbnailUrl: string;
  uploadedAt: string;
};

function formatLength(seconds: number) {
  if (!seconds) return "";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

/** Lists clips in the library, newest first. https://docs.bunny.net/reference/video_list */
export async function listVideos(opts: { search?: string; page?: number; perPage?: number } = {}) {
  const params = new URLSearchParams({
    page: String(opts.page ?? 1),
    itemsPerPage: String(opts.perPage ?? 24),
    orderBy: "date",
  });
  if (opts.search) params.set("search", opts.search);
  const res = await fetch(`${streamApi()}?${params}`, { headers: { AccessKey: env.bunnyApiKey, Accept: "application/json" }, cache: "no-store" });
  if (!res.ok) throw new Error(`Bunny list videos failed: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as {
    totalItems: number;
    items: { guid: string; title: string; length: number; status: number; thumbnailFileName?: string; dateUploaded: string }[];
  };
  const videos: BunnyVideo[] = (data.items ?? []).map((v) => ({
    videoId: v.guid,
    title: v.title,
    duration: formatLength(v.length),
    // 4 = finished, 5 = error, 6 = upload failed, anything else is still uploading/processing
    status: v.status === 4 ? "ready" : v.status === 5 || v.status === 6 ? "error" : "processing",
    thumbnailUrl: env.bunnyCdnHostname ? `https://${env.bunnyCdnHostname}/${v.guid}/${v.thumbnailFileName || "thumbnail.jpg"}` : "",
    uploadedAt: v.dateUploaded,
  }));
  return { total: data.totalItems ?? videos.length, videos };
}
