// Persistent responsible-play footer. Stop button always visible,
// tying to the direction contract promise "no dark patterns, a stop button
// is always available."
"use client";

import { useWallet } from "@/lib/casino/wallet";
import Link from "next/link";

export function ResponsibleFoot() {
  const reset = useWallet((s) => s.reset);
  return (
    <footer
      role="contentinfo"
      className="w-full bg-zone-0 text-zone-6 border-t border-zone-2 py-4 px-4"
    >
      <div className="mx-auto max-w-[1200px] flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-wider">
        <span>Jeu responsable · aucun argent réel · <Link href="/" className="underline">accueil</Link></span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (confirm("Remettre le wallet à zéro (10 jetons) ?")) reset();
            }}
            className="px-2 py-1 border border-zone-4 text-zone-9 hover:bg-zone-2"
          >
            STOP · reset wallet
          </button>
          <span className="text-zone-4" style={{ color: "var(--accent-magenta)" }}>
            777
          </span>
        </div>
      </div>
    </footer>
  );
}
