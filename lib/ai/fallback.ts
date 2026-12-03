import fallback from "@/data/fallback.json";
import type { Locale } from "@/lib/i18n";

export type WheelSlice = { label: string; weight: number; rationale: string };
export type Card = { title: string; body: string };
export type BluffClaim = { claim: string; truth: boolean; explanation: string; source: string };

export function wheelFallback(locale: Locale): WheelSlice[] {
  return fallback.roue[locale];
}

export function cardsFallback(locale: Locale): Card[] {
  return fallback.cartes[locale];
}

export function bluffFallback(locale: Locale): BluffClaim[] {
  return fallback.bluff[locale];
}
