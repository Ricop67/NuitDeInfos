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
        <p className="legend text-xs">T·01 · ROUE D'ORIENTATION · ZONE III</p>
        <h1
          id="roue-heading"
          className="legend text-[clamp(1.6rem,4vw,2.4rem)] leading-[1.02] tracking-[0.02em]"
        >
          Le hasard pondéré par l'IA.
        </h1>
        <p className="text-[15px] leading-[1.55] text-zone-9 max-w-[62ch]">
          Les cotes sont visibles avant le tirage — l'IA explique pourquoi chaque topic pèse ce qu'il pèse,
          sur la base de votre profil. Un tour vous ramène un jeton et vous pointe vers un chapitre où creuser.
        </p>
      </header>

      <RouePageClient />
    </section>
  );
}
