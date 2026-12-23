import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { generate, families } from "./geometry.ts";
import { workbook } from "./pdf.ts";
import {
  groups,
  items,
  deck,
  plan,
  sheetPaths,
  groupOf,
  isFamily,
  arrow,
  guideLine,
  dotsOnly,
  tip,
} from "./exercises.ts";
import { pictures, pictureIds, flatten, findPicture } from "./pictures.ts";
import { check, limits, length, turns } from "./rules.ts";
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
test("turn counter finds corners and turns back but not smooth curves", () => {
  assert.equal(turns(flatten("M0 0 L20 0 L20 20 L0 20", 0.5)[0]), 2);
  assert.equal(turns(flatten("M0 0 L20 0 L20 20 L0 20")[0], 140), 0);
  assert.equal(
    turns(
      [
        [0, 0],
        [20, 0],
        [0, 2],
      ],
      140,
    ),
    1,
  );
  assert.equal(turns(flatten("M0 0 C0 40 40 40 40 0", 0.5)[0]), 0);
});
// One set of rules for every task: patterns over several seeds, pictures and
// shapes at every level they appear at. See rules.ts.
test("every task follows the difficulty rules of its level", () => {
  for (const group of groups)
    for (const level of [0, 1, 2])
      for (const item of items(group, level)) {
        const seeds = isFamily(item) ? [0, 1, 7, 42, 123, 999, 31337] : [0];
        const inward =
          isFamily(item) || (findPicture(item).layout ?? "half") !== "half";
        for (const seed of seeds) {
          const paths = sheetPaths({ group, item }, level, seed);
          assert.deepEqual(
            check(paths, level, item === "dots", inward),
            [],
            `${item} at level ${level}, seed ${seed}`,
          );
          for (const line of paths) {
            const xs = line.map((q) => q[0]),
              ys = line.map((q) => q[1]);
            const size = Math.max(
              Math.max(...xs) - Math.min(...xs),
              Math.max(...ys) - Math.min(...ys),
            );
            assert(
              length(line) >= 12 && size >= 9,
              item + " has a small stroke",
            );
          }
        }
      }
  // The rules themselves grow with the level.
  for (const key of ["corners", "reversals"] as const)
    assert(limits[0][key] < limits[1][key] && limits[1][key] < limits[2][key]);
  assert(limits[0].clearance > limits[1].clearance);
  assert(limits[1].clearance > limits[2].clearance);
});
test("arrows, guide lines and hand reminders support the instructions", () => {
  // The arrowhead sits a few units along the stroke and points along it.
  const [a, head, b] = arrow([
    [10, 10],
    [40, 10],
  ]);
  assert.deepEqual(head, [16, 10]);
  assert(a[0] < head[0] && b[0] < head[0] && a[1] !== b[1]);
  // It follows sparse lines like peaks instead of jumping to a corner.
  assert.equal(
    arrow([
      [0, 0],
      [0, 50],
      [50, 50],
    ])[1][0],
    0,
  );
  // Only beginner connect-the-dots pages get a guide line.
  const dots = { group: "lines", item: "dots" } as const;
  assert(guideLine(dots, 0) && !guideLine(dots, 1) && dotsOnly(dots));
  assert(!guideLine({ group: "lines", item: "waves" }, 0));
  // Single sheets have no cover page, so they say which hand goes where.
  for (const sheet of [
    { group: "animals", item: "butterfly" },
    { group: "shapes", item: "square" },
    { group: "lines", item: "waves" },
  ] as const) {
    assert(!tip(en, sheet).includes(en.hands));
    assert(tip(en, sheet, true).endsWith(en.hands));
  }
});
test("pictures are mirrored, sized and placed for both hands", () => {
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
  for (const g of groups) assert(items(g, 0).length >= 3, g);
  for (const p of pictures) {
    const layout = p.layout ?? "half";
    if (layout === "twin")
      assert(p.from >= 1, p.id + ": twins are smaller, so not beginner");
    if (layout === "twin") {
      // Each copy is at most about 68 mm wide, so twins must be drawn upright
      // or round to stay large: at least 33 units (60 mm) tall.
      const ys = sheetPaths({ group: p.group, item: p.id }, p.from, 0)
        .flat()
        .map((q) => q[1]);
      assert(Math.max(...ys) - Math.min(...ys) >= 33, p.id + " twin too small");
    }
    let previous = 0;
    for (const level of [0, 1, 2]) {
      if (level < p.from) continue;
      const sheet = { group: p.group, item: p.id };
      const paths = sheetPaths(sheet, level, 0);
      assert.deepEqual(paths, sheetPaths(sheet, level, 99));
      const halves = paths.filter((_, j) => j % 2 === 0);
      paths.forEach((line, j) =>
        line.forEach(([x, y], i) => {
          assert(Number.isFinite(x) && Number.isFinite(y));
          if (j % 2) return;
          // Halves leave a 3 unit (5 mm) gap at the centre; copies leave more.
          assert(
            x > 5 && x < (layout === "half" ? 48.5 : 45) && y > 1 && y < 119,
            p.id + " " + x,
          );
          assert.deepEqual(paths[j + 1][i], [100 - x, y]);
        }),
      );
      if (layout === "rows") {
        // Simple shapes repeated in more rows as difficulty rises.
        assert.equal(halves.length, p.outline.length * (2 + level), p.id);
        continue;
      }
      const outline = halves.slice(0, p.outline.length);
      // Halves start near the centre line so both hands begin together.
      if (layout === "half")
        for (const line of outline) assert(line[0][0] > 40, p.id + " start");
      if (level === 0)
        assert.equal(halves.length, 1, p.id + " beginner has one stroke");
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
test("workbook plans cycle through selected groups, respect difficulty and are reproducible", () => {
  for (const level of [0, 1, 2]) {
    const pages = plan(["lines", "animals", "shapes"], 12, 7, level);
    assert.deepEqual(pages, plan(["lines", "animals", "shapes"], 12, 7, level));
    assert.deepEqual(
      plan(["lines", "animals", "shapes"], 5, 7, level),
      pages.slice(0, 5),
    );
    assert.deepEqual(pages.map((p) => p.group).slice(0, 4), [
      "lines",
      "animals",
      "shapes",
      "lines",
    ]);
    for (const g of ["lines", "animals", "shapes"] as const) {
      const ids = pages.filter((p) => p.group === g).map((p) => p.item);
      const pool = items(g, level);
      const first = ids.slice(0, pool.length);
      assert.equal(new Set(first).size, first.length);
      ids.forEach((id) => assert(pool.includes(id) && groupOf(id) === g));
    }
  }
  // Every original pattern belongs to a group at every level.
  for (const f of ["waves", "spirals", "peaks", "hearts", "circles", "dots"])
    assert(isFamily(f) && items(groupOf(f), 0).includes(f));
  const orders = new Set(
    Array.from({ length: 20 }, (_, seed) =>
      plan(["animals"], 3, seed, 0)
        .map((p) => p.item)
        .join(),
    ),
  );
  assert(orders.size > 2);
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
            ? [{ group: "animals", item: "butterfly" }]
            : plan([...groups], 9, 123, 2),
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
test("every language states the language count through one placeholder", () => {
  for (const t of dictionaries)
    assert.equal(t.available.split("{n}").length, 2, t.available);
});
test("all consent translations distinguish accepting and rejecting analytics", () => {
  for (const t of dictionaries) {
    assert.notEqual(t.accept.trim(), t.decline.trim(), t.consentTitle);
    assert.match(t.privacyStorage, /_ga\b/);
    assert.ok(t.privacyStorage.includes("_ga_*"), t.consentTitle);
  }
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
