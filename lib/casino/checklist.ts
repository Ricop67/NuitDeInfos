"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Card } from "@/lib/ai/fallback";

type ChecklistState = {
  items: Card[];
  add: (card: Card) => void;
  remove: (title: string) => void;
  clear: () => void;
};

export const useChecklist = create<ChecklistState>()(
  persist(
    (set) => ({
      items: [],
      add: (card) =>
        set((s) => (s.items.some((i) => i.title === card.title) ? s : { items: [...s.items, card] })),
      remove: (title) => set((s) => ({ items: s.items.filter((i) => i.title !== title) })),
      clear: () => set({ items: [] }),
    }),
    { name: "a11yclub.checklist" },
  ),
);

export function checklistToMarkdown(items: Card[]): string {
  const lines: string[] = [
    "# A11y Club — ma checklist d'accessibilité",
    "",
    "> Générée par A11y Club (Nuit de l'Info 2026, défi CGI). Aucune valeur monétaire, juste une mémo.",
    "",
    "## À appliquer sur mon prochain projet",
    "",
  ];
  for (const it of items) {
    lines.push(`### ${it.title}`);
    lines.push("");
    lines.push(it.body);
    lines.push("");
  }
  if (items.length === 0) {
    lines.push("_Aucune carte ramassée. Ouvrez la table T·02 Cartes pour en ajouter._");
  }
  return lines.join("\n");
}
