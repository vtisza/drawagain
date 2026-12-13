import "@fontsource/noto-sans-hebrew/400.css";
import "@fontsource/noto-sans-armenian/400.css";
import "@fontsource/noto-sans-georgian/400.css";
import "@fontsource/noto-sans-myanmar/400.css";
import "@fontsource/noto-sans-khmer/400.css";
import "@fontsource/noto-sans-lao/400.css";
import "@fontsource/noto-sans-thai/400.css";
import "@fontsource/noto-sans-tamil/400.css";
import "@fontsource/noto-sans-devanagari/400.css";
import "@fontsource/noto-sans-sc/400.css";

import "@fontsource/noto-sans-arabic/400.css";
import "@fontsource/noto-sans-ethiopic/400.css";
import "@fontsource/noto-sans-tifinagh/400.css";
import "@fontsource/noto-sans/400.css";
const fonts: Record<string, string> = {
  ar: "Arabic",
  fa: "Arabic",
  ckb: "Arabic",
  prs: "Arabic",
  ps: "Arabic",
  ur: "Arabic",
  he: "Hebrew",
  hy: "Armenian",
  ka: "Georgian",
  am: "Ethiopic",
  ti: "Ethiopic",
  zgh: "Tifinagh",
  yo: "",
  ig: "",
  my: "Myanmar",
  km: "Khmer",
  lo: "Lao",
  th: "Thai",
  ta: "Tamil",
  hi: "Devanagari",
  zh: "SC",
};
export async function printScript(lang: string, t: object) {
  if (!Object.hasOwn(fonts, lang)) return;
  const family = fonts[lang]
    ? '"Noto Sans ' + fonts[lang] + '"'
    : '"Noto Sans"';
  const loaded = await document.fonts.load("20px " + family, JSON.stringify(t));
  if (!loaded.length) throw Error("Font unavailable");
  return { family, lang };
}
