import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { generate, families } from "./geometry.ts";
import { workbook } from "./pdf.ts";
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
test("localized PDFs include cover, page count, font, correct size and individual mode", () => {
  const font = readFileSync("public/DejaVuSans.ttf", "base64");
  for (const t of dictionaries)
    for (const letter of [false, true])
      for (const single of [true, false]) {
        const pdf = workbook(
          t,
          single ? ["waves"] : [...families],
          2,
          123,
          letter,
          true,
          true,
          single,
          font,
        );
        assert.equal(pdf.getNumberOfPages(), single ? 1 : 7);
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
