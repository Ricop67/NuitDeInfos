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
        <p className="text-sm text-zone-9 max-w-[62ch]">
          Un roguelike pédagogique : un deck de 52 critères WCAG répartis en 4 suits
          (<span className="text-[color:var(--pink)]">Perceivable</span> ·
          {" "}<span className="text-[color:var(--purple)]">Operable</span> · Understandable · Robust),
          combos de poker, Jokers d'a11y et Boss Blinds qui simulent des contextes d'audit réels.
        </p>
      </header>

      <RunTable />
    </section>
  );
}
