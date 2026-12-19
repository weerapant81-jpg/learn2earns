import Image from "next/image";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { CourseCatalog } from "@/components/CourseCatalog";
import { CourseIntro } from "@/components/CourseIntro";
import { Icon } from "@/components/Icon";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getCourses, getInstructors } from "@/lib/content";

const metrics = [
  { value: "90 วัน", label: "เรียนซ้ำกี่ครั้งก็ได้ ภายใน 90 วัน", tone: "text-secondary" },
  { value: "1,000+", label: "ทดลองทำข้อสอบเสมือนจริงกว่า 1,000 ข้อ", tone: "text-on-surface" },
  { value: "10 วินาที", label: "ชำระเงินและเริ่มเรียนได้ทันที", tone: "text-on-surface" },
];

const steps = [
  {
    icon: "person_add",
    tone: "text-primary",
    title: "1. สมัครสมาชิกและเลือกคอร์ส",
    body: "ใช้อีเมลสมัครสมาชิกใน 30 วินาที แล้วเลือกคอร์สติวสอบ IC License ที่ต้องการ",
  },
  {
    icon: "qr_code_2",
    tone: "text-primary",
    title: "2. ชำระเงินผ่าน PromptPay หรือบัตร",
    body: "สแกน Thai QR PromptPay หรือชำระผ่านบัตรเครดิต ระบบตรวจสอบยอดอัตโนมัติพร้อมออกใบเสร็จ",
  },
  {
    icon: "play_lesson",
    tone: "text-secondary",
    title: "3. เข้าห้องเรียนและทำข้อสอบทันที",
    body: "รับชมวิดีโอความละเอียดสูง ดาวน์โหลดชีทสรุป PDF และทำข้อสอบจำลองจับเวลาจริงได้ทันที",
  },
];

export default async function Home() {
  const [courses, instructors] = await Promise.all([getCourses(), getInstructors()]);
  // Free trial opens the first course on sale (its free-preview lessons and practice questions).
  const trial = courses.find((c) => c.category !== "bundle") ?? courses[0];
  const freeTrialHref = trial ? `/learn/${trial.slug}` : "/#catalog";
  return (
    <>
      <SiteHeader active="catalog" />
      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-outline-variant bg-surface-container-low">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-section">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
              <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container">
                    <Icon name="verified" className="text-body-md" />
                    <span className="font-label text-label-md">อัปเดตหลักสูตร ก.ล.ต. ปี 2026</span>
                  </span>
                </div>
                <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
                  สอบผ่าน IC License ตั้งแต่ครั้งแรกอย่างมั่นใจ
                </h1>
                <p className="font-body text-body-lg text-on-surface-variant text-pretty max-w-prose">
                  แพลตฟอร์มติวสอบการเงินออนไลน์ที่ออกแบบมาเพื่อคนทำงาน สมัครเรียน ชำระเงิน และเข้าห้องเรียนได้ทันที
                  พร้อมคลังข้อสอบเสมือนจริงกว่า 1,000 ข้อ
                </p>
                <div className="flex flex-wrap items-center gap-gutter-md">
                  <Link
                    href="#catalog"
                    className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-sm bg-primary text-on-primary hover:bg-primary-container transition-colors duration-state-change"
                  >
                    <Icon name="play_circle" className="text-title-lg" />
                    <span className="font-label text-label-lg">เลือกคอร์สติวสอบ</span>
                  </Link>
                  <Link
                    href={freeTrialHref}
                    className="inline-flex items-center justify-center px-gutter-lg py-3 rounded-sm bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container transition-colors duration-state-change font-label text-label-lg"
                  >
                    ทดลองทำข้อสอบฟรี
                  </Link>
                </div>
                <div className="pt-gutter-md border-t border-outline-variant grid grid-cols-3 gap-gutter-md">
                  {metrics.map((m) => (
                    <div key={m.label} className="flex flex-col gap-gutter-xs">
                      <span className={`font-headline text-headline-md tabular-nums ${m.tone}`}>{m.value}</span>
                      <span className="font-body text-body-sm text-on-surface-variant">{m.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6">
                <figure className="relative max-w-md mx-auto lg:ml-auto lg:mr-0">
                  <div
                    className="absolute -inset-3 rounded-lg bg-gradient-to-br from-primary/25 via-transparent to-tertiary/25 blur-2xl"
                    aria-hidden
                  />
                  <div className="hero-photo relative overflow-hidden rounded-lg border border-outline-variant bg-inverse-surface shadow-xl">
                    <Image
                      src="/images/founder-weerapan-v2.jpg"
                      alt="วีระพันธ์ เต็มดวง, CFP ผู้ก่อตั้งและวิทยากรหลัก Learn2earns"
                      width={750}
                      height={1000}
                      priority
                      sizes="(min-width: 1024px) 448px, 90vw"
                      className="w-full h-auto"
                    />
                    <span className="absolute top-gutter-md left-gutter-md inline-flex items-center gap-1.5 rounded-full bg-surface/90 px-3 py-1 backdrop-blur">
                      <Icon name="workspace_premium" className="text-body-md text-primary" filled />
                      <span className="font-label text-label-md text-on-surface">ผู้ก่อตั้งและวิทยากรหลัก</span>
                    </span>
                    <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-gutter-lg pb-gutter-lg pt-24 text-white">
                      <p className="font-body text-body-md text-white/90 text-pretty mb-gutter-sm">
                        “มาเรียนกับผม แล้วไปพิชิตข้อสอบ IC License ด้วยกันตั้งแต่ครั้งแรกครับ”
                      </p>
                      <p className="font-headline text-headline-sm">วีระพันธ์ เต็มดวง, CFP</p>
                      <p className="font-label text-label-lg text-white/80">นักวางแผนการเงิน</p>
                    </figcaption>
                  </div>
                  <div className="relative mt-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm rounded-md border border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <Icon name="devices" className="text-secondary text-title-lg" />
                      <span className="font-body text-body-md text-on-surface">เรียนได้ทุกที่บนคอมพิวเตอร์ iPad และมือถือ</span>
                    </div>
                    <span className="font-mono text-mono-md text-primary">24/7 Access</span>
                  </div>
                </figure>
              </div>
            </div>
          </div>
        </section>

        <CourseCatalog courses={courses} intro={<CourseIntro />} />

        {/* 3-step flow */}
        <section id="how-it-works" className="border-y border-outline-variant bg-surface-container-low scroll-mt-16">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-section">
            <div className="max-w-2xl mb-gutter-xl">
              <h2 className="font-headline text-headline-lg text-on-surface mb-gutter-xs">สมัครและเริ่มเรียนได้ทันทีใน 3 ขั้นตอน</h2>
              <p className="font-body text-body-md text-on-surface-variant">
                ไม่ต้องรอแอดมินอนุมัติสลิป ระบบเปิดสิทธิ์ห้องเรียนให้อัตโนมัติทันทีที่ชำระเงิน
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
              {steps.map((s) => (
                <div
                  key={s.title}
                  className="hover-card bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-sm"
                >
                  <Icon name={s.icon} className={`hover-card-icon text-headline-md ${s.tone}`} />
                  <h3 className="font-headline text-title-lg text-on-surface">{s.title}</h3>
                  <p className="font-body text-body-md text-on-surface-variant">{s.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Instructors */}
        <section id="instructors" className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-section">
          <div className="mb-gutter-xl flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-lg text-on-surface mb-gutter-xs">ทีมติวเตอร์ผู้มีประสบการณ์จริงในตลาดทุน</h2>
              <p className="font-body text-body-md text-on-surface-variant">
                ถ่ายทอดเนื้อหาจากประสบการณ์ตรงในสายงานบริหารความมั่งคั่งและวางแผนการเงิน
              </p>
            </div>
            <Link href="/instructors" className="font-label text-label-lg text-primary hover:underline shrink-0">
              ดูโปรไฟล์ทั้งหมด
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            {instructors.map((inst) => (
              <Link
                key={inst.id}
                href={`/instructors/${inst.id}`}
                className="hover-card bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex items-center gap-gutter-lg"
              >
                <Avatar initial={inst.initial} photoUrl={inst.photoUrl} className="w-24 h-24 text-headline-lg" />
                <div className="flex flex-col gap-gutter-xs">
                  <span className={`font-label text-label-md ${inst.headlineTone === "secondary" ? "text-secondary" : "text-primary"}`}>
                    {inst.headline}
                  </span>
                  <h3 className="font-headline text-title-lg text-on-surface">{inst.displayName}</h3>
                  <p className="font-body text-body-md text-on-surface-variant">{inst.cardBio}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
