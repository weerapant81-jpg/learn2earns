import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { blankInstructor, InstructorEditor } from "@/components/admin/InstructorEditor";

export const metadata: Metadata = { title: "เพิ่มติวเตอร์ — Learn2earns.net", robots: { index: false } };

export default function NewInstructor() {
  return (
    <AdminShell title="เพิ่มติวเตอร์">
      <InstructorEditor initial={blankInstructor} initialSort={99} />
    </AdminShell>
  );
}
