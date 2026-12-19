import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { InstructorEditor } from "@/components/admin/InstructorEditor";
import { getContent } from "@/lib/content";

export const metadata: Metadata = { title: "แก้ไขติวเตอร์ — Learn2earns.net", robots: { index: false } };

export default function EditInstructor(props: PageProps<"/admin/instructors/[id]">) {
  return (
    <AdminShell title="แก้ไขติวเตอร์">
      <Editor params={props.params} />
    </AdminShell>
  );
}

async function Editor({ params }: { params: PageProps<"/admin/instructors/[id]">["params"] }) {
  const { id } = await params;
  const row = (await getContent()).instructors.find((i) => i.item.id === id);
  if (!row) notFound();
  return <InstructorEditor key={id} initial={row.item} initialPublished={row.published} initialSort={row.sort} originalId={id} />;
}
