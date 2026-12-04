"use client";

// Simone — the croupier coach that lives on the Salon. She reacts to game
// events (hand played, blind beaten, run lost) by asking /api/ai/croupier
// for a single in-character line, surfaced in a polite aria-live panel.
// This is what makes Claude visible in the main game loop.
import { useEffect, useRef, useState } from "react";
import { useRun, MAX_PLAYS } from "@/lib/game/run";
import { useI18n } from "@/lib/i18n";
import { PixelPortrait } from "@/components/casino/characters/PixelPortrait";
import { CHARACTERS } from "@/data/characters";
import { AISourceBadge } from "@/components/a11y/AISourceBadge";
import type { Phase } from "@/data/characters";

type CoachState = {
  line: string;
  source: "ai" | "fallback" | null;
  loading: boolean;
};

export function SimoneCoach() {
  const { locale } = useI18n();
  const s = useRun();
  const simone = CHARACTERS["simone"];
  const [state, setState] = useState<CoachState>({ line: "", source: null, loading: false });
  const prevPlaysLeft = useRef(s.playsLeft);
  const prevPhase = useRef(s.phase);
  const inflight = useRef<AbortController | null>(null);

  // Ask Simone for a line matching the current game moment.
  const ask = (phase: Phase, context: Record<string, number | undefined>) => {
    inflight.current?.abort();
    const ctrl = new AbortController();
    inflight.current = ctrl;
    setState((st) => ({ ...st, loading: true }));
    fetch("/api/ai/croupier", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ characterId: "simone", phase, locale, context }),
      signal: ctrl.signal,
    })
      .then((r) => r.json())
      .then((data: { line: string; source: "ai" | "fallback" }) => {
        setState({ line: data.line, source: data.source, loading: false });
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setState({ line: "", source: "fallback", loading: false });
      });
  };

  // Greet when a run starts (phase enters "playing" from "intro").
  useEffect(() => {
    if (s.phase === "playing" && prevPhase.current === "intro") {
      ask("greet", { round: s.ante });
    }
    if (s.phase === "cashout" && prevPhase.current !== "cashout") {
      ask("win", { round: s.ante, streak: s.blindIndex });
    }
    if (s.phase === "defeat" && prevPhase.current !== "defeat") {
      ask("lose", { round: s.ante });
    }
    prevPhase.current = s.phase;
  }, [s.phase, s.ante, s.blindIndex]);

  // React to each hand played — playsLeft decreases.
  useEffect(() => {
    if (s.playsLeft < prevPlaysLeft.current && s.phase === "playing") {
      ask("reveal", {
        round: s.ante,
        stake: s.scoreThisBlind,
        picked: MAX_PLAYS - s.playsLeft,
      });
    }
    prevPlaysLeft.current = s.playsLeft;
  }, [s.playsLeft, s.phase, s.ante, s.scoreThisBlind]);

  if (s.phase === "intro") return null;

  const name = simone.name[locale === "en" ? "en" : "fr"];
  const title = simone.title[locale === "en" ? "en" : "fr"];

  return (
    <aside
      aria-labelledby="simone-label"
      className="mt-2 panel-blur rounded-lg p-4 grid grid-cols-[auto_1fr] gap-4 items-start"
    >
      <div className="shrink-0" aria-hidden>
        <PixelPortrait sheet={simone.sheet} size={56} speaking={state.loading} />
      </div>
      <div className="grid gap-2">
        <div className="flex items-baseline justify-between gap-3 flex-wrap">
          <p id="simone-label" className="legend text-xs text-zone-10">
            {name} <span className="text-zone-7 font-normal normal-case tracking-normal">· {title}</span>
          </p>
          <AISourceBadge source={state.source} loading={state.loading} />
        </div>
        <p
          role="status"
          aria-live="polite"
          className="text-[15px] leading-[1.5] text-zone-10 min-h-[1.5em] text-balance"
        >
          {state.loading && !state.line
            ? locale === "en" ? "Simone is reading the table…" : "Simone lit la table…"
            : state.line || (locale === "en"
              ? "Play a hand — I'll read the odds for you."
              : "Joue une main — je te lis les cotes.")}
        </p>
      </div>
    </aside>
  );
}
