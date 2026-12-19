// Small form building blocks shared by the admin editors.

export const inputClass =
  "w-full px-gutter-md py-2.5 rounded-sm bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary";

export const card = "bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md";

export const btnPrimary =
  "inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded-sm bg-primary text-on-primary hover:bg-primary-container font-label text-label-lg disabled:opacity-60 cursor-pointer";
export const btnOutline =
  "inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded-sm border border-outline-variant text-on-surface hover:bg-surface-container-low font-label text-label-lg disabled:opacity-60 cursor-pointer";
export const btnDanger =
  "inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded-sm border border-error text-error hover:bg-error-container font-label text-label-lg disabled:opacity-60 cursor-pointer";

export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`flex flex-col gap-gutter-xs ${className}`}>
      <span className="font-label text-label-md text-on-surface">{label}</span>
      {children}
      {hint && <span className="font-body text-body-sm text-on-surface-variant">{hint}</span>}
    </label>
  );
}

export function Alert({ kind, children }: { kind: "error" | "ok"; children: React.ReactNode }) {
  return (
    <p
      role={kind === "error" ? "alert" : "status"}
      className={`rounded-sm px-gutter-md py-2 font-body text-body-sm ${
        kind === "error" ? "bg-error-container text-on-error-container" : "bg-secondary-container text-on-secondary-container"
      }`}
    >
      {children}
    </p>
  );
}
