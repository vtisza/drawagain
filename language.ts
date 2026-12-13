const rtlLanguages = new Set(["ar", "fa", "prs", "he", "ckb", "ps", "ur"]);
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
  if (code === "ku" && parts.includes("arab")) return "ckb";
  if (code === "fa" && parts.includes("af")) return "prs";
  return Object.hasOwn(aliases, code) ? aliases[code] : code;
}
