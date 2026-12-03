"use client";

import type { Blind } from "@/lib/game/blinds";
import { cn } from "@/lib/utils";

export function BlindBadge({ blind, active = false }: { blind: Blind; active?: boolean }) {
  return (
    <span
      className={cn(
        "blind-badge",
        blind.kind === "small" && "blind-small",
        blind.kind === "big" && "blind-big",
        blind.kind === "boss" && "blind-boss",
        active && "ring-2 ring-offset-2 ring-offset-[color:var(--zone-0)]",
      )}
      style={active ? { "--tw-ring-color": "currentColor" } as React.CSSProperties : undefined}
    >
      <span aria-hidden>
        {blind.kind === "small" ? "●" : blind.kind === "big" ? "■" : "▲"}
      </span>
      {blind.name}
      <span className="font-mono text-[11px] opacity-80">
        ≥ {blind.target.toLocaleString("fr-FR")}
      </span>
    </span>
  );
}
