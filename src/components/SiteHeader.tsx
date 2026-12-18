import Link from "next/link";
import { Icon } from "./Icon";
import { Logo } from "./Logo";

const navItems = [
  { href: "/#catalog", label: "คอร์สติวสอบ", key: "catalog" },
  { href: "/#how-it-works", label: "ขั้นตอนการเรียน", key: "how" },
  { href: "/instructors", label: "ทีมติวเตอร์", key: "instructors" },
  { href: "/#catalog", label: "คลังข้อสอบจำลอง", key: "exams" },
];

export function SiteHeader({ active }: { active?: string }) {
  return (
    <header className="sticky top-0 z-30 bg-surface border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin h-16 flex items-center justify-between gap-gutter-lg">
        <Logo />
        <nav aria-label="หลัก" className="hidden md:flex items-center gap-gutter-lg">
          {navItems.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className={`font-label text-label-lg transition-colors duration-state-change ${
                active === item.key ? "text-primary" : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-gutter-sm shrink-0">
          <Link
            href="/login?mode=login"
            className="inline-flex items-center justify-center px-gutter-md py-2 rounded-sm text-primary hover:bg-surface-variant transition-colors duration-state-change font-label text-label-lg"
          >
            เข้าสู่ระบบ
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center justify-center px-gutter-md py-2 rounded-sm bg-primary text-on-primary hover:bg-primary-container transition-colors duration-state-change font-label text-label-lg"
          >
            สมัครสมาชิก
          </Link>
        </div>
      </div>
    </header>
  );
}

export function BackHeader({ href, label }: { href: string; label: string }) {
  return (
    <header className="sticky top-0 z-30 bg-surface border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin h-16 flex items-center justify-between gap-gutter-lg">
        <Logo />
        <Link
          href={href}
          className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-on-surface-variant hover:text-on-surface"
        >
          <Icon name="arrow_back" className="text-title-md" />
          <span>{label}</span>
        </Link>
      </div>
    </header>
  );
}
