// AISourceBadge — a tiny, honest marker telling the jury (and the user)
// whether the current output comes from Claude or the local fallback.
// Lives in /a11y because transparency about generated content is an a11y /
// trust concern, not a decoration.
import { cn } from "@/lib/utils";

type Source = "ai" | "fallback" | null | undefined;

export function AISourceBadge({
  source,
  loading,
  className,
}: {
  source: Source;
  loading?: boolean;
  className?: string;
}) {
  const label = loading
    ? "L'IA réfléchit…"
    : source === "ai"
      ? "IA en direct"
      : source === "fallback"
        ? "Repli hors-ligne"
        : "…";
  const dot = loading
    ? "bg-[color:var(--gold)] animate-pulse"
    : source === "ai"
      ? "bg-[color:var(--pink)]"
      : source === "fallback"
        ? "bg-zone-6"
        : "bg-zone-5";
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zone-9",
        className,
      )}
    >
      <span aria-hidden className={cn("inline-block h-2 w-2 rounded-full", dot)} />
      {label}
    </span>
  );
}
