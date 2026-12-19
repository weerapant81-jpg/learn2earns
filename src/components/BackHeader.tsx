import Link from "next/link";
import { Icon } from "./Icon";
import { Logo } from "./Logo";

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
