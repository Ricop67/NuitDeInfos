// /api/ai/croupier — one-line in-character line for the current Audit Flash
// phase. Haiku, prompt-cached persona, strict fallback to catchphrases.
import { NextRequest, NextResponse } from "next/server";
import { anthropic, hasAI, MODELS } from "@/lib/ai/client";
import { CHARACTERS, catchphrase, type Phase } from "@/data/characters";

const VALID_PHASES: Phase[] = ["greet", "deal", "reveal", "win", "lose", "fold"];

const BASE_SYSTEM = `You voice a character of the A11y Club casino. You ALWAYS return a single line of dialogue, 12 words or less, in the requested locale, no quotes, no emoji, no self-narration. You teach WCAG only through the metaphor of odds, bets and tells — never lecture. If the phase is "lose" or "fold", stay respectful, never cruel to real a11y issues (color-blind users, screen-reader users, etc.). Return plain text only, no JSON.`;

type Body = {
  characterId?: string;
  phase?: Phase;
  locale?: "fr" | "en";
  context?: {
    round?: number;
    streak?: number;
    stake?: number;
    payout?: number;
    picked?: number;
    correct?: number;
  };
};

export async function POST(req: NextRequest) {
  const body = (await req.json()) as Body;
  const locale = body.locale === "en" ? "en" : "fr";
  const characterId = body.characterId && CHARACTERS[body.characterId] ? body.characterId : "simone";
  const phase: Phase = body.phase && VALID_PHASES.includes(body.phase) ? body.phase : "greet";
  const character = CHARACTERS[characterId];

  if (!hasAI()) {
    return NextResponse.json({ line: catchphrase(character, phase, locale), source: "fallback" });
  }

  try {
    const ctx = body.context ?? {};
    const ctxLine = [
      `round=${ctx.round ?? "?"}`,
      `streak=${ctx.streak ?? 0}`,
      `stake=${ctx.stake ?? "?"}`,
      typeof ctx.payout === "number" ? `payout=${ctx.payout}` : "",
      typeof ctx.picked === "number" ? `picked=${ctx.picked}` : "",
      typeof ctx.correct === "number" ? `correct=${ctx.correct}` : "",
    ]
      .filter(Boolean)
      .join(" · ");

    const msg = await anthropic!.messages.create({
      model: MODELS.fast,
      max_tokens: 60,
      system: [
        { type: "text", text: BASE_SYSTEM, cache_control: { type: "ephemeral" } },
        { type: "text", text: character.persona, cache_control: { type: "ephemeral" } },
      ],
      messages: [
        {
          role: "user",
          content: `Locale: ${locale}. Phase: ${phase}. Context: ${ctxLine}. One line in character.`,
        },
      ],
    });
    const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim();
    const line = cleanLine(text) || catchphrase(character, phase, locale);
    return NextResponse.json({ line, source: "ai" });
  } catch {
    return NextResponse.json({ line: catchphrase(character, phase, locale), source: "fallback" });
  }
}

function cleanLine(raw: string): string {
  const first = raw.split(/\r?\n/).find((l) => l.trim().length > 0) ?? "";
  return first
    .replace(/^["«»'`]+|["«»'`]+$/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
}
