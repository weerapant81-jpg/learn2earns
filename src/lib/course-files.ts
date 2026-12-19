import "server-only";
import type { CourseFile } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/env";
import { createServiceClient } from "@/lib/supabase/server";

export type FileLink = CourseFile & { url: string | null };

/**
 * Short-lived download links for a course's PDF handouts. Call only after checking that the
 * learner is enrolled: the bucket is private and these links bypass that check.
 */
export async function signedFileLinks(files: CourseFile[] = [], ttlSeconds = 60 * 60): Promise<FileLink[]> {
  if (!files.length) return [];
  if (!isSupabaseConfigured) return files.map((f) => ({ ...f, url: null }));
  const storage = createServiceClient().storage.from("course-files");
  return Promise.all(
    files.map(async (f) => {
      const { data, error } = await storage.createSignedUrl(f.path, ttlSeconds, { download: f.name.endsWith(".pdf") ? f.name : `${f.name}.pdf` });
      if (error) console.error("[course-files]", f.path, error.message);
      return { ...f, url: data?.signedUrl ?? null };
    }),
  );
}
