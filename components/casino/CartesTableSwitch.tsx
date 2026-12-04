"use client";

// Client-side toggle between the two cards modes: Reveal (learn & collect)
// and Audit Flash (bet on WCAG violations).
import { useEffect, useState } from "react";
import { CardsTable } from "@/components/casino/CardsTable";
import { AuditFlashTable } from "@/components/casino/AuditFlashTable";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Mode = "reveal" | "flash";
const STORAGE_KEY = "a11yclub.cartes.mode";

export function CartesTableSwitch({ seed }: { seed?: string }) {
  const { t } = useI18n();
  const [mode, setMode] = useState<Mode>("reveal");

  useEffect(() => {
    const stored = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    if (stored === "flash" || stored === "reveal") setMode(stored);
  }, []);

  const set = (m: Mode) => {
    setMode(m);
    if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, m);
  };

  return (
    <div className="grid gap-6">
      <div
        role="tablist"
        aria-label={t("cards.modeLabel")}
        className="relative z-10 mx-auto max-w-[1024px] w-full flex gap-2"
      >
        <TabButton active={mode === "reveal"} onClick={() => set("reveal")}>
          {t("cards.modeReveal")}
        </TabButton>
        <TabButton active={mode === "flash"} onClick={() => set("flash")}>
          {t("cards.modeFlash")}
        </TabButton>
      </div>

      {mode === "reveal" ? <CardsTable /> : <AuditFlashTable seed={seed} />}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "legend text-xs px-4 py-2 rounded border transition-colors focus:outline-none focus:ring-2 focus:ring-[color:var(--pink)]",
        active
          ? "border-[color:var(--pink)] text-zone-10 bg-zone-1"
          : "border-zone-6 text-zone-7 hover:text-zone-10",
      )}
    >
      {children}
    </button>
  );
}
