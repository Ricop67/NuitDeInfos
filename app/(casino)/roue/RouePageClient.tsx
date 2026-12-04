"use client";

import { Wheel } from "@/components/casino/Wheel";

// The Roue reads the play stats itself; no ProfileGate needed. Honest
// personalisation beats a questionnaire that nobody fills in.
export function RouePageClient() {
  return <Wheel />;
}
