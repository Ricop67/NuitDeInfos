// Bluff — real table backed by /api/ai/bluff.
import { BluffTable } from "@/components/casino/BluffTable";
import { ZoneRamp } from "@/components/world/ZoneRamp";

export default function BluffPage() {
  return (
    <section
      id="main"
      aria-labelledby="bluff-heading"
      className="relative isolate min-h-[100svh] w-full overflow-hidden px-4 py-14"
    >
      <ZoneRamp orientation="h" />

      <header className="relative z-10 mx-auto max-w-[760px] grid gap-3 mb-10 text-zone-10">
        <p className="legend text-xs">T·03 · TABLE DE BLUFF · ZONE VII</p>
        <h1
          id="bluff-heading"
          className="legend text-[clamp(1.6rem,4vw,2.4rem)] leading-[1.02] tracking-[0.02em]"
        >
          Le croupier annonce. Vous misez. Il explique.
        </h1>
        <p className="text-[15px] leading-[1.55] text-zone-9 max-w-[62ch]">
          Un bon pari ramène le double. Un mauvais pari fait épaissir le cross-hatch — vous apprenez
          quand même parce que la source WCAG tombe avec le verdict.
        </p>
      </header>

      <BluffTable />
    </section>
  );
}
