// Route-level loader. Shown while a server-rendered page is streaming.
// "Les jeux sont faits" — direction-contract-sized easter egg.
export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="relative min-h-[60svh] flex items-center justify-center px-4 py-14"
    >
      <div className="grid gap-4 text-center">
        <p className="legend text-xs text-zone-6">CHARGEMENT</p>
        <p
          className="legend text-[clamp(1.5rem,4vw,2.4rem)] text-zone-9 tracking-[0.02em]"
          style={{ color: "var(--zone-9)" }}
        >
          Les jeux sont faits<span style={{ color: "var(--accent-magenta)" }}>…</span>
        </p>
        <div
          aria-hidden
          className="mx-auto h-2 w-48 hatch-plus"
          role="presentation"
        />
      </div>
    </div>
  );
}
