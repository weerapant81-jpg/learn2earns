import type { CourseFile } from "@/lib/data";
import type { FileLink } from "@/lib/course-files";
import { formatFileSize } from "@/lib/filesize";
import { Icon } from "./Icon";

/** Handouts list. With links (enrolled learner) each row downloads; without, rows are shown locked. */
export function CourseFilesCard({ files, locked = false, note }: { files: (CourseFile | FileLink)[]; locked?: boolean; note?: string }) {
  if (!files.length) return null;
  return (
    <section className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
      <div className="p-gutter-md bg-surface-container-low border-b border-outline-variant flex items-center justify-between gap-gutter-sm">
        <h2 className="font-title text-title-md text-on-surface flex items-center gap-gutter-xs">
          <Icon name="folder_open" className="text-title-lg text-primary" /> เอกสารประกอบการเรียน
        </h2>
        <span className="font-label text-label-md text-secondary tabular-nums">{files.length} ไฟล์</span>
      </div>
      {note && <p className="px-gutter-md pt-gutter-sm font-body text-body-sm text-on-surface-variant">{note}</p>}
      <ul className="divide-y divide-outline-variant">
        {files.map((f) => {
          const url = !locked && "url" in f ? f.url : null;
          const body = (
            <>
              <Icon name="picture_as_pdf" className="text-title-lg text-error shrink-0" />
              <span className="flex-1 min-w-0 font-body text-body-md text-on-surface break-words">{f.name}</span>
              <span className="font-body text-body-sm text-on-surface-variant tabular-nums shrink-0">{formatFileSize(f.size)}</span>
              <Icon
                name={url ? "download" : "lock"}
                className={`text-title-md shrink-0 ${url ? "text-primary" : "text-on-surface-variant"}`}
              />
            </>
          );
          return (
            <li key={f.path}>
              {url ? (
                <a href={url} className="flex items-center gap-gutter-sm px-gutter-md py-3 hover:bg-surface-container-low" download>
                  {body}
                </a>
              ) : (
                <div className="flex items-center gap-gutter-sm px-gutter-md py-3">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
