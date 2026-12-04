import fallback from "@/data/fallback.json";
import type { Locale } from "@/lib/i18n";

export type WheelSlice = { label: string; weight: number; rationale: string };
export type Card = { title: string; body: string };
export type BluffClaim = { claim: string; truth: boolean; explanation: string; source: string };

export type AuditCard = {
  wcag: string;
  label: string;
  is_true: boolean;
  odds: number;
  explanation: string;
};

export type AuditRound = {
  component: {
    theme: string;
    html: string;
    description_sr: string;
  };
  cards: AuditCard[];
};

export function wheelFallback(locale: Locale): WheelSlice[] {
  return fallback.roue[locale];
}

export function cardsFallback(locale: Locale): Card[] {
  return fallback.cartes[locale];
}

export function bluffFallback(locale: Locale): BluffClaim[] {
  return fallback.bluff[locale];
}

export function auditFlashFallback(locale: Locale, seed?: string): AuditRound {
  const rounds = (fallback as unknown as { auditFlash: Record<Locale, AuditRound[]> }).auditFlash[locale];
  if (!rounds || rounds.length === 0) {
    throw new Error("No audit-flash fallback rounds available for locale " + locale);
  }
  const idx = seed ? hashSeed(seed) % rounds.length : Math.floor(Math.random() * rounds.length);
  return rounds[idx];
}

function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = (h * 16777619) >>> 0;
  }
  return h;
}
