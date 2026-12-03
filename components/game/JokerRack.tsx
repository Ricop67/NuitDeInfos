"use client";

import type { Joker } from "@/lib/game/jokers";
import { cn } from "@/lib/utils";

export function JokerRack({ jokers, maxSlots = 5 }: { jokers: Joker[]; maxSlots?: number }) {
  const slots = Array.from({ length: maxSlots }, (_, i) => jokers[i] ?? null);
  return (
    <section aria-label="Jokers" className="grid gap-2">
      <p className="legend text-[11px] text-zone-7">JOKERS · {jokers.length}/{maxSlots}</p>
      <ul className="flex flex-wrap gap-3 list-none">
        {slots.map((j, i) => (
          <li key={i}>
            {j ? (
              <div className="joker-slot" title={j.description}>
                <p className="joker-name">{j.name}</p>
                <p className="joker-desc">{j.description}</p>
              </div>
            ) : (
              <div
                className={cn(
                  "joker-slot opacity-40 border-dashed",
                )}
                aria-hidden
                style={{ minHeight: "4.4rem" }}
              >
                <p className="joker-desc">Emplacement vide</p>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
