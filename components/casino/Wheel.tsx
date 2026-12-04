"use client";

// Roue de visite. Weighted slices from the IA, where the weights are pondered
// by the player's real mistakes (tracked in lib/casino/stats). After a spin,
// the winner is not just "a label" — it becomes a concrete défi that sends
// the player to the right table with the topic pre-filtered.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { wheelFallback, type WheelSlice } from "@/lib/ai/fallback";
import { weightedSample } from "@/lib/casino/probas";
import { Sheet } from "@/components/world/Sheet";
import { MagentaChip } from "@/components/world/MagentaChip";
import { useI18n } from "@/lib/i18n";
import { useWallet } from "@/lib/casino/wallet";
import { AISourceBadge } from "@/components/a11y/AISourceBadge";
import { useStats, statsPayload, TOPIC_LABEL, ALL_TOPICS, type Topic } from "@/lib/casino/stats";
import { cn } from "@/lib/utils";

type Phase = "ready" | "spinning" | "revealed";

const zoneFill = (i: number, highlighted: boolean) => {
  if (highlighted) return "var(--accent-magenta)";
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

// Map an arbitrary slice label (coming from the IA, in any language) to a
// canonical topic key, so we can find the right défi target table.
function labelToTopic(label: string): Topic | null {
  const s = label.toLowerCase();
  if (s.includes("contrast")) return "contrast";
  if (s.includes("clavier") || s.includes("keyboard")) return "keyboard";
  if (s.includes("alt")) return "alt";
  if (s.includes("titre") || s.includes("heading")) return "headings";
  if (s.includes("label") || s.includes("formul") || s.includes("form")) return "forms";
  if (s.includes("motion") || s.includes("mouvement") || s.includes("reduced")) return "motion";
  return null;
}

// Short wedge label — 1–2 words, upper-case, that fits inside a slice.
function shortLabel(label: string, locale: "fr" | "en"): string {
  const t = labelToTopic(label);
  if (!t) return label.slice(0, 8).toUpperCase();
  const dict = {
    contrast: { fr: "CONTRASTE", en: "CONTRAST" },
    keyboard: { fr: "CLAVIER", en: "KEYBOARD" },
    alt: { fr: "ALT", en: "ALT" },
    headings: { fr: "TITRES", en: "HEADINGS" },
    forms: { fr: "FORMUL.", en: "FORMS" },
    motion: { fr: "MOUVMT", en: "MOTION" },
  } as const;
  return dict[t][locale];
}

// For each topic we know, what's the best next table to practice it?
const DEFI_TARGET: Record<Topic, { href: string; fr: string; en: string }> = {
  contrast: { href: "/bluff", fr: "Testez-vous au Bluff sur les contrastes", en: "Test yourself on contrast at the Bluff table" },
  keyboard: { href: "/cartes?mode=flash", fr: "Audit Flash — repérez les pièges clavier", en: "Audit Flash — spot the keyboard traps" },
  alt: { href: "/cartes", fr: "Révisez les cartes « Alt des images »", en: "Review the « image alt » cards" },
  headings: { href: "/cartes", fr: "Révisez les cartes « Hiérarchie des titres »", en: "Review the « Headings » cards" },
  forms: { href: "/bluff", fr: "Testez-vous au Bluff sur les labels de formulaire", en: "Test yourself on form labels at the Bluff table" },
  motion: { href: "/cartes", fr: "Révisez les cartes « Reduced motion »", en: "Review the « Reduced motion » cards" },
};

type Profile = { level?: "beginner" | "intermediate"; role?: string; known?: string[] };

export function Wheel({ profile }: { profile?: Profile } = {}) {
  const { locale, t } = useI18n();
  const earn = useWallet((s) => s.earn);
  const errors = useStats((s) => s.errors);
  const seen = useStats((s) => s.seen);

  const [slices, setSlices] = useState<WheelSlice[]>(() => wheelFallback(locale));
  const [source, setSource] = useState<"ai" | "fallback" | null>(null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [rotation, setRotation] = useState(0);
  const [winner, setWinner] = useState<number | null>(null);
  const liveRef = useRef<HTMLParagraphElement | null>(null);
  const wheelRef = useRef<SVGSVGElement | null>(null);

  // Build the profile payload from real stats. This is the honest version of
  // "sur la base de votre profil": the IA sees what the player got wrong
  // and what they never touched.
  const stats = useMemo(() => statsPayload({ errors, seen }), [errors, seen]);
  const totalErrors = ALL_TOPICS.reduce((n, topic) => n + errors[topic], 0);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/ai/roue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          profile: {
            level: profile?.level ?? "beginner",
            role: profile?.role,
            known: profile?.known,
            weak: stats.weak,
            neglected: stats.neglected,
          },
        }),
        signal: AbortSignal.timeout(8000),
      });
      const data: { slices: WheelSlice[]; source: "ai" | "fallback" } = await res.json();
      if (data.slices?.length) setSlices(data.slices);
      setSource(data.source);
    } catch {
      setSource("fallback");
    }
  }, [locale, profile, stats]);

  useEffect(() => {
    load();
  }, [load]);

  const totalWeight = slices.reduce((s, sl) => s + sl.weight, 0);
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
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pick = weightedSample(slices);
    const pickIdx = slices.indexOf(pick);
    const targetCenter = spans[pickIdx].center;
    // Reduced motion: no multi-turn spin, we jump the wheel to the result and
    // only keep the pointer highlight + aria-live announcement.
    const final = reduce ? 360 - targetCenter : 4 * 360 + (360 - targetCenter);
    setPhase("spinning");
    setWinner(pickIdx);
    setRotation(final);
    window.setTimeout(() => {
      setPhase("revealed");
      earn(1, `ROUE · ${pick.label}`);
    }, reduce ? 50 : 2400);
  };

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
  const winnerTopic = winnerSlice ? labelToTopic(winnerSlice.label) : null;
  const defi = winnerTopic ? DEFI_TARGET[winnerTopic] : null;

  return (
    <div className="relative z-10 mx-auto max-w-[1024px] grid lg:grid-cols-[1fr_1fr] gap-10 items-start">
      {/* Wheel */}
      <section aria-labelledby="wheel-label" className="grid gap-5">
        <div className="flex items-baseline justify-between gap-3 text-zone-10">
          <p className="legend text-xs">T·01 · CADRAN · SECTEURS WCAG</p>
          <AISourceBadge source={source} loading={source === null} />
        </div>

        <p className="font-mono text-[11px]" style={{ color: "var(--txt-muted)" }}>
          {totalErrors === 0
            ? locale === "en"
              ? "No play history yet — weights are generic. Play a Bluff or Audit round and come back."
              : "Aucun historique encore — les cotes sont génériques. Jouez un Bluff ou un Audit Flash et revenez."
            : locale === "en"
              ? `${totalErrors} mistake${totalErrors > 1 ? "s" : ""} recorded — the AI is weighting against your weak spots.`
              : `${totalErrors} erreur${totalErrors > 1 ? "s" : ""} au compteur — l'IA pondère selon vos points faibles.`}
        </p>

        <div className="relative">
          <svg
            ref={wheelRef}
            viewBox="0 0 400 400"
            role="button"
            tabIndex={0}
            aria-label={locale === "en" ? "Visit wheel — press Space or Enter to spin" : "Roue de visite — appuyez sur Espace ou Entrée pour lancer"}
            aria-describedby="wheel-label"
            onClick={spin}
            className="w-full h-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 cursor-pointer"
            style={{ outlineColor: "var(--accent-magenta)" }}
          >
            <circle cx="200" cy="200" r="190" fill="var(--zone-0)" />
            <g
              className="wheel-rot"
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
                const base = span.center;
                const flipped = base > 90 && base < 270;
                const rot = base + (flipped ? 180 : 0);
                return (
                  <text
                    key={i}
                    x={tx}
                    y={ty}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="legend"
                    fontSize={11}
                    fontWeight={600}
                    fill={i % 2 === 0 ? "var(--zone-10)" : "var(--zone-0)"}
                    transform={`rotate(${rot} ${tx} ${ty})`}
                  >
                    {shortLabel(slices[i]?.label ?? "", locale as "fr" | "en")}
                  </text>
                );
              })}
            </g>
            {/* Halo on reveal */}
            {phase === "revealed" && winner !== null && (
              <circle
                key={`halo-${winner}`}
                className="wheel-winner-halo"
                cx="200"
                cy="200"
                r="190"
                fill="none"
                stroke="var(--accent-magenta)"
                strokeWidth="3"
                aria-hidden
              />
            )}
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
            className="mt-4 font-mono text-[12px] min-h-[1.5em]"
            style={{ color: "var(--txt-muted)" }}
          >
            {phase === "ready" && (locale === "en" ? "Wheel ready. Space or Enter to spin." : "La roue est prête. Espace ou Entrée pour lancer.")}
            {phase === "spinning" && t("wheel.spinning")}
            {phase === "revealed" && winnerSlice && (locale === "en"
              ? `Result: ${winnerSlice.label}. +1 token.`
              : `Résultat : ${winnerSlice.label}. +1 jeton.`)}
          </p>

          <div className="pt-2">
            <MagentaChip onClick={spin}>
              {phase === "revealed"
                ? (locale === "en" ? "Spin again" : "Relancer")
                : t("wheel.spin")}
            </MagentaChip>
          </div>
        </div>
      </section>

      {/* Odds table + rationale */}
      <section aria-labelledby="odds-label" className="grid gap-5">
        <p id="odds-label" className="legend text-xs text-zone-10">
          {locale === "en" ? "ODDS · WEIGHTED BY THE AI" : "COTES · PONDÉRÉES PAR L'IA"}
        </p>

        <Sheet angle={-2} tone="bright" as="article" aria-label={locale === "en" ? "AI-computed odds" : "Cotes calculées par l'IA"}>
          <div className="grid gap-1">
            <div
              role="row"
              className="grid grid-cols-[1fr_4.5rem] gap-3 pb-2 border-b border-zone-2/40 legend text-[10px] text-zone-3"
            >
              <span role="columnheader">{locale === "en" ? "TOPIC" : "SUJET"}</span>
              <span role="columnheader" className="text-right">{locale === "en" ? "ODDS" : "COTE"}</span>
            </div>
            {slices.map((s, i) => {
              const isWinner = winner === i && phase === "revealed";
              const pct = ((s.weight / totalWeight) * 100).toFixed(0);
              const topic = labelToTopic(s.label);
              const err = topic ? errors[topic] : 0;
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
                    <span className="text-sm leading-snug text-zone-0">
                      {s.label}
                      {err > 0 && (
                        <span
                          className="ml-2 font-mono text-[10px] uppercase"
                          style={{ color: "var(--accent-magenta)" }}
                          title={locale === "en" ? "Mistakes recorded on this topic" : "Erreurs enregistrées sur ce sujet"}
                        >
                          {err} {locale === "en" ? "err." : "err."}
                        </span>
                      )}
                    </span>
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

        {/* Défi after reveal */}
        {phase === "revealed" && winnerSlice && (
          <aside
            aria-labelledby="defi-label"
            role="region"
            className="panel-blur rounded-lg p-5 grid gap-3"
            style={{ borderColor: "var(--pink)", borderWidth: 2 }}
          >
            <p id="defi-label" className="legend text-xs" style={{ color: "var(--pink)" }}>
              {locale === "en" ? "CHALLENGE UNLOCKED" : "DÉFI DÉBLOQUÉ"}
            </p>
            <p className="text-sm text-zone-10 leading-snug">
              {locale === "en"
                ? `The wheel picked `
                : `La roue a tiré `}
              <strong style={{ color: "var(--pink)" }}>{winnerSlice.label}</strong>.{" "}
              {winnerSlice.rationale}
            </p>
            {defi ? (
              <div className="flex flex-wrap gap-3">
                <Link href={defi.href} className="chip-pink">
                  {locale === "en" ? defi.en : defi.fr} <span aria-hidden>→</span>
                </Link>
                <Link
                  href="/recommandation"
                  className="font-mono text-[12px] uppercase tracking-wider self-center"
                  style={{ color: "var(--txt-muted)" }}
                >
                  {locale === "en" ? "or see all my recommendations" : "ou voir toutes mes recommandations"} <span aria-hidden>↗</span>
                </Link>
              </div>
            ) : (
              <Link href="/salon" className="chip-pink">
                {locale === "en" ? "Back to the Salon" : "Retour au Salon"} <span aria-hidden>→</span>
              </Link>
            )}
          </aside>
        )}
      </section>
    </div>
  );
}
