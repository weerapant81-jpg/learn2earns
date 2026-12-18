import type { ReactNode } from "react";

const tones = {
  success: "bg-secondary-container text-on-secondary-container",
  status: "bg-surface-variant text-on-surface-variant",
};

export function Badge({ tone, children, className = "" }: { tone: keyof typeof tones; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full ${tones[tone]} ${className}`}>
      <span className="font-label text-label-md inline-flex items-center gap-1.5">{children}</span>
    </span>
  );
}
