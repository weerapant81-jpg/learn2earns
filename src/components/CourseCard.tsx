import Link from "next/link";
import { type Course, formatBaht } from "@/lib/data";
import { Badge } from "./Badge";
import { Icon } from "./Icon";

export function CourseCard({ course, compact = false, owned = false }: { course: Course; compact?: boolean; owned?: boolean }) {
  const isBundle = course.category === "bundle";
  // A bundle has no classroom of its own, so it keeps its normal button.
  const enter = owned && !isBundle;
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
            <span className="font-body text-body-sm text-on-surface-variant line-through tabular-nums">{formatBaht(course.fullPrice)}</span>
          ) : (
            !compact && <span className="font-body text-body-sm text-on-surface-variant">ราคาคอร์ส</span>
          )}
          <span className={`font-title text-title-md tabular-nums ${course.fullPrice ? "text-primary" : "text-on-surface"}`}>
            {formatBaht(course.price)}
          </span>
        </div>
        {enter ? (
          <Link
            href={`/learn/${course.slug}`}
            className="inline-flex items-center gap-1 px-gutter-md py-2.5 rounded-sm bg-secondary text-on-secondary transition-colors duration-state-change font-label text-label-lg"
          >
            <Icon name="play_circle" className="text-title-md" filled /> เข้าห้องเรียน
          </Link>
        ) : (
          <Link
            href={`/courses/${course.slug}`}
            className="px-gutter-md py-2.5 rounded-sm bg-primary text-on-primary hover:bg-primary-container transition-colors duration-state-change font-label text-label-lg"
          >
            {isBundle ? "สมัครแพ็กเกจ" : "สมัครเรียน"}
          </Link>
        )}
      </footer>
    </article>
  );
}
