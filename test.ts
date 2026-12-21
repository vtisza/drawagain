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
const length = (line: [number, number][]) =>
  line
    .slice(1)
    .reduce(
      (a, [x, y], i) => a + Math.hypot(x - line[i][0], y - line[i][1]),
      0,
    );
test("pictures stay inside the left half, mirror, and grow in detail with difficulty", () => {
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
  for (const g of groups) assert(pictureIds(g).length >= 4);
  for (const p of pictures) {
    const counts = [0, 1, 2].map((level) => {
      const paths = sheetPaths({ kind: p.group, picture: p.id }, level, 0);
      assert.deepEqual(
        paths,
        sheetPaths({ kind: p.group, picture: p.id }, level, 99),
      );
      paths.forEach((line, j) => {
        // Traceable strokes: no specks that are hard to follow.
        assert(length(line) >= 6, p.id + " has a very short stroke");
        line.forEach(([x, y], i) => {
          assert(Number.isFinite(x) && Number.isFinite(y));
          if (j % 2 === 0) {
            assert(x > 5 && x < 45 && y > 1 && y < 119, p.id);
            assert.deepEqual(paths[j + 1][i], [100 - x, y]);
          }
        });
      });
      return paths.length / 2;
    });
    // Beginner shows only the outline; details are added, never removed.
    assert(counts[0] >= 1 && counts[0] <= 2, p.id);
    assert(counts[0] <= counts[1] && counts[1] <= counts[2], p.id);
    assert(counts[2] <= 9, p.id);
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
test("workbook plans cycle through selected kinds and are reproducible", () => {
  const pages = plan(["waves", "animals", "objects"], 12, 7);
  assert.deepEqual(pages, plan(["waves", "animals", "objects"], 12, 7));
  assert.deepEqual(
    plan(["waves", "animals", "objects"], 5, 7),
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
    assert.equal(new Set(ids).size, ids.length);
    ids.forEach((id) => assert(pictureIds(g).includes(id!)));
  }
  assert(pages.every((p) => isGroup(p.kind) === !!p.picture));
  assert.notDeepEqual(plan(["animals"], 4, 1), plan(["animals"], 4, 2));
  assert.deepEqual(plan([], 5, 1), []);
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
            : plan(kinds, 9, 123),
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
