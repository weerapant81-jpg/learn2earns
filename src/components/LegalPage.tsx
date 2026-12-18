import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export type LegalSection = { heading: string; body: React.ReactNode };

/** Shared layout for the privacy policy and terms pages. */
export function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: string; sections: LegalSection[] }) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 max-w-3xl w-full mx-auto px-gutter-md md:px-page-margin py-section flex flex-col gap-gutter-xl">
        <header className="flex flex-col gap-gutter-sm">
          <h1 className="font-headline text-headline-lg text-on-surface">{title}</h1>
          <p className="font-body text-body-sm text-on-surface-variant">ปรับปรุงล่าสุด {updated}</p>
          <p className="font-body text-body-lg text-on-surface-variant">{intro}</p>
        </header>
        {sections.map((s, i) => (
          <section key={s.heading} className="flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-title-lg text-on-surface">
              {i + 1}. {s.heading}
            </h2>
            <div className="font-body text-body-md text-on-surface flex flex-col gap-gutter-sm [&_ul]:list-disc [&_ul]:pl-gutter-lg [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-gutter-xs [&_a]:text-primary [&_a]:underline">
              {s.body}
            </div>
          </section>
        ))}
      </main>
      <SiteFooter />
    </>
  );
}
