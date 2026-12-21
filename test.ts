import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { generate, families } from "./geometry.ts";
import { workbook } from "./pdf.ts";
import { kinds, groups, deck, plan, sheetPaths, isGroup } from "./exercises.ts";
import { pictures, pictureIds, flatten } from "./pictures.ts";
import en from "./locales/en.json" with { type: "json" };
test("patterns are reproducible, mirrored and within margins", () => {
  for (const k of families)
    for (const l of [0, 1, 2])
      for (const s of [0, 3, 1024, 999999]) {
        const paths = generate(k, l, s);
        assert.deepEqual(paths, generate(k, l, s));
        assert.notDeepEqual(paths, generate(k, l, s + 1));
        paths.forEach((line, j) =>
          line.forEach(([x, y], i) => {
            assert(x > 1 && x < 99 && y > 1 && y < 119);
            if (j % 2 === 0) assert.deepEqual(paths[j + 1][i], [100 - x, y]);
          }),
        );
      }
});
type Line = [number, number][];
const length = (line: Line) =>
  line
    .slice(1)
    .reduce(
      (a, [x, y], i) => a + Math.hypot(x - line[i][0], y - line[i][1]),
      0,
    );
// Sharp corners: places where the direction turns more than 60 degrees within
// 2 units (about 4 mm on paper) on each side, like a bend of radius < 7 mm.
function corners(line: Line) {
  const at: number[] = [0];
  for (let i = 1; i < line.length; i++)
    at.push(
      at[i - 1] +
        Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]),
    );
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
    const sharp = Math.acos(Math.max(-1, Math.min(1, cos))) > Math.PI / 3;
    if (sharp && !inside) count++;
    inside = sharp;
  }
  return count;
}
test("corner counter finds sharp turns but not smooth curves", () => {
  assert.equal(corners(flatten("M0 0 L20 0 L20 20 L0 20", 0.5)[0]), 2);
  assert.equal(corners(flatten("M0 0 C0 40 40 40 40 0", 0.5)[0]), 0);
});
test("pictures are mirrored halves sized and graded for recovery practice", () => {
  assert.deepEqual(flatten("M0 0 L10 0 l0 10 H0 Z", 100), [
    [
      [0, 0],
      [5, 0],
      [10, 0],
      [10, 5],
      [10, 10],
      [5, 10],
      [0, 10],
      [0, 5],
      [0, 0],
    ],
  ]);
  assert.equal(new Set(pictures.map((p) => p.id)).size, pictures.length);
  for (const g of groups) assert(pictureIds(g, 0).length >= 3, g);
  for (const p of pictures) {
    let previous = 0;
    for (const level of [0, 1, 2]) {
      if (level < p.from) continue;
      const paths = sheetPaths({ kind: p.group, picture: p.id }, level, 0);
      assert.deepEqual(
        paths,
        sheetPaths({ kind: p.group, picture: p.id }, level, 99),
      );
      const halves = paths.filter((_, j) => j % 2 === 0);
      const outline = halves.slice(0, p.outline.length);
      paths.forEach((line, j) =>
        line.forEach(([x, y], i) => {
          assert(Number.isFinite(x) && Number.isFinite(y));
          if (j % 2) return;
          // Left half, with a gap of at least 3 units (5 mm) at the centre.
          assert(x > 5 && x < 48.5 && y > 1 && y < 119, p.id + " " + x);
          assert.deepEqual(paths[j + 1][i], [100 - x, y]);
        }),
      );
      // Large, traceable strokes only: no specks or tiny loops.
      for (const line of halves) {
        const xs = line.map((q) => q[0]),
          ys = line.map((q) => q[1]);
        const size = Math.max(
          Math.max(...xs) - Math.min(...xs),
          Math.max(...ys) - Math.min(...ys),
        );
        assert(length(line) >= 12 && size >= 9, p.id + " has a small stroke");
      }
      // Outlines start near the centre line so both hands begin together.
      for (const line of outline) assert(line[0][0] > 40, p.id + " start");
      const bends = outline.reduce((a, line) => a + corners(line), 0);
      if (level === 0) {
        assert.equal(halves.length, 1, p.id + " beginner has one stroke");
        assert(bends <= 2, p.id + " beginner corners " + bends);
      }
      if (p.from === 1) assert(bends <= 4, p.id + " corners " + bends);
      assert(halves.length >= previous && halves.length <= 5, p.id);
      previous = halves.length;
    }
  }
});
test("picture decks are seeded, varied and avoid early repeats", () => {
  const pool = pictureIds("animals");
  for (const seed of [0, 42, 999999]) {
    const order = deck(pool, seed, pool.length * 3);
    assert.deepEqual(order, deck(pool, seed, pool.length * 3));
    assert.deepEqual(deck(pool, seed, 2), order.slice(0, 2));
    for (let r = 0; r < 3; r++)
      assert.equal(
        new Set(order.slice(r * pool.length, (r + 1) * pool.length)).size,
        pool.length,
      );
    order.forEach((id, i) => assert.notEqual(id, order[i + 1]));
  }
  const firsts = new Set(
    Array.from({ length: 30 }, (_, s) => deck(pool, s, 1)[0]),
  );
  assert(firsts.size > 2);
});
test("workbook plans cycle through selected kinds, respect difficulty and are reproducible", () => {
  for (const level of [0, 1, 2]) {
    const pages = plan(["waves", "animals", "objects"], 12, 7, level);
    assert.deepEqual(
      pages,
      plan(["waves", "animals", "objects"], 12, 7, level),
    );
    assert.deepEqual(
      plan(["waves", "animals", "objects"], 5, 7, level),
      pages.slice(0, 5),
    );
    assert.deepEqual(pages.map((p) => p.kind).slice(0, 4), [
      "waves",
      "animals",
      "objects",
      "waves",
    ]);
    for (const g of ["animals", "objects"] as const) {
      const ids = pages.filter((p) => p.kind === g).map((p) => p.picture);
      const pool = pictureIds(g, level);
      const first = ids.slice(0, pool.length);
      assert.equal(new Set(first).size, first.length);
      ids.forEach((id) => assert(pool.includes(id!)));
    }
    assert(pages.every((p) => isGroup(p.kind) === !!p.picture));
  }
  assert.notDeepEqual(plan(["animals"], 3, 1, 0), plan(["animals"], 3, 2, 0));
  assert.deepEqual(plan([], 5, 1, 0), []);
});
test("localized PDFs include cover, page count, font, correct size and individual mode", () => {
  const font = readFileSync("public/DejaVuSans.ttf", "base64");
  for (const t of dictionaries)
    for (const letter of [false, true])
      for (const single of [true, false]) {
        const pdf = workbook(
          t,
          single
            ? [{ kind: "animals", picture: "butterfly" }]
            : plan(kinds, 9, 123, 2),
          2,
          123,
          letter,
          true,
          true,
          single,
          font,
        );
        assert.equal(pdf.getNumberOfPages(), single ? 1 : 10);
        assert.equal(
          Math.round(pdf.internal.pageSize.height),
          letter ? 279 : 297,
        );
        assert.match(pdf.output(), /FontFile2/);
      }
});
const dictionaries: (typeof en)[] = readdirSync("locales")
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync("locales/" + f, "utf8")));
test("all translation files have complete text and matching keys", () => {
  function verify(value: unknown, template: unknown) {
    if (typeof template === "string") {
      assert(typeof value === "string" && value.trim());
      return;
    }
    assert(value && typeof value === "object");
    assert.deepEqual(
      Object.keys(value).sort(),
      Object.keys(template as object).sort(),
    );
    for (const [key, item] of Object.entries(template as object))
      verify((value as Record<string, unknown>)[key], item);
  }
  for (const t of dictionaries) verify(t, en);
});
import { normalize, direction } from "./language.ts";
test("language variants select the matching script and direction", () => {
  for (const [tag, lang, dir] of [
    ["zh-TW", "zh-Hant", "ltr"],
    ["zh-Hant-HK", "zh-Hant", "ltr"],
    ["zh-Hans-HK", "zh", "ltr"],
    ["zh-yue", "yue", "ltr"],
    ["ug-CN", "ug", "rtl"],
    ["sd-PK", "sd", "rtl"],
    ["ku-Arab-IQ", "ckb", "rtl"],
    ["kmr-TR", "ku", "ltr"],
    ["ku-Latn", "ku", "ltr"],
    ["fa-AF", "prs", "rtl"],
    ["fa-IR", "fa", "rtl"],
    ["iw-IL", "he", "rtl"],
    ["ar", "ar", "rtl"],
    ["ps-AF", "ps", "rtl"],
    ["ur-PK", "ur", "rtl"],
    ["az-Latn", "az", "ltr"],
  ]) {
    assert.equal(normalize(tag), lang);
    assert.equal(direction(normalize(tag)), dir);
  }
});
