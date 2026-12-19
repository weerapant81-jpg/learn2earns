// Types, helpers and the sample content used before the database has courses
// (demo mode, or a fresh Supabase project). Live content is edited in /admin and read via src/lib/content.ts.

export type Category = "ic" | "cfp" | "bundle";

export type Lesson = {
  title: string;
  duration: string;
  freePreview?: boolean;
  /** Bunny Stream video ID (GUID). Leave empty until the video is uploaded. */
  videoId?: string;
  /** Thumbnail image URL for the clip (e.g. from Bunny). Shown before the video plays. */
  thumbnailUrl?: string;
  /** PDF handouts for this lesson (slides, worksheets). */
  files?: CourseFile[];
  /** Short lesson summary shown under the video. */
  summary?: string;
};

export type Section = {
  title: string;
  summary: string;
  lessons: Lesson[];
};

/** A PDF handout stored in the private "course-files" bucket. */
export type CourseFile = {
  /** File name shown to learners (and used for the download). */
  name: string;
  /** Object path inside the "course-files" bucket. */
  path: string;
  /** Size in bytes. */
  size: number;
};

export type Course = {
  slug: string;
  /** Cover image URL (Supabase Storage). Optional. */
  coverUrl?: string;
  category: Category;
  badge: string;
  badgeTone: "success" | "status";
  tag?: string;
  title: string;
  meta: string;
  description: string;
  longDescription: string;
  price: number;
  fullPrice?: number;
  instructorId?: string;
  hours: string;
  examCount: number;
  lessonCount: number;
  benefits: string[];
  sections: Section[];
  /** How long access lasts after purchase. */
  accessMonths: number;
  /** PDF handouts learners can download before they start. */
  files?: CourseFile[];
  /** For bundles: the course slugs a purchase unlocks. */
  includes?: string[];
};

export type Instructor = {
  id: string;
  /** Photo URL (Supabase Storage). Falls back to the initial. */
  photoUrl?: string;
  shortName: string;
  name: string;
  displayName: string;
  initial: string;
  headline: string;
  headlineTone: "primary" | "secondary";
  role?: string;
  bio: string;
  cardBio: string;
  metrics: { value: string; label: string }[];
  history: { title: string; period: string; detail: string }[];
  credentials: { title: string; issuer: string; icon: "verified" | "school" }[];
};

export const sampleInstructors: Instructor[] = [
  {
    id: "weerapan",
    shortName: "อ.วีระพันธ์ (CFP®)",
    name: "วีระพันธ์ เต็มดวง, CFP",
    displayName: "อ.วีระพันธ์ เต็มดวง",
    initial: "ว",
    headline: "CFP® Certified Financial Planner",
    headlineTone: "secondary",
    role: "ผู้สอนหลักสูตรติวสอบ CFP",
    bio: "นักวางแผนการเงิน CFP® ผู้ออกแบบหลักสูตรติวสอบ CFP Module 1-4.2 เน้นการสอนให้เข้าใจหลักการวางแผนการเงินจริง ลดการท่องจำสูตร เพื่อให้คำนวณ TVM และวิเคราะห์โจทย์กรณีศึกษาได้แม่นยำในห้องสอบ",
    cardBio: "นักวางแผนการเงิน CFP® ผู้ออกแบบหลักสูตรติวสอบ CFP Module 1-4.2 เน้นเข้าใจหลักการ ไม่ท่องจำ",
    metrics: [],
    history: [
      {
        title: "ผู้สอนหลักสูตรติวสอบ CFP — Learn2earns.net",
        period: "ปัจจุบัน",
        detail: "ออกแบบหลักสูตรติวสอบ CFP Module 1-4.2 และจัดทำคลังข้อสอบเสมือนจริง",
      },
    ],
    credentials: [
      {
        title: "Certified Financial Planner (CFP®)",
        issuer: "สมาคมนักวางแผนการเงินไทย (TFPA)",
        icon: "verified",
      },
    ],
  },
  {
    id: "nattaporn",
    shortName: "อ.ณัฐพร (IC Complex)",
    name: "อ.ณัฐพร ศิริโชติ, CISA, IC Complex 1-3",
    displayName: "อ.ณัฐพร ศิริโชติ",
    initial: "ณ",
    headline: "IC Complex 1-3 & Derivatives",
    headlineTone: "primary",
    role: "ผู้เชี่ยวชาญผลิตภัณฑ์ตลาดทุน",
    bio: "อดีตผู้เชี่ยวชาญผลิตภัณฑ์ความมั่งคั่งธนาคารพาณิชย์ และติวเตอร์หลักสูตร IC License ด้วยเทคนิคการวิเคราะห์โจทย์และแผนภาพ Payoff ที่เข้าใจง่าย",
    cardBio: "ผู้เชี่ยวชาญด้านผลิตภัณฑ์ตลาดทุนและใบอนุญาต IC License สอนวิเคราะห์โจทย์ให้เข้าใจง่าย",
    metrics: [
      { value: "8+ ปี", label: "ประสบการณ์สาย Wealth" },
      { value: "3,000+ คน", label: "ผู้เรียน IC" },
      { value: "4.95 / 5.0", label: "คะแนนความพึงพอใจ" },
    ],
    history: [
      {
        title: "ผู้สอนหลักสูตร IC License — Learn2earns.net",
        period: "2020 – ปัจจุบัน",
        detail: "สอนหลักสูตร IC Plain (P1) และ IC Complex 1-3 พร้อมอัปเดตแนวข้อสอบ ก.ล.ต. ล่าสุดทุกไตรมาส",
      },
      {
        title: "Wealth Product Specialist — ธนาคารพาณิชย์ชั้นนำ",
        period: "2017 – 2020",
        detail: "ออกแบบและอบรมผลิตภัณฑ์ Structured Notes, กองทุนรวม และตราสารอนุพันธ์ให้แก่ทีม RM ทั่วประเทศ",
      },
    ],
    credentials: [
      { title: "IC Complex 1, 2, 3 & Derivatives License", issuer: "สำนักงาน ก.ล.ต.", icon: "verified" },
      {
        title: "Certified Investment and Securities Analyst (CISA)",
        issuer: "ตลาดหลักทรัพย์แห่งประเทศไทย (SET)",
        icon: "verified",
      },
      { title: "ปริญญาโท การเงิน (Master of Science in Finance)", issuer: "มหาวิทยาลัยธรรมศาสตร์", icon: "school" },
    ],
  },
];

const tvmSummary =
  "บทนี้เน้นการตั้งค่าเครื่องคิดเลขการเงินโหมด BGN vs END สำหรับเงินงวด (Annuity Due และ Ordinary Annuity) รวมถึงการใช้ฟังก์ชัน CF และ NPV ในการแก้โจทย์วางแผนเกษียณ";

const cfpModule1Sections: Section[] = [
  {
    title: "ส่วนที่ 1: กระบวนการวางแผนการเงินและงบส่วนบุคคล",
    summary: "6 บทเรียน • 5.5 ชม.",
    lessons: [
      { title: "บทที่ 1: บทบาทและจรรยาบรรณนักวางแผนการเงิน CFP", duration: "35:00", freePreview: true },
      { title: "บทที่ 2: การจัดทำงบดุลและงบกระแสเงินสดส่วนบุคคล", duration: "42:15" },
      { title: "บทที่ 3: อัตราส่วนทางการเงินและการวินิจฉัยสุขภาพการเงิน", duration: "38:40" },
    ],
  },
  {
    title: "ส่วนที่ 2: มูลค่าเงินตามเวลา (TVM) และเครื่องคิดเลขการเงิน",
    summary: "8 บทเรียน • 9.0 ชม.",
    lessons: [
      { title: "บทที่ 4: เทคนิคกดเครื่องคิดเลขการเงิน (BA II Plus) ให้ไวในห้องสอบ", duration: "55:10" },
      { title: "บทที่ 5: โจทย์ Annuity, Perpetuity และกระแสเงินสดไม่เท่ากัน", duration: "48:20", summary: tvmSummary },
    ],
  },
];

const icSections: Section[] = [
  {
    title: "ส่วนที่ 1: ความรู้พื้นฐานตลาดการเงินและผลิตภัณฑ์",
    summary: "5 บทเรียน • 4.5 ชม.",
    lessons: [
      { title: "บทที่ 1: ภาพรวมตลาดทุนไทยและบทบาทผู้แนะนำการลงทุน", duration: "32:00", freePreview: true },
      { title: "บทที่ 2: ตราสารทุนและการวิเคราะห์หุ้นเบื้องต้น", duration: "47:30" },
      { title: "บทที่ 3: ตราสารหนี้ อายุคงเหลือ และ Duration", duration: "51:10" },
    ],
  },
  {
    title: "ส่วนที่ 2: กฎหมาย จรรยาบรรณ และแนวข้อสอบ",
    summary: "4 บทเรียน • 3.5 ชม.",
    lessons: [
      { title: "บทที่ 4: กฎเกณฑ์ ก.ล.ต. และจรรยาบรรณผู้แนะนำการลงทุน", duration: "44:20" },
      { title: "บทที่ 5: เทคนิคตัดช้อยส์และติวข้อสอบจำลอง", duration: "58:00" },
    ],
  },
];

const defaultBenefits = (exams: number, years = 1) => [
  `เข้าเรียนซ้ำได้ไม่จำกัดตลอด ${years} ปีเต็ม รองรับมือถือ iPad และคอมพิวเตอร์`,
  "ดาวน์โหลดเอกสารสรุปสูตรและชีทสรุป PDF ครบชุด",
  `คลังข้อสอบเสมือนจริง ${exams.toLocaleString("en-US")} ข้อ จับเวลาเหมือนวันสอบ พร้อมเฉลยวิธีคิดทุกข้อ`,
];

export const sampleCourses: Course[] = [
  {
    slug: "ic-plain-p1",
    category: "ic",
    badge: "IC License • P1",
    badgeTone: "status",
    tag: "ยอดนิยม",
    title: "ติวเข้ม IC Plain (P1) ฉบับเร่งรัด",
    meta: "18 ชั่วโมง • ข้อสอบจำลอง 350 ข้อ • อ.ณัฐพร ศิริโชติ",
    description: "ปูพื้นฐานตราสารทุน ตราสารหนี้ กองทุนรวม และจรรยาบรรณ พร้อมเทคนิคตัดช้อยส์ทำคะแนน",
    longDescription:
      "ติวเข้มสำหรับสอบใบอนุญาตผู้แนะนำการลงทุน IC Plain ครอบคลุมตราสารทุน ตราสารหนี้ กองทุนรวม กฎหมายและจรรยาบรรณ พร้อมข้อสอบจำลอง 350 ข้อและเฉลยละเอียด",
    price: 3900,
    instructorId: "nattaporn",
    hours: "18 ชั่วโมง",
    examCount: 350,
    lessonCount: 18,
    benefits: defaultBenefits(350),
    sections: icSections,
    accessMonths: 12,
  },
  {
    slug: "cfp-module-1",
    category: "cfp",
    badge: "CFP • Module 1",
    badgeTone: "success",
    tag: "24 บทเรียน",
    title: "ติวสอบ CFP Module 1: พื้นฐานการวางแผนการเงิน",
    meta: "24 ชั่วโมง • ไฟล์ Excel TVM • อ.วีระพันธ์ เต็มดวง",
    description: "เจาะลึกมูลค่าเงินตามเวลา (TVM) งบการเงินส่วนบุคคล และกรณีศึกษาการสอบชุดที่ 1",
    longDescription:
      "ปูพื้นฐานสู่การเป็นนักวางแผนการเงินคุณวุฒิ CFP® ครอบคลุมการคำนวณมูลค่าเงินตามเวลา (TVM) การจัดทำงบการเงินส่วนบุคคล และแนวข้อสอบจริง 400 ข้อพร้อมเฉลยละเอียด",
    price: 4900,
    instructorId: "weerapan",
    hours: "24 ชั่วโมง",
    examCount: 400,
    lessonCount: 24,
    benefits: [
      "เข้าเรียนซ้ำได้ไม่จำกัดตลอด 1 ปีเต็ม รองรับมือถือ iPad และคอมพิวเตอร์",
      "ดาวน์โหลดเอกสารสรุปสูตร PDF และไฟล์ Excel คำนวณ TVM ครบชุด",
      "คลังข้อสอบเสมือนจริง 400 ข้อ จับเวลาเหมือนวันสอบ พร้อมเฉลยวิธีคิดทุกข้อ",
    ],
    sections: cfpModule1Sections,
    accessMonths: 12,
  },
  {
    slug: "ic-complex-1-2",
    category: "ic",
    badge: "IC Complex • P2-P3",
    badgeTone: "status",
    tag: "22 ชม.",
    title: "IC Complex 1-2: ตราสารซับซ้อนและอนุพันธ์",
    meta: "22 ชั่วโมง • ข้อสอบ 300 ข้อ • อ.ณัฐพร ศิริโชติ",
    description: "ครอบคลุมหุ้นกู้อนุพันธ์ TFEX Options และกลยุทธ์คำนวณ Payoff ให้เข้าใจง่ายไม่ท่องจำ",
    longDescription:
      "ติวสอบ IC Complex 1-2 ครอบคลุมตราสารซับซ้อน หุ้นกู้อนุพันธ์ TFEX Options และกลยุทธ์คำนวณ Payoff ด้วยแผนภาพที่เข้าใจง่าย พร้อมข้อสอบจำลอง 300 ข้อ",
    price: 4500,
    instructorId: "nattaporn",
    hours: "22 ชั่วโมง",
    examCount: 300,
    lessonCount: 20,
    benefits: defaultBenefits(300),
    sections: icSections,
    accessMonths: 12,
  },
  {
    slug: "cfp-module-2-3",
    category: "cfp",
    badge: "CFP • Module 2-3",
    badgeTone: "success",
    tag: "30 ชม.",
    title: "ติวสอบ CFP Module 2-3: การวางแผนการลงทุนและประกันภัย",
    meta: "30 ชั่วโมง • ข้อสอบ 420 ข้อ • อ.วีระพันธ์ เต็มดวง",
    description: "การบริหารพอร์ตลงทุน CAPM การประเมินมูลค่าสินทรัพย์ และการวิเคราะห์ความเสี่ยงประกันภัย",
    longDescription:
      "ติวสอบ CFP Module 2-3 ครอบคลุมการบริหารความเสี่ยงและประกันภัย การบริหารพอร์ตลงทุน CAPM และการประเมินมูลค่าสินทรัพย์ พร้อมข้อสอบเสมือนจริง 420 ข้อ",
    price: 5900,
    instructorId: "weerapan",
    hours: "30 ชั่วโมง",
    examCount: 420,
    lessonCount: 28,
    benefits: defaultBenefits(420),
    sections: cfpModule1Sections,
    accessMonths: 12,
  },
  {
    slug: "ic-all-in-one",
    category: "bundle",
    badge: "แพ็กเกจคุ้มค่า • ประหยัด 20%",
    badgeTone: "status",
    title: "All-in-One IC License (P1 + Complex 1-3)",
    meta: "40 ชั่วโมง • ข้อสอบ 650 ข้อ • ทบทวนซ้ำได้ 1 ปี",
    description: "ครบทุกใบอนุญาตผู้แนะนำการลงทุน พร้อมสิทธิ์ถาม-ตอบกับติวเตอร์โดยตรงในห้องเรียน",
    longDescription:
      "แพ็กเกจรวมคอร์ส IC Plain (P1) และ IC Complex 1-3 ครบทุกใบอนุญาตผู้แนะนำการลงทุน พร้อมข้อสอบจำลอง 650 ข้อ และสิทธิ์ถาม-ตอบกับติวเตอร์",
    price: 6900,
    fullPrice: 8400,
    instructorId: "nattaporn",
    hours: "40 ชั่วโมง",
    examCount: 650,
    lessonCount: 38,
    benefits: defaultBenefits(650),
    sections: icSections,
    accessMonths: 12,
    includes: ["ic-plain-p1", "ic-complex-1-2"],
  },
  {
    slug: "cfp-module-1-4-2",
    category: "bundle",
    badge: "CFP Full Track • Module 1-4.2",
    badgeTone: "success",
    title: "ติวสอบ CFP Module 1-4.2 ครบชุด",
    meta: "ครบทุกโมดูล • ตรวจแผนการเงิน 1-on-1 • อายุคอร์ส 2 ปี",
    description: "เส้นทางสู่นักวางแผนการเงินคุณวุฒิ CFP® ครบทุกโมดูลในหลักสูตร พร้อมเวิร์กชอปจัดทำแผนจริง",
    longDescription:
      "แพ็กเกจติวสอบ CFP Module 1-4.2 ครบชุด เรียนต่อเนื่องตั้งแต่พื้นฐานการวางแผนการเงินจนถึงโมดูลสุดท้าย พร้อมตรวจแผนการเงิน 1-on-1 และอายุคอร์ส 2 ปี",
    price: 24900,
    fullPrice: 29400,
    instructorId: "weerapan",
    hours: "ครบทุกโมดูล",
    examCount: 1200,
    lessonCount: 90,
    benefits: defaultBenefits(1200, 2),
    sections: cfpModule1Sections,
    accessMonths: 24,
    includes: ["cfp-module-1", "cfp-module-2-3"],
  },
];

export const categoryFilters: { id: "all" | Category; label: string }[] = [
  { id: "all", label: "ทั้งหมด" },
  { id: "ic", label: "IC License" },
  { id: "cfp", label: "CFP" },
  { id: "bundle", label: "แพ็กเกจเหมาสอบ" },
];

/** Every lesson of a course in order, numbered from 1. */
export function getLessons(course: Course) {
  return course.sections.flatMap((s) => s.lessons).map((lesson, i) => ({ ...lesson, number: i + 1 }));
}

/** Course slugs unlocked by buying this course (a bundle unlocks itself and its parts). */
export function unlockedSlugs(course: Course) {
  return [course.slug, ...(course.includes ?? [])];
}

export function formatBaht(amount: number) {
  return `฿${amount.toLocaleString("en-US")}`;
}

// Sample classroom content for the demo lesson.
export const sampleQuiz = {
  title: "ข้อสอบจำลองบทที่ 12",
  total: 20,
  timeLeft: "29:45",
  question:
    "คุณสมชายต้องการออมเงินเพื่อเกษียณ โดยฝากเงินต้นปีละ 120,000 บาท เป็นเวลา 20 ปี ที่อัตราผลตอบแทน 6% ต่อปี เมื่อครบ 20 ปีจะมีเงินสะสมเท่าใด?",
  choices: [
    { label: "ก. 4,414,270 บาท", correct: false },
    { label: "ข. 4,679,127 บาท (โหมด BGN)", correct: true },
    { label: "ค. 3,849,120 บาท", correct: false },
  ],
  explanation:
    'เนื่องจากเป็นการฝากเงิน "ต้นปี" ต้องตั้งค่าเครื่องคิดเลขเป็นโหมด BGN (N=20, I/Y=6, PMT=-120,000, PV=0 → CPT FV = 4,679,127 บาท)',
};
