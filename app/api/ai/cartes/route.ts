import { NextRequest, NextResponse } from "next/server";
import { anthropic, hasAI, MODELS } from "@/lib/ai/client";
import { cardsFallback, type Card } from "@/lib/ai/fallback";

const SYSTEM_PROMPT = `You are the card dealer of A11y Club. For each flipped card, generate one concise a11y teaching: a title (3-5 words) and a body (2-3 sentences, concrete, with a WCAG reference when relevant). Adapt the depth to the learner level the user provides. Respond in strict JSON matching the requested schema. Never mix languages.`;

type Body = {
  locale: "fr" | "en";
  level?: "beginner" | "intermediate";
  topic?: string;
};

export async function POST(req: NextRequest) {
  const body = (await req.json()) as Body;
  const locale = body.locale === "en" ? "en" : "fr";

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
