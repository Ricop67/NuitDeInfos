"use client";

// Konami code jackpot easter egg.
// ↑ ↑ ↓ ↓ ← → ← → B A → spawns confetti and announces "JACKPOT" via aria-live.
// Respects prefers-reduced-motion by skipping the particle motion.
import { useEffect, useState, useRef } from "react";
import { useWallet } from "@/lib/casino/wallet";

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

type Particle = { id: number; x: number; delay: number; rotate: number };

export function GlobalEffects() {
  const [open, setOpen] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);
  const earn = useWallet((s) => s.earn);
  const bufRef = useRef<string[]>([]);
  const nextId = useRef(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      bufRef.current = [...bufRef.current, key].slice(-KONAMI.length);
      if (bufRef.current.length === KONAMI.length && bufRef.current.every((k, i) => k === KONAMI[i])) {
        setOpen(true);
        earn(50, "KONAMI · JACKPOT");
        if (!reduce) {
          const count = 40;
          const next: Particle[] = Array.from({ length: count }, () => ({
            id: nextId.current++,
            x: Math.random() * 100,
            delay: Math.random() * 400,
            rotate: Math.random() * 720 - 360,
          }));
          setParticles(next);
          window.setTimeout(() => setParticles([]), 2800);
        }
        bufRef.current = [];
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [earn]);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => setOpen(false), 3200);
    return () => window.clearTimeout(t);
  }, [open]);

  return (
    <>
      <div
        role="status"
        aria-live="assertive"
        className="sr-only"
      >
        {open ? "Jackpot ! Code Konami détecté. 50 jetons ajoutés au wallet." : ""}
      </div>
      {open && (
        <div
          aria-hidden
          className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center"
        >
          <p className="legend text-[clamp(3rem,8vw,6rem)] text-white drop-shadow-[0_0_20px_rgba(231,29,115,0.8)]">
            JACKPOT · +50 JETONS
          </p>
          {particles.map((p) => (
            <span
              key={p.id}
              style={{
                position: "absolute",
                left: `${p.x}%`,
                top: "-5%",
                width: "10px",
                height: "14px",
                background: p.id % 3 === 0 ? "var(--accent-magenta)" : p.id % 3 === 1 ? "var(--zone-9)" : "var(--zone-0)",
                animation: `jackpot-fall 2600ms ${p.delay}ms cubic-bezier(0.4, 0.05, 0.6, 1) forwards`,
                transform: `rotate(${p.rotate}deg)`,
              }}
            />
          ))}
        </div>
      )}
    </>
  );
}
