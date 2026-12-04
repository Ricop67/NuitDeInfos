"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LangToggle } from "./LangToggle";
import { WalletChip } from "./WalletChip";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/salon", label: "JOUER", code: "T·00" },
  { href: "/roue", label: "ROUE", code: "T·01" },
  { href: "/cartes", label: "CARTES", code: "T·02" },
  { href: "/bluff", label: "BLUFF", code: "T·03" },
  { href: "/recommandation", label: "RECOMMANDATION", code: "T·05" },
  { href: "/wallet", label: "CAISSE", code: "T·04" },
  { href: "/leaderboard", label: "SCORES", code: "LB" },
];

export function AppHeader() {
  const path = usePathname();
  return (
    <header
      role="banner"
      className="relative z-30 w-full bg-zone-0 text-zone-10 border-b border-zone-2"
    >
      <div className="mx-auto max-w-[1200px] px-4 md:px-6 py-3 flex items-center justify-between gap-6">
        <Link
          href="/"
          className="legend text-[13px] tracking-[0.14em] text-zone-10 focus-visible:outline-none"
        >
          A11Y&nbsp;CLUB
          <span
            aria-hidden
            className="ml-2 font-mono text-[10px] tracking-wider text-zone-6"
          >
            REC&nbsp;2026-12
          </span>
        </Link>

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

        <div className="flex items-center gap-4">
          <WalletChip />
          <LangToggle />
        </div>
      </div>
    </header>
  );
}
