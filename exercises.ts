import { families, generate, type Family, type Point } from "./geometry.ts";
import { pictures, pictureIds, findPicture, picturePaths } from "./pictures.ts";
import type en from "./locales/en.json";

// Catalog of everything a workbook page can show, in groups. Line patterns
// and some shapes are generated in geometry.ts; the other items are drawn
// pictures from pictures.ts. The form, library, preview and PDF all use this
// catalog. To add a kind of task, add its items to a group here and return
// their paths from sheetPaths.
export const groups = [
  "lines",
  "shapes",
  "animals",
  "nature",
  "objects",
] as const;
export type Group = (typeof groups)[number];
const patternGroups: Record<Family, Group> = {
  waves: "lines",
  peaks: "lines",
  spirals: "lines",
  dots: "lines",
  circles: "shapes",
  hearts: "shapes",
};
export { families };
export const isGroup = (id: string): id is Group =>
  (groups as readonly string[]).includes(id);
export const isFamily = (id: string): id is Family =>
  (families as readonly string[]).includes(id);

// Items of a group available at a difficulty level, patterns first.
export const items = (group: Group, level: number) => [
  ...families.filter((f) => patternGroups[f] === group),
  ...pictureIds(group, level),
];

export type Sheet = { group: Group; item: string };
export const groupOf = (item: string): Group =>
  isFamily(item) ? patternGroups[item] : findPicture(item).group;

// Page heading and instruction. Patterns keep their own names and tips;
// pictures use the group name and a tip for their layout.
type Dictionary = typeof en;
export const title = (t: Dictionary, sheet: Sheet) =>
  isFamily(sheet.item) ? t.names[sheet.item] : t.names[sheet.group];
// Single sheets have no cover page, so they also say which hand goes where.
export function tip(t: Dictionary, sheet: Sheet, single = false) {
  const text = isFamily(sheet.item)
    ? t.tips[sheet.item]
    : (findPicture(sheet.item).layout ?? "half") === "half"
      ? t.tips.pictures
      : t.tips.twins;
  return single ? text + " " + t.hands : text;
}

function rng(seed: number) {
  let state = Math.imul(seed ^ (seed >>> 16), 0x9e3779b1) >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// Seeded order of a pool: every item appears once before any repeats, and
// the same item never follows itself. Earlier entries do not depend on n.
export function deck<T>(pool: readonly T[], seed: number, n: number): T[] {
  const random = rng(seed);
  const out: T[] = [];
  while (out.length < n) {
    const round = [...pool];
    for (let i = round.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [round[i], round[j]] = [round[j], round[i]];
    }
    if (round.length > 1 && round[0] === out[out.length - 1])
      round.push(round.shift()!);
    out.push(...round);
  }
  return out.slice(0, n);
}

// Workbook pages: cycle through the selected groups in order. Each group
// draws its items from its own seeded deck of what suits the difficulty
// level, so a new seed gives a different selection and order while the same
// seed and level reproduce the workbook.
export function plan(
  selected: Group[],
  count: number,
  seed: number,
  level: number,
): Sheet[] {
  if (!selected.length) return [];
  const used = new Map<Group, number>(),
    decks = new Map<Group, string[]>();
  return Array.from({ length: count }, (_, j) => {
    const group = selected[j % selected.length];
    const k = used.get(group) ?? 0;
    used.set(group, k + 1);
    if (!decks.has(group))
      decks.set(
        group,
        deck(
          items(group, level),
          seed + 7919 * (groups.indexOf(group) + 1),
          Math.ceil(count / selected.length),
        ),
      );
    return { group, item: decks.get(group)![k] };
  });
}

// Items of a group at a level in catalog order, for the library.
export const gallery = (group: Group, level: number): Sheet[] =>
  items(group, level).map((item) => ({ group, item }));

// Paired left and mirrored right paths in the 100 by 120 page area.
export function sheetPaths(sheet: Sheet, level: number, seed: number) {
  return isFamily(sheet.item)
    ? generate(sheet.item, level, seed)
    : picturePaths(findPicture(sheet.item), level);
}
export { pictures };

// Connect-the-dots pages show the dots alone; beginners also get a faint
// guide line between them.
export const dotsOnly = (sheet: Sheet) => sheet.item === "dots";
export const guideLine = (sheet: Sheet, level: number) =>
  dotsOnly(sheet) && level === 0;

// A solid arrowhead a few units along a stroke, pointing the way to draw,
// as three points: wing, tip, wing.
export function arrow(line: Point[], size = 2.4, at = 6): Point[] {
  // Point at a distance along the line, interpolated within its segment.
  function along(d: number): Point {
    for (let i = 1; i < line.length; i++) {
      const [x0, y0] = line[i - 1],
        [x1, y1] = line[i],
        step = Math.hypot(x1 - x0, y1 - y0);
      if (d <= step || i === line.length - 1) {
        const t = step ? Math.min(1, d / step) : 0;
        return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
      }
      d -= step;
    }
    return line[0];
  }
  const tip = along(at),
    back = along(at - 1.5),
    angle = Math.atan2(tip[1] - back[1], tip[0] - back[0]),
    wing = (turn: number): Point => [
      tip[0] - size * Math.cos(angle + turn),
      tip[1] - size * Math.sin(angle + turn),
    ];
  return [wing(0.56), tip, wing(-0.56)];
}
