// Caisse — the exposure record as a transaction ledger.
import { WalletLedger } from "@/components/casino/WalletLedger";

export default function WalletPage() {
  return (
    <section
      id="main"
      data-table="salon"
      aria-labelledby="wallet-heading"
      className="relative isolate min-h-[100svh] w-full overflow-hidden px-4 py-14"
    >
      <header className="relative z-10 mx-auto max-w-[760px] grid gap-3 mb-10 text-zone-10">
        <p className="legend text-xs" style={{ color: "var(--txt-muted)" }}>T·04 · CAISSE · ZONE IX</p>
        <h1
          id="wallet-heading"
          className="legend text-[clamp(1.6rem,4vw,2.4rem)] leading-[1.02] tracking-[0.02em]"
        >
          Jetons et historique.
        </h1>
        <p className="text-[15px] leading-[1.55] max-w-[62ch]" style={{ color: "var(--txt-muted)" }}>
          Les jetons n'ont aucune valeur monétaire. Ils mesurent votre engagement. Chaque mouvement
          est tracé ici. La caisse est stockée dans votre navigateur — rien ne part sur un serveur.
        </p>
      </header>
      <WalletLedger />
    </section>
  );
}
