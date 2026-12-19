import Link from "next/link";
import { getSettings, socialLinks } from "@/lib/settings";
import { HeaderAuth } from "./HeaderAuth";
import { Logo } from "./Logo";
import { SocialLinks } from "./SocialIcons";

const navItems = [
  { href: "/#catalog", label: "คอร์สติวสอบ", key: "catalog" },
  { href: "/#how-it-works", label: "ขั้นตอนการเรียน", key: "how" },
  { href: "/instructors", label: "ทีมติวเตอร์", key: "instructors" },
  { href: "/#catalog", label: "คลังข้อสอบจำลอง", key: "exams" },
  { href: "/contact", label: "ติดต่อเรา", key: "contact" },
];

export async function SiteHeader({ active }: { active?: string }) {
  const socials = socialLinks(await getSettings());
  return (
    <header className="sticky top-0 z-30 bg-surface border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin h-16 flex items-center justify-between gap-gutter-lg">
        <Logo />
        <nav aria-label="หลัก" className="hidden md:flex items-center gap-gutter-lg">
          {navItems.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              aria-current={active === item.key ? "page" : undefined}
              className={`nav-link font-label text-label-lg transition-colors duration-state-change ${
                active === item.key ? "text-primary" : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-gutter-lg">
          <SocialLinks links={socials} className="hidden xl:flex" iconClass="w-[18px] h-[18px]" />
          <HeaderAuth />
        </div>
      </div>
    </header>
  );
}
