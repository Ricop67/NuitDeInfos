// Route-level loader. Shown while a server-rendered page is streaming.
// "Les jeux sont faits" — direction-contract-sized easter egg, with three
// animated pink dots so the wait never feels frozen. The dots are aria-hidden;
// the status region announces "Chargement" once to screen readers.
export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Chargement"
      className="relative min-h-[60svh] flex items-center justify-center px-4 py-14"
    >
      <div className="grid gap-5 text-center">
        <p className="legend text-xs" style={{ color: "var(--txt-muted)" }}>
          CHARGEMENT
        </p>
        <p className="legend text-[clamp(1.5rem,4vw,2.4rem)] text-zone-10 tracking-[0.02em] flex items-baseline justify-center gap-1">
          <span>Les jeux sont faits</span>
          <span className="loading-dots" aria-hidden>
            <span className="loading-dot" />
            <span className="loading-dot" />
            <span className="loading-dot" />
          </span>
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
