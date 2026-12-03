// A11y Jokers — "mentors" the player collects between blinds. Each one tweaks
// the Balatro-style score in a specific, teachable way.
import type { JokerEffect, JokerContext, ScoreBreakdown } from "./scoring";
import type { Suit } from "./types";

export type Joker = {
  id: string;
  name: string;
  description: string;
  cost: number;
  rarity: "common" | "uncommon" | "rare";
  effect: JokerEffect;
};

const containsSuit = (ctx: JokerContext, s: Suit) => ctx.cards.some((c) => c.suit === s);
const countSuit = (ctx: JokerContext, s: Suit) => ctx.cards.filter((c) => c.suit === s).length;

export const JOKERS: Joker[] = [
  {
    id: "lighthouse-hero",
    name: "Lighthouse Hero",
    description: "+4 Mult si la main contient un critère Perceivable.",
    cost: 4,
    rarity: "common",
    effect: (ctx, b) => { if (containsSuit(ctx, "perceivable")) b.bonusMult += 4; },
  },
  {
    id: "axe-devtools",
    name: "axe DevTools",
    description: "+30 Chips par carte Operable scorante.",
    cost: 5,
    rarity: "common",
    effect: (ctx, b) => { b.bonusChips += 30 * countSuit(ctx, "operable"); },
  },
  {
    id: "leonie-watson",
    name: "Léonie Watson",
    description: "x3 Mult si la main contient à la fois Perceivable et Robust.",
    cost: 7,
    rarity: "uncommon",
    effect: (ctx, b) => {
      if (containsSuit(ctx, "perceivable") && containsSuit(ctx, "robust")) b.multMult *= 3;
    },
  },
  {
    id: "deque-partner",
    name: "Deque Partner",
    description: "Chaque carte Robust scorante donne +50 Chips.",
    cost: 5,
    rarity: "common",
    effect: (ctx, b) => { b.bonusChips += 50 * countSuit(ctx, "robust"); },
  },
  {
    id: "wave-report",
    name: "WAVE Report",
    description: "+30 Chips et +2 Mult si la main est une Paire.",
    cost: 4,
    rarity: "common",
    effect: (ctx, b) => {
      if (ctx.hand === "pair") { b.bonusChips += 30; b.bonusMult += 2; }
    },
  },
  {
    id: "jaws",
    name: "JAWS Overload",
    description: "x2 Mult si la main contient Understandable.",
    cost: 6,
    rarity: "uncommon",
    effect: (ctx, b) => { if (containsSuit(ctx, "understandable")) b.multMult *= 2; },
  },
  {
    id: "wcag-triple-a",
    name: "WCAG Triple-A",
    description: "x4 Mult pour une Suite ou une Couleur.",
    cost: 8,
    rarity: "rare",
    effect: (ctx, b) => {
      if (ctx.hand === "straight" || ctx.hand === "flush") b.multMult *= 4;
    },
  },
  {
    id: "focus-ring",
    name: "Focus Ring",
    description: "+1 Mult pour chaque carte scorante (bonus de concentration).",
    cost: 4,
    rarity: "common",
    effect: (ctx, b) => { b.bonusMult += ctx.cards.length; },
  },
];

// Convert a Joker list into the effect chain used by scoring.scoreHand.
export function effects(jokers: Joker[]): JokerEffect[] {
  return jokers.map((j) => j.effect);
}

// For the IA-generated Joker API route — parse a serialized response.
export type SerializedJoker = {
  id: string;
  name: string;
  description: string;
  cost: number;
  rarity: Joker["rarity"];
  // A string referring to a built-in effect, since we cannot deserialize functions
  // safely from Claude's output.
  effectKind:
    | { kind: "bonusMult"; value: number; whenHandIs?: Joker["id"] extends string ? import("./types").HandType : never }
    | { kind: "bonusMultIfSuit"; suit: Suit; value: number }
    | { kind: "bonusChipsPerSuitCard"; suit: Suit; value: number }
    | { kind: "multMultIfSuit"; suit: Suit; value: number };
};

export function buildEffect(kind: SerializedJoker["effectKind"]): JokerEffect {
  return (ctx: JokerContext, b: ScoreBreakdown) => {
    switch (kind.kind) {
      case "bonusMult":
        b.bonusMult += kind.value;
        break;
      case "bonusMultIfSuit":
        if (containsSuit(ctx, kind.suit)) b.bonusMult += kind.value;
        break;
      case "bonusChipsPerSuitCard":
        b.bonusChips += kind.value * countSuit(ctx, kind.suit);
        break;
      case "multMultIfSuit":
        if (containsSuit(ctx, kind.suit)) b.multMult *= kind.value;
        break;
    }
  };
}
