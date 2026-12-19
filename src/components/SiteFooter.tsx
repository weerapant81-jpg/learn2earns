import Link from "next/link";
import { getSettings, socialLinks } from "@/lib/settings";
import { SocialLinks } from "./SocialIcons";

export async function SiteFooter() {
  const socials = socialLinks(await getSettings());
  return (
    <footer className="bg-surface-container border-t border-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-sm">
          <span className="font-headline text-title-lg text-on-surface">Learn2earns.net</span>
          <span className="font-body text-body-sm text-on-surface-variant">สถาบันติวสอบใบอนุญาต IC License และ CFP ออนไลน์ครบวงจร</span>
          <SocialLinks links={socials} iconClass="w-6 h-6" />
        </div>
        <div className="flex flex-wrap items-center gap-gutter-lg font-body text-body-sm text-on-surface-variant">
          <Link href="/#catalog" className="hover:text-on-surface">
            คอร์สติวสอบ
          </Link>
          <Link href="/#how-it-works" className="hover:text-on-surface">
            วิธีการชำระเงิน
          </Link>
          <Link href="/contact" className="hover:text-on-surface">
            ติดต่อเรา
          </Link>
          <Link href="/privacy" className="hover:text-on-surface">
            นโยบายความเป็นส่วนตัว
          </Link>
          <Link href="/terms" className="hover:text-on-surface">
            ข้อกำหนดการใช้งาน
          </Link>
          <span>© 2026 Learn2earns.net</span>
        </div>
      </div>
    </footer>
  );
}
