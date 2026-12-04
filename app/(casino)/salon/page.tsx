// Salon — the Balatro-like game table.
import { RunTable } from "@/components/game/RunTable";

export default function SalonPage() {
  return (
    <section
      id="main"
      data-table="salon"
      aria-labelledby="salon-heading"
      className="relative isolate min-h-[100svh] w-full px-4 py-10"
    >
      <header className="mx-auto max-w-[1200px] grid gap-2 mb-8 text-zone-10">
        <p className="legend text-xs text-zone-7">TABLE PRINCIPALE</p>
        <h1
          id="salon-heading"
          className="legend text-[clamp(1.6rem,4vw,2.4rem)] leading-tight tracking-[0.02em]"
        >
          Le Salon <span className="text-[color:var(--pink)]">A11y Club</span>
        </h1>
        <p className="text-sm max-w-[62ch]" style={{ color: "var(--txt-muted)" }}>
          Un roguelike pédagogique : un jeu de 52 critères WCAG répartis en 4 couleurs
          (<span className="text-[color:var(--pink)]">Perceptible</span> ·
          {" "}<span className="text-[color:var(--purple)]">Opérable</span> · Compréhensible · Robuste),
          combinaisons de poker, Jokers d'a11y et Blinds Boss qui simulent des contextes d'audit réels.
        </p>
      </header>

      <RunTable />
    </section>
  );
}
