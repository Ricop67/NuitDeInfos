"use client";

// The Wheel of Orientation. Weighted slices from the IA, dial face is zone
// wedges (not colors), pointer picks a slice. The slice with highest weight
// is the IA's recommended topic for the user — rotating "picks" it or offers
// a less-expected one. Odds are displayed as a sidebar table so the maths is
// legible before the spin.
import { useCallback, useEffect, useRef, useState } from "react";
import { wheelFallback, type WheelSlice } from "@/lib/ai/fallback";
import { weightedSample } from "@/lib/casino/probas";
import { Sheet } from "@/components/world/Sheet";
import { MagentaChip } from "@/components/world/MagentaChip";
import { useI18n } from "@/lib/i18n";
import { useWallet } from "@/lib/casino/wallet";
import { AISourceBadge } from "@/components/a11y/AISourceBadge";
import { cn } from "@/lib/utils";

type Phase = "idle" | "loading" | "ready" | "spinning" | "revealed";

const zoneFill = (i: number, highlighted: boolean) => {
  if (highlighted) return "var(--accent-magenta)";
  // Rotate through Zone II..Zone IX for legibility (never the extremes which read as blank).
  const zones = ["var(--zone-2)", "var(--zone-3)", "var(--zone-5)", "var(--zone-7)", "var(--zone-8)", "var(--zone-9)"];
  return zones[i % zones.length];
};

function polar(r: number, angleDeg: number) {
  const a = (angleDeg - 90) * (Math.PI / 180);
  return [200 + r * Math.cos(a), 200 + r * Math.sin(a)] as const;
}

function wedgePath(startAngle: number, endAngle: number, r: number) {
  const [sx, sy] = polar(r, startAngle);
  const [ex, ey] = polar(r, endAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M 200 200 L ${sx} ${sy} A ${r} ${r} 0 ${large} 1 ${ex} ${ey} Z`;
}

type Profile = { level?: "beginner" | "intermediate"; role?: string; known?: string[] };

export function Wheel({ profile }: { profile?: Profile } = {}) {
  const { locale, t } = useI18n();
  const earn = useWallet((s) => s.earn);
  // Start with the local fallback so the wheel is immediately usable, even
  // if the API call is slow or fails. The badge communicates the source
  // transparently.
  const [slices, setSlices] = useState<WheelSlice[]>(() => wheelFallback(locale));
  const [source, setSource] = useState<"ai" | "fallback" | null>(null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [rotation, setRotation] = useState(0);
  const [winner, setWinner] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const liveRef = useRef<HTMLParagraphElement | null>(null);
  const wheelRef = useRef<SVGSVGElement | null>(null);

  const load = useCallback(async () => {
    setError(null);
    // Keep the already-rendered fallback on screen while the IA call runs.
    try {
      const res = await fetch("/api/ai/roue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, profile: profile ?? { level: "beginner" } }),
        signal: AbortSignal.timeout(8000),
      });
      const data: { slices: WheelSlice[]; source: "ai" | "fallback" } = await res.json();
      if (data.slices?.length) setSlices(data.slices);
      setSource(data.source);
      setWinner(null);
      setRotation(0);
    } catch {
      // Silent: the fallback is already on screen; mark the source.
      setSource("fallback");
    }
  }, [locale, profile]);

  useEffect(() => {
    load();
  }, [load]);

  const totalWeight = slices.reduce((s, sl) => s + sl.weight, 0);
  // Precompute each slice's angular span.
  const spans: { start: number; end: number; center: number }[] = [];
  let acc = 0;
  for (const s of slices) {
    const span = (s.weight / totalWeight) * 360;
    spans.push({ start: acc, end: acc + span, center: acc + span / 2 });
    acc += span;
  }

  const spin = () => {
    if (phase === "spinning") return;
    if (!slices.length) return;
    const pick = weightedSample(slices);
    const pickIdx = slices.indexOf(pick);
    const targetCenter = spans[pickIdx].center;
    // Spin at least 4 full turns, land with the pointer at top on the winner.
    // Pointer is at angle 0 (top). Rotating the wheel by -targetCenter aligns
    // the winner's center under the pointer. Add 4 * 360 for the spin motion.
    const final = 4 * 360 + (360 - targetCenter);
    setPhase("spinning");
    setWinner(pickIdx);
    setRotation(final);
    // After the CSS transition, flip to revealed.
    window.setTimeout(() => {
      setPhase("revealed");
      earn(1, `ROUE · ${pick.label}`);
    }, 2400);
  };

  // Keyboard: Space/Enter on the wheel region to spin.
  useEffect(() => {
    const el = wheelRef.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (document.activeElement !== el) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        spin();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const winnerSlice = winner !== null ? slices[winner] : null;

  return (
    <div className="relative z-10 mx-auto max-w-[1024px] grid lg:grid-cols-[1fr_1fr] gap-10 items-start">
      {/* Wheel */}
      <section aria-labelledby="wheel-label" className="grid gap-5">
        <div className="flex items-baseline justify-between gap-3 text-zone-10">
          <p className="legend text-xs">T·01 · CADRAN · SECTEURS WCAG</p>
          <AISourceBadge source={source} loading={source === null} />
        </div>

        <div className="relative">
          <svg
            ref={wheelRef}
            viewBox="0 0 400 400"
            role="button"
            tabIndex={0}
            aria-label="Roue d'orientation — appuyez sur Espace ou Entrée pour lancer"
            aria-describedby="wheel-label"
            onClick={spin}
            className="w-full h-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 cursor-pointer"
            style={{ outlineColor: "var(--accent-magenta)" }}
          >
            <circle cx="200" cy="200" r="190" fill="var(--zone-0)" />
            <g
              style={{
                transformOrigin: "200px 200px",
                transform: `rotate(${rotation}deg)`,
                transition: phase === "spinning" ? "transform 2.4s cubic-bezier(0.22, 0.75, 0.18, 1)" : "none",
              }}
            >
              {spans.map((span, i) => (
                <path
                  key={i}
                  d={wedgePath(span.start, span.end, 190)}
                  fill={zoneFill(i, winner === i && phase === "revealed")}
                  stroke="var(--zone-0)"
                  strokeWidth="1"
                />
              ))}
              {spans.map((span, i) => {
                const [tx, ty] = polar(130, span.center);
                // Keep numerals upright: rotate radially, then flip 180° when
                // the slice is on the lower half so the glyph never reads upside-down.
                const base = span.center;
                const flipped = base > 90 && base < 270;
                const label = base + (flipped ? 180 : 0);
                return (
                  <text
                    key={i}
                    x={tx}
                    y={ty}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="legend"
                    fontSize={10}
                    fill={i % 2 === 0 ? "var(--zone-10)" : "var(--zone-0)"}
                    transform={`rotate(${label} ${tx} ${ty})`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </text>
                );
              })}
            </g>
            {/* Pointer at top, fixed. */}
            <polygon
              points="200,6 188,32 212,32"
              fill="var(--accent-magenta)"
              stroke="var(--zone-0)"
              strokeWidth="1.5"
            />
            <circle cx="200" cy="200" r="14" fill="var(--zone-0)" />
            <circle cx="200" cy="200" r="7" fill="var(--accent-magenta)" />
          </svg>

          <p
            ref={liveRef}
            role="status"
            aria-live="polite"
            className="mt-4 font-mono text-[12px] text-zone-9 min-h-[1.5em]"
          >
            {phase === "ready" && "La roue est prête. Espace ou Entrée pour lancer."}
            {phase === "spinning" && t("wheel.spinning")}
            {phase === "revealed" && winnerSlice && `Résultat : ${winnerSlice.label}. +1 jeton.`}
          </p>

          <div className="pt-2">
            <MagentaChip onClick={spin}>
              {phase === "revealed" ? "Relancer" : t("wheel.spin")}
            </MagentaChip>
          </div>
        </div>
      </section>

      {/* Odds table + rationale */}
      <section aria-labelledby="odds-label" className="grid gap-5">
        <p id="odds-label" className="legend text-xs text-zone-10">
          COTES AFFICHÉES · PAR L'IA
        </p>

        <Sheet angle={-2} tone="bright" as="article" aria-label="Cotes calculées par l'IA">
          <div className="grid gap-1">
            <div
              role="row"
              className="grid grid-cols-[1fr_4.5rem] gap-3 pb-2 border-b border-zone-2/40 legend text-[10px] text-zone-3"
            >
              <span role="columnheader">TOPIC</span>
              <span role="columnheader" className="text-right">COTE</span>
            </div>
            {slices.map((s, i) => {
              const isWinner = winner === i && phase === "revealed";
              const pct = ((s.weight / totalWeight) * 100).toFixed(0);
              return (
                <div
                  key={s.label + i}
                  role="group"
                  aria-label={`${s.label}, cote ${pct} pourcent, ${s.rationale}`}
                  className={cn(
                    "grid grid-cols-[1fr_4.5rem] gap-3 py-2.5 border-b border-zone-3/15 items-baseline",
                    isWinner && "bg-[color:var(--accent-magenta)]/15",
                  )}
                >
                  <div className="grid gap-1">
                    <span className="text-sm leading-snug text-zone-0">{s.label}</span>
                    <span className="font-mono text-[11px] leading-snug text-zone-3">{s.rationale}</span>
                  </div>
                  <code
                    className={cn(
                      "font-mono text-sm text-right tabular-nums",
                      isWinner ? "text-zone-0" : "text-zone-2",
                    )}
                    style={isWinner ? { color: "var(--accent-magenta)" } : undefined}
                  >
                    {pct}%
                  </code>
                </div>
              );
            })}
          </div>
        </Sheet>
      </section>

      {error && (
        <p role="alert" className="font-mono text-xs text-[color:var(--accent-magenta)]">
          {error}
        </p>
      )}
    </div>
  );
}
