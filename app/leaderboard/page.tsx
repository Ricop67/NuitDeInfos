"use client";

// Local leaderboard — top runs saved in localStorage, exportable as markdown.
import { useLeaderboard } from "@/lib/game/leaderboard";
import { cn } from "@/lib/utils";

function fmtDate(ts: number) {
  const d = new Date(ts);
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export default function LeaderboardPage() {
  const entries = useLeaderboard((s) => s.entries);
  const clear = useLeaderboard((s) => s.clear);
  const top = entries.slice(0, 10);

  const exportMd = () => {
    const lines: string[] = [
      "# A11y Club — mon leaderboard",
      "",
      "> Scores enregistrés localement (navigateur).",
      "",
      "| # | Score | Ante | Blinds | Jokers | Résultat | Date |",
      "|---|---|---|---|---|---|---|",
    ];
    top.forEach((e, i) => {
      lines.push(
        `| ${i + 1} | ${e.score} | ${e.ante} | ${e.blindsBeaten} | ${e.jokersCollected} | ${e.outcome} | ${fmtDate(e.at)} |`,
      );
    });
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "a11y-club-leaderboard.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="main"
      aria-labelledby="lb-heading"
      className="relative isolate min-h-[100svh] w-full px-4 py-10"
    >
      <header className="mx-auto max-w-[900px] grid gap-2 mb-8 text-zone-10">
        <p className="legend text-xs text-zone-7">CLASSEMENT LOCAL</p>
        <h1
          id="lb-heading"
          className="legend text-[clamp(1.6rem,4vw,2.4rem)] leading-tight tracking-[0.02em]"
        >
          <span className="text-[color:var(--pink)]">Leaderboard</span>
        </h1>
        <p className="text-sm text-zone-9 max-w-[62ch]">
          Tes 10 meilleures runs, stockées dans ton navigateur. Exportable en Markdown
          pour partager ou comparer avec ton équipe.
        </p>
      </header>

      <div className="mx-auto max-w-[900px] bg-zone-1 border border-zone-3 rounded-lg p-4 md:p-6">
        {top.length === 0 ? (
          <p className="text-sm text-zone-7 text-center py-10">
            Pas encore de run enregistrée. Entre au{" "}
            <a href="/salon" className="underline text-[color:var(--pink)]">Salon</a> et lance ta première partie.
          </p>
        ) : (
          <>
            <ul className="grid gap-2 list-none">
              <li
                className="grid grid-cols-[2rem_1fr_4rem_3rem_3rem_5rem] gap-3 pb-2 border-b border-zone-3 legend text-[10px] text-zone-7"
                aria-hidden
              >
                <span>#</span>
                <span>Score</span>
                <span className="text-right">Ante</span>
                <span className="text-right">Blinds</span>
                <span className="text-right">Jkrs</span>
                <span className="text-right">Date</span>
              </li>
              {top.map((e, i) => (
                <li
                  key={e.id}
                  className={cn(
                    "grid grid-cols-[2rem_1fr_4rem_3rem_3rem_5rem] gap-3 py-2 border-b border-zone-3/40 items-baseline",
                    i === 0 && "bg-[color:var(--pink)]/10",
                  )}
                >
                  <code className="font-mono text-sm text-zone-9 tabular-nums">{String(i + 1).padStart(2, "0")}</code>
                  <span className="font-mono text-base text-[color:var(--gold)] tabular-nums">
                    {e.score.toLocaleString("fr-FR")}
                    <span className="ml-2 text-[10px] uppercase tracking-wider text-zone-6">
                      {e.outcome === "victory" ? "VICTOIRE" : "DÉFAITE"}
                    </span>
                  </span>
                  <span className="font-mono text-sm text-right text-zone-9 tabular-nums">{e.ante}</span>
                  <span className="font-mono text-sm text-right text-zone-9 tabular-nums">{e.blindsBeaten}</span>
                  <span className="font-mono text-sm text-right text-zone-9 tabular-nums">{e.jokersCollected}</span>
                  <span className="font-mono text-xs text-right text-zone-7 tabular-nums">{fmtDate(e.at)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex items-center justify-between gap-3 flex-wrap">
              <button
                type="button"
                className="px-3 py-2 border border-zone-5 text-zone-9 font-mono text-[11px] uppercase tracking-wider hover:bg-zone-2"
                onClick={() => { if (confirm("Vider le leaderboard ?")) clear(); }}
              >
                Vider
              </button>
              <button type="button" className="chip-purple" onClick={exportMd}>
                Exporter .md
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
