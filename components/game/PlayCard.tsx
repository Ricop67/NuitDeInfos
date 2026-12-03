"use client";

// A Balatro-style playing card bound to a WCAG criterion.
import { RANK_LABEL, SUIT_GLYPH, type WcagCard } from "@/lib/game/types";
import { cn } from "@/lib/utils";

export function PlayCard({
  card,
  selected = false,
  onToggle,
  scoring = false,
  disabled = false,
  compact = false,
}: {
  card: WcagCard;
  selected?: boolean;
  onToggle?: (id: string) => void;
  scoring?: boolean;
  disabled?: boolean;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      className={cn("play-card", compact && "min-h-[7rem] max-w-[6rem]")}
      data-suit={card.suit}
      data-selected={selected}
      data-scoring={scoring}
      disabled={disabled}
      onClick={() => onToggle?.(card.id)}
      aria-pressed={selected}
      aria-label={`${RANK_LABEL[card.rank]} de ${card.suit}, ${card.code} ${card.name}`}
    >
      <div className="flex items-start justify-between w-full">
        <div className="flex flex-col items-start">
          <span className="card-rank">{RANK_LABEL[card.rank]}</span>
          <span className="card-suit">{SUIT_GLYPH[card.suit]}</span>
        </div>
        <span className="card-code">{card.code}</span>
      </div>
      <div className="card-center">{SUIT_GLYPH[card.suit]}</div>
      <div className="flex items-end justify-between w-full">
        <span className="card-code text-[0.6rem] opacity-70 line-clamp-2">{card.name}</span>
        <span className="card-rank rotate-180">{RANK_LABEL[card.rank]}</span>
      </div>
    </button>
  );
}
