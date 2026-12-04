// Landing — pitch the Balatro-like game.
import Link from "next/link";

type SuitDef = { label: string; glyph: string; color: string; code: string };
const SUITS: SuitDef[] = [
  { label: "Perceptible",    glyph: "◆", color: "var(--pink)",   code: "1.x" },
  { label: "Opérable",       glyph: "♣", color: "var(--purple)", code: "2.x" },
  { label: "Compréhensible", glyph: "♥", color: "#d97706",       code: "3.x" },
  { label: "Robuste",        glyph: "♠", color: "#0f766e",       code: "4.x" },
];

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section
        id="main"
        aria-labelledby="hero-heading"
        className="relative isolate min-h-[88svh] flex items-center px-4 py-16"
      >
        <div
          aria-hidden
          className="absolute inset-0 -z-10 opacity-40"
          style={{
            background:
              "radial-gradient(circle at 20% 30%, rgba(239,28,79,0.25), transparent 50%), radial-gradient(circle at 80% 70%, rgba(109,87,198,0.3), transparent 55%)",
          }}
        />
        <div className="mx-auto max-w-[1100px] grid gap-10 lg:grid-cols-[1.1fr_0.9fr] items-center">
          <div className="grid gap-6">
            <p className="legend text-xs" style={{ color: "var(--txt-muted)" }}>
              SALLE DU MUSÉE DES RÉUSSITES 2006–2046 · DÉFI CGI NUIT DE L&apos;INFO 2026
            </p>
            <h1
              id="hero-heading"
              className="legend text-[clamp(2.4rem,6vw,4.6rem)] leading-[0.95] tracking-[0.015em] text-zone-10 text-balance"
            >
              Un roguelike qui t'apprend
              {" "}<span className="text-[color:var(--pink)]">l'accessibilité</span>
              {" "}à coup de{" "}
              <span className="text-[color:var(--gold)]">chips × mult</span>.
            </h1>
            <p className="text-base md:text-lg leading-relaxed max-w-[58ch]" style={{ color: "var(--txt-muted)" }}>
              Un jeu de 52 critères WCAG. Quatre couleurs = les quatre principes. Mains de poker,
              Jokers d'a11y, Blinds Boss qui simulent de vrais échecs d'audit. Chaque partie te
              laisse quelque chose à appliquer sur ton prochain projet.
            </p>
            <div className="flex flex-wrap gap-3 items-center">
              <Link href="/salon" className="chip-pink">
                Démarrer une run <span aria-hidden>→</span>
              </Link>
              <Link href="/musee" className="chip-purple">
                Entrer par le musée
              </Link>
            </div>
            <p className="text-xs text-zone-6 font-mono tracking-wider">
              Jeu responsable · aucun argent · aucune mécanique addictive de FOMO.
              La « rejouabilité » vient de la profondeur du deck, pas d'un dark pattern.
            </p>
          </div>

          {/* Hero visual : 4 cards, one per suit */}
          <div className="relative min-h-[420px] grid grid-cols-4 gap-2 items-end">
            {SUITS.map((s, i) => (
              <div
                key={s.label}
                className="play-card"
                data-suit={["perceivable","operable","understandable","robust"][i]}
                style={{
                  transform: `rotate(${(i - 1.5) * 4}deg) translateY(${Math.abs(i - 1.5) * 10}px)`,
                  maxWidth: "9rem",
                }}
                aria-hidden
              >
                <div className="flex items-start justify-between w-full">
                  <div className="flex flex-col items-start">
                    <span className="card-rank" style={{ color: s.color }}>{"A"}</span>
                    <span className="card-suit" style={{ color: s.color }}>{s.glyph}</span>
                  </div>
                  <span className="card-code">{s.code}</span>
                </div>
                <div className="card-center" style={{ color: s.color }}>{s.glyph}</div>
                <div className="flex items-end justify-between w-full">
                  <span className="card-code text-[0.6rem] opacity-70">{s.label}</span>
                  <span className="card-rank rotate-180" style={{ color: s.color }}>{"A"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS — 3 steps */}
      <section
        aria-labelledby="howto-heading"
        className="w-full px-4 py-20 bg-zone-1 border-t border-b border-zone-3"
      >
        <div className="mx-auto max-w-[1100px] grid gap-10">
          <header className="grid gap-2 text-center">
            <p className="legend text-xs text-zone-7">COMMENT ÇA SE JOUE</p>
            <h2
              id="howto-heading"
              className="legend text-[clamp(1.8rem,4vw,2.8rem)] text-zone-10"
            >
              Poker, mais chaque carte est un critère WCAG.
            </h2>
          </header>
          <ol className="grid gap-6 md:grid-cols-3 list-none counter-reset-step">
            {[
              { n: "01", t: "Pose ta main", b: "Sélectionne 1 à 5 cartes de ta main de 8. L'application détecte la combinaison (paire, suite, couleur…) et affiche jetons × multiplicateur en direct." },
              { n: "02", t: "Bats le blind", b: "Chaque blind a un score cible. Tu as 4 mains et 3 défausses. Le Blind Boss arrive avec un twist : une faille d'a11y qui pénalise ton jeu." },
              { n: "03", t: "Boutique et ante suivant", b: "Entre deux blinds, tu achètes des Jokers (axe DevTools, Léonie Watson, Lighthouse Hero…) qui multiplient tes mains. Plus tu montes, plus les cibles sont cruelles." },
            ].map((step) => (
              <li
                key={step.n}
                className="grid gap-3 p-5 rounded-lg panel-blur"
              >
                <p className="legend text-xs text-[color:var(--pink)]">{step.n}</p>
                <p className="legend text-lg text-zone-10">{step.t}</p>
                <p className="text-sm text-zone-9 leading-relaxed">{step.b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* DÉFI CGI pitch */}
      <section
        aria-labelledby="cgi-heading"
        className="w-full px-4 py-20"
      >
        <div className="mx-auto max-w-[800px] grid gap-5 text-center">
          <p className="legend text-xs text-zone-7">DÉFI CGI · ALL IN SUR L'EXPÉRIENCE UTILISATEUR</p>
          <h2
            id="cgi-heading"
            className="legend text-[clamp(1.6rem,3.5vw,2.4rem)] text-zone-10"
          >
            La mécanique casino sert l'accessibilité, jamais l'inverse.
          </h2>
          <p className="text-base text-zone-9 leading-relaxed">
            Thème CGI : <strong className="text-[color:var(--pink)]">ergonomie et accessibilité</strong>.
            Mécanique : <strong className="text-[color:var(--purple)]">4 suits = 4 principes WCAG</strong>.
            IA côté serveur, prompt caching, fallback JSON. Clavier intégral,
            <code> aria-live</code> sur résultats, <code>prefers-reduced-motion</code> respecté.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link href="/salon" className="chip-pink">Jouer</Link>
            <Link href="/bluff" className="chip-purple">Mode Bluff</Link>
            <Link href="/cartes" className="chip-purple">Mode Cartes</Link>
          </div>
        </div>
      </section>
    </>
  );
}
