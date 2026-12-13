import "@fontsource/noto-sans-bengali/400.css";
import "@fontsource/noto-sans-gujarati/400.css";
import "@fontsource/noto-sans-gurmukhi/400.css";
import "@fontsource/noto-sans-hk/400.css";
import "@fontsource/noto-sans-jp/400.css";
import "@fontsource/noto-sans-kr/400.css";
import "@fontsource/noto-sans-kannada/400.css";
import "@fontsource/noto-sans-malayalam/400.css";
import "@fontsource/noto-sans-oriya/400.css";
import "@fontsource/noto-sans-sinhala/400.css";
import "@fontsource/noto-sans-tc/400.css";
import "@fontsource/noto-sans-telugu/400.css";
import "@fontsource/noto-serif-tibetan/400.css";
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
  bn: "Bengali",
  ja: "JP",
  pa: "Gurmukhi",
  mr: "Devanagari",
  te: "Telugu",
  ko: "KR",
  gu: "Gujarati",
  kn: "Kannada",
  bho: "Devanagari",
  ml: "Malayalam",
  or: "Oriya",
  sd: "Arabic",
  ne: "Devanagari",
  si: "Sinhala",
  as: "Bengali",
  ug: "Arabic",
  yue: "HK",
  bo: "Tibetan",
  "zh-Hant": "TC",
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
  const family =
    lang === "bo"
      ? '"Noto Serif Tibetan"'
      : fonts[lang]
        ? '"Noto Sans ' + fonts[lang] + '"'
        : '"Noto Sans"';
  const loaded = await document.fonts.load("20px " + family, JSON.stringify(t));
  if (!loaded.length) throw Error("Font unavailable");
  return { family, lang };
}
