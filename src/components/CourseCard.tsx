import Link from "next/link";
import { type Course, formatBaht } from "@/lib/data";
import { Badge } from "./Badge";

export function CourseCard({ course, compact = false }: { course: Course; compact?: boolean }) {
  const isBundle = course.category === "bundle";
  return (
    <article className="hover-card bg-surface-container-lowest border border-outline-variant rounded overflow-hidden flex flex-col justify-between h-full">
      <div className={`p-gutter-lg flex flex-col ${compact ? "gap-gutter-sm" : "gap-gutter-md"}`}>
        <div className="flex items-center justify-between gap-gutter-sm">
          <Badge tone={course.badgeTone}>{course.badge}</Badge>
          {course.tag && !compact && (
            <span className={`font-mono text-mono-md ${course.tag === "ยอดนิยม" ? "text-secondary" : "text-on-surface-variant"}`}>
              {course.tag}
            </span>
          )}
        </div>
        <header className="flex flex-col gap-gutter-xs">
          <h3 className="font-headline text-title-lg text-on-surface">{course.title}</h3>
          <p className={`font-body ${compact ? "text-body-md" : "text-body-sm"} text-on-surface-variant`}>{course.meta}</p>
        </header>
        {!compact && <p className="font-body text-body-md text-on-surface-variant">{course.description}</p>}
      </div>
      <footer className="px-gutter-lg py-gutter-md bg-surface-container-low border-t border-outline-variant flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col">
          {course.fullPrice ? (
            <span className="font-body text-body-sm text-on-surface-variant line-through tabular-nums">
              {formatBaht(course.fullPrice)}
            </span>
          ) : (
            !compact && <span className="font-body text-body-sm text-on-surface-variant">ราคาคอร์ส</span>
          )}
          <span className={`font-title text-title-md tabular-nums ${course.fullPrice ? "text-primary" : "text-on-surface"}`}>
            {formatBaht(course.price)}
          </span>
        </div>
        <Link
          href={`/courses/${course.slug}`}
          className="px-gutter-md py-2.5 rounded-sm bg-primary text-on-primary hover:bg-primary-container transition-colors duration-state-change font-label text-label-lg"
        >
          {isBundle ? "สมัครแพ็กเกจ" : "สมัครเรียน"}
        </Link>
      </footer>
    </article>
  );
}
