"use client";

// Radar chart (hexagon, 6 axes = the 6 WCAG topics we track). Each axis
// shows the player's mastery between 0 and 1. Mastery is the ratio of
// correct picks over seen; an unseen topic is a grey outline (unknown
// territory). Beside it, a table lists seen / errors / mastery % so the
// data is also readable without colour, respecting WCAG 1.4.1.
import { useI18n } from "@/lib/i18n";
import { useStats, ALL_TOPICS, TOPIC_LABEL, type Topic } from "@/lib/casino/stats";

type RadarPoint = { topic: Topic; label: string; seen: number; errors: number; mastery: number };

const SIZE = 280;
const CENTER = SIZE / 2;
const MAX_R = SIZE / 2 - 32;

function axisPoint(i: number, total: number, factor: number): [number, number] {
  const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
  return [CENTER + Math.cos(angle) * MAX_R * factor, CENTER + Math.sin(angle) * MAX_R * factor];
}

function polygon(points: [number, number][]) {
  return points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}

export function SkillsRadar() {
  const { locale } = useI18n();
  const errors = useStats((s) => s.errors);
  const seen = useStats((s) => s.seen);

  const points: RadarPoint[] = ALL_TOPICS.map((topic) => {
    const s = seen[topic];
    const e = errors[topic];
    const mastery = s === 0 ? 0 : Math.max(0, (s - e) / s);
    return { topic, label: TOPIC_LABEL[topic][locale === "en" ? "en" : "fr"], seen: s, errors: e, mastery };
  });

  const n = points.length;
  const ringLevels = [0.25, 0.5, 0.75, 1];

  const playerPath = polygon(points.map((p, i) => axisPoint(i, n, Math.max(0.05, p.mastery))));

  const avgMastery =
    points.filter((p) => p.seen > 0).reduce((acc, p) => acc + p.mastery, 0) /
    Math.max(1, points.filter((p) => p.seen > 0).length);

  return (
    <section
      aria-labelledby="skills-heading"
      className="panel-blur rounded-lg p-5 grid gap-5 md:grid-cols-[auto_1fr] md:items-start"
    >
      <div>
        <div className="flex items-baseline justify-between gap-3 mb-3">
          <p id="skills-heading" className="legend text-xs text-zone-10">
            {locale === "en" ? "SKILL OCTAGON" : "OCTOGONE DES COMPÉTENCES"}
          </p>
          <code
            className="font-mono text-[11px] tabular-nums"
            style={{ color: "var(--pink)" }}
            aria-label={locale === "en" ? "Average mastery" : "Maîtrise moyenne"}
          >
            {Math.round(avgMastery * 100)}%
          </code>
        </div>
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={locale === "en" ? "Skill radar of the six WCAG topics" : "Radar de compétences sur les six sujets WCAG"}
          className="w-full max-w-[280px]"
        >
          {/* concentric rings */}
          {ringLevels.map((lvl) => (
            <polygon
              key={lvl}
              points={polygon(points.map((_, i) => axisPoint(i, n, lvl)))}
              fill="none"
              stroke="var(--txt-muted)"
              strokeOpacity={lvl === 1 ? 0.6 : 0.25}
              strokeWidth={lvl === 1 ? 1.5 : 1}
            />
          ))}
          {/* axes */}
          {points.map((_, i) => {
            const [x, y] = axisPoint(i, n, 1);
            return (
              <line
                key={i}
                x1={CENTER}
                y1={CENTER}
                x2={x}
                y2={y}
                stroke="var(--txt-muted)"
                strokeOpacity={0.25}
                strokeWidth={1}
              />
            );
          })}
          {/* player polygon */}
          <polygon
            points={playerPath}
            fill="var(--pink)"
            fillOpacity={0.22}
            stroke="var(--pink)"
            strokeWidth={2}
          />
          {/* dots per topic */}
          {points.map((p, i) => {
            const [x, y] = axisPoint(i, n, Math.max(0.05, p.mastery));
            return (
              <circle
                key={p.topic}
                cx={x}
                cy={y}
                r={p.seen === 0 ? 2.5 : 4}
                fill={p.seen === 0 ? "var(--txt-muted)" : "var(--pink)"}
              />
            );
          })}
          {/* labels */}
          {points.map((p, i) => {
            const [x, y] = axisPoint(i, n, 1.14);
            return (
              <text
                key={p.topic}
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="legend"
                fontSize={10}
                fill="var(--zone-10)"
              >
                {p.label.toUpperCase()}
              </text>
            );
          })}
        </svg>
      </div>

      <div className="grid gap-3 min-w-0">
        <p className="legend text-xs text-zone-10">
          {locale === "en" ? "SKILL TABLE" : "TABLEAU DES COMPÉTENCES"}
        </p>
        <table className="w-full text-[13px]" aria-describedby="skills-heading">
          <thead>
            <tr style={{ color: "var(--txt-muted)" }} className="font-mono text-[10px] uppercase tracking-wider">
              <th scope="col" className="text-left py-1">
                {locale === "en" ? "Topic" : "Sujet"}
              </th>
              <th scope="col" className="text-right py-1">
                {locale === "en" ? "Seen" : "Vus"}
              </th>
              <th scope="col" className="text-right py-1">
                {locale === "en" ? "Err." : "Err."}
              </th>
              <th scope="col" className="text-right py-1">
                {locale === "en" ? "Mastery" : "Maîtrise"}
              </th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.topic} className="border-t border-zone-3/20">
                <th scope="row" className="text-left py-2 text-zone-10 font-normal">
                  {p.label}
                </th>
                <td className="text-right py-2 tabular-nums" style={{ color: "var(--txt-muted)" }}>
                  {p.seen}
                </td>
                <td
                  className="text-right py-2 tabular-nums"
                  style={{ color: p.errors > 0 ? "var(--pink)" : "var(--txt-muted)" }}
                >
                  {p.errors}
                </td>
                <td className="text-right py-2 tabular-nums text-zone-10">
                  {p.seen === 0 ? (
                    <span style={{ color: "var(--txt-muted)" }}>—</span>
                  ) : (
                    `${Math.round(p.mastery * 100)}%`
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
