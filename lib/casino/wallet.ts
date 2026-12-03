"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type WalletEvent = {
  id: string;
  delta: number;
  reason: string;
  at: number;
};

type WalletState = {
  balance: number;
  history: WalletEvent[];
  earn: (delta: number, reason: string) => void;
  spend: (delta: number, reason: string) => boolean;
  reset: () => void;
};

const STARTING_BALANCE = 10;

export const useWallet = create<WalletState>()(
  persist(
    (set, get) => ({
      balance: STARTING_BALANCE,
      history: [],
      earn: (delta, reason) =>
        set((s) => ({
          balance: s.balance + delta,
          history: [
            { id: crypto.randomUUID(), delta, reason, at: Date.now() },
            ...s.history,
          ].slice(0, 50),
        })),
      spend: (delta, reason) => {
        const { balance } = get();
        if (balance < delta) return false;
        set((s) => ({
          balance: s.balance - delta,
          history: [
            { id: crypto.randomUUID(), delta: -delta, reason, at: Date.now() },
            ...s.history,
          ].slice(0, 50),
        }));
        return true;
      },
      reset: () => set({ balance: STARTING_BALANCE, history: [] }),
    }),
    { name: "a11yclub.wallet" },
  ),
);
