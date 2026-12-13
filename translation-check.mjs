import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
});
try {
  const page = await browser.newPage({ locale: "de-DE" });
  const requests = [];
  const base = process.env.URL_BASE || "http://127.0.0.1:4176/";
  // Routing disables Chromium's HTTP cache so repeated selections test app caching.
  await page.route("**/*.json", (route) => {
    const file = new URL(route.request().url()).pathname.split("/").pop();
    const code = file.replace(/-[\w-]{8}\.json$/, "").replace(/\.json$/, "");
    requests.push(code);
    if (code === "fr" && requests.filter((c) => c === "fr").length === 1)
      return route.abort();
    return route.continue();
  });
  const waitForLanguage = async (lang) =>
    page.locator(`html[lang="${lang}"] article`).waitFor();
  const select = page.locator(".language select");
  await page.goto(base + "?lang=hu#create");
  await waitForLanguage("hu");
  assert.deepEqual(requests, ["hu"]);
  assert.equal(
    await select.locator("option").count(),
    readdirSync("locales").length,
  );
  await page.locator("form input[type=number]").first().fill("3");
  for (const [lang, expected] of [
    ["zh-Hant", "zh-Hant"],
    ["hu", "hu"],
    ["fr", "en"],
    ["fr", "fr"],
  ]) {
    await select.selectOption(lang);
    await waitForLanguage(expected);
  }
  assert.deepEqual(requests, ["hu", "zh-Hant", "fr", "en", "fr"]);
  assert.equal(
    await page.locator("form input[type=number]").first().inputValue(),
    "3",
  );
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.click("form button"),
  ]);
  assert.match(file.suggestedFilename(), /Draw-Again-fr-/);
  assert.equal(await file.failure(), null);
  await page.goto(base + "?lang=unknown#create");
  await waitForLanguage("de");
  assert.equal(requests.at(-1), "de");
  // Simulate losing the connection before either dictionary is available.
  await page.route("**/*.json", (route) => route.abort(), { times: 2 });
  await select.selectOption("es");
  await page.getByRole("button", { name: "Retry" }).click();
  await waitForLanguage("es");
  console.log("Translation requests:", requests);
} finally {
  await browser.close();
}
