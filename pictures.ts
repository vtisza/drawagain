import type { Point } from "./geometry.ts";

// Symmetric pictures drawn as two halves at the same time.
//
// Each picture stores only its left half, in a box whose centre line is
// x = 50. The right half is its mirror image. Keep every point at x <= 47 so
// a small gap stays between the halves for both pencils. Start outline strokes
// near the centre line at the top, so both hands begin together, move outward
// and meet again at the bottom.
//
// `from` is the easiest difficulty that shows the picture. Beginner pictures
// have one smooth outline stroke with at most two sharp corners. `more` adds
// large details at the intermediate (1) and advanced (2) levels. Strokes are
// SVG path data (M, L, H, V, C, Q and Z, absolute or relative). Tests in
// test.ts enforce these rules, minimum detail size and the centre gap.
export const groups = ["animals", "nature", "objects"] as const;
export type Group = (typeof groups)[number];
export type Picture = {
  id: string;
  group: Group;
  from: 0 | 1 | 2;
  outline: string[];
  more?: { 1?: string[]; 2?: string[] };
};

// A closed circle starting at its top, as four cubic Bézier arcs.
function circle(cx: number, cy: number, r: number) {
  const k = 0.5523 * r;
  return (
    `M${cx} ${cy - r}` +
    `C${cx + k} ${cy - r} ${cx + r} ${cy - k} ${cx + r} ${cy}` +
    `C${cx + r} ${cy + k} ${cx + k} ${cy + r} ${cx} ${cy + r}` +
    `C${cx - k} ${cy + r} ${cx - r} ${cy + k} ${cx - r} ${cy}` +
    `C${cx - r} ${cy - k} ${cx - k} ${cy - r} ${cx} ${cy - r}Z`
  );
}

export const pictures: Picture[] = [
  {
    id: "butterfly",
    group: "animals",
    from: 0,
    outline: [
      "M47 30 C40 6 6 2 6 26 C6 42 28 46 42 50 C24 56 10 68 16 84 C22 98 42 94 47 74",
    ],
    more: { 1: ["M28 6 C36 10 42 18 45 26"], 2: [circle(24, 26, 8)] },
  },
  {
    id: "ladybug",
    group: "animals",
    from: 1,
    outline: ["M47 8 C38 8 32 12 30 18 C14 24 4 40 4 58 C4 82 24 96 47 96"],
    more: {
      1: [circle(24, 50, 9)],
      2: [circle(26, 78, 7), "M30 18 C36 22 42 24 47 24"],
    },
  },
  {
    id: "bear",
    group: "animals",
    from: 0,
    outline: [
      "M47 16 C38 16 30 18 24 22 C24 12 16 6 10 10 C4 14 4 24 12 30 C6 40 4 50 4 58 C4 80 22 94 47 94",
    ],
    more: {
      1: [circle(30, 46, 7)],
      2: ["M47 58 C38 58 32 64 32 70 C32 78 40 82 47 82"],
    },
  },
  {
    id: "bunny",
    group: "animals",
    from: 0,
    outline: [
      "M47 40 C42 38 38 38 34 39 C34 22 30 4 22 4 C14 4 12 22 16 42 C8 50 6 62 8 72 C12 88 28 96 47 96",
    ],
    more: { 1: [circle(30, 60, 6.5)], 2: ["M34 80 L12 77"] },
  },
  {
    id: "owl",
    group: "animals",
    from: 1,
    outline: [
      "M47 20 C38 18 26 16 14 6 C16 18 14 26 10 34 C4 50 4 76 18 88 C28 96 40 98 47 98",
    ],
    more: {
      1: [circle(32, 40, 11)],
      2: ["M12 54 C22 62 24 76 20 88", "M47 50 L40 55 L47 66"],
    },
  },
  {
    id: "cat",
    group: "animals",
    from: 1,
    outline: [
      "M47 24 C40 22 32 22 26 24 L14 6 L12 32 C4 44 4 62 10 74 C18 90 32 94 47 94",
    ],
    more: { 1: [circle(32, 50, 7)], 2: ["M34 70 L12 66"] },
  },
  {
    id: "apple",
    group: "nature",
    from: 0,
    outline: ["M47 24 C36 12 6 16 6 48 C6 78 28 98 47 90"],
    more: {
      1: ["M46 20 C46 8 40 0 30 -4 C28 8 36 16 46 20 Z"],
      2: ["M16 42 C18 34 22 30 28 28"],
    },
  },
  {
    id: "sun",
    group: "nature",
    from: 0,
    outline: ["M47 24 C32 24 22 36 22 50 C22 64 32 76 47 76"],
    more: {
      1: ["M2 50 L16 50", "M14 14 L25 25", "M14 86 L25 75"],
      2: ["M34 60 C38 66 42 68 47 68"],
    },
  },
  {
    id: "tree",
    group: "nature",
    from: 0,
    outline: [
      "M47 6 C34 4 22 10 22 20 C10 20 4 30 6 42 C8 56 22 64 38 62 L38 96",
    ],
    more: { 1: [circle(22, 38, 8)], 2: [circle(37, 24, 6.5)] },
  },
  {
    id: "leaf",
    group: "nature",
    from: 0,
    outline: ["M47 4 C30 22 10 44 10 64 C10 84 30 96 47 96"],
    more: { 1: ["M46 74 L24 58"], 2: ["M46 48 L30 34"] },
  },
  {
    id: "tulip",
    group: "nature",
    from: 1,
    outline: [
      "M47 10 L38 28 L24 10 C20 30 20 50 30 58 C36 62 42 64 47 64",
      "M46 64 L46 98",
    ],
    more: { 2: ["M46 90 C32 88 22 78 24 66 C38 70 46 78 46 90 Z"] },
  },
  {
    id: "mushroom",
    group: "nature",
    from: 1,
    outline: [
      "M47 14 C24 14 4 30 4 50 C4 54 8 56 30 56 C30 70 28 84 32 94 L47 94",
    ],
    more: { 1: [circle(24, 34, 8)] },
  },
  {
    id: "pine",
    group: "nature",
    from: 2,
    outline: ["M47 4 L24 34 L36 34 L14 64 L30 64 L8 92 L47 92"],
  },
  {
    id: "house",
    group: "objects",
    from: 0,
    outline: ["M47 12 L16 42 L16 96 L47 96"],
    more: {
      1: ["M47 66 L38 66 L38 96"],
      2: ["M22 52 L34 52 L34 64 L22 64 Z"],
    },
  },
  {
    id: "balloon",
    group: "objects",
    from: 0,
    outline: ["M47 8 C20 8 8 30 12 50 C16 70 34 80 44 84 L40 92 L47 92"],
    more: { 1: ["M22 30 C24 22 30 16 38 14"] },
  },
  {
    id: "kite",
    group: "objects",
    from: 0,
    outline: ["M47 6 L14 40 L47 94"],
    more: {
      1: ["M46 40 L16 40"],
    },
  },
  {
    id: "vase",
    group: "objects",
    from: 0,
    outline: ["M47 10 L32 10 C32 28 10 40 10 64 C10 84 26 96 47 96"],
    more: { 1: ["M46 60 L11 60"], 2: ["M46 74 L13 74"] },
  },
  {
    id: "bell",
    group: "objects",
    from: 1,
    outline: ["M47 10 C34 10 26 20 24 36 C22 58 18 68 6 78 L47 78"],
    more: { 1: ["M47 80 C40 80 36 84 36 88 C36 92 40 96 47 96"] },
  },
  {
    id: "rocket",
    group: "objects",
    from: 2,
    outline: ["M47 4 C38 12 30 26 30 42 L30 76 L14 92 L30 92 L32 86 L47 86"],
    more: { 2: ["M47 34 C38 34 34 40 34 46 C34 52 38 58 47 58"] },
  },
];

// Pictures of a group available at a difficulty level.
export const pictureIds = (group: Group, level = 2) =>
  pictures.filter((p) => p.group === group && p.from <= level).map((p) => p.id);
export const findPicture = (id: string) => pictures.find((p) => p.id === id)!;

// Flatten SVG path data into polylines, one per subpath.
export function flatten(d: string, step = 1): Point[][] {
  const tokens = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? [];
  const out: Point[][] = [];
  let line: Point[] = [],
    cmd = "",
    x = 0,
    y = 0,
    i = 0;
  const num = () => +tokens[i++];
  function curve(points: Point[]) {
    const all: Point[] = [[x, y], ...points];
    let length = 0;
    for (let j = 1; j < all.length; j++)
      length += Math.hypot(
        all[j][0] - all[j - 1][0],
        all[j][1] - all[j - 1][1],
      );
    const n = Math.max(2, Math.ceil(length / step));
    for (let s = 1; s <= n; s++) {
      const t = s / n,
        u = 1 - t;
      const w =
        all.length === 4
          ? [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]
          : all.length === 3
            ? [u * u, 2 * u * t, t * t]
            : [u, t];
      line.push([
        w.reduce((a, c, k) => a + c * all[k][0], 0),
        w.reduce((a, c, k) => a + c * all[k][1], 0),
      ]);
    }
    [x, y] = all[all.length - 1];
  }
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++];
    const rel = cmd === cmd.toLowerCase(),
      ox = rel ? x : 0,
      oy = rel ? y : 0;
    switch (cmd.toUpperCase()) {
      case "M":
        if (line.length > 1) out.push(line);
        x = ox + num();
        y = oy + num();
        line = [[x, y]];
        cmd = rel ? "l" : "L";
        break;
      case "L":
        curve([[ox + num(), oy + num()]]);
        break;
      case "H":
        curve([[ox + num(), y]]);
        break;
      case "V":
        curve([[x, oy + num()]]);
        break;
      case "Q":
        curve([
          [ox + num(), oy + num()],
          [ox + num(), oy + num()],
        ]);
        break;
      case "C":
        curve([
          [ox + num(), oy + num()],
          [ox + num(), oy + num()],
          [ox + num(), oy + num()],
        ]);
        break;
      case "Z":
        if (line.length && (x !== line[0][0] || y !== line[0][1]))
          curve([line[0]]);
        break;
      default:
        throw new Error("Unsupported path command: " + cmd);
    }
  }
  if (line.length > 1) out.push(line);
  return out;
}

export type Box = { x: number; y: number; w: number; h: number };
// Left-half strokes of a picture at a difficulty level, with their mirror
// images, scaled to fill the box around its vertical centre line. Each level
// is fitted on its own so beginner outlines are as large as possible.
export function fitPicture(picture: Picture, level: number, box: Box) {
  const strokes = [
    ...picture.outline,
    ...(level >= 1 ? (picture.more?.[1] ?? []) : []),
    ...(level >= 2 ? (picture.more?.[2] ?? []) : []),
  ];
  const all = strokes.flatMap((d) => flatten(d)).flat();
  const ys = all.map((p) => p[1]);
  const x0 = Math.min(...all.map((p) => p[0])),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys);
  const s = Math.min(box.w / 2 / (50 - x0), box.h / (y1 - y0)),
    mid = box.x + box.w / 2,
    top = box.y + (box.h - (y1 - y0) * s) / 2;
  return strokes
    .flatMap((d) => flatten(d, 0.6 / s))
    .map((line) => {
      const left = line.map(([px, py]): Point => [
        mid - (50 - px) * s,
        top + (py - y0) * s,
      ]);
      return [left, left.map(([x, y]): Point => [2 * mid - x, y])];
    });
}
