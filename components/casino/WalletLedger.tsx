"use client";

// Wallet ledger — the exposure record as a transaction log.
// Every earn/spend is a row with a stop-delta sign and a reason.
import { useWallet } from "@/lib/casino/wallet";
import { Sheet } from "@/components/world/Sheet";

function fmtTime(ts: number) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
}

export function WalletLedger() {
  const balance = useWallet((s) => s.balance);
  const history = useWallet((s) => s.history);
  const reset = useWallet((s) => s.reset);

  return (
    <div className="relative z-10 mx-auto max-w-[760px] grid gap-8">
      {/* Header balance */}
      <Sheet angle={-2} tone="bright" as="section" aria-label="Solde du wallet">
        <div className="flex items-baseline justify-between flex-wrap gap-4">
          <div>
            <p className="legend text-xs text-zone-3">SOLDE · ZONE IX</p>
            <p className="legend text-[clamp(2.5rem,7vw,4rem)] leading-none text-zone-0 tabular-nums mt-2">
              {String(balance).padStart(3, "0")}
              <span
                className="legend text-base ml-3 align-top"
                style={{ color: "var(--accent-magenta)" }}
              >
                jetons
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (confirm("Remettre le wallet à 10 jetons ?")) reset();
            }}
            className="px-4 py-2 border border-zone-0 bg-transparent text-zone-0 font-mono text-[11px] uppercase tracking-wider hover:bg-zone-0 hover:text-zone-10"
          >
            Reset · 10 jetons
          </button>
        </div>
      </Sheet>

      {/* Ledger */}
      <section aria-label="Historique" className="grid gap-3 text-zone-10">
        <p className="legend text-xs">HISTORIQUE · DERNIÈRES {history.length} ENTRÉES</p>
        <Sheet angle={2} tone="bright" as="section">
          {history.length === 0 ? (
            <p className="text-sm text-zone-3">
              Aucun mouvement pour l'instant. Posez une sheet au Salon pour commencer.
            </p>
          ) : (
            <ul className="grid gap-1 list-none">
              <li
                className="grid grid-cols-[4.5rem_1fr_4.5rem] gap-3 pb-1 border-b border-zone-2/40 legend text-[10px] text-zone-3"
                aria-hidden
              >
                <span>HEURE</span>
                <span>RAISON</span>
                <span className="text-right">Δ</span>
              </li>
              {history.map((e) => (
                <li
                  key={e.id}
                  className="grid grid-cols-[4.5rem_1fr_4.5rem] gap-3 py-2 border-b border-zone-3/15 items-baseline"
                >
                  <code className="font-mono text-[11px] text-zone-3 tabular-nums">
                    {fmtTime(e.at)}
                  </code>
                  <span className="text-sm text-zone-0 truncate">{e.reason}</span>
                  <code
                    className="font-mono text-sm text-right tabular-nums"
                    style={{ color: e.delta >= 0 ? "var(--zone-0)" : "var(--accent-magenta)" }}
                  >
                    {e.delta >= 0 ? "+" : ""}
                    {e.delta}
                  </code>
                </li>
              ))}
            </ul>
          )}
        </Sheet>
      </section>
    </div>
  );
}
