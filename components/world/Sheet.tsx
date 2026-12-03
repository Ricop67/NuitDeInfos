// A translucent sheet of criteria. Tipped at a small angle, squared internally.
// Content stays upright so screen readers and keyboard focus traverse in order.
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type Angle = -3 | -2 | -1.5 | 1.5 | 2 | 3;

export function Sheet({
  children,
  angle = 3,
  tone = "bright",
  className,
  as = "section",
  ...rest
}: {
  children: ReactNode;
  angle?: Angle;
  tone?: "bright" | "dim";
  className?: string;
  as?: "section" | "article" | "div";
} & React.HTMLAttributes<HTMLElement>) {
  const Component = as as "section";
  return (
    <Component
      className={cn(
        "sheet",
        tone === "dim" && "sheet-dim",
        "px-5 py-6 md:px-10 md:py-9",
        "sheet-rotated",
        className,
      )}
      style={{ "--sheet-angle": `${angle}deg` } as React.CSSProperties}
      {...rest}
    >
      {children}
    </Component>
  );
}
