// Salon · le hub. Quatre feuilles posées en bandes alternées sur le zone ramp.
// Chaque feuille mène à une des quatre tables.
import { Sheet } from "@/components/world/Sheet";
import { ZoneRamp } from "@/components/world/ZoneRamp";
import { MagentaChip } from "@/components/world/MagentaChip";

type Table = {
  code: string;
  slug: "roue" | "cartes" | "bluff" | "wallet";
  name: string;
  thesis: string;
  angle: -3 | -2 | 2 | 3;
  zone: string;
};

const tables: Table[] = [
  {
    code: "T·01",
    slug: "roue",
    name: "La roue d'orientation",
    thesis:
      "L'IA pondère les cases selon votre profil et affiche les cotes — 35% sur « contrastes » parce qu'elle a lu votre historique.",
    angle: -3,
    zone: "ZONE II",
  },
  {
    code: "T·02",
    slug: "cartes",
    name: "Les cartes de révision",
    thesis:
      "Chaque carte retournée révèle un principe WCAG adapté à votre niveau. Rassemblez-les, elles composent votre checklist.",
    angle: 2,
    zone: "ZONE V",
  },
  {
    code: "T·03",
    slug: "bluff",
    name: "La table de bluff",
    thesis:
      "L'IA croupier annonce une affirmation Vrai ou Faux sur l'accessibilité. Vous misez. Elle explique en citant la source.",
    angle: -2,
    zone: "ZONE VII",
  },
  {
    code: "T·04",
    slug: "wallet",
    name: "Votre wallet",
    thesis:
      "Les jetons mesurent votre progression. Aucun argent, aucune valeur. L'historique est consultable, et le wallet peut être remis à zéro à tout moment.",
    angle: 3,
    zone: "ZONE IX",
  },
];

export default function SalonPage() {
  return (
    <section
      id="main"
      aria-labelledby="salon-heading"
      className="relative isolate min-h-[100svh] w-full overflow-hidden px-4 py-20"
    >
      <ZoneRamp orientation="h" showLabels label="Salon posé sur le zone ramp" />

      <header className="relative z-10 mx-auto max-w-[72ch] grid gap-4 mb-14">
        <p className="legend text-xs text-zone-10/90">SALON · REC 2026-12 · FILTR M+30</p>
        <h1
          id="salon-heading"
          className="legend text-[clamp(2rem,4.5vw,3rem)] leading-[1] tracking-[0.02em] text-zone-10"
        >
          Posez une sheet.<br />Choisissez votre table.
        </h1>
        <p className="max-w-[60ch] text-zone-9 text-[15px] leading-[1.55]">
          Chacune des quatre tables enseigne un pan de l'accessibilité. Les jetons circulent entre elles. Le
          bouton stop reste visible partout.
        </p>
      </header>

      <div className="relative z-10 mx-auto max-w-[72ch] grid gap-10 md:gap-14">
        {tables.map((t, i) => (
          <Sheet
            key={t.code}
            angle={t.angle}
            tone={i % 2 === 0 ? "bright" : "dim"}
            as="article"
            aria-labelledby={`t-${t.code}`}
          >
            <div className="grid gap-4">
              <div className="flex items-baseline justify-between gap-6 flex-wrap">
                <p className="legend text-xs text-zone-3">
                  {t.code}&nbsp;·&nbsp;{t.zone}
                </p>
                <span className="font-mono text-[11px] text-zone-3">
                  SHEET 0{i + 1}/04
                </span>
              </div>
              <h2
                id={`t-${t.code}`}
                className="legend text-[clamp(1.6rem,3.2vw,2.2rem)] leading-[1.02] tracking-[0.02em] text-zone-0"
              >
                {t.name}
              </h2>
              <p className="text-[15px] leading-[1.55] text-zone-1 max-w-[52ch]">{t.thesis}</p>
              <div className="pt-2">
                <MagentaChip href={`/${t.slug}`}>
                  Entrer — {t.code}
                  <span aria-hidden>→</span>
                </MagentaChip>
              </div>
            </div>
          </Sheet>
        ))}
      </div>

    </section>
  );
}
