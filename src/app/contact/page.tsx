import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { Icon } from "@/components/Icon";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SocialIcon } from "@/components/SocialIcons";
import { getSettings, socialLinks } from "@/lib/settings";

export const metadata: Metadata = {
  title: "ติดต่อเรา — Learn2earns.net",
  description: "ติดต่อทีมงาน Learn2earns สอบถามคอร์สติวสอบ IC License และ CFP การชำระเงิน และการเข้าเรียน",
};

export default async function ContactPage() {
  const settings = await getSettings();
  const socials = socialLinks(settings);
  const channels = [
    settings.phone && { icon: "call", label: "โทรศัพท์", value: settings.phone, href: `tel:${settings.phone.replace(/[^\d+]/g, "")}` },
    settings.email && { icon: "mail", label: "อีเมล", value: settings.email, href: `mailto:${settings.email}` },
    settings.lineId && { icon: "chat", label: "LINE ID", value: settings.lineId, href: settings.line || undefined },
    settings.officeHours && { icon: "schedule", label: "เวลาทำการ", value: settings.officeHours },
  ].filter(Boolean) as { icon: string; label: string; value: string; href?: string }[];

  return (
    <>
      <SiteHeader active="contact" />
      <main className="flex-1 bg-surface-container-low">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
          <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm">
              <h1 className="font-display text-display-lg-mobile lg:text-headline-lg text-on-surface">ติดต่อเรา</h1>
              <p className="font-body text-body-lg text-on-surface-variant text-pretty">
                มีคำถามเรื่องคอร์ส การชำระเงิน หรือการเข้าเรียน ส่งข้อความถึงทีมงานได้เลย หรือทักแชทผ่านช่องทางด้านล่าง
              </p>
            </div>
            {settings.line && (
              <a
                href={settings.line}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-gutter-sm self-start px-gutter-lg py-3 rounded-sm bg-[#06C755] text-white font-label text-label-lg hover:opacity-90"
              >
                <SocialIcon name="line" className="w-6 h-6" /> แชทกับแอดมินทาง LINE
              </a>
            )}
            {channels.length > 0 && (
              <ul className="flex flex-col gap-gutter-sm">
                {channels.map((c) => (
                  <li key={c.label} className="flex items-center gap-gutter-md rounded-md border border-outline-variant bg-surface-container-lowest px-gutter-md py-3">
                    <Icon name={c.icon} className="text-title-lg text-primary" />
                    <div className="flex flex-col">
                      <span className="font-body text-body-sm text-on-surface-variant">{c.label}</span>
                      {c.href ? (
                        <a href={c.href} className="font-label text-label-lg text-on-surface hover:text-primary">
                          {c.value}
                        </a>
                      ) : (
                        <span className="font-label text-label-lg text-on-surface">{c.value}</span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {socials.length > 0 && (
              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-on-surface-variant">ติดตามเรา</span>
                <div className="flex flex-wrap gap-gutter-sm">
                  {socials.map((s) => (
                    <a
                      key={s.key}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-gutter-xs rounded-full border border-outline-variant bg-surface-container-lowest px-gutter-md py-2 font-label text-label-md text-on-surface hover:text-primary hover:border-primary"
                    >
                      <SocialIcon name={s.key} className="w-[18px] h-[18px]" /> {s.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="lg:col-span-7">
            <div className="rounded-md border border-outline-variant bg-surface-container-lowest p-gutter-lg md:p-gutter-xl">
              <h2 className="font-headline text-title-lg text-on-surface mb-gutter-md">ส่งข้อความถึงทีมงาน</h2>
              <ContactForm />
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
