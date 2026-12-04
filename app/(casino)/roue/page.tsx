// Roue — real table backed by /api/ai/roue. A ProfileGate collects the
// learner profile so the IA weighting is actually personalised.
import { RouePageClient } from "./RouePageClient";

export default function RouePage() {
  return (
    <section
      id="main"
      data-table="roue"
      aria-labelledby="roue-heading"
      className="relative isolate min-h-[100svh] w-full overflow-hidden px-4 py-14"
    >
      <header className="relative z-10 mx-auto max-w-[1024px] grid gap-3 mb-10 text-zone-10">
        <p className="legend text-xs" style={{ color: "var(--txt-muted)" }}>T·01 · ROUE DE VISITE · ZONE III</p>
        <h1
          id="roue-heading"
          className="legend text-[clamp(1.6rem,4vw,2.4rem)] leading-[1.02] tracking-[0.02em]"
        >
          Où aller ensuite ? La roue sait.
        </h1>
        <p className="text-[15px] leading-[1.55] max-w-[62ch]" style={{ color: "var(--txt-muted)" }}>
          L'IA pondère les sujets selon vos vraies erreurs au Bluff et à l'Audit Flash — et selon les
          sujets que vous n'avez jamais abordés. Un tour tire le prochain défi et vous y envoie
          directement : une main de Bluff, une carte à retourner, ou la page Recommandation pour la
          liste complète.
        </p>
      </header>

      <RouePageClient />
    </section>
  );
}
