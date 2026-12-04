"use client";

// Audit Flash — CodeFlash-style skin. One thing at a time, keyboard-first.
// Phases: stake → reveal (3s / 10s SR) → picking → resolved.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AuditRound, AuditCard } from "@/lib/ai/fallback";
import { useWallet } from "@/lib/casino/wallet";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { PixelPortrait } from "@/components/casino/characters/PixelPortrait";
import {
  pickCharacterForRound,
  catchphrase,
  type Character,
  type Phase as CharPhase,
} from "@/data/characters";
import { useAudioToggle, useSpeech } from "@/lib/casino/useSpeech";
import { AISourceBadge } from "@/components/a11y/AISourceBadge";
import { useStats, topicFromWCAG } from "@/lib/casino/stats";

type Phase = "stake" | "reveal" | "picking" | "resolved";

const REVEAL_MS_DEFAULT = 5000;
const REVEAL_MS_SR = 12000;
const MIN_STAKE = 1;
const MAX_STAKE = 20;

export function AuditFlashTable({ seed }: { seed?: string }) {
  const { locale, t } = useI18n();
  const balance = useWallet((s) => s.balance);
  const earn = useWallet((s) => s.earn);
  const spend = useWallet((s) => s.spend);

  const [round, setRound] = useState<AuditRound | null>(null);
  const [source, setSource] = useState<"ai" | "fallback" | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [phase, setPhase] = useState<Phase>("stake");
  const [stake, setStake] = useState(5);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [streak, setStreak] = useState(0);
  const [lastResult, setLastResult] = useState<{
    won: boolean;
    payout: number;
    multiplier: number;
    message: string;
  } | null>(null);
  const [srMode, setSrMode] = useState(false);
  const [freezeReveal, setFreezeReveal] = useState(false);
  const [revealLeft, setRevealLeft] = useState(0);
  const [recentThemes, setRecentThemes] = useState<string[]>([]);
  const [roundNumber, setRoundNumber] = useState(1);
  const character: Character = useMemo(() => pickCharacterForRound(roundNumber), [roundNumber]);
  const [speech, setSpeech] = useState<string>("");
  const [audioOn, setAudioOn] = useAudioToggle();
  useSpeech(speech, locale, audioOn, character.id);

  const liveRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      setSrMode(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }
  }, []);

  const loadRound = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/cartes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          level: "intermediate",
          mode: "audit-flash",
          avoid_themes: recentThemes.slice(-2),
          seed,
        }),
      });
      const data: { round: AuditRound; source: "ai" | "fallback" } = await res.json();
      setRound(data.round);
      setSource(data.source);
      setRecentThemes((prev) => [...prev, data.round.component.theme].slice(-4));
    } catch {
      setError(t("audit.loadError"));
    } finally {
      setLoading(false);
    }
  }, [locale, seed, recentThemes, t]);

  const startRound = useCallback(async () => {
    if (!round) await loadRound();
    if (!spend(stake, `AUDIT FLASH · ${t("audit.stakeReason")}`)) {
      setError(t("audit.notEnough"));
      return;
    }
    setPicked(new Set());
    setLastResult(null);
    setPhase("reveal");
  }, [round, loadRound, spend, stake, t]);

  useEffect(() => {
    if (phase !== "reveal") return;
    if (freezeReveal) return;
    const total = srMode ? REVEAL_MS_SR : REVEAL_MS_DEFAULT;
    // On resume, start from the remaining time, not the full total.
    const initial = revealLeft > 0 && revealLeft < total ? revealLeft : total;
    setRevealLeft(initial);
    const start = Date.now();
    const int = window.setInterval(() => {
      const left = initial - (Date.now() - start);
      setRevealLeft(Math.max(0, left));
      if (left <= 0) {
        window.clearInterval(int);
        setPhase("picking");
      }
    }, 80);
    return () => window.clearInterval(int);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, srMode, freezeReveal]);

  const togglePick = useCallback((idx: number) => {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }, []);

  const recordError = useStats.getState().recordError;
  const recordSeen = useStats.getState().recordSeen;

  const resolve = useCallback(() => {
    if (!round || picked.size === 0) return;
    const chosen: AuditCard[] = Array.from(picked).map((i) => round.cards[i]);
    const allTrue = chosen.every((c) => c.is_true);
    const streakMultiplier = streak >= 3 ? 1.5 : 1;
    let payout = 0;
    let won = false;
    // Record every card the learner saw + every wrong pick as a weakness.
    chosen.forEach((c) => {
      const topic = topicFromWCAG(c.wcag);
      if (!topic) return;
      recordSeen(topic);
      if (!c.is_true) recordError(topic);
    });
    if (allTrue) {
      const product = chosen.reduce((acc, c) => acc * c.odds, 1);
      payout = Math.round(stake * product * streakMultiplier);
      earn(payout, `AUDIT FLASH · ${t("audit.winReason")}`);
      won = true;
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }
    setLastResult({
      won,
      payout,
      multiplier: streakMultiplier,
      message: won ? t("audit.resultWin", { n: payout }) : t("audit.resultLose"),
    });
    setPhase("resolved");
  }, [round, picked, streak, stake, earn, t]);

  const fold = useCallback(() => {
    if (phase !== "picking") return;
    const refund = Math.floor(stake / 2);
    if (refund > 0) earn(refund, `AUDIT FLASH · ${t("audit.foldReason")}`);
    setLastResult({
      won: false,
      payout: refund,
      multiplier: 1,
      message: t("audit.resultFold", { n: refund }),
    });
    setStreak(0);
    setPhase("resolved");
  }, [phase, stake, earn, t]);

  const nextRound = useCallback(async () => {
    setRound(null);
    setPicked(new Set());
    setLastResult(null);
    setRoundNumber((r) => r + 1);
    setPhase("stake");
    await loadRound();
  }, [loadRound]);

  const fetchSpeech = useCallback(
    async (charPhase: CharPhase, extra: Record<string, number | undefined> = {}) => {
      const context = {
        round: roundNumber,
        streak,
        stake,
        ...extra,
      };
      try {
        const res = await fetch("/api/ai/croupier", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            characterId: character.id,
            phase: charPhase,
            locale,
            context,
          }),
        });
        const data: { line: string } = await res.json();
        setSpeech(data.line);
      } catch {
        setSpeech(catchphrase(character, charPhase, locale));
      }
    },
    [character, locale, roundNumber, streak, stake],
  );

  useEffect(() => {
    const map: Record<Phase, CharPhase> = {
      stake: "greet",
      reveal: "deal",
      picking: "reveal",
      resolved: "lose",
    };
    let charPhase: CharPhase = map[phase];
    const extra: Record<string, number | undefined> = {};
    if (phase === "resolved" && lastResult) {
      if (lastResult.won) charPhase = "win";
      else if (lastResult.payout > 0) charPhase = "fold";
      else charPhase = "lose";
      extra.payout = lastResult.payout;
    }
    if (phase === "picking" && round) {
      extra.picked = picked.size;
    }
    fetchSpeech(charPhase, extra);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, character.id, lastResult?.won]);

  useEffect(() => {
    loadRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase === "stake") {
        if (e.key === "ArrowUp") {
          e.preventDefault();
          setStake((s) => Math.min(MAX_STAKE, s + 1));
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          setStake((s) => Math.max(MIN_STAKE, s - 1));
        } else if (e.key === "Enter") {
          e.preventDefault();
          startRound();
        }
        return;
      }
      if (phase === "picking") {
        if (["1", "2", "3", "4"].includes(e.key)) {
          e.preventDefault();
          togglePick(Number(e.key) - 1);
        } else if (e.key === "Enter") {
          e.preventDefault();
          resolve();
        } else if (e.key === "Escape") {
          e.preventDefault();
          fold();
        }
        return;
      }
      if (phase === "resolved" && e.key === "Enter") {
        e.preventDefault();
        nextRound();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, startRound, togglePick, resolve, fold, nextRound]);

  const potentialPayout = useMemo(() => {
    if (!round || picked.size === 0) return 0;
    const chosen = Array.from(picked).map((i) => round.cards[i]);
    const product = chosen.reduce((acc, c) => acc * c.odds, 1);
    const multiplier = streak >= 3 ? 1.5 : 1;
    return Math.round(stake * product * multiplier);
  }, [round, picked, stake, streak]);

  const revealTotal = srMode ? REVEAL_MS_SR : REVEAL_MS_DEFAULT;
  const revealPct = phase === "reveal" ? (revealLeft / revealTotal) * 100 : 0;

  return (
    <div className="relative z-10 mx-auto max-w-[920px] grid gap-10">
      {/* HUD minimal en haut */}
      <div className="flex items-center justify-between text-zone-7 font-mono text-[11px] tracking-wider uppercase">
        <span>
          {phase === "stake" && "— mise —"}
          {phase === "reveal" && "— observe —"}
          {phase === "picking" && "— parie —"}
          {phase === "resolved" && (lastResult?.won ? "— gagné —" : "— perdu —")}
        </span>
        <span className="flex items-center gap-4">
          {streak > 0 && (
            <span className={cn(streak >= 3 && "text-[color:var(--pink)]")}>
              streak ×{streak}
              {streak >= 3 && " · ×1.5"}
            </span>
          )}
          <span>{balance} ◎</span>
          <AISourceBadge source={source} loading={source === null} />
          <button
            type="button"
            onClick={() => setAudioOn(!audioOn)}
            aria-pressed={audioOn}
            aria-label={audioOn ? t("audit.audioOff") : t("audit.audioOn")}
            className={cn(
              "px-2 py-1 rounded border text-[10px] focus:outline-none focus:ring-2 focus:ring-[color:var(--pink)]",
              audioOn
                ? "border-[color:var(--pink)] text-[color:var(--pink)]"
                : "border-zone-6 text-zone-7 hover:text-zone-9",
            )}
          >
            {audioOn ? "♫ on" : "♪ off"}
          </button>
        </span>
      </div>

      {error && (
        <p className="text-sm text-[color:var(--pink)] text-center" role="alert">
          {error}
        </p>
      )}

      <CharacterPanel character={character} speech={speech} locale={locale} />

      {/* STAGE — une seule chose à l'écran */}
      {phase === "stake" && (
        <StakeStage
          stake={stake}
          setStake={setStake}
          balance={balance}
          loading={loading}
          onDeal={startRound}
          t={t}
        />
      )}

      {phase === "reveal" && round && (
        <>
          <RevealStage
            round={round}
            pct={revealPct}
            srMode={srMode}
            liveRef={liveRef}
            t={t}
          />
          <div className="flex justify-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => setFreezeReveal((f) => !f)}
              aria-pressed={freezeReveal}
              className="px-3 py-2 border font-mono text-[12px] uppercase tracking-wider"
              style={{
                borderColor: freezeReveal ? "var(--pink)" : "var(--txt-muted)",
                color: freezeReveal ? "var(--pink)" : "var(--zone-10)",
                background: freezeReveal ? "rgba(239,28,79,0.08)" : "transparent",
              }}
            >
              {freezeReveal
                ? locale === "en" ? "▶ Resume" : "▶ Reprendre"
                : locale === "en" ? "⏸ Freeze image" : "⏸ Figer l'image"}
            </button>
            <button
              type="button"
              onClick={() => { setFreezeReveal(false); setRevealLeft(0); setPhase("picking"); }}
              className="px-3 py-2 border font-mono text-[12px] uppercase tracking-wider text-zone-10 hover:bg-zone-2"
              style={{ borderColor: "var(--txt-muted)" }}
            >
              {locale === "en" ? "Ready → pick" : "Prêt → parier"}
            </button>
          </div>
        </>
      )}

      {(phase === "picking" || phase === "resolved") && round && (
        <BetStage
          round={round}
          picked={picked}
          onPick={togglePick}
          phase={phase}
          potentialPayout={potentialPayout}
          lastResult={lastResult}
          onLock={resolve}
          onFold={fold}
          onNext={nextRound}
          t={t}
        />
      )}
    </div>
  );
}

function StakeStage({
  stake,
  setStake,
  balance,
  loading,
  onDeal,
  t,
}: {
  stake: number;
  setStake: (n: number) => void;
  balance: number;
  loading: boolean;
  onDeal: () => void;
  t: (k: string, v?: Record<string, string | number>) => string;
}) {
  return (
    <div className="grid gap-8 pt-6">
      <p className="text-center text-sm text-zone-9 max-w-[52ch] mx-auto leading-relaxed">
        {t("audit.howTo")}
      </p>

      <div className="flex flex-col items-center gap-3">
        <label className="font-mono text-[11px] uppercase tracking-wider text-zone-7" htmlFor="stake-input">
          {t("audit.stake")}
        </label>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setStake(Math.max(MIN_STAKE, stake - 1))}
            className="w-10 h-10 border border-zone-6 rounded-full text-zone-9 text-xl leading-none focus:outline-none focus:ring-2 focus:ring-[color:var(--pink)] hover:text-zone-10"
            aria-label="−1"
          >
            −
          </button>
          <input
            id="stake-input"
            type="number"
            min={MIN_STAKE}
            max={Math.min(MAX_STAKE, balance)}
            value={stake}
            onChange={(e) =>
              setStake(Math.max(MIN_STAKE, Math.min(MAX_STAKE, Number(e.target.value) || MIN_STAKE)))
            }
            className="w-24 bg-transparent text-center text-zone-10 font-mono text-4xl font-light focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <button
            type="button"
            onClick={() => setStake(Math.min(MAX_STAKE, stake + 1))}
            className="w-10 h-10 border border-zone-6 rounded-full text-zone-9 text-xl leading-none focus:outline-none focus:ring-2 focus:ring-[color:var(--pink)] hover:text-zone-10"
            aria-label="+1"
          >
            +
          </button>
        </div>
        <p className="font-mono text-[11px] text-zone-7">{t("audit.balance", { n: balance })}</p>
      </div>

      <button
        type="button"
        onClick={onDeal}
        disabled={loading || balance < stake}
        className="justify-self-center bg-[color:var(--pink)] text-zone-0 px-10 py-3 rounded-full font-semibold tracking-wide disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-zone-10"
      >
        {loading ? t("audit.dealing") : t("audit.deal") + "  ⏎"}
      </button>

      <p className="text-center text-[11px] font-mono text-zone-7 opacity-60">{t("audit.hintKeys")}</p>
    </div>
  );
}

function RevealStage({
  round,
  pct,
  srMode,
  liveRef,
  t,
}: {
  round: AuditRound;
  pct: number;
  srMode: boolean;
  liveRef: React.RefObject<HTMLDivElement | null>;
  t: (k: string, v?: Record<string, string | number>) => string;
}) {
  return (
    <div className="grid gap-6 pt-4">
      <div className="relative flex items-center justify-center min-h-[220px] rounded-xl p-8 panel-blur-strong">
        <div
          className="pointer-events-none select-none"
          dangerouslySetInnerHTML={{ __html: round.component.html }}
        />
      </div>

      <div
        ref={liveRef}
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {round.component.description_sr}
      </div>

      {/* Barre de temps minimale */}
      <div
        className="mx-auto w-[280px] h-[2px] bg-zone-3 rounded-full overflow-hidden"
        role="timer"
        aria-label={t("audit.reveal")}
      >
        <div
          className="h-full bg-[color:var(--pink)] transition-[width] duration-75 ease-linear"
          style={{ width: `${pct}%` }}
        />
      </div>

      <p className="text-center text-[11px] font-mono text-zone-7 uppercase tracking-wider">
        {srMode ? t("audit.revealSr") : t("audit.reveal")}
      </p>
    </div>
  );
}

function BetStage({
  round,
  picked,
  onPick,
  phase,
  potentialPayout,
  lastResult,
  onLock,
  onFold,
  onNext,
  t,
}: {
  round: AuditRound;
  picked: Set<number>;
  onPick: (i: number) => void;
  phase: "picking" | "resolved";
  potentialPayout: number;
  lastResult: {
    won: boolean;
    payout: number;
    multiplier: number;
    message: string;
  } | null;
  onLock: () => void;
  onFold: () => void;
  onNext: () => void;
  t: (k: string, v?: Record<string, string | number>) => string;
}) {
  return (
    <div className="grid gap-6">
      {/* Cartes en 2x2 — grand, numéroté, keyboard-first */}
      <div className="grid gap-3 sm:grid-cols-2">
        {round.cards.map((card, idx) => {
          const isPicked = picked.has(idx);
          const revealed = phase === "resolved";
          const correct = revealed && card.is_true;
          const wrong = revealed && isPicked && !card.is_true;
          const missed = revealed && !isPicked && card.is_true;
          return (
            <button
              type="button"
              key={idx}
              onClick={() => phase === "picking" && onPick(idx)}
              disabled={phase !== "picking"}
              aria-pressed={isPicked}
              className={cn(
                "group relative text-left rounded-lg p-5 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[color:var(--pink)]",
                "flex items-start gap-4 panel-blur",
                isPicked && !revealed && "!border-[color:var(--pink)]",
                correct && "!border-emerald-500/70",
                wrong && "!border-red-500/60",
                missed && "!border-emerald-500/40 border-dashed",
              )}
            >
              <span
                className={cn(
                  "font-mono text-3xl font-light leading-none shrink-0 w-8 text-center",
                  isPicked ? "text-[color:var(--pink)]" : "text-zone-6 group-hover:text-zone-8",
                  correct && "text-emerald-400",
                  wrong && "text-red-400",
                )}
                aria-hidden="true"
              >
                {idx + 1}
              </span>
              <div className="grid gap-1 min-w-0 flex-1">
                <p className="text-[15px] text-zone-10 leading-snug">{card.label}</p>
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-zone-7">
                  <span>WCAG {card.wcag}</span>
                  <span className="opacity-40">·</span>
                  <span>×{card.odds.toFixed(1)}</span>
                </div>
                {revealed && (
                  <p className="text-xs text-zone-8 mt-2 leading-relaxed">
                    <span
                      className={cn(
                        "font-mono mr-1",
                        card.is_true ? "text-emerald-400" : "text-zone-6",
                      )}
                    >
                      {card.is_true ? "✓" : "·"}
                    </span>
                    {card.explanation}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Action bar */}
      {phase === "picking" && (
        <div className="flex items-center justify-between pt-2">
          <p className="font-mono text-xs text-zone-7">
            {picked.size === 0 ? (
              <span className="opacity-60">1–4 {t("audit.pickHint")}</span>
            ) : (
              <>
                <span className="text-zone-9">{potentialPayout} ◎</span>
                <span className="opacity-50"> · {picked.size}× carte{picked.size > 1 ? "s" : ""}</span>
              </>
            )}
          </p>
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <button
              type="button"
              onClick={onFold}
              className="text-zone-7 hover:text-zone-9 uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-zone-10 rounded px-2 py-1"
            >
              {t("audit.fold")} · esc
            </button>
            <button
              type="button"
              onClick={onLock}
              disabled={picked.size === 0}
              className="bg-[color:var(--pink)] text-zone-0 px-5 py-2 rounded-full font-semibold tracking-wide disabled:opacity-30 focus:outline-none focus:ring-2 focus:ring-zone-10"
            >
              {t("audit.lock")} ⏎
            </button>
          </div>
        </div>
      )}

      {phase === "resolved" && lastResult && (
        <div
          role="status"
          aria-live="assertive"
          className="flex items-center justify-between pt-2"
        >
          <p className="text-sm text-zone-9">
            <span
              className={cn(
                "font-mono text-xs uppercase tracking-wider mr-3",
                lastResult.won ? "text-emerald-400" : "text-zone-7",
              )}
            >
              {lastResult.won ? t("audit.youWin") : t("audit.youLose")}
              {lastResult.multiplier > 1 && ` · ×${lastResult.multiplier}`}
            </span>
            {lastResult.message}
          </p>
          <button
            type="button"
            onClick={onNext}
            className="bg-[color:var(--pink)] text-zone-0 px-5 py-2 rounded-full font-semibold tracking-wide focus:outline-none focus:ring-2 focus:ring-zone-10 font-mono text-[11px] uppercase"
          >
            {t("audit.next")} ⏎
          </button>
        </div>
      )}
    </div>
  );
}

function CharacterPanel({
  character,
  speech,
  locale,
}: {
  character: Character;
  speech: string;
  locale: "fr" | "en";
}) {
  const isBoss = character.kind === "boss";
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => {
    if (!speech) return;
    setSpeaking(true);
    const id = window.setTimeout(() => setSpeaking(false), 2200);
    return () => window.clearTimeout(id);
  }, [speech]);
  return (
    <div
      className={cn(
        "flex items-start gap-4 rounded-lg p-4 transition-colors",
        isBoss ? "panel-blur-boss" : "panel-blur",
      )}
    >
      <div
        className={cn(
          "shrink-0 rounded-md overflow-hidden",
          isBoss ? "ring-2 ring-[color:var(--pink)]/40" : "ring-1 ring-zone-6",
        )}
      >
        <PixelPortrait
          sheet={character.sheet}
          size={72}
          speaking={speaking}
          ariaLabel={`${character.name[locale]} — ${character.title[locale]}`}
        />
      </div>
      <div className="grid gap-1 min-w-0 flex-1">
        <p className="font-mono text-[10px] uppercase tracking-wider text-zone-7">
          {character.name[locale]} · {character.title[locale]}
        </p>
        <p
          className={cn(
            "text-[15px] leading-snug italic",
            isBoss ? "text-[color:var(--pink)]" : "text-zone-10",
          )}
          aria-live="polite"
        >
          {speech ? `« ${speech} »` : <span className="opacity-30">…</span>}
        </p>
      </div>
    </div>
  );
}
