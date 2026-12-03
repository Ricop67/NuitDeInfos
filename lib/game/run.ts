"use client";

// The run — a session of A11y Club. Stored in Zustand + localStorage so a
// player can leave the tab and come back to the same ante.
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { buildDeck, shuffle } from "./deck";
import type { WcagCard } from "./types";
import type { Blind, BossTwist } from "./blinds";
import { anteBlinds, FALLBACK_BOSS_TWISTS, pickFallbackTwist, twistEffects, minHandSize } from "./blinds";
import { evaluateHand, scoreHand, type ScoreBreakdown } from "./scoring";
import { effects, JOKERS, type Joker } from "./jokers";

export const HAND_SIZE = 8;
export const MAX_PLAYS = 4;
export const MAX_DISCARDS = 3;
export const MAX_JOKERS = 5;

export type RunPhase =
  | "intro"      // not yet started
  | "playing"   // mid-blind, drawing/playing/discarding
  | "cashout"   // blind beaten, reward screen
  | "shop"      // between blinds, buy jokers
  | "defeat"   // ran out of plays before beating target
  | "victory"; // beat the final boss blind

export type RunState = {
  seed: number;
  ante: number;              // 1..∞
  blindIndex: 0 | 1 | 2;
  phase: RunPhase;

  deck: WcagCard[];          // undrawn cards
  hand: WcagCard[];          // in hand, selectable
  played: WcagCard[];        // currently selected
  discardPile: WcagCard[];
  playedPile: WcagCard[];

  jokers: Joker[];
  money: number;             // jetons used in shop

  blinds: Blind[];           // 3 blinds for current ante
  scoreThisBlind: number;
  playsLeft: number;
  discardsLeft: number;

  lastBreakdown: ScoreBreakdown | null;
  shopOffering: { joker: Joker; purchased: boolean }[];

  // actions
  startRun: (bossTwists?: BossTwist[]) => void;
  reset: () => void;
  select: (cardId: string) => void;
  unselect: (cardId: string) => void;
  clearSelection: () => void;
  playHand: () => void;
  discardSelected: () => void;
  nextBlind: () => void;
  openShop: () => void;
  skipShop: () => void;
  buyJoker: (idx: number) => void;
};

function freshDeck(seed: number): WcagCard[] {
  const rng = mulberry32(seed);
  return shuffle(buildDeck(), rng);
}

function mulberry32(seed: number) {
  return function () {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawToHand(state: RunState): Partial<RunState> {
  const need = HAND_SIZE - state.hand.length;
  if (need <= 0 || state.deck.length === 0) return {};
  const drawn = state.deck.slice(0, need);
  return {
    hand: [...state.hand, ...drawn],
    deck: state.deck.slice(need),
  };
}

export const useRun = create<RunState>()(
  persist(
    (set, get) => ({
      seed: 0,
      ante: 1,
      blindIndex: 0,
      phase: "intro",
      deck: [],
      hand: [],
      played: [],
      discardPile: [],
      playedPile: [],
      jokers: [],
      money: 4,
      blinds: [],
      scoreThisBlind: 0,
      playsLeft: MAX_PLAYS,
      discardsLeft: MAX_DISCARDS,
      lastBreakdown: null,
      shopOffering: [],

      startRun: (bossTwists) => {
        const seed = Date.now() % 1e9;
        const pool = bossTwists?.length ? bossTwists : FALLBACK_BOSS_TWISTS;
        const boss = pool[seed % pool.length];
        const blinds = anteBlinds(1, boss);
        const deck = freshDeck(seed);
        set({
          seed,
          ante: 1,
          blindIndex: 0,
          phase: "playing",
          deck: deck.slice(HAND_SIZE),
          hand: deck.slice(0, HAND_SIZE),
          played: [],
          discardPile: [],
          playedPile: [],
          jokers: [],
          money: 4,
          blinds,
          scoreThisBlind: 0,
          playsLeft: MAX_PLAYS,
          discardsLeft: MAX_DISCARDS,
          lastBreakdown: null,
          shopOffering: [],
        });
      },

      reset: () => set({
        phase: "intro",
        ante: 1,
        blindIndex: 0,
        deck: [],
        hand: [],
        played: [],
        discardPile: [],
        playedPile: [],
        jokers: [],
        money: 4,
        blinds: [],
        scoreThisBlind: 0,
        playsLeft: MAX_PLAYS,
        discardsLeft: MAX_DISCARDS,
        lastBreakdown: null,
        shopOffering: [],
      }),

      select: (id) => {
        const s = get();
        if (s.played.length >= 5) return;
        const card = s.hand.find((c) => c.id === id);
        if (!card) return;
        if (s.played.some((c) => c.id === id)) return;
        set({ played: [...s.played, card] });
      },

      unselect: (id) => {
        set({ played: get().played.filter((c) => c.id !== id) });
      },

      clearSelection: () => set({ played: [] }),

      playHand: () => {
        const s = get();
        if (s.phase !== "playing") return;
        if (s.played.length === 0) return;
        const blind = s.blinds[s.blindIndex];
        const minSize = minHandSize(blind.twist);
        if (s.played.length < minSize) return;

        const scored = evaluateHand(s.played);
        const jokerFx = effects(s.jokers);
        const twistFx = twistEffects(blind.twist);
        const breakdown = scoreHand(scored, [...jokerFx, ...twistFx]);

        const playedIds = new Set(s.played.map((c) => c.id));
        const nextHand = s.hand.filter((c) => !playedIds.has(c.id));
        const nextPlayedPile = [...s.playedPile, ...s.played];
        const nextScore = s.scoreThisBlind + breakdown.total;
        const nextPlaysLeft = s.playsLeft - 1;
        const beat = nextScore >= blind.target;

        set({
          hand: nextHand,
          played: [],
          playedPile: nextPlayedPile,
          scoreThisBlind: nextScore,
          playsLeft: nextPlaysLeft,
          lastBreakdown: breakdown,
        });

        if (beat) {
          set({ phase: "cashout" });
          return;
        }
        if (nextPlaysLeft <= 0) {
          set({ phase: "defeat" });
          return;
        }
        set(drawToHand(get()) as RunState);
      },

      discardSelected: () => {
        const s = get();
        if (s.phase !== "playing") return;
        if (s.played.length === 0 || s.discardsLeft <= 0) return;
        const ids = new Set(s.played.map((c) => c.id));
        set({
          hand: s.hand.filter((c) => !ids.has(c.id)),
          discardPile: [...s.discardPile, ...s.played],
          played: [],
          discardsLeft: s.discardsLeft - 1,
        });
        set(drawToHand(get()) as RunState);
      },

      nextBlind: () => {
        const s = get();
        const reward = s.blinds[s.blindIndex].reward;
        const nextIdx = s.blindIndex + 1;
        if (nextIdx > 2) {
          // Finished the ante — open shop before next ante.
          set({
            money: s.money + reward + s.playsLeft, // bonus for unused plays
            phase: "shop",
            shopOffering: sampleShop(s.ante + 1),
          });
          return;
        }
        // Next blind in the same ante.
        const deck = freshDeck(s.seed + s.ante * 100 + nextIdx);
        set({
          blindIndex: nextIdx as 0 | 1 | 2,
          deck: deck.slice(HAND_SIZE),
          hand: deck.slice(0, HAND_SIZE),
          played: [],
          discardPile: [],
          playedPile: [],
          phase: "playing",
          scoreThisBlind: 0,
          playsLeft: MAX_PLAYS,
          discardsLeft: MAX_DISCARDS,
          money: s.money + reward + s.playsLeft,
          lastBreakdown: null,
        });
      },

      openShop: () => {
        const s = get();
        set({ phase: "shop", shopOffering: sampleShop(s.ante + 1) });
      },

      skipShop: () => {
        const s = get();
        const nextAnte = s.ante + 1;
        const pool = FALLBACK_BOSS_TWISTS;
        const boss = pickFallbackTwist(s.seed + nextAnte);
        const blinds = anteBlinds(nextAnte, boss);
        const deck = freshDeck(s.seed + nextAnte * 100);
        set({
          ante: nextAnte,
          blindIndex: 0,
          blinds,
          deck: deck.slice(HAND_SIZE),
          hand: deck.slice(0, HAND_SIZE),
          played: [],
          discardPile: [],
          playedPile: [],
          phase: "playing",
          scoreThisBlind: 0,
          playsLeft: MAX_PLAYS,
          discardsLeft: MAX_DISCARDS,
          lastBreakdown: null,
          shopOffering: [],
        });
      },

      buyJoker: (idx) => {
        const s = get();
        const entry = s.shopOffering[idx];
        if (!entry || entry.purchased) return;
        if (s.jokers.length >= MAX_JOKERS) return;
        if (s.money < entry.joker.cost) return;
        set({
          money: s.money - entry.joker.cost,
          jokers: [...s.jokers, entry.joker],
          shopOffering: s.shopOffering.map((e, i) => (i === idx ? { ...e, purchased: true } : e)),
        });
      },
    }),
    { name: "a11yclub.run" },
  ),
);

function sampleShop(ante: number): { joker: Joker; purchased: boolean }[] {
  // Three random jokers per shop.
  const pool = JOKERS.slice();
  const out: { joker: Joker; purchased: boolean }[] = [];
  const rng = () => Math.random();
  const seen = new Set<string>();
  while (out.length < 3 && pool.length > 0) {
    const i = Math.floor(rng() * pool.length);
    const j = pool.splice(i, 1)[0];
    if (seen.has(j.id)) continue;
    seen.add(j.id);
    out.push({ joker: j, purchased: false });
  }
  return out;
}
