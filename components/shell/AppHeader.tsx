"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LangToggle } from "./LangToggle";
import { WalletChip } from "./WalletChip";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/musee", label: "MUSÉE", code: "M" },
  { href: "/salon", label: "JOUER", code: "T·00" },
  { href: "/roue", label: "ROUE", code: "T·01" },
  { href: "/cartes", label: "CARTES", code: "T·02" },
  { href: "/bluff", label: "BLUFF", code: "T·03" },
  { href: "/recommandation", label: "RECO", code: "T·05" },
  { href: "/wallet", label: "CAISSE", code: "T·04" },
  { href: "/leaderboard", label: "SCORES", code: "LB" },
];

export function AppHeader() {
  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header
      role="banner"
      className="relative z-30 w-full bg-zone-0 text-zone-10 border-b border-zone-2"
    >
      <div className="mx-auto max-w-[1200px] px-4 md:px-6 py-3 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="legend text-[13px] tracking-[0.14em] text-zone-10 focus-visible:outline-none"
        >
          A11Y&nbsp;CLUB
          <span
            aria-hidden
            className="ml-2 font-mono text-[10px] tracking-wider"
            style={{ color: "var(--txt-muted)" }}
          >
            REC&nbsp;2026-12
          </span>
        </Link>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          className="md:hidden px-3 py-2 border font-mono text-[11px] uppercase tracking-wider"
          style={{ borderColor: "var(--txt-muted)", color: "var(--zone-10)" }}
        >
          {menuOpen ? "✕" : "≡"}&nbsp;Menu
        </button>

        <nav aria-label="Tables" className="hidden md:flex items-center gap-1">
          {nav.map((n) => {
            const active = path === n.href || path?.startsWith(`${n.href}/`);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors",
                  active
                    ? "text-zone-0"
                    : "text-zone-7 hover:text-zone-10",
                )}
                style={active ? { background: "var(--accent-bg)", color: "#ffffff" } : undefined}
              >
                <span
                  aria-hidden
                  className="mr-1.5 font-normal"
                  style={active ? { color: "rgba(255,255,255,0.9)" } : { color: "var(--txt-muted)" }}
                >
                  {n.code}
                </span>
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <WalletChip />
          <LangToggle />
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div
          id="mobile-nav"
          className="md:hidden border-t border-zone-2 bg-zone-0"
        >
          <nav aria-label="Tables" className="grid gap-1 p-3">
            {nav.map((n) => {
              const active = path === n.href || path?.startsWith(`${n.href}/`);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className="flex items-center gap-2 px-3 py-2 font-mono text-[12px] uppercase tracking-wider"
                  style={active ? { background: "var(--accent-bg)", color: "#fff" } : { color: "var(--zone-10)" }}
                >
                  <span
                    aria-hidden
                    className="font-normal"
                    style={active ? { color: "rgba(255,255,255,0.9)" } : { color: "var(--txt-muted)" }}
                  >
                    {n.code}
                  </span>
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center justify-between gap-4 p-3 border-t border-zone-2">
            <WalletChip />
            <LangToggle />
          </div>
        </div>
      )}
    </header>
  );
}
