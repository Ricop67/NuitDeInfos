"use client";

// Simone — the croupier coach that lives on the Salon. She reacts to game
// events (hand played, blind beaten, run lost) by asking /api/ai/croupier
// for a single in-character line, surfaced in a polite aria-live panel.
//
// Behaviour note (UX fix): we never cancel an in-flight line and we never
// replace a freshly-shown one in under 4 seconds — otherwise the player
// sees Simone speak over herself on fast sequences (hand played + blind
// beaten in 500 ms). Events that arrive during a cooldown go into a tiny
// queue; the next one is shown when the previous has had time to be read.
import { useEffect, useRef, useState } from "react";
import { useRun, MAX_PLAYS } from "@/lib/game/run";
import { useI18n } from "@/lib/i18n";
import { PixelPortrait } from "@/components/casino/characters/PixelPortrait";
import { CHARACTERS } from "@/data/characters";
import { AISourceBadge } from "@/components/a11y/AISourceBadge";
import type { Phase } from "@/data/characters";

const MIN_VISIBLE_MS = 4000;

type Pending = { phase: Phase; context: Record<string, number | undefined> };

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

  // Queue machinery — one in-flight, one pending.
  const inflight = useRef<boolean>(false);
  const pending = useRef<Pending | null>(null);
  const lastShownAt = useRef<number>(0);
  const cooldownTimer = useRef<number | null>(null);

  const requestLine = (p: Pending) => {
    inflight.current = true;
    setState((st) => ({ ...st, loading: true }));
    fetch("/api/ai/croupier", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        characterId: "simone",
        phase: p.phase,
        locale,
        context: p.context,
      }),
    })
      .then((r) => r.json())
      .then((data: { line: string; source: "ai" | "fallback" }) => {
        setState({ line: data.line, source: data.source, loading: false });
        lastShownAt.current = Date.now();
      })
      .catch(() => {
        setState((st) => ({ ...st, source: "fallback", loading: false }));
        lastShownAt.current = Date.now();
      })
      .finally(() => {
        inflight.current = false;
        maybeDrainPending();
      });
  };

  const maybeDrainPending = () => {
    if (inflight.current) return;
    const next = pending.current;
    if (!next) return;
    const elapsed = Date.now() - lastShownAt.current;
    const wait = Math.max(0, MIN_VISIBLE_MS - elapsed);
    if (wait === 0) {
      pending.current = null;
      requestLine(next);
    } else if (cooldownTimer.current == null) {
      cooldownTimer.current = window.setTimeout(() => {
        cooldownTimer.current = null;
        maybeDrainPending();
      }, wait);
    }
  };

  const ask = (phase: Phase, context: Record<string, number | undefined>) => {
    const req: Pending = { phase, context };
    if (inflight.current) {
      // Keep only the latest pending — a fresher event is more relevant.
      pending.current = req;
      return;
    }
    const elapsed = Date.now() - lastShownAt.current;
    if (lastShownAt.current > 0 && elapsed < MIN_VISIBLE_MS) {
      pending.current = req;
      maybeDrainPending();
      return;
    }
    requestLine(req);
  };

  // Cleanup the cooldown timer on unmount.
  useEffect(() => {
    return () => {
      if (cooldownTimer.current != null) window.clearTimeout(cooldownTimer.current);
    };
  }, []);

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
      <div className="grid gap-2 min-w-0">
        <div className="flex items-baseline justify-between gap-3 flex-wrap">
          <p id="simone-label" className="legend text-xs text-zone-10">
            {name}{" "}
            <span className="font-normal normal-case tracking-normal" style={{ color: "var(--txt-muted)" }}>
              · {title}
            </span>
          </p>
          <AISourceBadge source={state.source} loading={state.loading} />
        </div>
        <p
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="text-[15px] leading-[1.5] text-zone-10 min-h-[1.5em] text-balance"
        >
          {state.loading && !state.line
            ? locale === "en"
              ? "Simone is reading the table…"
              : "Simone lit la table…"
            : state.line ||
              (locale === "en"
                ? "Play a hand — I'll read the odds for you."
                : "Joue une main — je te lis les cotes.")}
        </p>
      </div>
    </aside>
  );
}
