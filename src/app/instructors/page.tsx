import type { Metadata } from "next";
import { InstructorProfilePage } from "@/components/InstructorProfilePage";

export const metadata: Metadata = { title: "โปรไฟล์ทีมติวเตอร์และคุณวุฒิ — Learn2earns.net" };

export default function InstructorsPage() {
  return <InstructorProfilePage />;
}
