import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { CourseEditor } from "@/components/admin/CourseEditor";
import { getContent } from "@/lib/content";

export const metadata: Metadata = { title: "แก้ไขหลักสูตร — Learn2earns.net", robots: { index: false } };

export default function EditCourse(props: PageProps<"/admin/courses/[slug]">) {
  return (
    <AdminShell title="แก้ไขหลักสูตร">
      <Editor params={props.params} />
    </AdminShell>
  );
}

async function Editor({ params }: { params: PageProps<"/admin/courses/[slug]">["params"] }) {
  const { slug } = await params;
  const { courses, instructors } = await getContent();
  const row = courses.find((c) => c.item.slug === slug);
  if (!row) notFound();
  return (
    <CourseEditor
      key={slug}
      initial={row.item}
      initialPublished={row.published}
      initialSort={row.sort}
      originalSlug={slug}
      otherCourses={courses.map((c) => ({ slug: c.item.slug, title: c.item.title }))}
      instructors={instructors.map((i) => ({ id: i.item.id, name: i.item.name }))}
    />
  );
}
