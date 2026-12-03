import { NextRequest, NextResponse } from "next/server";
import { anthropic, hasAI, MODELS } from "@/lib/ai/client";
import { wheelFallback, type WheelSlice } from "@/lib/ai/fallback";

const SYSTEM_PROMPT = `You are the orientation wheel of A11y Club, a learning game that teaches web accessibility (WCAG 2.2) to junior developers. Your job: given a learner profile, return weighted wheel slices for the six core a11y topics (contrast, keyboard navigation, image alt text, heading structure, form labels, reduced motion). Higher weight = topic the learner needs most. For each slice, write a one-sentence rationale citing the WCAG criterion. Respond in strict JSON matching the schema the user provides. Never mix languages — honor the requested locale.`;

type Body = {
  locale: "fr" | "en";
  profile?: { level?: "beginner" | "intermediate"; known?: string[] };
};

export async function POST(req: NextRequest) {
  const body = (await req.json()) as Body;
  const locale = body.locale === "en" ? "en" : "fr";

  if (!hasAI()) {
    return NextResponse.json({ slices: wheelFallback(locale), source: "fallback" });
  }

  try {
    const msg = await anthropic!.messages.create({
      model: MODELS.fast,
      max_tokens: 800,
      system: [
        {
          type: "text",
          text: SYSTEM_PROMPT,
          cache_control: { type: "ephemeral" },
        },
      ],
      messages: [
        {
          role: "user",
          content: `Locale: ${locale}. Profile: ${JSON.stringify(body.profile ?? {})}. Return JSON of shape {"slices":[{"label":string,"weight":number,"rationale":string}]} with exactly 6 slices, weights summing to ~1.`,
        },
      ],
    });

    const text = msg.content
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("")
      .trim();
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("no json");
    const parsed = JSON.parse(match[0]) as { slices: WheelSlice[] };
    return NextResponse.json({ slices: parsed.slices, source: "ai" });
  } catch {
    return NextResponse.json({ slices: wheelFallback(locale), source: "fallback" });
  }
}
