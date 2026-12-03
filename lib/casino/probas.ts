export type Weighted<T> = T & { weight: number };

export function weightedSample<T>(items: Weighted<T>[]): Weighted<T> {
  const total = items.reduce((s, it) => s + it.weight, 0);
  let r = Math.random() * total;
  for (const it of items) {
    r -= it.weight;
    if (r <= 0) return it;
  }
  return items[items.length - 1];
}

export function normalizeWeights<T>(items: Weighted<T>[]): Weighted<T>[] {
  const total = items.reduce((s, it) => s + it.weight, 0);
  if (total === 0) return items.map((it) => ({ ...it, weight: 1 / items.length }));
  return items.map((it) => ({ ...it, weight: it.weight / total }));
}
