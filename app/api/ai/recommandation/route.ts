// /api/ai/recommandation — returns a prioritised list of 3 WCAG topics
// the learner should tackle next, based on their recorded mistakes and the
// topics they never touched. Haiku for latency; strict JSON out; fallback
// is deterministic from the same payload so the UI never shows an empty state.
import { NextRequest, NextResponse } from "next/server";
import { anthropic, hasAI, MODELS } from "@/lib/ai/client";

const TOPIC_META: Record<
  string,
  { fr: string; en: string; wcag: string; href: string; actionFr: string; actionEn: string }
> = {
  contrast: {
    fr: "Contrastes",
    en: "Contrast",
    wcag: "WCAG 1.4.3",
    href: "/bluff",
    actionFr: "Jouer 3 claims sur les contrastes",
    actionEn: "Play 3 claims on contrast",
  },
  keyboard: {
    fr: "Navigation clavier",
    en: "Keyboard navigation",
    wcag: "WCAG 2.1.1 / 2.4.7",
    href: "/cartes?mode=flash",
    actionFr: "Audit Flash — repérer les pièges clavier",
    actionEn: "Audit Flash — spot keyboard traps",
  },
  alt: {
    fr: "Alt des images",
    en: "Image alt text",
    wcag: "WCAG 1.1.1",
    href: "/cartes",
    actionFr: "Réviser les cartes « Alt »",
    actionEn: "Review the « Alt » cards",
  },
  headings: {
    fr: "Hiérarchie des titres",
    en: "Heading structure",
    wcag: "WCAG 1.3.1",
    href: "/cartes",
    actionFr: "Réviser les cartes « Titres »",
    actionEn: "Review the « Headings » cards",
  },
  forms: {
    fr: "Labels de formulaire",
    en: "Form labels",
    wcag: "WCAG 3.3.2",
    href: "/bluff",
    actionFr: "Jouer 3 claims sur les formulaires",
    actionEn: "Play 3 claims on forms",
  },
  motion: {
    fr: "Reduced motion",
    en: "Reduced motion",
    wcag: "WCAG 2.3.3",
    href: "/cartes",
    actionFr: "Réviser la carte « Reduced motion »",
    actionEn: "Review the « Reduced motion » card",
  },
};

export type Recommendation = {
  topic: string;
  label: string;
  wcag: string;
  why: string;
  action: string;
  href: string;
};

const SYSTEM_PROMPT = `You are the A11y Club coach. Given the learner's recorded mistakes and neglected topics, return the 3 most useful WCAG topics to study next. Rank by learning impact: prioritise topics with recorded mistakes, then neglected ones. The response MUST be strict JSON matching {"recommendations":[{"topic":string,"why":string}]} with exactly 3 entries, where "topic" is one of: contrast, keyboard, alt, headings, forms, motion. "why" is a single sentence in the requested locale that cites the learner's data (ex: "You missed 2 claims on contrast at the bluff table"). Do not repeat a topic. Never recommend a topic not in the allowed list.`;

type Body = {
  locale?: "fr" | "en";
  stats?: {
    weak?: { topic: string; errors: number }[];
    neglected?: string[];
  };
};

function fallback(locale: "fr" | "en", body: Body): { recommendations: Recommendation[] } {
  const weak = body.stats?.weak ?? [];
  const neglected = body.stats?.neglected ?? [];
  const seen = new Set<string>();
  const ordered: string[] = [];
  // 1. errors first, highest count first.
  weak.sort((a, b) => b.errors - a.errors).forEach((w) => {
    if (TOPIC_META[w.topic] && !seen.has(w.topic)) {
      ordered.push(w.topic);
      seen.add(w.topic);
    }
  });
  // 2. neglected next.
  neglected.forEach((t) => {
    if (TOPIC_META[t] && !seen.has(t)) {
      ordered.push(t);
      seen.add(t);
    }
  });
  // 3. pad with defaults.
  ["contrast", "keyboard", "forms"].forEach((t) => {
    if (!seen.has(t)) {
      ordered.push(t);
      seen.add(t);
    }
  });
  const top3 = ordered.slice(0, 3);
  return {
    recommendations: top3.map((topic) => {
      const meta = TOPIC_META[topic];
      const w = weak.find((x) => x.topic === topic);
      const neg = neglected.includes(topic);
      const why = w
        ? locale === "en"
          ? `You made ${w.errors} mistake${w.errors > 1 ? "s" : ""} on ${meta.en}.`
          : `${w.errors} erreur${w.errors > 1 ? "s" : ""} sur ${meta.fr}.`
        : neg
        ? locale === "en"
          ? `You never practiced ${meta.en}.`
          : `Vous n'avez jamais abordé ${meta.fr}.`
        : locale === "en"
        ? `A high-impact baseline for day-one accessibility.`
        : `Base critique en accessibilité.`;
      return {
        topic,
        label: locale === "en" ? meta.en : meta.fr,
        wcag: meta.wcag,
        why,
        action: locale === "en" ? meta.actionEn : meta.actionFr,
        href: meta.href,
      };
    }),
  };
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as Body;
  const locale = body.locale === "en" ? "en" : "fr";

  if (!hasAI()) {
    return NextResponse.json({ ...fallback(locale, body), source: "fallback" });
  }

  try {
    const msg = await anthropic!.messages.create({
      model: MODELS.fast,
      max_tokens: 600,
      system: [
        { type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } },
      ],
      messages: [
        {
          role: "user",
          content: `Locale: ${locale}. Stats: ${JSON.stringify(body.stats ?? {})}. Return JSON {"recommendations":[{"topic":string,"why":string}]} with exactly 3 entries.`,
        },
      ],
    });
    const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim();
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("no json");
    const parsed = JSON.parse(match[0]) as { recommendations: { topic: string; why: string }[] };
    const enriched: Recommendation[] = [];
    for (const r of parsed.recommendations ?? []) {
      const meta = TOPIC_META[r.topic];
      if (!meta || enriched.some((x) => x.topic === r.topic)) continue;
      enriched.push({
        topic: r.topic,
        label: locale === "en" ? meta.en : meta.fr,
        wcag: meta.wcag,
        why: r.why,
        action: locale === "en" ? meta.actionEn : meta.actionFr,
        href: meta.href,
      });
      if (enriched.length === 3) break;
    }
    if (enriched.length < 3) {
      // backfill from deterministic fallback if the IA missed some.
      const fb = fallback(locale, body).recommendations;
      for (const r of fb) {
        if (enriched.length === 3) break;
        if (!enriched.some((x) => x.topic === r.topic)) enriched.push(r);
      }
    }
    return NextResponse.json({ recommendations: enriched, source: "ai" });
  } catch {
    return NextResponse.json({ ...fallback(locale, body), source: "fallback" });
  }
}
