"use client";

// Learning stats — the honest substrate for the "Roue de visite" wheel.
// Every mistake at Bluff or Audit Flash, and every WCAG family the player
// never touches at the Salon, is counted here. The Roue reads this and
// asks the IA to weight the topics accordingly. This is what makes the
// personalisation real instead of "sur la base de votre profil" marketing.
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Topic =
  | "contrast"      // WCAG 1.4.x
  | "keyboard"      // WCAG 2.1.x / 2.4.x
  | "alt"           // WCAG 1.1.1
  | "headings"      // WCAG 1.3.x / 2.4.x
  | "forms"         // WCAG 3.3.x / 1.3.1
  | "motion";       // WCAG 2.3.x

export const ALL_TOPICS: Topic[] = ["contrast", "keyboard", "alt", "headings", "forms", "motion"];

export const TOPIC_LABEL: Record<Topic, { fr: string; en: string }> = {
  contrast: { fr: "Contrastes", en: "Contrast" },
  keyboard: { fr: "Navigation clavier", en: "Keyboard" },
  alt: { fr: "Alt des images", en: "Image alt" },
  headings: { fr: "Hiérarchie des titres", en: "Headings" },
  forms: { fr: "Labels de formulaire", en: "Form labels" },
  motion: { fr: "Reduced motion", en: "Reduced motion" },
};

// Map a WCAG reference string like "WCAG 1.4.3 Contrast (Minimum)" to a topic.
export function topicFromWCAG(ref: string | undefined | null): Topic | null {
  if (!ref) return null;
  const m = ref.match(/(\d+)\.(\d+)/);
  if (!m) return null;
  const major = m[1];
  const minor = m[2];
  const key = `${major}.${minor}`;
  if (major === "1" && minor === "1") return "alt";
  if (major === "1" && minor === "3") return "headings";
  if (major === "1" && minor === "4") return "contrast";
  if (major === "2" && minor === "1") return "keyboard";
  if (major === "2" && minor === "3") return "motion";
  if (major === "2" && minor === "4") return "keyboard";
  if (major === "3" && (minor === "2" || minor === "3")) return "forms";
  if (key === "4.1") return null;
  return null;
}

type StatsState = {
  errors: Record<Topic, number>;
  seen: Record<Topic, number>;
  recordError: (topic: Topic) => void;
  recordSeen: (topic: Topic) => void;
  reset: () => void;
};

const initial = (): Record<Topic, number> =>
  Object.fromEntries(ALL_TOPICS.map((t) => [t, 0])) as Record<Topic, number>;

export const useStats = create<StatsState>()(
  persist(
    (set) => ({
      errors: initial(),
      seen: initial(),
      recordError: (topic) =>
        set((s) => ({ errors: { ...s.errors, [topic]: s.errors[topic] + 1 } })),
      recordSeen: (topic) =>
        set((s) => ({ seen: { ...s.seen, [topic]: s.seen[topic] + 1 } })),
      reset: () => set({ errors: initial(), seen: initial() }),
    }),
    { name: "a11yclub.stats" },
  ),
);

// Shape the stats into a compact payload the IA can read directly.
export function statsPayload(state: Pick<StatsState, "errors" | "seen">) {
  const weak = ALL_TOPICS.filter((t) => state.errors[t] >= 1).map((t) => ({
    topic: t,
    errors: state.errors[t],
  }));
  const neglected = ALL_TOPICS.filter((t) => state.seen[t] === 0);
  return { weak, neglected };
}
