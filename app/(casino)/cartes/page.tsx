// Cartes — two modes in one table: Reveal (learn & collect) and Audit Flash
// (bet on WCAG violations). Both are backed by /api/ai/cartes.
import { CartesTableSwitch } from "@/components/casino/CartesTableSwitch";

export default async function CartesPage({
  searchParams,
}: {
  searchParams: Promise<{ seed?: string }>;
}) {
  const { seed } = await searchParams;
  return (
    <section
      id="main"
      data-table="cartes"
      aria-labelledby="cartes-heading"
      className="relative isolate min-h-[100svh] w-full overflow-hidden px-4 py-14"
    >
      <header className="relative z-10 mx-auto max-w-[1024px] grid gap-3 mb-10 text-zone-10">
        <p className="legend text-xs">T·02 · CARTES DE RÉVISION · ZONE V</p>
        <h1
          id="cartes-heading"
          className="legend text-[clamp(1.6rem,4vw,2.4rem)] leading-[1.02] tracking-[0.02em]"
        >
          Retournez les cartes. Pariez sur les violations.
        </h1>
        <p className="text-[15px] leading-[1.55] text-zone-9 max-w-[62ch]">
          Mode <strong>Révéler</strong> : chaque carte retournée est un principe WCAG à ajouter à votre
          checklist exportable. Mode <strong>Audit Flash</strong> : un composant s'affiche 3 secondes,
          vous pariez vos jetons sur les violations qu'il cache.
        </p>
      </header>

      <CartesTableSwitch seed={seed} />
    </section>
  );
}
