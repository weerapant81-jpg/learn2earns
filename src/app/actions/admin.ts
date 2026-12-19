"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { type BunnyVideo, createVideo, deleteVideo, listVideos, tusUploadCredentials } from "@/lib/bunny";
import { CONTENT_TAG } from "@/lib/content";
import { type Category, type Course, type CourseFile, type Instructor, type Lesson, type Section, sampleCourses, sampleInstructors } from "@/lib/data";
import { isBunnyUploadConfigured } from "@/lib/env";
import { createServiceClient } from "@/lib/supabase/server";

export type ActionResult = { ok: true } | { ok: false; error: string };

const str = (v: unknown, max = 2000) => String(v ?? "").trim().slice(0, max);
const num = (v: unknown) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? n : 0;
};
const list = (v: unknown, max = 500) => (Array.isArray(v) ? v.map((x) => str(x, max)).filter(Boolean) : []);
/** Only https links are kept (thumbnail URLs pasted by the admin). */
const httpsUrl = (v: unknown) => {
  const s = str(v, 500);
  try {
    return new URL(s).protocol === "https:" ? s : "";
  } catch {
    return "";
  }
};
/** Object paths the admin editor creates in the "course-files" bucket: <folder>/<timestamp>-<name>.pdf */
const FILE_PATH = /^[a-z0-9-]+\/[A-Za-z0-9._-]+\.pdf$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function fail(error: unknown): ActionResult {
  const message = error instanceof Error ? error.message : String(error);
  console.error("[admin]", message);
  return { ok: false, error: message };
}

function cleanFiles(input: unknown): CourseFile[] {
  return (Array.isArray(input) ? (input as Partial<CourseFile>[]) : [])
    .slice(0, 50)
    .map((f) => ({ name: str(f?.name, 200), path: str(f?.path, 300), size: Math.max(0, num(f?.size)) }))
    .filter((f) => f.name && FILE_PATH.test(f.path));
}

/** Builds a clean Course from editor input (never trusts the shape sent by the browser). */
function cleanCourse(input: Course): Course {
  const category = (["ic", "cfp", "bundle"] as Category[]).includes(input.category) ? input.category : "ic";
  const sections: Section[] = (Array.isArray(input.sections) ? input.sections : []).slice(0, 50).map((s) => ({
    title: str(s?.title, 200),
    summary: str(s?.summary, 200),
    lessons: (Array.isArray(s?.lessons) ? s.lessons : []).slice(0, 200).map(
      (l): Lesson => ({
        title: str(l?.title, 200),
        duration: str(l?.duration, 20),
        ...(l?.freePreview ? { freePreview: true } : {}),
        ...(str(l?.videoId, 64) ? { videoId: str(l?.videoId, 64) } : {}),
        ...(httpsUrl(l?.thumbnailUrl) ? { thumbnailUrl: httpsUrl(l?.thumbnailUrl) } : {}),
        ...(cleanFiles(l?.files).length ? { files: cleanFiles(l?.files) } : {}),
        ...(str(l?.summary) ? { summary: str(l?.summary) } : {}),
      }),
    ),
  }));
  const files = cleanFiles(input.files);
  const lessonCount = sections.reduce((n, s) => n + s.lessons.length, 0);
  const fullPrice = num(input.fullPrice);
  return {
    slug: str(input.slug, 80).toLowerCase(),
    ...(str(input.coverUrl, 500) ? { coverUrl: str(input.coverUrl, 500) } : {}),
    category,
    badge: str(input.badge, 60),
    badgeTone: input.badgeTone === "status" ? "status" : "success",
    ...(str(input.tag, 60) ? { tag: str(input.tag, 60) } : {}),
    title: str(input.title, 200),
    meta: str(input.meta, 200),
    description: str(input.description, 500),
    longDescription: str(input.longDescription, 5000),
    price: num(input.price),
    ...(fullPrice > 0 ? { fullPrice } : {}),
    ...(str(input.instructorId, 80) ? { instructorId: str(input.instructorId, 80) } : {}),
    hours: str(input.hours, 40),
    examCount: Math.max(0, num(input.examCount)),
    lessonCount: num(input.lessonCount) > 0 ? num(input.lessonCount) : lessonCount,
    benefits: list(input.benefits),
    sections,
    ...(files.length ? { files } : {}),
    accessMonths: Math.min(120, Math.max(1, num(input.accessMonths) || 12)),
    ...(category === "bundle" ? { includes: list(input.includes, 80).filter((s) => s !== input.slug) } : {}),
  };
}

export async function saveCourse(input: Course, opts: { published: boolean; sort: number; originalSlug?: string }): Promise<ActionResult> {
  try {
    await requireAdmin();
    const course = cleanCourse(input);
    if (!SLUG.test(course.slug)) return { ok: false, error: "รหัสคอร์ส (slug) ใช้ได้เฉพาะ a-z, 0-9 และขีด - เช่น ic-plain-p1" };
    if (!course.title) return { ok: false, error: "กรอกชื่อหลักสูตร" };
    if (course.price < 10) return { ok: false, error: "ราคาต้องไม่น้อยกว่า 10 บาท (ขั้นต่ำของ PromptPay)" };
    if (course.sections.some((s) => !s.title || s.lessons.some((l) => !l.title))) return { ok: false, error: "กรอกชื่อหมวดและชื่อบทเรียนให้ครบ" };

    const db = createServiceClient();
    if (!opts.originalSlug || opts.originalSlug !== course.slug) {
      const { data: taken } = await db.from("courses").select("slug").eq("slug", course.slug).maybeSingle();
      if (taken) return { ok: false, error: `มีคอร์สรหัส ${course.slug} อยู่แล้ว` };
    }
    const { error } = await db.from("courses").upsert({
      slug: course.slug,
      data: course,
      published: Boolean(opts.published),
      sort: num(opts.sort),
      updated_at: new Date().toISOString(),
    });
    if (error) throw error;
    if (opts.originalSlug && opts.originalSlug !== course.slug) await db.from("courses").delete().eq("slug", opts.originalSlug);
    updateTag(CONTENT_TAG);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteCourse(slug: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const { error } = await createServiceClient().from("courses").delete().eq("slug", slug);
    if (error) throw error;
    updateTag(CONTENT_TAG);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

function cleanInstructor(input: Instructor): Instructor {
  const name = str(input.name, 200);
  const displayName = str(input.displayName, 200) || name;
  return {
    id: str(input.id, 80).toLowerCase(),
    ...(str(input.photoUrl, 500) ? { photoUrl: str(input.photoUrl, 500) } : {}),
    shortName: str(input.shortName, 120) || displayName,
    name,
    displayName,
    initial: str(input.initial, 2) || displayName.replace(/^อ\.\s*/, "").charAt(0),
    headline: str(input.headline, 200),
    headlineTone: input.headlineTone === "secondary" ? "secondary" : "primary",
    ...(str(input.role, 200) ? { role: str(input.role, 200) } : {}),
    bio: str(input.bio, 5000),
    cardBio: str(input.cardBio, 300),
    metrics: (Array.isArray(input.metrics) ? input.metrics : []).slice(0, 6).map((m) => ({ value: str(m?.value, 40), label: str(m?.label, 80) })).filter((m) => m.value && m.label),
    history: (Array.isArray(input.history) ? input.history : []).slice(0, 20).map((h) => ({ title: str(h?.title, 200), period: str(h?.period, 60), detail: str(h?.detail, 1000) })).filter((h) => h.title),
    credentials: (Array.isArray(input.credentials) ? input.credentials : []).slice(0, 20).map((c) => ({ title: str(c?.title, 200), issuer: str(c?.issuer, 200), icon: c?.icon === "school" ? ("school" as const) : ("verified" as const) })).filter((c) => c.title),
  };
}

export async function saveInstructor(input: Instructor, opts: { published: boolean; sort: number; originalId?: string }): Promise<ActionResult> {
  try {
    await requireAdmin();
    const inst = cleanInstructor(input);
    if (!SLUG.test(inst.id)) return { ok: false, error: "รหัสติวเตอร์ใช้ได้เฉพาะ a-z, 0-9 และขีด - เช่น weerapan" };
    if (!inst.name) return { ok: false, error: "กรอกชื่อติวเตอร์" };
    const db = createServiceClient();
    if (!opts.originalId || opts.originalId !== inst.id) {
      const { data: taken } = await db.from("instructors").select("id").eq("id", inst.id).maybeSingle();
      if (taken) return { ok: false, error: `มีติวเตอร์รหัส ${inst.id} อยู่แล้ว` };
    }
    const { error } = await db.from("instructors").upsert({
      id: inst.id,
      data: inst,
      published: Boolean(opts.published),
      sort: num(opts.sort),
      updated_at: new Date().toISOString(),
    });
    if (error) throw error;
    if (opts.originalId && opts.originalId !== inst.id) await db.from("instructors").delete().eq("id", opts.originalId);
    updateTag(CONTENT_TAG);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteInstructor(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const { error } = await createServiceClient().from("instructors").delete().eq("id", id);
    if (error) throw error;
    updateTag(CONTENT_TAG);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/** Copies the built-in sample courses and tutors into the database so they can be edited. Skips ones that exist. */
export async function importSampleContent(): Promise<ActionResult> {
  try {
    await requireAdmin();
    const db = createServiceClient();
    const c = await db.from("courses").upsert(
      sampleCourses.map((course, sort) => ({ slug: course.slug, data: course, published: true, sort })),
      { onConflict: "slug", ignoreDuplicates: true },
    );
    if (c.error) throw c.error;
    const i = await db.from("instructors").upsert(
      sampleInstructors.map((inst, sort) => ({ id: inst.id, data: inst, published: true, sort })),
      { onConflict: "id", ignoreDuplicates: true },
    );
    if (i.error) throw i.error;
    updateTag(CONTENT_TAG);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export type UploadTicket = { ok: true; endpoint: string; libraryId: string; videoId: string; expires: number; signature: string } | { ok: false; error: string };

/** Creates a video in Bunny and returns credentials for the browser to upload the file directly. */
export async function startVideoUpload(title: string): Promise<UploadTicket> {
  try {
    await requireAdmin();
    if (!isBunnyUploadConfigured) return { ok: false, error: "ยังไม่ได้ตั้งค่า BUNNY_API_KEY ใน Vercel" };
    const videoId = await createVideo(str(title, 200) || "Learn2earns lesson");
    return { ok: true, ...tusUploadCredentials(videoId) };
  } catch (e) {
    const r = fail(e);
    return r.ok ? { ok: false, error: "unknown" } : r;
  }
}

/** Deletes a clip from Bunny. Refuses while a saved course still uses it (remove it from the lesson and save first). */
export async function removeVideo(videoId: string, opts: { ignoreSlug?: string } = {}): Promise<ActionResult> {
  try {
    await requireAdmin();
    if (!isBunnyUploadConfigured) return { ok: false, error: "ยังไม่ได้ตั้งค่า BUNNY_API_KEY ใน Vercel" };
    const { data: rows, error } = await createServiceClient().from("courses").select("slug, data");
    if (error) throw error;
    const inUse = (rows ?? []).find(
      (r) => r.slug !== opts.ignoreSlug && (r.data as Course).sections.some((s) => s.lessons.some((l) => l.videoId === videoId)),
    );
    if (inUse) return { ok: false, error: `คลิปนี้ยังใช้อยู่ในคอร์ส ${(inUse.data as Course).title}` };
    await deleteVideo(videoId);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/**
 * Removes a clip from a saved course's lesson(s) and then deletes it from Bunny,
 * unless another course still uses the same clip.
 */
export async function deleteLessonVideo(slug: string, videoId: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const db = createServiceClient();
    const { data: row } = await db.from("courses").select("data").eq("slug", slug).maybeSingle();
    if (row) {
      const course = row.data as Course;
      for (const s of course.sections) for (const l of s.lessons) if (l.videoId === videoId) delete l.videoId;
      const { error } = await db.from("courses").update({ data: course, updated_at: new Date().toISOString() }).eq("slug", slug);
      if (error) throw error;
      updateTag(CONTENT_TAG);
    }
    return await removeVideo(videoId, { ignoreSlug: slug });
  } catch (e) {
    return fail(e);
  }
}

export type VideoList = { ok: true; total: number; videos: BunnyVideo[] } | { ok: false; error: string };

/** Clips already in the Bunny library, for picking one per lesson. */
export async function listBunnyVideos(search = "", page = 1): Promise<VideoList> {
  try {
    await requireAdmin();
    if (!isBunnyUploadConfigured) return { ok: false, error: "ยังไม่ได้ตั้งค่า BUNNY_API_KEY ใน Vercel" };
    return { ok: true, ...(await listVideos({ search: str(search, 100), page: Math.max(1, num(page)) })) };
  } catch (e) {
    const r = fail(e);
    return r.ok ? { ok: false, error: "unknown" } : r;
  }
}
