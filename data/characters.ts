// Character sheets for the Audit Flash table.
// Each sprite is 16x16, one character per pixel. The PixelPortrait
// component renders them as crisp SVG.
//
// Palette conventions:
//   . empty · k hair/suit dark · s skin · h skin shadow · w shirt
//   p pink accent · r deep red · e eye · g grey tones · l pale grey · R red eye
//
// Personas drive the Haiku prompt in /api/ai/croupier. Catchphrases are the
// FR/EN fallback when the API is down.

import type { SpriteSheet } from "@/components/casino/characters/PixelPortrait";

export type Phase = "greet" | "deal" | "reveal" | "win" | "lose" | "fold";

export type Character = {
  id: string;
  name: { fr: string; en: string };
  title: { fr: string; en: string };
  kind: "croupier" | "boss";
  sheet: SpriteSheet;
  persona: string; // injected into the Haiku system prompt
  catchphrases: Record<Phase, { fr: string[]; en: string[] }>;
};

const SIMONE_PALETTE: Record<string, string> = {
  k: "#0b0712",
  s: "#f0d4b2",
  h: "#c99977",
  w: "#f3eefa",
  p: "#ef1c4f",
  r: "#8b1a33",
  e: "#1c1330",
};

const SIMONE_SPRITE = `
................
.....kkkkkk.....
....ksssssssk...
...kssssssssk...
..ksssssssssk...
..kskkkkkkksk...
..ksseseesessk..
..kssssssssss...
..kssshhhhssk...
..ksspppppssk...
..kkssssssskk...
...kwwwwwwwk....
..kwwpppppwwk...
.kwwwpppppwwwk..
.kwwwwwwwwwwwk..
.kkwwwwwwwwwkk..
`;

const DALTONIEN_PALETTE: Record<string, string> = {
  k: "#0b0712",
  g: "#5e5e68",
  d: "#2a2a30",
  l: "#9d9da5",
  R: "#ef1c4f",
  w: "#b8b8c0",
};

const DALTONIEN_SPRITE = `
................
...kkkkkkkkkk...
..kggggggggggk..
.kgglllllllggk..
.kglllllllllgk..
.kglldddddllgk..
.kgldRldldRlgk..
.kglllddldlllk..
.kgllllllllgkk..
.kgldddddddlgk..
.kgglllllllgk...
..kkgggggggkk...
..kwwwwwwwwwk...
.kwwwddddwwwwk..
.kwwdddddddwwk..
.kkwwwwwwwwwkk..
`;

export const SIMONE: Character = {
  id: "simone",
  name: { fr: "Simone", en: "Simone" },
  title: { fr: "La Croupière", en: "The Dealer" },
  kind: "croupier",
  sheet: { sprite: SIMONE_SPRITE, palette: SIMONE_PALETTE, width: 16, height: 16 },
  persona: `You are Simone, the dealer of the A11y Club casino. Twenty years at the Baden-Baden, now at Strasbourg. You speak in short, dry, elegant sentences — one line maximum. You respect the player but you have seen everything. You never mention yourself in the third person. You never use emoji. You teach WCAG through the metaphor of odds, never lecturing. You switch between familiar and formal depending on the player's streak.`,
  catchphrases: {
    greet: {
      fr: ["Placez votre mise.", "La table est ouverte.", "Prenons votre temps."],
      en: ["Place your bet.", "Table's open.", "Take your time."],
    },
    deal: {
      fr: ["Observez bien.", "Trois secondes. Pas une de plus.", "Soyez attentif, le composant ment parfois."],
      en: ["Watch closely.", "Three seconds. Not one more.", "Careful — the component sometimes lies."],
    },
    reveal: {
      fr: ["À vous.", "Les cartes sont à vous.", "Quatre pistes. Combien en voyez-vous ?"],
      en: ["Your turn.", "Cards are yours.", "Four leads. How many do you see?"],
    },
    win: {
      fr: ["Joli pari.", "Vous avez l'œil.", "La maison perd, pour une fois."],
      en: ["Nicely played.", "You have the eye.", "The house loses, for once."],
    },
    lose: {
      fr: ["Le piège a tenu.", "Un leurre passe, ça arrive.", "On se refait au prochain tour."],
      en: ["The trap held.", "A decoy slipped through — it happens.", "Next round, we try again."],
    },
    fold: {
      fr: ["Sage.", "Un bon joueur sait partir.", "Moitié récupérée. On continue."],
      en: ["Wise.", "A good player knows when to leave.", "Half back. We continue."],
    },
  },
};

export const DALTONIEN: Character = {
  id: "daltonien",
  name: { fr: "Le Daltonien", en: "The Colorblind" },
  title: { fr: "Boss · Contraste", en: "Boss · Contrast" },
  kind: "boss",
  sheet: {
    sprite: DALTONIEN_SPRITE,
    palette: DALTONIEN_PALETTE,
    width: 16,
    height: 16,
  },
  persona: `You are the Colorblind, the first boss of the A11y Club casino. You only see shades of grey. You are condescending, cryptic, you taunt the player about contrast ratios and color-only information. You speak in one short, menacing line. No emoji. You are the ghost of every 2.1:1 contrast ratio that ever shipped.`,
  catchphrases: {
    greet: {
      fr: ["Je ne vois que du gris. Toi aussi, bientôt.", "Mise. Si tu oses."],
      en: ["I see only grey. Soon, so will you.", "Bet. If you dare."],
    },
    deal: {
      fr: ["Regarde bien les couleurs. Elles mentent toutes.", "Trois secondes de visibilité. Pour certains, rien."],
      en: ["Watch the colors. They all lie.", "Three seconds of visibility. For some, none at all."],
    },
    reveal: {
      fr: ["Choisis. Mais tu ne sauras jamais ce qu'un daltonien voit.", "Lis les cotes. Si tu les distingues."],
      en: ["Choose. But you'll never know what a colorblind sees.", "Read the odds. If you can tell them apart."],
    },
    win: {
      fr: ["Chance. Pas talent.", "Tu gagnes un tour. Je gagne la nuit."],
      en: ["Luck. Not skill.", "You win a round. I win the night."],
    },
    lose: {
      fr: ["Évidemment.", "Le contraste t'a eu. Encore.", "Ratio insuffisant. Partout, toujours."],
      en: ["Obviously.", "Contrast got you. Again.", "Insufficient ratio. Everywhere, always."],
    },
    fold: {
      fr: ["Lâche.", "Prudent. Je l'aurais fait aussi.", "Reviens quand tu sauras voir."],
      en: ["Coward.", "Prudent. I would have too.", "Come back when you learn to see."],
    },
  },
};

export const CHARACTERS: Record<string, Character> = {
  simone: SIMONE,
  daltonien: DALTONIEN,
};

export function pickCharacterForRound(roundNumber: number): Character {
  // Every 5th round the Daltonien takes over.
  if (roundNumber > 0 && roundNumber % 5 === 0) return DALTONIEN;
  return SIMONE;
}

export function catchphrase(char: Character, phase: Phase, locale: "fr" | "en"): string {
  const list = char.catchphrases[phase][locale];
  return list[Math.floor(Math.random() * list.length)] ?? "";
}
