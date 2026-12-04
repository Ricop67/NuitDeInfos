// Musée des réussites 2006–2046 · Salle du web ouvert à toutes et tous.
// Sujet national Nuit de l'Info 2026. A11y Club est l'exposition interactive
// de la salle « web ouvert à toutes et tous » : chaque borne de la frise
// WCAG mène à une mécanique du Club qui fait travailler le critère.
import Link from "next/link";

type Milestone = {
  year: string;
  title: string;
  body: string;
  cta: { href: string; label: string };
  tone: "past" | "now" | "future";
};

const MILESTONES: Milestone[] = [
  {
    year: "2008",
    title: "WCAG 2.0 — la norme s'écrit",
    body:
      "Le W3C fixe quatre principes : Perceptible, Opérable, Compréhensible, Robuste. Le web se donne un socle commun.",
    cta: { href: "/salon", label: "Jouer les 4 principes" },
    tone: "past",
  },
  {
    year: "2018",
    title: "WCAG 2.1 — le mobile et les cognitifs rejoignent",
    body:
      "17 nouveaux critères : zoom, orientation, animation déclenchée par interaction, cibles de clic. Le web se rappelle que l'écran n'est pas toujours posé sur un bureau.",
    cta: { href: "/cartes", label: "Réviser avec les cartes" },
    tone: "past",
  },
  {
    year: "2023",
    title: "WCAG 2.2 — focus, authentification, aide",
    body:
      "9 critères de plus : focus never-obscured, authentification accessible, aide cohérente. Le web commence à viser les trajets, pas juste les écrans.",
    cta: { href: "/bluff", label: "Tester un claim" },
    tone: "past",
  },
  {
    year: "2026",
    title: "A11y Club — jouer pour apprendre",
    body:
      "Nuit de l'Info 2026. Le musée confie sa salle « web ouvert à toutes et tous » à un roguelike pédagogique qui transforme 52 critères WCAG en cartes jouables. L'IA personnalise le parcours, la croupière Simone commente chaque main. Vous y êtes.",
    cta: { href: "/salon", label: "Démarrer une run" },
    tone: "now",
  },
  {
    year: "2036",
    title: "WCAG 3.0 — mesure continue, pas de score binaire",
    body:
      "Projection : les critères deviennent des échelles, l'audit est continu, les patterns communs sont partagés comme des recettes. Le Club prépare déjà ses futurs jeux.",
    cta: { href: "/recommandation", label: "Voir mes recommandations" },
    tone: "future",
  },
  {
    year: "2046",
    title: "Salle du web ouvert à toutes et tous",
    body:
      "Projection : l'accessibilité n'est plus une négociation. Chaque projet nait inclusif, chaque équipe sait pourquoi. Le musée documente le chemin — le Club documente l'apprentissage.",
    cta: { href: "/leaderboard", label: "Voir le leaderboard" },
    tone: "future",
  },
];

export default function MuseePage() {
  return (
    <section
      id="main"
      data-table="salon"
      aria-labelledby="musee-heading"
      className="relative isolate min-h-[100svh] w-full px-4 py-14"
    >
      <header className="relative z-10 mx-auto max-w-[800px] grid gap-3 mb-10 text-zone-10">
        <p className="legend text-xs" style={{ color: "var(--txt-muted)" }}>
          MUSÉE DES RÉUSSITES 2006–2046 · SALLE DU WEB OUVERT À TOUTES ET TOUS
        </p>
        <h1
          id="musee-heading"
          className="legend text-[clamp(1.8rem,4vw,2.8rem)] leading-tight tracking-[0.02em]"
        >
          Une frise, six portes.
        </h1>
        <p className="text-[15px] leading-[1.55] max-w-[62ch]" style={{ color: "var(--txt-muted)" }}>
          Sujet national de la Nuit de l&apos;Info 2026 : le Musée des Réussites de l&apos;Humanité
          2006–2046. Dans sa salle « web ouvert à toutes et tous », l&apos;exposition interactive
          est A11y Club. Chaque borne de la frise WCAG mène à une mécanique du Club qui fait
          travailler le critère de l&apos;époque.
        </p>
      </header>

      <ol className="relative z-10 mx-auto max-w-[900px] grid gap-5 list-none">
        {MILESTONES.map((m) => (
          <li
            key={m.year}
            className="grid md:grid-cols-[6rem_1fr] gap-4 p-5 rounded-lg panel-blur"
            aria-current={m.tone === "now" ? "step" : undefined}
            style={m.tone === "now" ? { borderColor: "var(--pink)", borderWidth: 2 } : undefined}
          >
            <div
              className="legend text-2xl tabular-nums"
              style={{
                color:
                  m.tone === "now"
                    ? "var(--pink)"
                    : m.tone === "future"
                    ? "var(--purple)"
                    : "var(--zone-10)",
              }}
            >
              {m.year}
            </div>
            <div className="grid gap-2">
              <p className="legend text-base text-zone-10">{m.title}</p>
              <p className="text-[14px] leading-[1.5]" style={{ color: "var(--txt-muted)" }}>
                {m.body}
              </p>
              <div className="pt-1">
                <Link
                  href={m.cta.href}
                  className="font-mono text-[12px] uppercase tracking-wider"
                  style={{ color: "var(--pink)" }}
                >
                  {m.cta.label} <span aria-hidden>→</span>
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <footer className="relative z-10 mx-auto max-w-[800px] mt-10 p-5 rounded-lg panel-blur grid gap-3">
        <p className="legend text-xs" style={{ color: "var(--txt-muted)" }}>POURQUOI ICI</p>
        <p className="text-[14px] leading-[1.5] text-zone-10">
          Le défi CGI de la Nuit de l&apos;Info 2026 demande une mécanique casino intégrée au
          projet principal. Notre projet principal, c&apos;est <strong>Le Musée des Réussites de
          l&apos;Humanité 2006–2046</strong>. Sa salle « web ouvert à toutes et tous » est <strong>A11y Club</strong> :
          la seule exposition où l&apos;on apprend l&apos;accessibilité en jouant au poker avec les WCAG.
        </p>
        <div>
          <Link href="/salon" className="chip-pink">
            Entrer dans le Club <span aria-hidden>→</span>
          </Link>
        </div>
      </footer>
    </section>
  );
}
