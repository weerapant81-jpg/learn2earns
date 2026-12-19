import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { CourseCard } from "@/components/CourseCard";
import { Icon } from "@/components/Icon";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getCourses, getInstructor, getInstructors } from "@/lib/content";

export async function InstructorProfilePage({ id }: { id?: string }) {
  const [instructors, courses] = await Promise.all([getInstructors(), getCourses()]);
  const inst = (await getInstructor(id)) ?? instructors[0];
  const taught = courses.filter((c) => c.instructorId === inst.id && c.category !== "bundle");

  return (
    <>
      <SiteHeader active="instructors" />
      <main className="flex-1">
        <section className="border-b border-outline-variant bg-surface-container-low">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-secondary">ทีมผู้สอนประจำสถาบัน</span>
              <h1 className="font-headline text-headline-lg text-on-surface">โปรไฟล์ติวเตอร์และคุณวุฒิวิชาชีพ</h1>
              <p className="font-body text-body-md text-on-surface-variant max-w-prose">
                ผู้สอนทุกท่านผ่านการรับรองใบอนุญาตจริงและมีประสบการณ์ตรงในสายงานตลาดทุนและการวางแผนการเงินส่วนบุคคล
              </p>
            </div>
            <div role="tablist" aria-label="เลือกดูโปรไฟล์ผู้สอน" className="inline-flex flex-wrap items-center gap-gutter-xs p-1 rounded bg-surface-container border border-outline-variant self-start md:self-auto">
              {instructors.map((i) => {
                const active = i.id === inst.id;
                return (
                  <Link
                    key={i.id}
                    href={`/instructors/${i.id}`}
                    role="tab"
                    aria-selected={active}
                    scroll={false}
                    className={`inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded-sm transition-colors duration-state-change ${
                      active ? "bg-surface-container-lowest text-primary" : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    <Icon name="person" className="text-title-md" />
                    <span className="font-label text-label-lg">{i.shortName}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        <section role="tabpanel" className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-section flex flex-col gap-section">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg md:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-4 flex justify-center lg:justify-start">
              <Avatar initial={inst.initial} photoUrl={inst.photoUrl} className="w-56 h-56 md:w-64 md:h-64 !rounded-md text-[96px]" />
            </div>
            <div className="lg:col-span-8 flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container">
                  <Icon name="verified" className="text-body-md" />
                  <span className="font-label text-label-md">{inst.headline}</span>
                </span>
                {inst.role && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface-variant text-on-surface-variant font-label text-label-md">
                    {inst.role}
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-md text-on-surface">{inst.name}</h2>
                <p className="font-body text-body-lg text-on-surface-variant text-pretty max-w-prose">{inst.bio}</p>
              </div>
              {inst.metrics.length > 0 && (
                <div className="pt-gutter-md border-t border-outline-variant grid grid-cols-3 gap-gutter-md">
                  {inst.metrics.map((m, idx) => (
                    <div key={m.label} className="flex flex-col gap-gutter-xs">
                      <span
                        className={`font-headline text-headline-sm tabular-nums ${
                          idx === 0 ? "text-primary" : idx === 1 ? "text-secondary" : "text-on-surface"
                        }`}
                      >
                        {m.value}
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant">{m.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <div className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg">
              <div className="flex items-center gap-gutter-sm border-b border-outline-variant pb-gutter-md">
                <Icon name="work_history" className="text-primary text-headline-sm" />
                <h3 className="font-headline text-headline-sm text-on-surface">ประวัติการทำงานและการสอน</h3>
              </div>
              <ul className="flex flex-col gap-gutter-lg">
                {inst.history.map((h, idx) => (
                  <li key={h.title} className={`flex flex-col gap-gutter-xs ${idx > 0 ? "border-t border-outline-variant pt-gutter-md" : ""}`}>
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-title text-title-md text-on-surface">{h.title}</span>
                      <span className={`font-mono text-mono-md tabular-nums shrink-0 ${idx === 0 ? "text-secondary" : "text-on-surface-variant"}`}>
                        {h.period}
                      </span>
                    </div>
                    <p className="font-body text-body-md text-on-surface-variant">{h.detail}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg">
              <div className="flex items-center gap-gutter-sm border-b border-outline-variant pb-gutter-md">
                <Icon name="workspace_premium" className="text-secondary text-headline-sm" />
                <h3 className="font-headline text-headline-sm text-on-surface">คุณวุฒิการศึกษาและใบรับรอง</h3>
              </div>
              <div className="flex flex-col gap-gutter-md">
                {inst.credentials.map((c) => (
                  <div key={c.title} className="bg-surface-container-low border border-outline-variant rounded p-gutter-md flex items-start justify-between gap-gutter-md">
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-title text-title-md text-on-surface">{c.title}</span>
                      <span className="font-body text-body-sm text-on-surface-variant">{c.issuer}</span>
                    </div>
                    <Icon name={c.icon} className={`text-title-lg shrink-0 ${c.icon === "school" ? "text-primary" : "text-secondary"}`} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {taught.length > 0 && (
            <div className="flex flex-col gap-gutter-lg">
              <h3 className="font-headline text-headline-md text-on-surface">คอร์สติวสอบที่สอนโดย {inst.displayName}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
                {taught.map((c) => (
                  <CourseCard key={c.slug} course={c} compact />
                ))}
              </div>
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
