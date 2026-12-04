import { RecommandationClient } from "./RecommandationClient";

export default function RecommandationPage() {
  return (
    <section
      id="main"
      data-table="salon"
      aria-labelledby="reco-heading"
      className="relative isolate min-h-[100svh] w-full px-4 py-14"
    >
      <header className="relative z-10 mx-auto max-w-[760px] grid gap-3 mb-10 text-zone-10">
        <p className="legend text-xs" style={{ color: "var(--txt-muted)" }}>
          T·05 · RECOMMANDATION · ZONE IV
        </p>
        <h1
          id="reco-heading"
          className="legend text-[clamp(1.6rem,4vw,2.4rem)] leading-[1.02] tracking-[0.02em]"
        >
          Les trois sujets WCAG à travailler pour vous.
        </h1>
        <p className="text-[15px] leading-[1.55] max-w-[62ch]" style={{ color: "var(--txt-muted)" }}>
          Pas un article de blog générique. L'IA lit vos erreurs réelles au Bluff et à l'Audit Flash,
          vos sujets non pratiqués, et classe les trois prochains chapitres à ouvrir. Chaque reco
          vient avec le critère WCAG, la raison (chiffrée), et un bouton qui vous y emmène tout de suite.
          Exportable en Markdown pour votre prochain projet.
        </p>
      </header>
      <RecommandationClient />
    </section>
  );
}
