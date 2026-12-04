"use client";

// Bluff table — the croupier IA announces a WCAG claim, user stakes jetons
// on True or False, verdict reveals with hatch animation.
// aria-live="polite" on the verdict region; keyboard: Tab through chips,
// Enter/Space to submit, R to go to next claim.
import { useCallback, useEffect, useRef, useState } from "react";
import { bluffFallback, type BluffClaim } from "@/lib/ai/fallback";
import { Sheet } from "@/components/world/Sheet";
import { MagentaChip } from "@/components/world/MagentaChip";
import { useWallet } from "@/lib/casino/wallet";
import { useI18n } from "@/lib/i18n";
import { AISourceBadge } from "@/components/a11y/AISourceBadge";
import { useStats, topicFromWCAG } from "@/lib/casino/stats";
import { cn } from "@/lib/utils";

type Phase = "idle" | "loading" | "betting" | "revealed";

const stakes = [1, 3, 5] as const;

export function BluffTable() {
  const { locale, t } = useI18n();
  const earn = useWallet((s) => s.earn);
  const spend = useWallet((s) => s.spend);
  const balance = useWallet((s) => s.balance);
  const recordError = useStats((s) => s.recordError);
  const recordSeen = useStats((s) => s.recordSeen);

  // Seed with the fallback so the table is immediately playable even when the
  // IA call hangs. When the API answers, we swap in the real claims.
  const [claims, setClaims] = useState<BluffClaim[]>(() => bluffFallback(locale));
  const [source, setSource] = useState<"ai" | "fallback" | null>(null);
  const [index, setIndex] = useState(0);
  const [stake, setStake] = useState<number>(3);
  const [bet, setBet] = useState<boolean | null>(null);
  const [phase, setPhase] = useState<Phase>("betting");
  const [error, setError] = useState<string | null>(null);
  const liveRef = useRef<HTMLDivElement | null>(null);

  const claim = claims[index];

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/ai/bluff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, level: "beginner" }),
        signal: AbortSignal.timeout(8000),
      });
      const data: { claims: BluffClaim[]; source: "ai" | "fallback" } = await res.json();
      if (data.claims?.length) setClaims(data.claims);
      setSource(data.source);
      setIndex(0);
      setBet(null);
    } catch {
      setSource("fallback");
    }
  }, [locale]);

  useEffect(() => {
    load();
  }, [load]);

  const submit = (b: boolean) => {
    if (!claim || phase !== "betting") return;
    if (balance < stake) {
      setError(`Vous n'avez pas ${stake} jetons. Mise réduite à ${balance}.`);
      return;
    }
    const didSpend = spend(stake, `BLUFF · mise ${stake}`);
    if (!didSpend) return;
    setBet(b);
    setPhase("revealed");
    const correct = b === claim.truth;
    const topic = topicFromWCAG(claim.source);
    if (topic) {
      recordSeen(topic);
      if (!correct) recordError(topic);
    }
    if (correct) earn(stake * 2, `BLUFF · bon pari`);
  };

  const next = () => {
    const nextIdx = index + 1;
    if (nextIdx >= claims.length) {
      load();
      return;
    }
    setIndex(nextIdx);
    setBet(null);
    setPhase("betting");
  };

  // Keyboard: R for next claim after reveal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase === "revealed" && (e.key === "r" || e.key === "R")) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const correct = phase === "revealed" && bet === claim?.truth;
  const wrong = phase === "revealed" && bet !== claim?.truth;

  return (
    <div className="relative z-10 mx-auto max-w-[760px] grid gap-8">
      {/* Session header */}
      <div className="flex items-baseline justify-between flex-wrap gap-3 text-zone-10">
        <p className="legend text-xs">
          T·03 · BLUFF · CLAIM {claim ? `${index + 1}/${claims.length}` : "—"}
        </p>
        <AISourceBadge source={source} loading={source === null} />
      </div>

      {/* The claim sheet */}
      <Sheet angle={-2} tone="bright" as="article" aria-labelledby="claim-heading">
        <div className="grid gap-5">
          <p className="legend text-[10px] text-zone-3">LE CROUPIER ANNONCE</p>
          {claim && (
            <h2
              id="claim-heading"
              className="text-[clamp(1.1rem,2.4vw,1.5rem)] leading-snug text-zone-0 text-balance"
            >
              « {claim.claim} »
            </h2>
          )}
          {claim && (
            <p className="font-mono text-[11px] text-zone-3">
              RÉFÉRENCE PROBABLE&nbsp;·&nbsp;{claim.source.split(" ")[0]} · aveuglée jusqu'à la révélation
            </p>
          )}
        </div>
      </Sheet>

      {/* Betting controls */}
      {phase === "betting" && claim && (
        <section aria-label="Pari" className="grid gap-5">
          <div className="flex flex-wrap items-baseline gap-3 justify-between">
            <p className="legend text-xs text-zone-10">MISE</p>
            <div
              role="radiogroup"
              aria-label={t("bluff.stake")}
              className="flex gap-1 font-mono text-[12px]"
            >
              {stakes.map((s) => {
                const active = stake === s;
                return (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setStake(s)}
                    disabled={s > balance}
                    className={cn(
                      "px-3 py-2 border border-zone-6 uppercase tracking-wider disabled:opacity-40",
                      active
                        ? "bg-zone-10 text-zone-0 border-zone-10"
                        : "bg-transparent text-zone-9 hover:text-zone-10",
                    )}
                  >
                    {s} jeton{s > 1 ? "s" : ""}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => submit(true)}
              className="group bluff-bet"
              aria-label={`Parier ${t("bluff.bet.true")} avec ${stake} jetons`}
            >
              <span className="legend text-xs text-zone-3">VERDICT</span>
              <span className="legend text-[2rem] leading-none text-zone-0">
                {t("bluff.bet.true")}
              </span>
              <span className="font-mono text-[11px] text-zone-3 group-hover:text-zone-0">
                Entrée pour parier
              </span>
            </button>
            <button
              type="button"
              onClick={() => submit(false)}
              className="group bluff-bet"
              aria-label={`Parier ${t("bluff.bet.false")} avec ${stake} jetons`}
            >
              <span className="legend text-xs text-zone-3">VERDICT</span>
              <span className="legend text-[2rem] leading-none text-zone-0">
                {t("bluff.bet.false")}
              </span>
              <span className="font-mono text-[11px] text-zone-3 group-hover:text-zone-0">
                Entrée pour parier
              </span>
            </button>
          </div>
        </section>
      )}

      {/* Reveal */}
      <section
        aria-label="Résultat"
        aria-live="polite"
        ref={liveRef}
        className={cn("grid gap-5", phase !== "revealed" && "sr-only")}
      >
        {phase === "revealed" && claim && (
          <Sheet angle={2} tone={correct ? "bright" : "dim"} as="article">
            <div className="grid gap-4">
              <div className="flex items-baseline justify-between gap-3">
                <p
                  className="legend text-sm"
                  style={{ color: correct ? "var(--zone-0)" : "var(--accent-magenta)" }}
                >
                  {correct ? t("bluff.verdict.correct") : t("bluff.verdict.wrong")}
                </p>
                <p className="font-mono text-xs text-zone-3">
                  {correct ? `+${stake * 2} jetons` : `−${stake} jetons`}
                </p>
              </div>
              <p className="legend text-xs text-zone-3">
                RÉPONSE OFFICIELLE · {claim.truth ? t("bluff.bet.true") : t("bluff.bet.false")}
              </p>
              <p className="text-[15px] leading-[1.55] text-zone-1">{claim.explanation}</p>
              <p className="font-mono text-[11px] text-zone-3">
                SOURCE · {claim.source}
              </p>
              <div
                aria-hidden
                className={cn(
                  "h-4 w-full",
                  wrong ? "hatch-conflict" : "hatch-plus",
                )}
              />
              <div className="pt-1">
                <MagentaChip onClick={next}>
                  Claim suivant <span aria-hidden>↵ R</span>
                </MagentaChip>
              </div>
            </div>
          </Sheet>
        )}
      </section>

      {error && (
        <p role="alert" className="font-mono text-xs text-[color:var(--accent-magenta)]">
          {error}
        </p>
      )}
    </div>
  );
}
