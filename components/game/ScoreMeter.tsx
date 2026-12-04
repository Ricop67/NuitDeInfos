"use client";

// Balatro-style chips × mult score display.
import { HAND_LABEL, type HandType } from "@/lib/game/types";
import type { ScoreBreakdown } from "@/lib/game/scoring";

export function ScoreMeter({
  handType,
  breakdown,
  target,
  current,
}: {
  handType: HandType | null;
  breakdown: ScoreBreakdown | null;
  target: number;
  current: number;
}) {
  const chips = breakdown?.chips ?? 0;
  const mult = breakdown?.mult ?? 0;
  const total = breakdown?.total ?? 0;
  return (
    <div className="grid gap-3">
      <p className="legend text-[11px] text-zone-7">MAIN JOUÉE</p>
      <p className="legend text-base text-zone-10">
        {handType ? HAND_LABEL[handType] : "—"}
      </p>
      <div className="flex items-center gap-1 flex-wrap">
        <span className="score-chips" aria-label={`${chips} chips`}>{chips}</span>
        <span className="score-x">×</span>
        <span className="score-mult" aria-label={`${mult} mult`}>{mult}</span>
      </div>
      <p className="legend text-[10px] text-zone-7">SCORE DE LA MAIN SÉLECTIONNÉE</p>
      <p
        className="legend text-2xl text-[color:var(--gold)]"
        aria-live="polite"
        aria-label={`Score de la main sélectionnée : ${total}`}
      >
        {handType ? `= ${total.toLocaleString("fr-FR")}` : "—"}
      </p>
      <p className="legend text-[10px] text-zone-7 mt-2">PROGRESSION DU BLIND</p>
      <div className="h-2 bg-zone-2 overflow-hidden rounded-full border border-zone-3">
        <div
          className="h-full bg-[color:var(--pink)]"
          style={{ width: `${Math.min(100, (current / Math.max(1, target)) * 100)}%` }}
          aria-hidden
        />
      </div>
      <p className="font-mono text-[11px] text-zone-7 tabular-nums">
        {current.toLocaleString("fr-FR")} / {target.toLocaleString("fr-FR")}
      </p>
    </div>
  );
}
