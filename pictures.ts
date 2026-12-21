import type { Point } from "./geometry.ts";

// Hand-drawn pictures for bilateral tracing.
//
// Each picture is a list of layers. Layer 0 is the outline shown at every
// difficulty. Layers 1 and 2 add details at the intermediate and advanced
// levels. Every stroke is SVG path data (M, L, H, V, C, Q and Z, absolute or
// relative) in any coordinate box; pictures are scaled to fit the page.
// A stroke's first point gets the start dot, so begin strokes at the top or
// on the outer side. Keep details large and few: these sheets are for people
// rebuilding fine motor control.
export const groups = ["animals", "nature", "objects"] as const;
export type Group = (typeof groups)[number];
export type Picture = {
  id: string;
  group: Group;
  layers: [string[], string[], string[]];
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
    layers: [
      [
        "M50 32 C42 8 8 2 8 26 C8 42 28 48 46 50 C26 54 10 66 16 82 C22 96 44 92 50 68 C56 92 78 96 84 82 C90 66 74 54 54 50 C72 48 92 42 92 26 C92 2 58 8 50 32 Z",
      ],
      ["M32 10 C40 14 44 20 47 30", "M68 10 C60 14 56 20 53 30"],
      [circle(28, 27, 8), circle(72, 27, 8)],
    ],
  },
  {
    id: "fish",
    group: "animals",
    layers: [
      [
        "M5 50 C20 22 56 20 72 44 L94 26 C88 42 88 58 94 74 L72 56 C56 80 20 78 5 50 Z",
      ],
      ["M38 32 C46 42 46 58 38 68"],
      [circle(22, 44, 6), "M34 26 C40 14 52 12 60 18"],
    ],
  },
  {
    id: "bird",
    group: "animals",
    layers: [
      [
        "M4 34 L18 28 C20 12 40 10 46 26 C56 40 72 44 96 34 C88 56 78 70 56 76 C34 82 18 66 18 42 Z",
      ],
      ["M38 50 C54 44 68 48 74 58 C62 66 48 62 38 50 Z"],
      [circle(31, 27, 5), "M44 79 L40 98", "M56 77 L57 98"],
    ],
  },
  {
    id: "cat",
    group: "animals",
    layers: [
      [
        "M20 32 L22 6 L42 22 C47 20 53 20 58 22 L78 6 L80 32 C92 50 86 84 50 88 C14 84 8 50 20 32 Z",
      ],
      [circle(37, 50, 7), circle(63, 50, 7)],
      ["M38 66 C42 74 50 74 50 66 C50 74 58 74 62 66"],
    ],
  },
  {
    id: "owl",
    group: "animals",
    layers: [
      [
        "M26 26 L20 4 L40 16 C46 14 54 14 60 16 L80 4 L74 26 C90 46 88 80 70 92 C60 98 40 98 30 92 C12 80 10 46 26 26 Z",
      ],
      [circle(38, 40, 11), circle(62, 40, 11)],
      [
        "M45 54 L50 64 L55 54",
        "M22 56 C30 66 32 78 28 88",
        "M78 56 C70 66 68 78 72 88",
      ],
    ],
  },
  {
    id: "snail",
    group: "animals",
    layers: [
      [
        "M60 12 C78 12 92 26 92 42 C92 58 78 70 60 70 C42 70 28 58 28 42 C28 26 42 12 60 12 Z",
        "M4 84 C4 70 16 64 24 72 L28 78 L90 78 C96 78 96 88 90 88 L10 88 C6 88 4 87 4 84 Z",
      ],
      ["M60 42 C66 38 70 46 64 50 C54 56 46 44 52 34 C62 20 82 30 80 46"],
      ["M12 68 L4 46", "M20 67 L22 44"],
    ],
  },
  {
    id: "tree",
    group: "nature",
    layers: [
      [
        "M42 98 L42 72 C20 76 4 62 12 46 C2 30 16 10 32 14 C38 0 62 0 68 14 C84 10 98 30 88 46 C96 62 80 76 58 72 L58 98 Z",
      ],
      ["M50 72 L50 44", "M50 58 L66 46"],
      [circle(30, 38, 6), circle(72, 30, 6)],
    ],
  },
  {
    id: "tulip",
    group: "nature",
    layers: [
      [
        "M30 12 L40 28 L50 8 L60 28 L70 12 C76 34 72 54 50 58 C28 54 24 34 30 12 Z",
      ],
      ["M50 58 L50 98"],
      [
        "M50 90 C36 88 26 74 28 62 C42 66 50 76 50 90 Z",
        "M50 90 C64 88 74 74 72 62 C58 66 50 76 50 90 Z",
      ],
    ],
  },
  {
    id: "sun",
    group: "nature",
    layers: [
      [circle(50, 50, 20)],
      ["M50 2 L50 24", "M98 50 L76 50", "M50 98 L50 76", "M2 50 L24 50"],
      ["M16 16 L32 32", "M84 16 L68 32", "M84 84 L68 68", "M16 84 L32 68"],
    ],
  },
  {
    id: "leaf",
    group: "nature",
    layers: [
      ["M10 90 C10 42 40 10 90 10 C90 58 60 90 10 90 Z"],
      ["M10 90 L72 28"],
      ["M40 60 L40 34", "M40 60 L68 60"],
    ],
  },
  {
    id: "mushroom",
    group: "nature",
    layers: [
      ["M30 56 L6 56 C6 14 94 14 94 56 L70 56 L72 94 L28 94 Z"],
      [circle(32, 36, 7), circle(66, 32, 7)],
      [],
    ],
  },
  {
    id: "apple",
    group: "nature",
    layers: [
      [
        "M50 26 C36 12 8 18 10 50 C12 80 34 98 50 88 C66 98 88 80 90 50 C92 18 64 12 50 26 Z",
      ],
      ["M50 26 C50 16 52 8 56 2"],
      ["M54 12 C62 0 78 2 82 6 C74 16 60 16 54 12 Z"],
    ],
  },
  {
    id: "cloud",
    group: "nature",
    layers: [
      [
        "M20 60 C4 60 4 38 20 38 C20 18 46 14 52 30 C60 16 86 20 82 40 C96 42 96 60 82 60 Z",
      ],
      ["M30 68 L24 92", "M70 68 L64 92"],
      ["M50 68 L44 92"],
    ],
  },
  {
    id: "house",
    group: "objects",
    layers: [
      ["M16 96 L16 46 L50 14 L84 46 L84 96 Z"],
      ["M42 96 L42 70 L58 70 L58 96"],
      ["M22 54 L36 54 L36 66 L22 66 Z", "M64 54 L78 54 L78 66 L64 66 Z"],
    ],
  },
  {
    id: "cup",
    group: "objects",
    layers: [
      ["M14 30 L80 30 L74 86 C73 92 68 96 62 96 L32 96 C26 96 21 92 20 86 Z"],
      ["M78 44 C98 44 98 74 75 74"],
      ["M36 22 C30 14 42 8 36 0", "M56 22 C50 14 62 8 56 0"],
    ],
  },
  {
    id: "umbrella",
    group: "objects",
    layers: [
      [
        "M4 52 C4 16 96 16 96 52 C88 46 80 46 73 52 C66 46 58 46 50 52 C42 46 34 46 27 52 C20 46 12 46 4 52 Z",
        "M50 52 L50 90 C50 100 36 100 36 90",
      ],
      ["M50 25 C38 32 30 42 27 50", "M50 25 C62 32 70 42 73 50"],
      [],
    ],
  },
  {
    id: "boat",
    group: "objects",
    layers: [
      ["M4 62 L96 62 L80 88 L20 88 Z", "M54 54 L54 8 L88 54 Z"],
      ["M46 54 L46 18 L16 54 Z"],
      ["M4 100 C16 94 28 106 40 100 C52 94 64 106 76 100 C84 96 92 98 96 100"],
    ],
  },
  {
    id: "balloon",
    group: "objects",
    layers: [
      [
        "M50 8 C80 8 90 34 82 56 C74 72 58 80 50 82 C42 80 26 72 18 56 C10 34 20 8 50 8 Z",
      ],
      ["M50 82 C40 94 60 104 50 116"],
      ["M30 34 C32 26 38 20 46 18"],
    ],
  },
];

export const pictureIds = (group: Group) =>
  pictures.filter((p) => p.group === group).map((p) => p.id);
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
// Strokes of a picture up to a difficulty level, scaled to fill the box, so
// beginner outlines are drawn as large as possible.
export function fitPicture(picture: Picture, level: number, box: Box) {
  const strokes = picture.layers.slice(0, level + 1).flat();
  const all = strokes.flatMap((d) => flatten(d)).flat();
  const xs = all.map((p) => p[0]),
    ys = all.map((p) => p[1]);
  const [x0, x1, y0, y1] = [
    Math.min(...xs),
    Math.max(...xs),
    Math.min(...ys),
    Math.max(...ys),
  ];
  const s = Math.min(box.w / (x1 - x0), box.h / (y1 - y0)),
    dx = box.x + (box.w - (x1 - x0) * s) / 2 - x0 * s,
    dy = box.y + (box.h - (y1 - y0) * s) / 2 - y0 * s;
  return strokes
    .flatMap((d) => flatten(d, 0.6 / s))
    .map((line) => line.map(([px, py]): Point => [dx + px * s, dy + py * s]));
}
