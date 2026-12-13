import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { generate, families } from "./geometry.ts";
import { workbook } from "./pdf.ts";
import en from "./en.json" with { type: "json" };
import hu from "./hu.json" with { type: "json" };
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
  for (const t of [en, hu])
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
