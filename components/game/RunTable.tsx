"use client";

// The main game surface. This is where the Balatro-like loop happens.
import { useEffect, useMemo } from "react";
import { PlayCard } from "./PlayCard";
import { ScoreMeter } from "./ScoreMeter";
import { JokerRack } from "./JokerRack";
import { BlindBadge } from "./BlindGate";
import { Tutorial, useTutorialAutoOpen } from "./Tutorial";
import { SimoneCoach } from "./SimoneCoach";
import { useRun, MAX_PLAYS, MAX_DISCARDS } from "@/lib/game/run";
import { useI18n } from "@/lib/i18n";
import { evaluateHand, scoreHand } from "@/lib/game/scoring";
import { effects } from "@/lib/game/jokers";
import { twistEffects, minHandSize } from "@/lib/game/blinds";
import { HAND_LABEL } from "@/lib/game/types";
import { useLeaderboard } from "@/lib/game/leaderboard";
import { cn } from "@/lib/utils";

export function RunTable() {
  const s = useRun();
  const { locale } = useI18n();
  const record = useLeaderboard((l) => l.record);
  const [tutoOpen, closeTuto, openTuto] = useTutorialAutoOpen();
  const playsLabel = locale === "en" ? "Hands" : "Mains";
  const discardsLabel = locale === "en" ? "Discards" : "Défausses";

  const blind = s.blinds[s.blindIndex];
  const previewScored = useMemo(
    () => (s.played.length ? evaluateHand(s.played) : null),
    [s.played],
  );
  const previewBreakdown = useMemo(() => {
    if (!previewScored || !blind) return null;
    return scoreHand(previewScored, [...effects(s.jokers), ...twistEffects(blind.twist)]);
  }, [previewScored, s.jokers, blind]);

  // Record leaderboard entry on defeat/victory.
  useEffect(() => {
    if (s.phase === "defeat" || s.phase === "victory") {
      record({
        score: s.scoreThisBlind + (s.ante - 1) * 1000, // rough aggregate
        ante: s.ante,
        blindsBeaten: (s.ante - 1) * 3 + s.blindIndex,
        jokersCollected: s.jokers.length,
        outcome: s.phase,
      });
    }
    // Only when phase transitions to terminal — not every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.phase]);

  if (s.phase === "intro" || s.blinds.length === 0) {
    return (
      <>
        <section className="grid gap-6 max-w-[56ch] mx-auto text-center py-16">
          <h2 className="legend text-[clamp(2rem,5vw,3rem)] text-zone-10">Prêt à poser une sheet ?</h2>
          <p className="text-zone-9 leading-relaxed">
            Chaque run, vous auditez des écrans en construisant la meilleure stratégie WCAG.
            Les cartes sont des critères, les hands poker sont des patterns d'audit.
            Battez le Boss Blind pour passer à l'ante suivante.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <button type="button" className="chip-pink" onClick={() => s.startRun()}>
              Démarrer une run <span aria-hidden>→</span>
            </button>
            <button type="button" className="chip-purple" onClick={openTuto}>
              Comment jouer
            </button>
          </div>
        </section>
        <Tutorial open={tutoOpen} onClose={closeTuto} />
      </>
    );
  }

  const minPlay = minHandSize(blind.twist);
  const canPlay = s.played.length >= minPlay && s.phase === "playing";
  const canDiscard = s.played.length > 0 && s.discardsLeft > 0 && s.phase === "playing";

  return (
    <div className="grid gap-6 max-w-[1200px] mx-auto">
      <Tutorial open={tutoOpen} onClose={closeTuto} />

      {/* HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-zone-10">
        <div className="flex items-center gap-3 flex-wrap">
          <p className="legend text-xs text-zone-7">ANTE {s.ante} · {s.blindIndex + 1}/3</p>
          <BlindBadge blind={blind} active />
          {blind.twist && (
            <span className="font-mono text-xs text-[color:var(--pink)] max-w-[40ch]">
              {blind.twist.flavor}
            </span>
          )}
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono text-sm">
            <span className="text-zone-7">$</span>{" "}
            <span className="text-[color:var(--gold)] tabular-nums">{s.money}</span>
          </span>
          <span className="font-mono text-sm text-zone-9 tabular-nums">
            {playsLabel} {s.playsLeft}/{MAX_PLAYS}
          </span>
          <span className="font-mono text-sm text-zone-9 tabular-nums">
            {discardsLabel} {s.discardsLeft}/{MAX_DISCARDS}
          </span>
          <button
            type="button"
            onClick={openTuto}
            className="px-2 py-1 border border-zone-5 text-zone-9 font-mono text-[11px] uppercase hover:bg-zone-2"
            aria-label="Rouvrir le tutoriel"
          >
            ? Aide
          </button>
        </div>
      </div>

      {/* Simone, the croupier coach — Claude in the main loop */}
      <SimoneCoach />

      {/* Score + jokers */}
      <div className="grid gap-5 lg:grid-cols-[320px_1fr] items-start">
        <div className="panel-blur rounded-lg p-4">
          <ScoreMeter
            handType={previewScored?.type ?? null}
            breakdown={previewBreakdown}
            target={blind.target}
            current={s.scoreThisBlind}
          />
          <p className="mt-3 font-mono text-[11px] text-zone-7">
            {minPlay > 1 ? `Boss impose min. ${minPlay} cartes` : " "}
          </p>
        </div>
        <JokerRack jokers={s.jokers} />
      </div>

      {/* Selected cards */}
      <section aria-label="Cartes sélectionnées" className="min-h-[9rem] grid gap-2">
        <p className="legend text-[11px] text-zone-7">
          SÉLECTION · {s.played.length}/5 · {previewScored ? HAND_LABEL[previewScored.type] : "—"}
        </p>
        <div className="flex gap-3 min-h-[8rem]">
          {s.played.length === 0 ? (
            <p className="text-sm text-zone-6 self-center">
              Sélectionne jusqu'à 5 cartes de ta main pour prévisualiser le score.
            </p>
          ) : (
            s.played.map((c) => (
              <div key={c.id} className="w-[5.5rem]">
                <PlayCard card={c} selected onToggle={() => s.unselect(c.id)} compact />
              </div>
            ))
          )}
        </div>
      </section>

      {/* Hand */}
      <section aria-label="Votre main" className="grid gap-3">
        <p className="legend text-[11px] text-zone-7">MAIN · {s.hand.length} cartes · deck : {s.deck.length}</p>
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
          {s.hand.map((c) => {
            const isSelected = s.played.some((p) => p.id === c.id);
            return (
              <PlayCard
                key={c.id}
                card={c}
                selected={isSelected}
                onToggle={() => (isSelected ? s.unselect(c.id) : s.select(c.id))}
                disabled={s.phase !== "playing"}
              />
            );
          })}
        </div>
      </section>

      {/* Actions */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex gap-3">
          <button
            type="button"
            className="chip-pink disabled:opacity-40 disabled:cursor-not-allowed"
            disabled={!canPlay}
            onClick={() => s.playHand()}
          >
            Jouer ({s.played.length})
          </button>
          <button
            type="button"
            className="chip-purple disabled:opacity-40 disabled:cursor-not-allowed"
            disabled={!canDiscard}
            onClick={() => s.discardSelected()}
          >
            Défausser
          </button>
          <button
            type="button"
            className="px-3 py-2 border border-zone-5 text-zone-9 font-mono text-[12px] uppercase tracking-wider hover:bg-zone-2"
            onClick={() => s.clearSelection()}
          >
            Vider
          </button>
        </div>
      </div>

      {/* Phase overlays */}
      {s.phase === "cashout" && (
        <CashoutPanel />
      )}
      {s.phase === "defeat" && (
        <DefeatPanel />
      )}
      {s.phase === "shop" && (
        <ShopPanel />
      )}
    </div>
  );
}

function CashoutPanel() {
  const s = useRun();
  const blind = s.blinds[s.blindIndex];
  return (
    <section
      role="status"
      aria-live="polite"
      className="mt-4 p-6 panel-blur !border-2 !border-[color:var(--gold)] rounded-lg grid gap-3 text-center"
    >
      <p className="legend text-xs text-[color:var(--gold)]">BLIND BATTU</p>
      <h3 className="legend text-2xl text-zone-10">{blind.name} — {s.scoreThisBlind.toLocaleString("fr-FR")}</h3>
      <p className="text-sm text-zone-9">
        Récompense : <span className="text-[color:var(--gold)] font-mono">+{blind.reward}</span> jetons ·
        Plays restants : <span className="text-[color:var(--gold)] font-mono">+{s.playsLeft}</span>
      </p>
      <div>
        <button type="button" className="chip-pink" onClick={() => s.nextBlind()}>
          {s.blindIndex < 2 ? "Blind suivant →" : "Vers le shop →"}
        </button>
      </div>
    </section>
  );
}

function DefeatPanel() {
  const s = useRun();
  const blind = s.blinds[s.blindIndex];
  return (
    <section
      role="status"
      aria-live="polite"
      className="mt-4 p-8 panel-blur-boss rounded-lg grid gap-4 text-center"
    >
      <p className="legend text-xs text-[color:var(--pink)]">RUN TERMINÉE · ANTE {s.ante}</p>
      <h3 className="legend text-3xl text-zone-10">{blind.name}</h3>
      <p className="text-sm text-zone-9">
        Score final : <span className="font-mono text-[color:var(--gold)]">{s.scoreThisBlind.toLocaleString("fr-FR")}</span>
        {" "}· Objectif : <span className="font-mono">{blind.target.toLocaleString("fr-FR")}</span>
      </p>
      {blind.twist && (
        <div className="mx-auto max-w-[60ch] p-4 panel-blur !border-[color:var(--pink)]/40 rounded-md grid gap-2 text-left">
          <p className="legend text-[11px] text-[color:var(--pink)]">LEÇON WCAG</p>
          <p className="text-sm text-zone-9 leading-relaxed">{blind.twist.teaching}</p>
        </div>
      )}
      <div className="flex gap-3 justify-center flex-wrap">
        <button type="button" className="chip-pink" onClick={() => s.startRun()}>
          Nouvelle run
        </button>
        <a href="/leaderboard" className="chip-purple">
          Voir le leaderboard
        </a>
      </div>
    </section>
  );
}

function ShopPanel() {
  const s = useRun();
  return (
    <section
      aria-label="Shop"
      className="mt-4 p-6 panel-blur rounded-lg grid gap-5"
    >
      <div className="flex items-baseline justify-between gap-3 flex-wrap">
        <p className="legend text-sm text-zone-10">SHOP · Ante {s.ante + 1} se prépare</p>
        <p className="font-mono text-sm text-[color:var(--gold)]">${s.money}</p>
      </div>
      <ul className="grid gap-3 md:grid-cols-3 list-none">
        {s.shopOffering.map((o, i) => (
          <li key={i} className={cn("joker-slot", o.purchased && "opacity-40")}>
            <p className="joker-name">{o.joker.name}</p>
            <p className="joker-desc">{o.joker.description}</p>
            <div className="mt-2 flex items-center justify-between">
              <span className="font-mono text-[11px] text-[color:var(--gold)]">${o.joker.cost}</span>
              <button
                type="button"
                className="chip-purple text-xs py-1.5 px-3 disabled:opacity-40"
                disabled={o.purchased || s.money < o.joker.cost}
                onClick={() => s.buyJoker(i)}
              >
                {o.purchased ? "Acheté" : "Acheter"}
              </button>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex justify-end">
        <button type="button" className="chip-pink" onClick={() => s.skipShop()}>
          Ante suivante →
        </button>
      </div>
    </section>
  );
}
