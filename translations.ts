import type en from "./locales/en.json";

type Dictionary = typeof en;

// Eagerly collect only URLs. Even small dictionaries must stay out of the bundle.
const urls = import.meta.glob<string>("./locales/*.json", {
  query: "?url&no-inline",
  eager: true,
  import: "default",
});
export const languages = Object.keys(urls).map((path) =>
  path.slice("./locales/".length, -5),
);
const cache = new Map<string, Promise<Dictionary>>();

function load(lang: string) {
  const cached = cache.get(lang);
  if (cached) return cached;
  const request = fetch(urls["./locales/" + lang + ".json"])
    .then(async (response) => {
      if (!response.ok) throw new Error("Translation unavailable: " + lang);
      const data: Dictionary = await response.json();
      if (!data?.nav?.length || !data.names || !data.tips)
        throw new Error("Invalid translation: " + lang);
      return data;
    })
    .catch((error) => {
      cache.delete(lang);
      throw error;
    });
  cache.set(lang, request);
  return request;
}

export async function translation(lang: string) {
  try {
    return { lang, t: await load(lang) };
  } catch (error) {
    if (lang === "en") throw error;
    return { lang: "en", t: await load("en") };
  }
}
