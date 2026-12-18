// Placeholder avatar until real tutor photos are uploaded.
export function Avatar({ initial, className = "" }: { initial: string; className?: string }) {
  return (
    <span
      className={`shrink-0 rounded-full border border-outline-variant bg-surface-variant text-primary font-headline flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}
