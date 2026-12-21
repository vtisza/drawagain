import { families, generate, type Family, type Point } from "./geometry.ts";
import {
  groups,
  pictureIds,
  findPicture,
  fitPicture,
  type Group,
} from "./pictures.ts";

// Catalog of everything a workbook page can show. Generated patterns and
// picture groups share one list so the form, library and PDF treat them
// alike. To add a new kind of task, add its keys here, return its paths from
// sheetPaths, and add a name and tip to every dictionary.
export { families, groups };
export type Kind = Family | Group;
export const kinds: Kind[] = [...families, ...groups];
export const isGroup = (kind: string): kind is Group =>
  (groups as readonly string[]).includes(kind);
export const isKind = (kind: string): kind is Kind =>
  (kinds as string[]).includes(kind);
// Dictionary key of the instruction shown on a page.
export const tipKey = (kind: Kind) => (isGroup(kind) ? "pictures" : kind);

export type Sheet = { kind: Kind; picture?: string };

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

// Workbook pages: cycle through the selected kinds in order. Each picture
// group draws its pictures from its own seeded deck, so a new seed gives a
// different selection and order while the same seed reproduces the workbook.
export function plan(selected: Kind[], count: number, seed: number): Sheet[] {
  if (!selected.length) return [];
  const used = new Map<Group, number>(),
    decks = new Map<Group, string[]>();
  return Array.from({ length: count }, (_, j) => {
    const kind = selected[j % selected.length];
    if (!isGroup(kind)) return { kind };
    const k = used.get(kind) ?? 0;
    used.set(kind, k + 1);
    if (!decks.has(kind))
      decks.set(
        kind,
        deck(
          pictureIds(kind),
          seed + 7919 * (groups.indexOf(kind) + 1),
          Math.ceil(count / selected.length),
        ),
      );
    return { kind, picture: decks.get(kind)![k] };
  });
}

// Every picture of a group in catalog order, for browsing in the library.
export const gallery = (group: Group): Sheet[] =>
  pictureIds(group).map((picture) => ({ kind: group, picture }));

// Paired left and mirrored right paths in the 100 by 120 page area.
export function sheetPaths(sheet: Sheet, level: number, seed: number) {
  if (!isGroup(sheet.kind)) return generate(sheet.kind, level, seed);
  const paths: Point[][] = [];
  for (const line of fitPicture(findPicture(sheet.picture!), level, {
    x: 6,
    y: 12,
    w: 38,
    h: 96,
  }))
    paths.push(
      line,
      line.map(([x, y]): Point => [100 - x, y]),
    );
  return paths;
}
