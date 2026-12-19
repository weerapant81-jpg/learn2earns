// Tutor photo, or their initial when no photo has been uploaded.
export function Avatar({ initial, photoUrl, className = "" }: { initial: string; photoUrl?: string; className?: string }) {
  if (photoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- tutor photo from Supabase Storage
      <img src={photoUrl} alt="" className={`shrink-0 rounded-full border border-outline-variant object-cover ${className}`} />
    );
  }
  return (
    <span
      className={`shrink-0 rounded-full border border-outline-variant bg-surface-variant text-primary font-headline flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}
