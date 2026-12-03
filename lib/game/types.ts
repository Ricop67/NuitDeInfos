// Core game types for A11y Club — a Balatro-like roguelike built on WCAG 2.2.
// Four suits map to the four WCAG principles. Ranks map to specific criteria.

export const SUITS = ["perceivable", "operable", "understandable", "robust"] as const;
export type Suit = (typeof SUITS)[number];

export const SUIT_GLYPH: Record<Suit, string> = {
  perceivable: "◆",
  operable: "♣",
  understandable: "♥",
  robust: "♠",
};

export const SUIT_LABEL: Record<Suit, string> = {
  perceivable: "Perceivable",
  operable: "Operable",
  understandable: "Understandable",
  robust: "Robust",
};

export type Rank = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14;
export const RANK_LABEL: Record<Rank, string> = {
  2: "2", 3: "3", 4: "4", 5: "5", 6: "6", 7: "7", 8: "8", 9: "9", 10: "10",
  11: "J", 12: "Q", 13: "K", 14: "A",
};
// Chip value of each rank, Balatro-style (A = 11 chips).
export const RANK_CHIPS: Record<Rank, number> = {
  2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10,
  11: 10, 12: 10, 13: 10, 14: 11,
};

export type WcagCard = {
  id: string;
  suit: Suit;
  rank: Rank;
  code: string;      // e.g. "1.4.3"
  name: string;      // e.g. "Contrast (Minimum)"
};

// Standard poker hand types, named for an a11y audit context.
export type HandType =
  | "high-card"
  | "pair"
  | "two-pair"
  | "three-kind"
  | "straight"
  | "flush"
  | "full-house"
  | "four-kind"
  | "straight-flush";

export const HAND_LABEL: Record<HandType, string> = {
  "high-card":      "Critère isolé",
  "pair":           "Paire — 2 critères same principle",
  "two-pair":       "Double paire",
  "three-kind":     "Brelan — audit ciblé",
  "straight":       "Suite — section complète",
  "flush":          "Couleur — spécialiste du principe",
  "full-house":     "Full — principal + secondaire",
  "four-kind":      "Carré — expert",
  "straight-flush": "Systematic coverage",
};

// Base chips and multipliers (Balatro faithful, rounded).
export const HAND_BASE: Record<HandType, { chips: number; mult: number }> = {
  "high-card":      { chips: 5,   mult: 1  },
  "pair":           { chips: 10,  mult: 2  },
  "two-pair":       { chips: 20,  mult: 2  },
  "three-kind":     { chips: 30,  mult: 3  },
  "straight":       { chips: 30,  mult: 4  },
  "flush":          { chips: 35,  mult: 4  },
  "full-house":     { chips: 40,  mult: 4  },
  "four-kind":      { chips: 60,  mult: 7  },
  "straight-flush": { chips: 100, mult: 8  },
};

// How many cards from the played hand contribute chips (scoring cards).
// For a flush all 5 count; for a pair only the paired cards; etc.
export type ScoredHand = {
  type: HandType;
  playedCards: WcagCard[];   // the 1–5 cards the player played
  scoringCards: WcagCard[];  // the subset that contributes to chips
};
