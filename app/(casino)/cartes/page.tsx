// Cartes — real table backed by /api/ai/cartes with checklist export.
import { CardsTable } from "@/components/casino/CardsTable";
import { ZoneRamp } from "@/components/world/ZoneRamp";

export default function CartesPage() {
  return (
    <section
      id="main"
      aria-labelledby="cartes-heading"
      className="relative isolate min-h-[100svh] w-full overflow-hidden px-4 py-14"
    >
      <ZoneRamp orientation="h" />

      <header className="relative z-10 mx-auto max-w-[1024px] grid gap-3 mb-10 text-zone-10">
        <p className="legend text-xs">T·02 · CARTES DE RÉVISION · ZONE V</p>
        <h1
          id="cartes-heading"
          className="legend text-[clamp(1.6rem,4vw,2.4rem)] leading-[1.02] tracking-[0.02em]"
        >
          Retournez les cartes. Construisez votre checklist.
        </h1>
        <p className="text-[15px] leading-[1.55] text-zone-9 max-w-[62ch]">
          Chaque carte retournée est un principe WCAG adapté à votre niveau. Ajoutez celles qui vous
          parlent à la checklist et exportez-la en Markdown pour la coller dans votre prochain projet.
        </p>
      </header>

      <CardsTable />
    </section>
  );
}
