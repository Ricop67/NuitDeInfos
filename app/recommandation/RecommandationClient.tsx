"use client";

// Reads the learner's recorded mistakes + neglected topics, asks /api/ai/recommandation
// for 3 prioritised next steps, renders them as actionable cards + a Markdown export.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { useStats, statsPayload, ALL_TOPICS } from "@/lib/casino/stats";
import { AISourceBadge } from "@/components/a11y/AISourceBadge";
import { SkillsRadar } from "@/components/game/SkillsRadar";

type Recommendation = {
  topic: string;
  label: string;
  wcag: string;
  why: string;
  action: string;
  href: string;
};

export function RecommandationClient() {
  const { locale } = useI18n();
  const errors = useStats((s) => s.errors);
  const seen = useStats((s) => s.seen);
  const totalErrors = ALL_TOPICS.reduce((n, t) => n + errors[t], 0);
  const totalSeen = ALL_TOPICS.reduce((n, t) => n + seen[t], 0);

  const [recs, setRecs] = useState<Recommendation[]>([]);
  const [source, setSource] = useState<"ai" | "fallback" | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/recommandation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, stats: statsPayload({ errors, seen }) }),
        signal: AbortSignal.timeout(8000),
      });
      const data: { recommendations: Recommendation[]; source: "ai" | "fallback" } = await res.json();
      if (data.recommendations?.length) setRecs(data.recommendations);
      setSource(data.source);
    } catch {
      setSource("fallback");
    } finally {
      setLoading(false);
    }
  }, [locale, errors, seen]);

  useEffect(() => {
    load();
  }, [load]);

  const exportMarkdown = () => {
    const header =
      locale === "en"
        ? "# My A11y Club recommendations\n\nBased on real play data. Use this on your next project.\n\n"
        : "# Mes recommandations A11y Club\n\nTirées de parties réelles. À appliquer sur ton prochain projet.\n\n";
    const body = recs
      .map(
        (r, i) =>
          `## ${i + 1}. ${r.label} — ${r.wcag}\n\n- ${r.why}\n- ${
            locale === "en" ? "Next step" : "Prochaine étape"
          } : ${r.action}\n`,
      )
      .join("\n");
    const md = header + body;
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "a11y-club-recommandations.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative z-10 mx-auto max-w-[760px] grid gap-5">
      <div className="flex items-baseline justify-between gap-3 flex-wrap">
        <p className="font-mono text-[11px]" style={{ color: "var(--txt-muted)" }}>
          {locale === "en"
            ? `${totalErrors} mistake${totalErrors === 1 ? "" : "s"} · ${totalSeen} topic${totalSeen === 1 ? "" : "s"} seen`
            : `${totalErrors} erreur${totalErrors === 1 ? "" : "s"} · ${totalSeen} sujet${totalSeen === 1 ? "" : "s"} vu${totalSeen === 1 ? "" : "s"}`}
        </p>
        <AISourceBadge source={source} loading={source === null} />
      </div>

      {totalErrors === 0 && totalSeen === 0 && (
        <aside
          role="note"
          className="panel-blur rounded-lg p-4 text-[13px] leading-[1.5]"
          style={{ color: "var(--txt-muted)" }}
        >
          {locale === "en"
            ? "No play data yet — the recommendations below are a safe starter set. Play a round of Bluff or Audit Flash and come back for a personalised list."
            : "Pas encore de données de jeu — les recommandations ci-dessous sont un point de départ sûr. Jouez une manche de Bluff ou d'Audit Flash et revenez pour une liste personnalisée."}
        </aside>
      )}

      <SkillsRadar />

      <ol className="grid gap-4 list-none">
        {loading && recs.length === 0 && Array.from({ length: 3 }).map((_, i) => (
          <li
            key={`sk-${i}`}
            aria-hidden
            className="panel-blur rounded-lg p-5 grid gap-3"
          >
            <div className="h-5 w-40 rounded reco-shimmer" />
            <div className="h-4 w-full rounded reco-shimmer" />
            <div className="h-4 w-2/3 rounded reco-shimmer" />
            <div className="h-9 w-56 rounded reco-shimmer mt-1" />
          </li>
        ))}
        {recs.map((r, i) => (
          <li
            key={r.topic}
            className="panel-blur rounded-lg p-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-3 reco-enter"
            style={{ animationDelay: `${i * 90}ms` }}
            aria-labelledby={`reco-${i}-label`}
          >
            <div
              aria-hidden
              className="legend text-[2.4rem] leading-none tabular-nums self-start"
              style={{ color: "var(--pink)" }}
            >
              {String(i + 1).padStart(2, "0")}
            </div>
            <div className="grid gap-3 min-w-0">
              <div className="flex items-baseline justify-between gap-3 flex-wrap">
                <p
                  id={`reco-${i}-label`}
                  className="legend text-base text-zone-10"
                >
                  {r.label}
                </p>
                <code
                  className="font-mono text-[11px] tabular-nums"
                  style={{ color: "var(--pink)" }}
                >
                  {r.wcag}
                </code>
              </div>
              <p className="text-[14px] leading-[1.5]" style={{ color: "var(--txt-muted)" }}>
                {r.why}
              </p>
              <div>
                <Link href={r.href} className="chip-pink">
                  {r.action} <span aria-hidden>→</span>
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ol>

      {recs.length > 0 && (
        <div className="flex gap-3 justify-end pt-3">
          <button
            type="button"
            onClick={exportMarkdown}
            className="px-4 py-2 border font-mono text-[11px] uppercase tracking-wider text-zone-10 hover:bg-zone-2"
            style={{ borderColor: "var(--txt-muted)" }}
          >
            {locale === "en" ? "Export .md" : "Exporter .md"}
          </button>
          <button
            type="button"
            onClick={load}
            className="px-4 py-2 border font-mono text-[11px] uppercase tracking-wider text-zone-10 hover:bg-zone-2"
            style={{ borderColor: "var(--txt-muted)" }}
          >
            {locale === "en" ? "Refresh" : "Actualiser"}
          </button>
        </div>
      )}
    </div>
  );
}
