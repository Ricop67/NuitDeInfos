// The WCAG deck — 52 cards, 13 per principle, each one tied to a real WCAG
// criterion the player will actually learn about by playing it.
import type { Rank, Suit, WcagCard } from "./types";

type Entry = { rank: Rank; code: string; name: string };

const PERCEIVABLE: Entry[] = [
  { rank: 2,  code: "1.4.3",  name: "Contrast minimum" },
  { rank: 3,  code: "1.1.1",  name: "Non-text content" },
  { rank: 4,  code: "1.3.1",  name: "Info and relationships" },
  { rank: 5,  code: "1.4.11", name: "Non-text contrast" },
  { rank: 6,  code: "1.4.4",  name: "Resize text" },
  { rank: 7,  code: "1.4.10", name: "Reflow" },
  { rank: 8,  code: "1.2.2",  name: "Captions (prerecorded)" },
  { rank: 9,  code: "1.3.3",  name: "Sensory characteristics" },
  { rank: 10, code: "1.4.1",  name: "Use of color" },
  { rank: 11, code: "1.4.12", name: "Text spacing" },
  { rank: 12, code: "1.3.5",  name: "Identify input purpose" },
  { rank: 13, code: "1.4.6",  name: "Contrast enhanced" },
  { rank: 14, code: "1.4.13", name: "Content on hover or focus" },
];

const OPERABLE: Entry[] = [
  { rank: 2,  code: "2.1.1",  name: "Keyboard" },
  { rank: 3,  code: "2.4.7",  name: "Focus visible" },
  { rank: 4,  code: "2.4.3",  name: "Focus order" },
  { rank: 5,  code: "2.4.1",  name: "Bypass blocks" },
  { rank: 6,  code: "2.4.4",  name: "Link purpose" },
  { rank: 7,  code: "2.1.2",  name: "No keyboard trap" },
  { rank: 8,  code: "2.5.3",  name: "Label in name" },
  { rank: 9,  code: "2.5.5",  name: "Target size" },
  { rank: 10, code: "2.2.1",  name: "Timing adjustable" },
  { rank: 11, code: "2.3.3",  name: "Animation on interaction" },
  { rank: 12, code: "2.4.11", name: "Focus not obscured" },
  { rank: 13, code: "2.5.8",  name: "Target size minimum" },
  { rank: 14, code: "2.4.6",  name: "Headings and labels" },
];

const UNDERSTANDABLE: Entry[] = [
  { rank: 2,  code: "3.3.2",  name: "Labels or instructions" },
  { rank: 3,  code: "3.1.1",  name: "Language of page" },
  { rank: 4,  code: "3.2.1",  name: "On focus" },
  { rank: 5,  code: "3.2.2",  name: "On input" },
  { rank: 6,  code: "3.3.1",  name: "Error identification" },
  { rank: 7,  code: "3.3.3",  name: "Error suggestion" },
  { rank: 8,  code: "3.1.2",  name: "Language of parts" },
  { rank: 9,  code: "3.2.3",  name: "Consistent navigation" },
  { rank: 10, code: "3.2.4",  name: "Consistent identification" },
  { rank: 11, code: "3.3.4",  name: "Error prevention (legal)" },
  { rank: 12, code: "3.3.7",  name: "Redundant entry" },
  { rank: 13, code: "3.3.8",  name: "Accessible authentication" },
  { rank: 14, code: "3.1.5",  name: "Reading level" },
];

const ROBUST: Entry[] = [
  { rank: 2,  code: "4.1.2",  name: "Name, role, value" },
  { rank: 3,  code: "4.1.3",  name: "Status messages" },
  { rank: 4,  code: "4.1.1",  name: "Parsing" },
  { rank: 5,  code: "1.3.2",  name: "Meaningful sequence" },
  { rank: 6,  code: "2.4.2",  name: "Page titled" },
  { rank: 7,  code: "2.4.10", name: "Section headings" },
  { rank: 8,  code: "1.3.4",  name: "Orientation" },
  { rank: 9,  code: "2.4.5",  name: "Multiple ways" },
  { rank: 10, code: "2.5.1",  name: "Pointer gestures" },
  { rank: 11, code: "2.5.2",  name: "Pointer cancellation" },
  { rank: 12, code: "1.3.6",  name: "Identify purpose" },
  { rank: 13, code: "2.1.4",  name: "Character key shortcuts" },
  { rank: 14, code: "2.4.13", name: "Focus appearance" },
];

const SUIT_ENTRIES: Record<Suit, Entry[]> = {
  perceivable: PERCEIVABLE,
  operable: OPERABLE,
  understandable: UNDERSTANDABLE,
  robust: ROBUST,
};

export function buildDeck(): WcagCard[] {
  const out: WcagCard[] = [];
  (Object.keys(SUIT_ENTRIES) as Suit[]).forEach((suit) => {
    SUIT_ENTRIES[suit].forEach((e) => {
      out.push({ id: `${suit}-${e.rank}`, suit, rank: e.rank, code: e.code, name: e.name });
    });
  });
  return out;
}

// Fisher–Yates shuffle.
export function shuffle<T>(xs: T[], rng: () => number = Math.random): T[] {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
