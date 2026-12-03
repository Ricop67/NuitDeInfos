import { NextRequest, NextResponse } from "next/server";
import { anthropic, hasAI, MODELS } from "@/lib/ai/client";
import { bluffFallback, type BluffClaim } from "@/lib/ai/fallback";

const SYSTEM_PROMPT = `You are the croupier of A11y Club's Bluff Table. You announce a claim about web accessibility, truthfully labeled true or false, then explain why in one paragraph citing the exact WCAG criterion. Pick claims that are commonly misunderstood by junior developers. Respond in strict JSON matching the requested schema. Never mix languages.`;

type Body = {
  locale: "fr" | "en";
  level?: "beginner" | "intermediate";
};

export async function POST(req: NextRequest) {
  const body = (await req.json()) as Body;
  const locale = body.locale === "en" ? "en" : "fr";

  if (!hasAI()) {
    return NextResponse.json({ claims: bluffFallback(locale), source: "fallback" });
  }

  try {
    const msg = await anthropic!.messages.create({
      model: MODELS.reasoning,
      max_tokens: 1200,
      system: [
        { type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } },
      ],
      messages: [
        {
          role: "user",
          content: `Locale: ${locale}. Level: ${body.level ?? "beginner"}. Return JSON {"claims":[{"claim":string,"truth":boolean,"explanation":string,"source":string}]} with 4 claims. Mix truths and falsehoods.`,
        },
      ],
    });
    const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim();
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("no json");
    const parsed = JSON.parse(match[0]) as { claims: BluffClaim[] };
    return NextResponse.json({ claims: parsed.claims, source: "ai" });
  } catch {
    return NextResponse.json({ claims: bluffFallback(locale), source: "fallback" });
  }
}
