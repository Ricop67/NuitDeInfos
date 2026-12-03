// Landing · a11y-club
// First viewport (direction contract):
//   full-viewport horizontal zone ramp · one translucent sheet tipped 3° ·
//   lockup + thesis top-left · tabular-mono criteria column · magenta chip
//   bottom-right pointing to /salon.
// Below the fold: a second sheet tipped the other way, with one row cross-
// hatched against the first sheet's claim.
// No kicker, no hero-metric, no card grid, no logo wall.

import { Sheet } from "@/components/world/Sheet";
import { ZoneRamp } from "@/components/world/ZoneRamp";
import { CriterionRow } from "@/components/world/CriterionRow";
import { MagentaChip } from "@/components/world/MagentaChip";

const firstSheet = [
  { code: "1.4.3", name: "Contraste du texte", stopDelta: "+2 1/3", status: "fail" as const, density: 4 },
  { code: "2.1.1", name: "Navigation au clavier", stopDelta: "+1 2/3", status: "needs-work" as const, density: 3 },
  { code: "1.1.1", name: "Alt sur contenu non-textuel", stopDelta: "+1 1/3", status: "needs-work" as const, density: 2 },
  { code: "2.4.7", name: "Focus visible", stopDelta: "+2/3", status: "pass" as const, density: 1 },
  { code: "2.3.3", name: "Animation sur interaction", stopDelta: "held", status: "held-back" as const },
];

const secondSheet = [
  { code: "1.4.11", name: "Contraste des composants", stopDelta: "+1 2/3", status: "fail" as const, density: 4 },
  { code: "2.5.3", name: "Label dans le nom accessible", stopDelta: "+1", status: "needs-work" as const, density: 2 },
  { code: "3.3.2", name: "Labels de formulaire", stopDelta: "+2/3", status: "pass" as const, density: 1 },
];

export default function Home() {
  return (
    <>
      {/* First viewport — world leads */}
      <section
        id="main"
        aria-labelledby="hero-lockup"
        className="relative isolate min-h-[100svh] w-full overflow-hidden flex items-center justify-center px-4 py-24"
      >
        <ZoneRamp orientation="h" showLabels label="Zone ramp, Zone 0 à Zone X, fond backlit" />

        <Sheet
          angle={3}
          as="article"
          aria-labelledby="hero-lockup"
          className="relative z-10 max-w-[720px] w-full"
        >
          <div className="grid gap-9 min-w-0">
            <header className="flex items-start justify-between gap-6 min-w-0">
              <div className="min-w-0">
                <p className="legend text-xs text-zone-3">A11Y CLUB · ZONE VI · +2 1/3</p>
                <h1
                  id="hero-lockup"
                  className="legend mt-3 text-[clamp(1.6rem,4.6vw,2.5rem)] leading-[1] tracking-[0.015em] text-zone-0 text-balance"
                >
                  L'accessibilité se lit comme un zone system.
                </h1>
              </div>
              <span
                aria-hidden
                className="hidden md:block shrink-0 font-mono text-xs text-zone-3 whitespace-pre leading-tight"
              >
                {`SHEET 01/\nREC 2026-12-03\nBATH · DEV`}
              </span>
            </header>

            <p className="max-w-[52ch] text-[15px] leading-[1.55] text-zone-1">
              Chaque critère WCAG est une feuille translucide posée sur le zone ramp. Vous lisez sa densité,
              vous pariez vos jetons, vous relevez votre checklist. Pas de tapis vert, pas d'argent réel —
              seulement les cotes, et ce qu'on apprend en misant.
            </p>

            <div role="table" aria-label="Exposure record — cinq critères posés sur cette feuille">
              <div
                role="row"
                className="hidden md:grid grid-cols-[5.5rem_1fr_5rem_4rem] gap-x-3 pb-2 border-b border-zone-2/40 legend text-[10px] text-zone-3"
              >
                <span role="columnheader">CODE</span>
                <span role="columnheader">CRITÈRE</span>
                <span role="columnheader" className="text-right">STOP Δ</span>
                <span role="columnheader" className="text-right">DENSITÉ</span>
              </div>
              {firstSheet.map((row) => (
                <CriterionRow key={row.code} {...row} />
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-5 pt-2">
              <p className="font-mono text-xs text-zone-3">
                FILTR&nbsp;<span style={{ color: "var(--accent-magenta)" }}>M+30</span>&nbsp;·&nbsp;
                EXPOSURE 11·0 &nbsp;·&nbsp; PAPER WCAG&nbsp;2.2 AA
              </p>
              <MagentaChip href="/salon">
                Poser une sheet — Salon
                <span aria-hidden>→</span>
              </MagentaChip>
            </div>
          </div>
        </Sheet>
      </section>

      {/* Second viewport — a second sheet laid the other way, with a conflict */}
      <section
        aria-labelledby="conflict-heading"
        className="relative isolate w-full overflow-hidden py-28 px-4 bg-zone-2"
      >
        <div
          aria-hidden
          className="absolute inset-0 -z-10 opacity-85 zone-ramp-h"
          style={{ transform: "scaleX(-1)" }}
        />
        <div className="mx-auto max-w-[78ch] grid gap-10">
          <header className="grid gap-3">
            <p className="legend text-xs text-zone-9/80">SHEET 02 · CONFLIT · HATCHING ×1</p>
            <h2
              id="conflict-heading"
              className="legend text-[clamp(1.8rem,4vw,2.6rem)] text-zone-10 leading-[1.05] tracking-[0.02em]"
            >
              Deux critères qui s'additionnent,<br />une zone qui ne passe plus.
            </h2>
            <p className="max-w-[56ch] text-zone-9 text-[15px] leading-[1.55]">
              Quand deux feuilles se chevauchent sur le même pixel, le hatch cross en 90° signale un conflit.
              Ici, 1.4.11 (contraste des composants) et 2.5.3 (label dans le nom) tombent sur la même zone de
              la page — l'une sans l'autre ne tient pas.
            </p>
          </header>

          <Sheet angle={-2} as="article" tone="bright" aria-label="Sheet 02 — trois critères, un conflit">
            <div role="table" aria-label="Exposure record — sheet 02">
              <div
                role="row"
                className="hidden md:grid grid-cols-[5.5rem_1fr_5rem_4rem] gap-x-3 pb-2 border-b border-zone-2/40 legend text-[10px] text-zone-3"
              >
                <span role="columnheader">CODE</span>
                <span role="columnheader">CRITÈRE</span>
                <span role="columnheader" className="text-right">STOP Δ</span>
                <span role="columnheader" className="text-right">DENSITÉ</span>
              </div>
              {secondSheet.map((row) => (
                <CriterionRow key={row.code} {...row} />
              ))}
            </div>
            <p className="mt-6 font-mono text-xs text-zone-3">
              CROSS-HATCH&nbsp;·&nbsp;1.4.11 × 2.5.3 — SAME REGION, TWO CLAIMS
            </p>
          </Sheet>
        </div>
      </section>

      {/* The commitment line */}
      <section aria-labelledby="responsible-heading" className="w-full bg-zone-0 text-zone-9 py-20 px-4">
        <div className="mx-auto max-w-[72ch] grid gap-6">
          <p className="legend text-xs text-zone-6">JEU RESPONSABLE</p>
          <h2
            id="responsible-heading"
            className="legend text-[clamp(1.4rem,2.8vw,1.9rem)] leading-tight tracking-[0.02em]"
          >
            Aucun argent réel ne traverse cette app.
          </h2>
          <p className="text-[15px] leading-[1.55] text-zone-9/90 max-w-[60ch]">
            Les jetons n'ont aucune valeur monétaire. Pas de timer pressant, pas de « encore un tour ! »,
            aucun dark pattern. Un bouton stop est toujours accessible. On détourne la mécanique pour qu'elle
            serve ce qu'on apprend, jamais l'inverse.
          </p>
        </div>
      </section>

    </>
  );
}
