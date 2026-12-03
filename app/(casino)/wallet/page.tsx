// Wallet — the exposure record as a transaction ledger.
import { WalletLedger } from "@/components/casino/WalletLedger";
import { ZoneRamp } from "@/components/world/ZoneRamp";

export default function WalletPage() {
  return (
    <section
      id="main"
      aria-labelledby="wallet-heading"
      className="relative isolate min-h-[100svh] w-full overflow-hidden px-4 py-14"
    >
      <ZoneRamp orientation="h" />
      <header className="relative z-10 mx-auto max-w-[760px] grid gap-3 mb-10 text-zone-10">
        <p className="legend text-xs">T·04 · WALLET · ZONE IX</p>
        <h1
          id="wallet-heading"
          className="legend text-[clamp(1.6rem,4vw,2.4rem)] leading-[1.02] tracking-[0.02em]"
        >
          Jetons et historique.
        </h1>
        <p className="text-[15px] leading-[1.55] text-zone-9 max-w-[62ch]">
          Les jetons n'ont aucune valeur monétaire. Ils mesurent votre engagement. Chaque mouvement est
          tracé ici. Le wallet est stocké dans votre navigateur.
        </p>
      </header>
      <WalletLedger />
    </section>
  );
}
