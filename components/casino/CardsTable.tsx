"use client";

// Cartes — a hand of cards face-down on the exposure record. Each card is a
// mini-sheet with a two-step mask (dark back / paper face). Flip via click or
// Space when focused. Each flipped card can be added to the checklist and
// exported as a markdown file.
import { useCallback, useEffect, useState } from "react";
import type { Card as CardData } from "@/lib/ai/fallback";
import { Sheet } from "@/components/world/Sheet";
import { MagentaChip } from "@/components/world/MagentaChip";
import { useChecklist, checklistToMarkdown } from "@/lib/casino/checklist";
import { useI18n } from "@/lib/i18n";
import { useWallet } from "@/lib/casino/wallet";
import { cn } from "@/lib/utils";

type CardState = { data: CardData; flipped: boolean };

export function CardsTable() {
  const { locale, t } = useI18n();
  const { add, items } = useChecklist();
  const earn = useWallet((s) => s.earn);
  const [cards, setCards] = useState<CardState[]>([]);
  const [source, setSource] = useState<"ai" | "fallback" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/ai/cartes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, level: "beginner", topic: "general" }),
      });
      const data: { cards: CardData[]; source: "ai" | "fallback" } = await res.json();
      setCards(data.cards.map((c) => ({ data: c, flipped: false })));
      setSource(data.source);
    } catch {
      setError("Impossible de charger les cartes.");
    }
  }, [locale]);

  useEffect(() => {
    load();
  }, [load]);

  const flip = (idx: number) => {
    setCards((prev) => {
      const next = prev.slice();
      if (!next[idx].flipped) {
        next[idx] = { ...next[idx], flipped: true };
        earn(1, `CARTES · ${next[idx].data.title}`);
      }
      return next;
    });
  };

  const addToChecklist = (card: CardData) => {
    add(card);
  };

  const exportChecklist = () => {
    const md = checklistToMarkdown(items);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "a11y-club-checklist.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative z-10 mx-auto max-w-[1024px] grid gap-8">
      <div className="flex items-baseline justify-between flex-wrap gap-3 text-zone-10">
        <p className="legend text-xs">
          T·02 · MAIN · {cards.length ? `${cards.filter((c) => c.flipped).length}/${cards.length}` : "—"}
        </p>
        <p className="font-mono text-[11px] text-zone-7">
          SOURCE&nbsp;·&nbsp;
          <span className={cn(source === "ai" ? "text-zone-10" : "text-zone-6")}>
            {source === "ai" ? "IA" : source === "fallback" ? "FALLBACK" : "…"}
          </span>
        </p>
      </div>

      {/* Hand */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c, i) => (
          <article
            key={`${c.data.title}-${i}`}
            className={cn(
              "card-flip group",
              c.flipped && "is-flipped",
            )}
            aria-labelledby={`card-${i}-title`}
          >
            <button
              type="button"
              onClick={() => flip(i)}
              aria-expanded={c.flipped}
              aria-label={c.flipped ? `Carte ${i + 1} retournée : ${c.data.title}` : `Carte ${i + 1} face cachée`}
              className="card-flip-inner"
            >
              <span className="card-face card-back" aria-hidden={c.flipped}>
                <span className="legend text-[10px] tracking-[0.2em] text-zone-7">A11Y · CARTE</span>
                <span
                  className="legend text-[2.5rem] leading-none mt-6"
                  style={{ color: "var(--accent-magenta)" }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-mono text-[11px] text-zone-6 mt-6">
                  {c.flipped ? "RETOURNÉE" : "RETOURNER"}
                </span>
              </span>
              <span className="card-face card-front" aria-hidden={!c.flipped}>
                <span id={`card-${i}-title`} className="legend text-base text-zone-0 leading-tight">
                  {c.data.title}
                </span>
                <span className="text-[13px] leading-[1.5] text-zone-1 mt-3">{c.data.body}</span>
              </span>
            </button>
            {c.flipped && (
              <button
                type="button"
                onClick={() => addToChecklist(c.data)}
                className="mt-2 w-full px-3 py-2 border border-zone-6 bg-zone-0 text-zone-9 font-mono text-[11px] uppercase tracking-wider hover:bg-zone-2"
              >
                {items.some((it) => it.title === c.data.title) ? "✓ Ajoutée" : "+ Checklist"}
              </button>
            )}
          </article>
        ))}
      </div>

      {/* Checklist panel */}
      <Sheet angle={-2} tone="bright" as="section" aria-label="Ma checklist">
        <div className="grid gap-4">
          <div className="flex items-baseline justify-between flex-wrap gap-3">
            <p className="legend text-xs text-zone-3">
              MA CHECKLIST · {items.length} CARTE{items.length === 1 ? "" : "S"}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={exportChecklist}
                disabled={items.length === 0}
                className="px-3 py-2 font-mono text-[11px] uppercase tracking-wider border border-zone-0 bg-zone-0 text-zone-10 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-zone-2"
              >
                Exporter&nbsp;.md
              </button>
            </div>
          </div>
          {items.length === 0 ? (
            <p className="text-sm text-zone-3">
              Retournez des cartes et ajoutez-les ici pour construire votre checklist à appliquer sur votre
              prochain projet.
            </p>
          ) : (
            <ul className="grid gap-2 list-none">
              {items.map((it) => (
                <li
                  key={it.title}
                  className="grid grid-cols-[1fr_auto] gap-3 py-2 border-b border-zone-2/30 items-baseline"
                >
                  <span className="text-sm text-zone-0">{it.title}</span>
                  <code className="font-mono text-[11px] text-zone-3 tabular-nums">
                    ZONE&nbsp;{String(items.indexOf(it) + 1).padStart(2, "0")}
                  </code>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Sheet>

      {error && (
        <p role="alert" className="font-mono text-xs text-[color:var(--accent-magenta)]">
          {error}
        </p>
      )}
    </div>
  );
}
