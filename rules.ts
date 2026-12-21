import type { Point } from "./geometry.ts";

// Difficulty rules shared by every task, patterns and pictures alike, in page
// units (100 by 120; one unit is about 1.8 mm on A4). test.ts checks every
// item at every level it appears at against these rules.
export const limits = [
  // Beginner: smooth lines, at most two corners, never doubling back, and
  // 12 mm between lines.
  { corners: 2, reversals: 0, clearance: 6.7 },
  // Intermediate: up to four corners and two sharp turns back, 8 mm apart.
  { corners: 4, reversals: 2, clearance: 4.4 },
  // Advanced: up to eight corners, 6 mm apart.
  { corners: 8, reversals: Infinity, clearance: 3.3 },
];

type Line = Point[];
const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// Points every `step` units along a polyline, so sparse and dense lines are
// measured alike.
export function resample(line: Line, step = 0.5): Line {
  const out: Line = [line[0]];
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1],
      b = line[i],
      n = Math.max(1, Math.ceil(dist(a, b) / step));
    for (let s = 1; s <= n; s++)
      out.push([
        a[0] + ((b[0] - a[0]) * s) / n,
        a[1] + ((b[1] - a[1]) * s) / n,
      ]);
  }
  return out;
}
const arcs = (line: Line) => {
  const at = [0];
  for (let i = 1; i < line.length; i++)
    at.push(at[i - 1] + dist(line[i], line[i - 1]));
  return at;
};
export const length = (line: Line) => arcs(line).at(-1)!;

// Places where the direction turns more than `angle` degrees within 2 units
// (about 4 mm) on each side. At 60 degrees these are corners, like a bend
// of radius under 7 mm; at 140 degrees the pencil has to turn back.
export function turns(line: Line, angle = 60) {
  line = resample(line);
  const at = arcs(line);
  let count = 0,
    inside = false;
  for (let i = 1; i < line.length - 1; i++) {
    let a = i,
      b = i;
    while (a > 0 && at[i] - at[a] < 2) a--;
    while (b < line.length - 1 && at[b] - at[i] < 2) b++;
    if (at[i] - at[a] < 2 || at[b] - at[i] < 2) continue;
    const u = [line[i][0] - line[a][0], line[i][1] - line[a][1]],
      v = [line[b][0] - line[i][0], line[b][1] - line[i][1]];
    const cos =
      (u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v);
    const sharp =
      Math.acos(Math.max(-1, Math.min(1, cos))) > (angle * Math.PI) / 180;
    if (sharp && !inside) count++;
    inside = sharp;
  }
  return count;
}

const closed = (line: Line) => dist(line[0], line.at(-1)!) < 0.5;

// Problems with a page of paired paths (left, mirrored right, ...) at a
// level. `dots` pages are checked as dots to join, not as lines. With
// `inward`, closed strokes must start toward the middle of the page, as
// shapes copied on both sides do; halves of one picture skip this.
export function check(
  paths: Point[][],
  level: number,
  dots = false,
  inward = true,
): string[] {
  const rule = limits[level],
    problems: string[] = [];
  const lines = paths.map((p) => resample(p));
  if (dots) {
    // The next dot of a row is clearly nearer than any dot of another row.
    for (let j = 0; j < paths.length; j++)
      paths[j].slice(0, -1).forEach((p, i) => {
        const next = dist(p, paths[j][i + 1]);
        paths.forEach((other, k) => {
          if (k !== j)
            for (const q of other)
              if (dist(p, q) < 1.3 * next)
                problems.push(`dot ${j}:${i} is close to another row`);
        });
      });
    return problems;
  }
  lines.forEach((line, j) => {
    const c = turns(line),
      r = turns(line, 140);
    if (c > rule.corners) problems.push(`stroke ${j} has ${c} corners`);
    if (r > rule.reversals) problems.push(`stroke ${j} turns back ${r} times`);
  });
  // Start dots: clear of other strokes' ends, and either on a line the
  // stroke continues from or clear of other lines.
  const partner = (j: number) => j ^ 1;
  lines.forEach((line, j) => {
    const start = line[0];
    lines.forEach((other, k) => {
      if (k === j || k === partner(j)) return;
      for (const end of [other[0], other.at(-1)!])
        if (dist(start, end) < 3)
          problems.push(`start ${j} is near end of ${k}`);
      const near = Math.min(...other.map((q) => dist(start, q)));
      if (near >= 0.5 && near < 3)
        problems.push(`start ${j} is near line ${k}`);
    });
  });
  // Closed shapes copied side by side start toward the middle of the page.
  lines.forEach((line, j) => {
    if (!inward || !closed(line)) return;
    const at = arcs(line),
      i = at.findIndex((a) => a >= 3),
      toward = (line[i][0] - line[0][0]) * (j % 2 ? -1 : 1);
    if (toward <= 0) problems.push(`closed stroke ${j} starts outward`);
  });
  // Clearance between lines, away from line ends and joins.
  const avoid: Point[] = [];
  lines.forEach((line, j) => {
    avoid.push(line[0], line.at(-1)!);
    lines.forEach((other, k) => {
      if (k !== j)
        for (const p of line)
          if (other.some((q) => dist(p, q) < 0.5)) avoid.push(p);
    });
  });
  const free = (p: Point) => avoid.every((q) => dist(p, q) > 5);
  const pts = lines.flatMap((line, j) => {
    const at = arcs(line);
    return line
      .map((p, i) => ({ p, j, a: at[i] }))
      .filter((x, i) => i % 2 === 0 && free(x.p));
  });
  const gap = rule.clearance;
  let worst = Infinity,
    where = "";
  for (let m = 0; m < pts.length; m++)
    for (let n = m + 1; n < pts.length; n++) {
      const a = pts[m],
        b = pts[n];
      if (Math.abs(a.p[0] - b.p[0]) >= gap || Math.abs(a.p[1] - b.p[1]) >= gap)
        continue;
      if (a.j === b.j) {
        const along = Math.abs(a.a - b.a),
          loop = closed(lines[a.j]) ? length(lines[a.j]) - along : Infinity;
        if (Math.min(along, loop) <= 4 * gap) continue;
      }
      if (dist(a.p, b.p) < worst) {
        worst = dist(a.p, b.p);
        where = `${a.j}@${a.p.map(Math.round)} ${b.j}@${b.p.map(Math.round)}`;
      }
    }
  if (worst < gap)
    problems.push(`lines ${worst.toFixed(1)} apart (${where}), need ${gap}`);
  return problems;
}
