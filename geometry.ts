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

// Line patterns in the 100 by 120 page area, drawn in rows on the left half
// (x from 5 to 44) and mirrored on the right. Difficulty follows the same
// rules as the pictures (see test.ts): each level adds rows and turns, while
// curves stay wide enough to follow and lines stay far enough apart that a
// shaky hand does not run into the next one.
const W = 39;
// Tightest bend of a wave crest by level, in page units (about 8, 4 and 3 mm).
const crest = [4.6, 2.4, 1.6];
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
  const space = 120 / rows;
  const paths: Point[][] = [];
  for (let row = 0; row < rows; row++) {
    const cy = (row + 0.5) * space,
      vary = 0.9 + 0.1 * random();
    let line: Point[];
    switch (kind) {
      case "waves": {
        // Whole cycles: 1, then 1 or 2, then 2 or 3.
        const k = Math.max(1, level) + Math.floor(random() * (level ? 2 : 1)),
          a =
            Math.min(
              space * 0.36,
              (W * W) / (4 * Math.PI ** 2 * k * k * crest[level]),
            ) * vary,
          n = 240;
        line = Array.from({ length: n + 1 }, (_, i): Point => {
          const t = i / n;
          return [5 + t * W, cy - a * Math.sin(2 * Math.PI * k * t)];
        });
        break;
      }
      case "peaks": {
        // One, two or three peaks between valleys, tips no sharper than 40°.
        const p = level + 1,
          h = space * 0.68 * vary;
        line = Array.from({ length: 2 * p + 1 }, (_, i): Point => [
          5 + (i * W) / (2 * p),
          cy + (h / 2) * (i % 2 ? -1 : 1),
        ]);
        break;
      }
      case "dots": {
        // Dots to join left to right, staying well inside their own row.
        const steps = 4 + 2 * level,
          a = space * 0.15;
        line = Array.from({ length: steps + 1 }, (_, i): Point => [
          5 + (i * W) / steps,
          cy + a * (random() * 2 - 1),
        ]);
        break;
      }
      case "spirals": {
        // Archimedean spiral from the middle out, with arms at least 12, 8
        // and 6 mm apart.
        const R = Math.min(19, space * 0.44) * (0.92 + 0.08 * random()),
          turns = 1.5 + 0.5 * level + random() * 0.25,
          start = level ? 0.2 : 0.25,
          n = 400;
        line = Array.from({ length: n + 1 }, (_, i): Point => {
          const t = i / n,
            angle = 2 * Math.PI * turns * t,
            r = R * (start + (1 - start) * t);
          return [25 + r * Math.cos(angle), cy + r * Math.sin(angle)];
        });
        break;
      }
      case "hearts":
      case "circles": {
        const a = (44 + 9 * random()) / rows,
          n = 240;
        line = Array.from({ length: n + 1 }, (_, i): Point => {
          const b = (i / n) * 2 * Math.PI;
          return kind === "circles"
            ? [25 + a * 0.71 * Math.sin(b), cy - a * 0.71 * Math.cos(b)]
            : [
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
        });
        break;
      }
    }
    paths.push(
      line,
      line.map(([x, y]) => [100 - x, y]),
    );
  }
  return paths;
}
