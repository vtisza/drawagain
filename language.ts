const rtlLanguages = new Set([
  "sd",
  "ug",
  "ar",
  "fa",
  "prs",
  "he",
  "ckb",
  "ps",
  "ur",
]);
export function direction(lang: string) {
  return rtlLanguages.has(lang) ? "rtl" : "ltr";
}

const aliases: Record<string, string> = {
  tw: "ak",
  no: "nb",
  tl: "fil",
  iw: "he",
  kmr: "ku",
  pes: "fa",
};
export function normalize(tag: string) {
  const [code, ...parts] = tag.toLowerCase().split("-");
  if (code === "zh" && parts.includes("yue")) return "yue";
  if (
    code === "zh" &&
    !parts.includes("hans") &&
    parts.some((p) => ["hant", "tw", "hk", "mo"].includes(p))
  )
    return "zh-Hant";
  if (code === "sr" && parts.includes("me") && !parts.includes("cyrl"))
    return "cnr";
  if (code === "ku" && parts.includes("arab")) return "ckb";
  if (code === "fa" && parts.includes("af")) return "prs";
  return Object.hasOwn(aliases, code) ? aliases[code] : code;
}
