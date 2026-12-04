// Crisp pixel-art renderer. Takes a sprite string (one char per pixel) and a
// palette map, outputs an SVG whose cells are perfectly aligned 1x1 units.
// Scaling is handled by CSS width/height — pixels stay crisp thanks to
// shape-rendering="crispEdges".

export type SpriteSheet = {
  sprite: string;
  palette: Record<string, string>;
  width?: number;
  height?: number;
  // Pixel chars that represent eyes — animated by CSS to blink.
  eyeChars?: string[];
};

export function PixelPortrait({
  sheet,
  size = 96,
  className,
  ariaLabel,
  speaking = false,
}: {
  sheet: SpriteSheet;
  size?: number;
  className?: string;
  ariaLabel?: string;
  speaking?: boolean;
}) {
  const rows = sheet.sprite
    .split("\n")
    .map((r) => r.replace(/\s/g, ""))
    .filter((r) => r.length > 0);
  const w = sheet.width ?? Math.max(...rows.map((r) => r.length));
  const h = sheet.height ?? rows.length;
  const eyeChars = new Set(sheet.eyeChars ?? ["e", "R"]);

  const rects: Array<{ x: number; y: number; fill: string; eye: boolean }> = [];
  for (let y = 0; y < h; y++) {
    const row = rows[y] ?? "";
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      if (!ch || ch === "." || ch === " ") continue;
      const fill = sheet.palette[ch];
      if (!fill) continue;
      rects.push({ x, y, fill, eye: eyeChars.has(ch) });
    }
  }

  return (
    <div
      className={`pixel-portrait${speaking ? " speaking" : ""}`}
      style={{ width: size, height: size * (h / w) }}
    >
      <svg
        role={ariaLabel ? "img" : "presentation"}
        aria-label={ariaLabel}
        width={size}
        height={size * (h / w)}
        viewBox={`0 0 ${w} ${h}`}
        shapeRendering="crispEdges"
        className={className}
      >
        {rects.map((r, i) => (
          <rect
            key={i}
            x={r.x}
            y={r.y}
            width={1}
            height={1}
            fill={r.fill}
            className={r.eye ? "px-eye" : undefined}
          />
        ))}
      </svg>
    </div>
  );
}
