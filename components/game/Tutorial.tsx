"use client";

// 4-panel onboarding, shown at first /salon visit and re-openable from the HUD.
// The jury must understand in 30 seconds: cards = WCAG, hands = strategies,
// Boss Blinds = real a11y failures.
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const SEEN_KEY = "a11yclub.tutorial.seen";

type Panel = {
  title: string;
  body: string;
  visual: React.ReactNode;
};

const PANELS: Panel[] = [
  {
    title: "Le jeu : 52 critères WCAG",
    body: "Chaque carte est un critère réel de WCAG 2.2 (contraste, clavier, labels…). Les 4 couleurs sont les 4 principes WCAG : Perceptible, Opérable, Compréhensible, Robuste.",
    visual: (
      <div className="flex gap-3 justify-center">
        {[
          { glyph: "◆", col: "var(--pink)", label: "Perceptible", code: "1.x" },
          { glyph: "♣", col: "var(--purple)", label: "Opérable", code: "2.x" },
          { glyph: "♥", col: "#d97706", label: "Compréhensible", code: "3.x" },
          { glyph: "♠", col: "#0f766e", label: "Robuste", code: "4.x" },
        ].map((s) => (
          <div
            key={s.label}
            className="grid gap-1 p-3 bg-zone-0 border border-zone-3 rounded text-center min-w-[7rem]"
          >
            <span className="text-3xl" style={{ color: s.col }}>{s.glyph}</span>
            <span className="legend text-[10px] text-zone-9">{s.label}</span>
            <span className="font-mono text-[10px] text-zone-6">{s.code}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: "Pose ta main, modèle du poker",
    body: "Tire 8 cartes, joue en 1 à 5. Le jeu détecte le modèle (Paire, Suite, Couleur…) et calcule jetons × multiplicateur. Plus la main est rare, plus le score est gros.",
    visual: (
      <div className="grid gap-2 font-mono text-xs text-zone-9 max-w-[32ch] mx-auto">
        <div className="flex justify-between"><span>Paire (2 critères même couleur)</span><span className="text-[color:var(--pink)]">×2</span></div>
        <div className="flex justify-between"><span>Brelan (3 identiques)</span><span className="text-[color:var(--pink)]">×3</span></div>
        <div className="flex justify-between"><span>Couleur (5 même couleur)</span><span className="text-[color:var(--pink)]">×4</span></div>
        <div className="flex justify-between"><span>Main pleine</span><span className="text-[color:var(--pink)]">×4</span></div>
        <div className="flex justify-between"><span>Quinte flush</span><span className="text-[color:var(--gold)]">×8</span></div>
      </div>
    ),
  },
  {
    title: "Les Blinds — ton audit",
    body: "Chaque Blind simule un écran à auditer. Small, Big, puis Boss. Le Blind Boss a un twist : une vraie faille d'accessibilité qui pénalise ton jeu. Tu l'apprends en jouant contre.",
    visual: (
      <div className="grid gap-2 text-sm">
        <div className="p-3 bg-zone-0 border border-[#8ab4f8] rounded">
          <p className="legend text-xs text-[#8ab4f8]">SMALL · landing vitrine · ≥ 250</p>
        </div>
        <div className="p-3 bg-zone-0 border border-[color:var(--gold)] rounded">
          <p className="legend text-xs text-[color:var(--gold)]">BIG · formulaire checkout · ≥ 375</p>
        </div>
        <div className="p-3 bg-[color:var(--pink)]/10 border border-[color:var(--pink)] rounded">
          <p className="legend text-xs text-[color:var(--pink)]">BOSS · The Colorblind · ≥ 500</p>
          <p className="text-[11px] text-zone-9 mt-1 italic">Les cartes Perceptible donnent 0 jeton (WCAG 1.4.1)</p>
        </div>
      </div>
    ),
  },
  {
    title: "Jokers — tes mentors a11y",
    body: "Entre les Blinds tu achètes des Jokers qui amplifient ton score selon tes stratégies. L'IA en génère de nouveaux. Tu apprends les patterns a11y en les collectionnant.",
    visual: (
      <div className="grid gap-2 max-w-[36ch] mx-auto">
        <div className="joker-slot">
          <p className="joker-name">Lighthouse Hero</p>
          <p className="joker-desc">+4 Mult si la main contient Perceptible</p>
        </div>
        <div className="joker-slot">
          <p className="joker-name">axe DevTools</p>
          <p className="joker-desc">+30 Jetons par carte Opérable scorante</p>
        </div>
      </div>
    ),
  },
];

export function Tutorial({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (open) setIdx(0);
  }, [open]);

  if (!open) return null;

  const panel = PANELS[idx];
  const isLast = idx === PANELS.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tuto-title"
      className="fixed inset-0 z-40 bg-black/80 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="panel-blur-strong rounded-lg p-6 md:p-8 max-w-[600px] w-full grid gap-5 shadow-2xl">
        <div className="flex items-center justify-between gap-3">
          <p className="legend text-[11px] text-zone-7">
            COMMENT JOUER · {idx + 1}/{PANELS.length}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="font-mono text-xs text-zone-7 hover:text-zone-10 px-2 py-1"
            aria-label="Fermer le tutoriel"
          >
            ESC ×
          </button>
        </div>
        <h2 id="tuto-title" className="legend text-2xl text-zone-10">{panel.title}</h2>
        <p className="text-sm text-zone-9 leading-relaxed">{panel.body}</p>
        <div className="py-3">{panel.visual}</div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex gap-1.5" aria-hidden>
            {PANELS.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1.5 w-6 rounded-full",
                  i === idx ? "bg-[color:var(--pink)]" : "bg-zone-4",
                )}
              />
            ))}
          </div>
          <div className="flex gap-2">
            {idx > 0 && (
              <button
                type="button"
                onClick={() => setIdx(idx - 1)}
                className="px-3 py-2 border border-zone-5 text-zone-9 font-mono text-[11px] uppercase tracking-wider hover:bg-zone-2"
              >
                ← Précédent
              </button>
            )}
            {isLast ? (
              <button type="button" className="chip-pink" onClick={onClose}>
                C'est parti
              </button>
            ) : (
              <button
                type="button"
                className="chip-purple"
                onClick={() => setIdx(idx + 1)}
              >
                Suivant →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function useTutorialAutoOpen(): [boolean, () => void, () => void] {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const seen = typeof window !== "undefined" ? localStorage.getItem(SEEN_KEY) : "1";
    if (!seen) setOpen(true);
  }, []);
  const close = () => {
    setOpen(false);
    if (typeof window !== "undefined") localStorage.setItem(SEEN_KEY, "1");
  };
  const openAgain = () => setOpen(true);
  return [open, close, openAgain];
}
