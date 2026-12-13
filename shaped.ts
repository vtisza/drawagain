import { direction } from "./language.ts";
import type { jsPDF } from "jspdf";
export type Script = { lang: string; family: string };
// Let the browser shape combining marks and conjuncts before adding each text
// block at print resolution. jsPDF's built-in TTF renderer skips this step.
export function shapedText(pdf: jsPDF, script: Script) {
  const canvas = document.createElement("canvas");
  canvas.lang = script.lang;
  const rtl = direction(script.lang) === "rtl";
  canvas.dir = rtl ? "rtl" : "ltr";
  const ctx = canvas.getContext("2d")!;
  const scale = 12; // pixels per mm
  const width = Math.floor((pdf.internal.pageSize.width - 32) * scale);
  canvas.width = width;
  const words = new Intl.Segmenter(script.lang, { granularity: "word" });
  const chars = new Intl.Segmenter(script.lang, { granularity: "grapheme" });
  // Reuse text for repeated exercises even when the path seed changes.
  const cache = new Map<
    string,
    { data: string; above: number; height: number }
  >();
  return (text: string, y: number, pt: number) => {
    const key = pt + ":" + text;
    const cached = cache.get(key);
    if (cached) {
      pdf.addImage(
        cached.data,
        "JPEG",
        16,
        y - cached.above / scale,
        width / scale,
        cached.height / scale,
        key,
      );
      return y + (cached.height - cached.above) / scale + 10;
    }
    const font = ((pt * 25.4) / 72) * scale;
    const style = font + "px " + script.family + ",sans-serif";
    ctx.font = style;
    const lines: string[] = [];
    let line = "";
    function append(token: string) {
      if (ctx.measureText(line + token).width > width - 12 && line.trim()) {
        lines.push(line.trimEnd());
        line = "";
      }
      line += line ? token : token.trimStart();
    }
    for (const { segment } of words.segment(text)) {
      if (ctx.measureText(segment).width > width - 12) {
        for (const cluster of chars.segment(segment)) append(cluster.segment);
      } else append(segment);
    }
    if (line.trim()) lines.push(line.trimEnd());
    const metrics = lines.map((l) => ctx.measureText(l));
    const above =
      Math.max(font, ...metrics.map((m) => m.actualBoundingBoxAscent)) + 3;
    const below =
      Math.max(font * 0.3, ...metrics.map((m) => m.actualBoundingBoxDescent)) +
      3;
    const step = Math.max(font * 1.6, above + below + font * 0.12);
    canvas.height = Math.ceil(above + below + (lines.length - 1) * step);
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, width, canvas.height);
    ctx.font = style;
    ctx.fillStyle = "black";
    ctx.direction = rtl ? "rtl" : "ltr";
    ctx.textAlign = "start";
    lines.forEach((l, i) =>
      ctx.fillText(l, rtl ? width - 6 : 6, above + i * step),
    );
    const data = canvas.toDataURL("image/jpeg", 0.97);
    cache.set(key, { data, above, height: canvas.height });
    pdf.addImage(
      data,
      "JPEG",
      16,
      y - above / scale,
      width / scale,
      canvas.height / scale,
      key,
    );
    return y + (canvas.height - above) / scale + 10;
  };
}
