import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { CheckoutCard } from "@/components/CheckoutCard";
import { CourseFilesCard } from "@/components/CourseFilesCard";
import { CourseTabs } from "@/components/CourseTabs";
import { Icon } from "@/components/Icon";
import { BackHeader } from "@/components/SiteHeader";
import { getCourses, getInstructor, getPublishedCourse } from "@/lib/content";

export async function generateStaticParams() {
  return (await getCourses()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata(props: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const course = await getPublishedCourse(slug);
  return {
    title: course ? `${course.title} — Learn2earns.net` : "ไม่พบคอร์ส — Learn2earns.net",
  };
}

export default async function CoursePage(props: PageProps<"/courses/[slug]">) {
  const { slug } = await props.params;
  const course = await getPublishedCourse(slug);
  if (!course) notFound();
  const instructor = await getInstructor(course.instructorId);

  return (
    <>
      <BackHeader href="/#catalog" label="กลับไปหน้าคอร์สทั้งหมด" />
      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-7 flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full font-label text-label-md ${
                    course.badgeTone === "success"
                      ? "bg-secondary-container text-on-secondary-container"
                      : "bg-surface-variant text-on-surface-variant"
                  }`}
                >
                  {course.badge}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">อัปเดตล่าสุด ธันวาคม 2026</span>
              </div>
              <h1 className="font-headline text-headline-lg text-on-surface text-balance">{course.title}</h1>
              <p className="font-body text-body-lg text-on-surface-variant text-pretty">{course.longDescription}</p>

              <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
                {instructor && (
                  <div className="flex items-center gap-gutter-md">
                    <Avatar initial={instructor.initial} photoUrl={instructor.photoUrl} className="w-12 h-12 text-title-lg" />
                    <div className="flex flex-col">
                      <span className="font-label text-label-lg text-on-surface">{instructor.name}</span>
                      <span className="font-body text-body-sm text-on-surface-variant">{instructor.role}</span>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-gutter-lg text-on-surface-variant">
                  <div className="flex items-center gap-gutter-xs">
                    <Icon name="schedule" className="text-title-md" />
                    <span className="font-body text-body-md tabular-nums">{course.hours}</span>
                  </div>
                  <div className="flex items-center gap-gutter-xs">
                    <Icon name="quiz" className="text-title-md" />
                    <span className="font-body text-body-md tabular-nums">{course.examCount.toLocaleString("en-US")} ข้อสอบ</span>
                  </div>
                </div>
              </div>
            </div>
            <CourseTabs course={course} />
            <CourseFilesCard files={course.files ?? []} locked note="ผู้ลงทะเบียนดาวน์โหลดได้ในห้องเรียน" />
          </div>

          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <CheckoutCard course={course} />
          </aside>
        </div>
      </main>
    </>
  );
}
