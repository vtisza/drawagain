export type Point = [number, number];
export const families = [
  "waves",
  "spirals",
  "peaks",
  "hearts",
  "circles",
  "dots",
] as const;
export type Family = (typeof families)[number];
export function generate(kind: Family, level: number, seed: number) {
  let state = Math.imul(seed ^ (seed >>> 16), 0x9e3779b1) >>> 0;
  function random() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  const rows =
    kind === "hearts" || kind === "circles" || kind === "spirals"
      ? 2 + level
      : 3 + level;
  const paths: Point[][] = [];
  for (let row = 0; row < rows; row++) {
    const cy = ((row + 0.5) * 120) / rows,
      a = (44 + 9 * random()) / rows,
      turns = 1 + level + Math.floor(random() * 2),
      n = kind === "dots" ? 4 + level * 3 : kind === "peaks" ? turns * 2 : 240;
    const line = Array.from({ length: n + 1 }, (_, i): Point => {
      const t = i / n,
        b = t * 2 * Math.PI,
        x = 5 + t * 39;
      switch (kind) {
        case "waves":
          return [x, cy - a * Math.sin(b * turns)];
        case "peaks":
          return [x, cy + a * (i % 2 ? -1 : 1)];
        case "dots":
          return [x, cy + a * (random() * 2 - 1)];
        case "spirals": {
          const angle = b * (1.5 + level + turns * 0.2),
            r = (0.1 + 0.9 * t) * a * 0.71;
          return [25 + r * Math.cos(angle), cy + r * Math.sin(angle)];
        }
        case "hearts":
          return [
            25 + a * 0.71 * Math.sin(b) ** 3,
            cy -
              (a *
                0.71 *
                (13 * Math.cos(b) -
                  5 * Math.cos(2 * b) -
                  2 * Math.cos(3 * b) -
                  Math.cos(4 * b))) /
                18,
          ];
        case "circles":
          return [25 + a * 0.71 * Math.sin(b), cy - a * 0.71 * Math.cos(b)];
      }
    });
    paths.push(
      line,
      line.map(([x, y]) => [100 - x, y]),
    );
  }
  return paths;
}
