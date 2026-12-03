// Poker-hand detection + scoring for A11y Club.
// Faithful to Balatro-style chips × mult with only the scoring cards contributing.
import {
  HAND_BASE,
  type HandType,
  type Rank,
  type ScoredHand,
  type WcagCard,
  RANK_CHIPS,
} from "./types";

function countBy<T, K extends string | number>(xs: T[], key: (x: T) => K): Map<K, T[]> {
  const m = new Map<K, T[]>();
  for (const x of xs) {
    const k = key(x);
    const arr = m.get(k) ?? [];
    arr.push(x);
    m.set(k, arr);
  }
  return m;
}

function isStraight(ranks: Rank[]): boolean {
  if (ranks.length !== 5) return false;
  const sorted = ranks.slice().sort((a, b) => a - b);
  // Standard A-2-3-4-5 wheel.
  if (sorted.join(",") === "2,3,4,5,14") return true;
  for (let i = 1; i < 5; i++) {
    if (sorted[i] !== sorted[i - 1] + 1) return false;
  }
  return true;
}

export function evaluateHand(cards: WcagCard[]): ScoredHand {
  if (cards.length === 0) {
    return { type: "high-card", playedCards: [], scoringCards: [] };
  }
  const byRank = countBy(cards, (c) => c.rank);
  const bySuit = countBy(cards, (c) => c.suit);
  const groups = [...byRank.values()].sort((a, b) => b.length - a.length);
  const isFlush = cards.length === 5 && bySuit.size === 1;
  const straight = cards.length === 5 && isStraight(cards.map((c) => c.rank));

  if (isFlush && straight) {
    return { type: "straight-flush", playedCards: cards, scoringCards: cards };
  }
  if (groups[0]?.length === 4) {
    return { type: "four-kind", playedCards: cards, scoringCards: groups[0] };
  }
  if (groups[0]?.length === 3 && groups[1]?.length === 2) {
    return {
      type: "full-house",
      playedCards: cards,
      scoringCards: [...groups[0], ...groups[1]],
    };
  }
  if (isFlush) {
    return { type: "flush", playedCards: cards, scoringCards: cards };
  }
  if (straight) {
    return { type: "straight", playedCards: cards, scoringCards: cards };
  }
  if (groups[0]?.length === 3) {
    return { type: "three-kind", playedCards: cards, scoringCards: groups[0] };
  }
  if (groups[0]?.length === 2 && groups[1]?.length === 2) {
    return {
      type: "two-pair",
      playedCards: cards,
      scoringCards: [...groups[0], ...groups[1]],
    };
  }
  if (groups[0]?.length === 2) {
    return { type: "pair", playedCards: cards, scoringCards: groups[0] };
  }
  // High card — only the highest-ranked card scores.
  const top = cards.slice().sort((a, b) => b.rank - a.rank)[0];
  return { type: "high-card", playedCards: cards, scoringCards: [top] };
}

export type ScoreBreakdown = {
  type: HandType;
  baseChips: number;
  baseMult: number;
  cardChips: number;
  bonusChips: number;
  bonusMult: number;
  multMult: number;         // Balatro's "xMult" jokers
  chips: number;            // final chips
  mult: number;             // final mult
  total: number;
  scoringCards: WcagCard[];
};

export type JokerContext = {
  hand: HandType;
  cards: WcagCard[];         // scoring cards
  playedCards: WcagCard[];   // all played
};

export type JokerEffect = (ctx: JokerContext, b: ScoreBreakdown) => void;

export function scoreHand(scored: ScoredHand, jokerEffects: JokerEffect[] = []): ScoreBreakdown {
  const base = HAND_BASE[scored.type];
  const cardChips = scored.scoringCards.reduce((s, c) => s + RANK_CHIPS[c.rank], 0);
  const breakdown: ScoreBreakdown = {
    type: scored.type,
    baseChips: base.chips,
    baseMult: base.mult,
    cardChips,
    bonusChips: 0,
    bonusMult: 0,
    multMult: 1,
    chips: 0,
    mult: 0,
    total: 0,
    scoringCards: scored.scoringCards,
  };
  const ctx: JokerContext = {
    hand: scored.type,
    cards: scored.scoringCards,
    playedCards: scored.playedCards,
  };
  for (const eff of jokerEffects) eff(ctx, breakdown);
  breakdown.chips = breakdown.baseChips + breakdown.cardChips + breakdown.bonusChips;
  breakdown.mult = (breakdown.baseMult + breakdown.bonusMult) * breakdown.multMult;
  breakdown.total = Math.round(breakdown.chips * breakdown.mult);
  return breakdown;
}
