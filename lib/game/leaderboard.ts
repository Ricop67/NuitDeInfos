"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type LeaderboardEntry = {
  id: string;
  score: number;
  ante: number;
  blindsBeaten: number;
  jokersCollected: number;
  outcome: "defeat" | "victory";
  at: number;
};

type Store = {
  entries: LeaderboardEntry[];
  record: (e: Omit<LeaderboardEntry, "id" | "at">) => void;
  clear: () => void;
};

export const useLeaderboard = create<Store>()(
  persist(
    (set) => ({
      entries: [],
      record: (e) =>
        set((s) => {
          const entry: LeaderboardEntry = {
            ...e,
            id: crypto.randomUUID(),
            at: Date.now(),
          };
          const next = [...s.entries, entry]
            .sort((a, b) => b.score - a.score)
            .slice(0, 50);
          return { entries: next };
        }),
      clear: () => set({ entries: [] }),
    }),
    { name: "a11yclub.leaderboard" },
  ),
);
