import Link from "next/link";
import { Icon } from "./Icon";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-gutter-sm shrink-0">
      <span className="w-9 h-9 rounded-sm bg-primary text-on-primary flex items-center justify-center">
        <Icon name="school" className="text-title-lg" />
      </span>
      <span className={`font-headline text-title-lg text-on-surface ${compact ? "hidden sm:inline" : ""}`}>
        Learn2earns<span className="text-primary">.net</span>
      </span>
    </Link>
  );
}
