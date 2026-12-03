// Backlit eleven-step zone ramp. The ground of the world.
// Horizontal by default (desktop), vertical on narrow screens.
// The ramp is rendered as a landmark region with an aria-label so screen
// reader users understand what the visual field represents.
import { cn } from "@/lib/utils";

const zoneLabels = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"] as const;

export function ZoneRamp({
  className,
  showLabels = false,
  orientation = "h",
  label = "Zone ramp, Zone 0 à Zone X",
}: {
  className?: string;
  showLabels?: boolean;
  orientation?: "h" | "v";
  label?: string;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        "absolute inset-0 -z-10",
        orientation === "h" ? "zone-ramp-h" : "zone-ramp-v",
        className,
      )}
    >
      {showLabels && (
        <div
          aria-hidden
          className={cn(
            "absolute inset-0 grid",
            orientation === "h" ? "grid-cols-11" : "grid-rows-11",
          )}
        >
          {zoneLabels.map((z, i) => (
            <span
              key={z}
              className={cn(
                "legend text-[10px] tracking-[0.2em] self-end px-2 pb-2",
                i < 5 ? "text-zone-9" : "text-zone-1",
              )}
            >
              ZONE&nbsp;{z}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
