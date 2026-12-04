"use client";

import { useWallet } from "@/lib/casino/wallet";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function WalletChip({ className }: { className?: string }) {
  const balance = useWallet((s) => s.balance);
  const { t } = useI18n();
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`${t("tokens.wallet")}, ${balance} ${t("tokens.balance")}`}
      className={cn(
        "inline-flex items-baseline gap-2 font-mono text-[11px] uppercase tracking-wider",
        className,
      )}
    >
      <span style={{ color: "var(--txt-muted)" }}>{t("tokens.wallet")}</span>
      <span
        aria-hidden
        className="tabular-nums text-[14px] leading-none"
        style={{ color: "var(--accent-magenta)" }}
      >
        {String(balance).padStart(3, "0")}
      </span>
      <span style={{ color: "var(--txt-muted)" }}>jetons</span>
    </div>
  );
}
