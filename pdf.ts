import { shapedText, type Script } from "./shaped.ts";
import { jsPDF } from "jspdf";
import {
  arrow,
  dotsOnly,
  guideLine,
  sheetPaths,
  title,
  tip,
  type Sheet,
} from "./exercises.ts";
import type en from "./locales/en.json";
export function workbook(
  t: typeof en,
  pages: Sheet[],
  level: number,
  seed: number,
  letter: boolean,
  large: boolean,
  bold: boolean,
  single: boolean,
  font: string,
  script?: Script,
) {
  const pdf = new jsPDF({ format: letter ? "letter" : "a4", compress: true });
  pdf.addFileToVFS("Sans.ttf", font);
  pdf.addFont("Sans.ttf", "Sans", "normal");
  pdf.setFont("Sans");
  const w = pdf.internal.pageSize.width,
    h = pdf.internal.pageSize.height;
  const draw = script && shapedText(pdf, script);
  function block(str: string, y: number, size: number) {
    if (draw && /[^\x00-\x7F]/.test(str)) return draw(str, y, size);
    pdf.setFontSize(size);
    const lines = pdf.splitTextToSize(str, w - 32);
    pdf.text(lines, 16, y, { lineHeightFactor: 1.28 });
    return y + lines.length * size * 0.46 + 6;
  }
  function footer() {
    pdf
      .setFontSize(10)
      .text(
        "Draw Again   •   CC BY-NC-SA 4.0   •   " +
          (draw ? "#" : t.seed) +
          " " +
          seed,
        16,
        h - 12,
      );
    pdf.text(String(pdf.getNumberOfPages()), w - 16, h - 12, {
      align: "right",
    });
  }
  if (!single) {
    block("Draw Again", 34, 35);
    block(t.levels[level] + "   /   " + t.count + " " + pages.length, 49, 15);
    let y = block(t.help, draw ? 68 : 76, 21);
    y = block(t.guide, y, large ? 18 : 14);
    y = block(t.medical, y, large ? 17 : 13);
    block(t.rights, y, 11);
    footer();
  }
  pages.forEach((sheet, i) => {
    if (i || !single) pdf.addPage();
    const start = block(title(t, sheet), 22, 23);
    const end = block(
      tip(t, sheet, single),
      draw ? start : Math.max(35, start - 4),
      large ? 19 : 15,
    );
    const bottom = h - (single ? (draw ? 62 : 43) : 21);
    const s = Math.min((w - 30) / 100, (bottom - end) / 120);
    const ox = (w - 100 * s) / 2;
    pdf.setLineCap("round").setLineJoin("round");
    const dots = dotsOnly(sheet),
      guide = guideLine(sheet, level),
      at = ([x, y]: [number, number]) => [ox + x * s, end + y * s] as const;
    for (const line of sheetPaths(sheet, level, seed + i)) {
      const [x, y] = at(line[0]),
        steps = line
          .slice(1)
          .map(([a, b], j) => [(a - line[j][0]) * s, (b - line[j][1]) * s]);
      if (guide) {
        pdf.setLineDashPattern([], 0).setLineWidth(0.35).setDrawColor(190);
        pdf.lines(steps, x, y);
      }
      pdf.setFillColor(65, 65, 65);
      if (!dots) {
        pdf
          .setLineDashPattern([3, 3], 0)
          .setLineWidth(bold ? 1.35 : 0.72)
          .setDrawColor(65);
        pdf.lines(steps, x, y);
        const [p, q, r] = arrow(line, bold ? 3 : 2.4).map(at);
        pdf.triangle(p[0], p[1], q[0], q[1], r[0], r[1], "F");
      }
      for (const point of dots ? line : [line[0]]) {
        const [a, b] = at(point);
        pdf.circle(a, b, bold ? 2.3 : 1.7, "F");
      }
    }
    if (single) block(t.medical, h - (draw ? 54 : 37), 11);
    footer();
  });
  return pdf;
}
