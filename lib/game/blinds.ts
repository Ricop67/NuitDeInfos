// Blinds — the three gates of each ante. The Boss Blind carries a WCAG twist
// that debuffs part of the deck, so each run plays differently.
import type { HandType, Suit, WcagCard } from "./types";
import type { JokerEffect } from "./scoring";

export type BlindKind = "small" | "big" | "boss";

export type BossTwist = {
  id: string;
  name: string;        // short display name
  flavor: string;      // one sentence, keep legible
  teaching: string;    // the WCAG lesson the twist encodes
  // Static, safe twist types — none require arbitrary code execution.
  twist:
    | { kind: "debuff-suit"; suit: Suit }                     // cards of suit give 0 chips
    | { kind: "debuff-hand"; hand: HandType }                 // that hand type scores 0
    | { kind: "half-mult" }                                   // all mult halved
    | { kind: "no-face-cards" }                               // J/Q/K/A score 0 chips
    | { kind: "min-hand-size"; size: number };                // must play at least N cards
};

export type Blind = {
  kind: BlindKind;
  target: number;
  reward: number;      // jetons / money at the end
  name: string;
  flavor: string;
  twist?: BossTwist;
};

// Fallback twists if the API is unavailable.
export const FALLBACK_BOSS_TWISTS: BossTwist[] = [
  {
    id: "the-opaque",
    name: "The Opaque",
    flavor: "L'app masque son HTML sémantique — les cartes Robust donnent 0 chip.",
    teaching: "Sans structure sémantique (role, label, heading), les lecteurs d'écran sont aveugles. Critère 4.1.2.",
    twist: { kind: "debuff-suit", suit: "robust" },
  },
  {
    id: "the-colorblind",
    name: "The Colorblind",
    flavor: "Les critères Perceivable sont désactivés — l'information passe uniquement par la couleur.",
    teaching: "WCAG 1.4.1 : la couleur ne doit jamais être le seul moyen de distinguer une information.",
    twist: { kind: "debuff-suit", suit: "perceivable" },
  },
  {
    id: "the-mouse-only",
    name: "The Mouse-Only",
    flavor: "Les critères Operable (clavier, focus) sont désactivés — l'app ne répond qu'à la souris.",
    teaching: "WCAG 2.1.1 : toute fonctionnalité doit être accessible au clavier.",
    twist: { kind: "debuff-suit", suit: "operable" },
  },
  {
    id: "the-tiny",
    name: "The Tiny",
    flavor: "Les cartes figures (J/Q/K/A) donnent 0 chip — cibles de clic minuscules.",
    teaching: "WCAG 2.5.8 : taille minimale des cibles 24×24 CSS pixels.",
    twist: { kind: "no-face-cards" },
  },
  {
    id: "the-dark-pattern",
    name: "The Dark Pattern",
    flavor: "Paires et Brelans scorent 0 — l'UX force à sur-cliquer.",
    teaching: "Les dark patterns forcent la main de l'utilisateur. Un pattern bien designé n'exige pas de redondance punitive.",
    twist: { kind: "debuff-hand", hand: "pair" },
  },
  {
    id: "the-rush",
    name: "The Rush",
    flavor: "Tous les Mult sont divisés par 2 — timers agressifs.",
    teaching: "WCAG 2.2.1 : l'utilisateur doit pouvoir ajuster ou désactiver les délais.",
    twist: { kind: "half-mult" },
  },
];

export function pickFallbackTwist(seed: number): BossTwist {
  return FALLBACK_BOSS_TWISTS[seed % FALLBACK_BOSS_TWISTS.length];
}

// Create the three blinds for an ante — target scales with ante number.
export function anteBlinds(ante: number, boss: BossTwist): Blind[] {
  // Balatro-like scaling, gentler so a MVP run reaches ante 3-4 in a session.
  const baseTarget = 100 + ante * 150;
  return [
    {
      kind: "small",
      name: "Small Blind",
      flavor: "Audit d'une landing page vitrine.",
      target: baseTarget,
      reward: 3,
    },
    {
      kind: "big",
      name: "Big Blind",
      flavor: "Audit d'un formulaire de checkout.",
      target: Math.round(baseTarget * 1.5),
      reward: 4,
    },
    {
      kind: "boss",
      name: `Boss Blind — ${boss.name}`,
      flavor: boss.flavor,
      target: Math.round(baseTarget * 2),
      reward: 5,
      twist: boss,
    },
  ];
}

// Convert a Boss twist into a set of JokerEffects that apply during scoring.
export function twistEffects(twist: BossTwist | undefined): JokerEffect[] {
  if (!twist) return [];
  const eff: JokerEffect[] = [];
  if (twist.twist.kind === "debuff-suit") {
    const suit = twist.twist.suit;
    eff.push((ctx, b) => {
      const debuffed = ctx.cards.filter((c) => c.suit === suit);
      // Each debuffed card's base-rank chips are subtracted from cardChips.
      for (const c of debuffed) {
        b.bonusChips -= Math.min(c.rank === 14 ? 11 : c.rank, 10);
      }
    });
  }
  if (twist.twist.kind === "debuff-hand") {
    const hand = twist.twist.hand;
    eff.push((_, b) => {
      // zero scoring — cleanest implementation: zero mult and chips.
      if ((b as unknown as { type: typeof hand }).type === hand) {
        b.bonusMult -= b.baseMult;      // collapse to base 0
        b.bonusChips -= b.baseChips;
      }
    });
  }
  if (twist.twist.kind === "half-mult") {
    eff.push((_, b) => { b.multMult *= 0.5; });
  }
  if (twist.twist.kind === "no-face-cards") {
    eff.push((ctx, b) => {
      for (const c of ctx.cards) {
        if (c.rank >= 11) b.bonusChips -= (c.rank === 14 ? 11 : 10);
      }
    });
  }
  // min-hand-size is enforced at UI layer, not scoring.
  return eff;
}

export function minHandSize(twist?: BossTwist): number {
  if (twist?.twist.kind === "min-hand-size") return twist.twist.size;
  return 1;
}
