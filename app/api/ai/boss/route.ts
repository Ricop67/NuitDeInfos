// Boss Blind generator — returns a WCAG-themed twist for the run's Boss.
// Falls back to the canned list on API error so the game is always playable.
import { NextRequest, NextResponse } from "next/server";
import { anthropic, hasAI, MODELS } from "@/lib/ai/client";
import { FALLBACK_BOSS_TWISTS, type BossTwist } from "@/lib/game/blinds";

const SYSTEM_PROMPT = `You are the Boss Blind designer for A11y Club, a Balatro-like roguelike that teaches WCAG 2.2. Each Boss Blind encodes a real accessibility failure as a scoring debuff. Your output MUST follow the given JSON schema exactly, using only one of the allowed twist kinds:
- debuff-suit: zero out cards from a suit (perceivable|operable|understandable|robust)
- debuff-hand: zero out a poker hand type (pair|two-pair|three-kind|straight|flush|full-house)
- half-mult: halve the final multiplier
- no-face-cards: J/Q/K/A give 0 chips
- min-hand-size: the player must play N cards (2..5)
The 'teaching' field is the one lesson the twist encodes, citing the WCAG criterion.`;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({} as { count?: number }));
  const count = Math.min(Math.max((body as { count?: number }).count ?? 1, 1), 3);

  if (!hasAI()) {
    return NextResponse.json({
      twists: FALLBACK_BOSS_TWISTS.slice(0, count),
      source: "fallback",
    });
  }

  try {
    const msg = await anthropic!.messages.create({
      model: MODELS.reasoning,
      max_tokens: 900,
      system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages: [
        {
          role: "user",
          content: `Return JSON {"twists":[${count} objects]} where each object has {id (kebab), name (2-3 words), flavor (one FR sentence), teaching (one FR sentence with WCAG number), twist: one of the allowed kinds above}.`,
        },
      ],
    });
    const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim();
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("no json");
    const parsed = JSON.parse(match[0]) as { twists: BossTwist[] };
    return NextResponse.json({ twists: parsed.twists, source: "ai" });
  } catch {
    return NextResponse.json({ twists: FALLBACK_BOSS_TWISTS.slice(0, count), source: "fallback" });
  }
}
