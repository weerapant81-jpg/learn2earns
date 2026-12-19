import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InstructorProfilePage } from "@/components/InstructorProfilePage";
import { getInstructor, getInstructors } from "@/lib/content";

export const metadata: Metadata = { title: "โปรไฟล์ทีมติวเตอร์และคุณวุฒิ — Learn2earns.net" };

export async function generateStaticParams() {
  return (await getInstructors()).map((i) => ({ id: i.id }));
}

export default async function InstructorPage(props: PageProps<"/instructors/[id]">) {
  const { id } = await props.params;
  if (!(await getInstructor(id))) notFound();
  return <InstructorProfilePage id={id} />;
}
