// 404 · « Rien ne va plus » · easter egg bonus défi CGI.
// Une sheet en Zone 0 : toutes les cases hatchées cross, aucun stop delta.
import { Sheet } from "@/components/world/Sheet";
import { ZoneRamp } from "@/components/world/ZoneRamp";
import { MagentaChip } from "@/components/world/MagentaChip";

export default function NotFound() {
  return (
    <section
      id="main"
      aria-labelledby="nf-heading"
      className="relative isolate min-h-[100svh] w-full overflow-hidden px-4 py-20 flex items-center justify-center"
    >
      <ZoneRamp orientation="h" />
      <div className="relative z-10 w-full max-w-[56ch]">
        <Sheet angle={-3} as="article" aria-labelledby="nf-heading">
          <div className="grid gap-5">
            <p className="legend text-xs" style={{ color: "var(--accent-magenta)" }}>
              404 · HATCH ×∞ · ZONE 0
            </p>
            <h1
              id="nf-heading"
              className="legend text-[clamp(2rem,5vw,3.2rem)] leading-[0.95] tracking-[0.02em] text-zone-0"
            >
              Rien ne va plus.
            </h1>
            <p className="text-[15px] leading-[1.55] text-zone-1 max-w-[48ch]">
              Cette feuille n'existe pas sur le ramp. Les jeux sont faits — retournez au Salon pour en poser
              une nouvelle.
            </p>
            <div
              aria-hidden
              className="hatch-conflict h-6 w-full"
              role="presentation"
            />
            <div className="pt-1">
              <MagentaChip href="/salon">Retour au Salon</MagentaChip>
            </div>
          </div>
        </Sheet>
      </div>
    </section>
  );
}
