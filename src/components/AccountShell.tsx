import { AccountNav } from "./AccountNav";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** Layout for member pages: sidebar with account sections + content area. */
export function AccountShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <div className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <aside className="lg:col-span-3 lg:sticky lg:top-24">
          <AccountNav />
        </aside>
        <main className="lg:col-span-9 flex flex-col gap-gutter-lg min-w-0">
          <h1 className="font-headline text-headline-lg text-on-surface">{title}</h1>
          {children}
        </main>
      </div>
      <SiteFooter />
    </>
  );
}

export const card = "bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg md:p-gutter-xl";
