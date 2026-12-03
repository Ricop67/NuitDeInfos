// A row on the exposure record: a WCAG criterion with its stop-delta and a
// hatch density that stands in for "how much you're off."
import { cn } from "@/lib/utils";

export type CriterionStatus = "pass" | "needs-work" | "fail" | "held-back";

const hatchFor = (status: CriterionStatus, density: number) => {
  if (status === "held-back") return "held-back";
  if (status === "pass") return "";
  if (status === "needs-work") return density >= 3 ? "hatch-plus" : "";
  return "hatch-conflict";
};

export function CriterionRow({
  code,
  name,
  stopDelta,
  status,
  density = 0,
}: {
  code: string;
  name: string;
  stopDelta: string;
  status: CriterionStatus;
  density?: number;
}) {
  return (
    <div
      className="grid grid-cols-[4.5rem_1fr_auto] md:grid-cols-[5.5rem_1fr_5rem_4rem] items-baseline gap-x-3 gap-y-1 py-2 border-b border-zone-3/20"
      role="group"
      aria-label={`${code} ${name}, ${status}, ${stopDelta}`}
    >
      <code className="font-mono text-xs text-zone-2">{code}</code>
      <span className="text-sm leading-snug">{name}</span>
      <code
        className={cn(
          "font-mono text-xs text-right tabular-nums whitespace-nowrap",
          status === "fail" && "text-accent",
          status === "held-back" && "text-zone-4",
        )}
      >
        {stopDelta}
      </code>
      <span
        aria-hidden
        className={cn(
          "col-span-full md:col-span-1 h-2.5 w-full min-w-16",
          hatchFor(status, density),
          status === "held-back" && "border border-dashed border-zone-3",
        )}
      />
    </div>
  );
}
