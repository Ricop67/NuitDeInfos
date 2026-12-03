"use client";

import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LangToggle({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();
  return (
    <div
      role="group"
      aria-label={t("lang.toggle")}
      className={cn(
        "inline-flex font-mono text-[11px] leading-none tracking-wider",
        className,
      )}
    >
      {(["fr", "en"] as const).map((l, i) => {
        const active = locale === l;
        return (
          <button
            key={l}
            type="button"
            onClick={() => setLocale(l)}
            aria-pressed={active}
            aria-label={t(`lang.${l}`)}
            className={cn(
              "px-2 py-1 border border-zone-6 uppercase transition-colors",
              i === 0 ? "border-r-0" : "",
              active
                ? "bg-zone-0 text-zone-10"
                : "bg-transparent text-zone-6 hover:text-zone-9",
            )}
          >
            {l}
          </button>
        );
      })}
    </div>
  );
}
