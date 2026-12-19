import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { type Course, type Instructor, sampleCourses, sampleInstructors } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/env";
import { createServiceClient } from "@/lib/supabase/server";

/** Cache tag for all editable content. Admin saves call updateTag(CONTENT_TAG). */
export const CONTENT_TAG = "content";

export type Row<T> = { item: T; published: boolean; sort: number };
type Content = { courses: Row<Course>[]; instructors: Row<Instructor>[]; fromDatabase: boolean };

const sample = (): Content => ({
  courses: sampleCourses.map((item, sort) => ({ item, published: true, sort })),
  instructors: sampleInstructors.map((item, sort) => ({ item, published: true, sort })),
  fromDatabase: false,
});

/**
 * All courses and tutors, from Supabase when it has content, otherwise the sample data.
 * Cached; refreshed whenever an admin saves.
 */
export async function getContent(): Promise<Content> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  if (!isSupabaseConfigured) return sample();

  const db = createServiceClient();
  const [courses, instructors] = await Promise.all([
    db.from("courses").select("slug, data, published, sort").order("sort").order("slug"),
    db.from("instructors").select("id, data, published, sort").order("sort").order("id"),
  ]);
  if (courses.error || instructors.error) {
    console.error("[content] falling back to sample data:", courses.error?.message ?? instructors.error?.message);
    return sample();
  }
  if ((courses.data ?? []).length === 0 && (instructors.data ?? []).length === 0) return sample();

  return {
    courses: (courses.data ?? []).map((r) => ({ item: { ...(r.data as Course), slug: r.slug }, published: r.published, sort: r.sort })),
    instructors: (instructors.data ?? []).map((r) => ({ item: { ...(r.data as Instructor), id: r.id }, published: r.published, sort: r.sort })),
    fromDatabase: true,
  };
}

/** Courses shown on the site (published only). */
export async function getCourses() {
  return (await getContent()).courses.filter((r) => r.published).map((r) => r.item);
}

/** Any course by slug, including hidden ones (so learners who bought a hidden course keep access). */
export async function getCourse(slug: string) {
  return (await getContent()).courses.find((r) => r.item.slug === slug)?.item;
}

export async function getPublishedCourse(slug: string) {
  const row = (await getContent()).courses.find((r) => r.item.slug === slug);
  return row?.published ? row.item : undefined;
}

export async function getInstructors() {
  return (await getContent()).instructors.filter((r) => r.published).map((r) => r.item);
}

export async function getInstructor(id?: string) {
  if (!id) return undefined;
  return (await getContent()).instructors.find((r) => r.item.id === id)?.item;
}
