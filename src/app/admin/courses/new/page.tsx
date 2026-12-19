import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { blankCourse, CourseEditor } from "@/components/admin/CourseEditor";
import { getContent } from "@/lib/content";

export const metadata: Metadata = { title: "เพิ่มหลักสูตร — Learn2earns.net", robots: { index: false } };

export default function NewCourse() {
  return (
    <AdminShell title="เพิ่มหลักสูตร">
      <Editor />
    </AdminShell>
  );
}

async function Editor() {
  const { courses, instructors } = await getContent();
  return (
    <CourseEditor
      initial={blankCourse}
      initialSort={courses.length}
      otherCourses={courses.map((c) => ({ slug: c.item.slug, title: c.item.title }))}
      instructors={instructors.map((i) => ({ id: i.item.id, name: i.item.name }))}
    />
  );
}
