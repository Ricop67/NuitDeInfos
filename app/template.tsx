"use client";

// A Next.js template re-mounts its children on every navigation, so it is the
// natural hook for page-level transitions. We fade + lift by a few pixels with
// a soft cubic-bezier easing so the arrival feels anchored, not jumpy.
// prefers-reduced-motion disables the motion but keeps the fade for continuity.
import type { ReactNode } from "react";

export default function PageTemplate({ children }: { children: ReactNode }) {
  return <div className="page-transition">{children}</div>;
}
