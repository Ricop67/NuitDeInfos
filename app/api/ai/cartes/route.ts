import { NextRequest, NextResponse } from "next/server";
import { anthropic, hasAI, MODELS } from "@/lib/ai/client";
import {
  cardsFallback,
  auditFlashFallback,
  type Card,
  type AuditRound,
} from "@/lib/ai/fallback";

const SYSTEM_PROMPT = `You are the card dealer of A11y Club. For each flipped card, generate one concise a11y teaching: a title (3-5 words) and a body (2-3 sentences, concrete, with a WCAG reference when relevant). Adapt the depth to the learner level the user provides. Respond in strict JSON matching the requested schema. Never mix languages.`;

const AUDIT_FLASH_SYSTEM = `You are the dealer of Audit Flash, a table of the A11y Club casino.
On each round you generate ONE self-contained UI component and 4 candidate WCAG 2.2 violations: some real, some plausible but false.

STRICT RULES:
- Between 1 and 3 TRUE violations among the 4 (never 0, never 4).
- False cards must be CREDIBLE: a junior dev could fall for them. No absurd decoys.
- The HTML component is self-contained: no JS, no imports, inline CSS only. Max 800 characters.
- The screen-reader description is COMPLETE: a blind user must be able to play from it alone, without seeing the HTML.
- Each violation references a precise WCAG 2.2 criterion (number + name).
- Vary the families: contrast, focus, label, aria, structure, motion, target, error, timing, lang.

Return ONLY this JSON, no prose:
{
  "component": {
    "theme": "contrast|focus|form|aria|structure|motion|target|error|timing|lang",
    "html": "<...>",
    "description_sr": "Complete screen-reader description, including colors, sizes, states and perceived roles."
  },
  "cards": [
    { "wcag": "1.4.3", "label": "Short label", "is_true": true, "odds": 1.4, "explanation": "One sentence shown after resolution." }
  ]
}

ODDS:
- True violation, obvious: 1.2 to 1.6
- True violation, subtle: 2.0 to 3.0
- Credible decoy: 1.8 to 2.5
- Obvious decoy: 1.3 to 1.6`;

type Body = {
  locale: "fr" | "en";
  level?: "beginner" | "intermediate" | "expert";
  topic?: string;
  mode?: "reveal" | "audit-flash";
  avoid_themes?: string[];
  seed?: string;
};

export async function POST(req: NextRequest) {
  const body = (await req.json()) as Body;
  const locale = body.locale === "en" ? "en" : "fr";
  const mode = body.mode ?? "reveal";

  if (mode === "audit-flash") {
    return handleAuditFlash(body, locale);
  }

  return handleReveal(body, locale);
}

async function handleReveal(body: Body, locale: "fr" | "en") {
  if (!hasAI()) {
    return NextResponse.json({ cards: cardsFallback(locale), source: "fallback" });
  }
  try {
    const msg = await anthropic!.messages.create({
      model: MODELS.fast,
      max_tokens: 800,
      system: [
        { type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } },
      ],
      messages: [
        {
          role: "user",
          content: `Locale: ${locale}. Level: ${body.level ?? "beginner"}. Topic focus: ${body.topic ?? "general"}. Return JSON {"cards":[{"title":string,"body":string}]} with 5 cards.`,
        },
      ],
    });
    const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim();
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("no json");
    const parsed = JSON.parse(match[0]) as { cards: Card[] };
    return NextResponse.json({ cards: parsed.cards, source: "ai" });
  } catch {
    return NextResponse.json({ cards: cardsFallback(locale), source: "fallback" });
  }
}

async function handleAuditFlash(body: Body, locale: "fr" | "en") {
  if (!hasAI()) {
    return NextResponse.json({ round: auditFlashFallback(locale, body.seed), source: "fallback" });
  }
  try {
    const avoid = (body.avoid_themes ?? []).join(", ") || "none";
    const msg = await anthropic!.messages.create({
      model: MODELS.fast,
      max_tokens: 1400,
      system: [
        { type: "text", text: AUDIT_FLASH_SYSTEM, cache_control: { type: "ephemeral" } },
      ],
      messages: [
        {
          role: "user",
          content: `Locale: ${locale}. Level: ${body.level ?? "intermediate"}. Avoid themes: ${avoid}. Seed: ${body.seed ?? "none"}. Generate one Audit Flash round now.`,
        },
      ],
    });
    const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim();
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("no json");
    const parsed = JSON.parse(match[0]) as AuditRound;
    if (!isValidRound(parsed)) throw new Error("invalid round");
    return NextResponse.json({ round: parsed, source: "ai" });
  } catch {
    return NextResponse.json({ round: auditFlashFallback(locale, body.seed), source: "fallback" });
  }
}

function isValidRound(r: unknown): r is AuditRound {
  if (!r || typeof r !== "object") return false;
  const round = r as AuditRound;
  if (!round.component || !round.component.html || !round.component.description_sr) return false;
  if (!Array.isArray(round.cards) || round.cards.length !== 4) return false;
  const trueCount = round.cards.filter((c) => c?.is_true === true).length;
  if (trueCount < 1 || trueCount > 3) return false;
  return round.cards.every(
    (c) => typeof c.wcag === "string" && typeof c.label === "string" && typeof c.odds === "number",
  );
}
