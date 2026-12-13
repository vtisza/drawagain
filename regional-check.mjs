import { chromium } from "playwright";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
const dir = mkdtempSync(tmpdir() + "/drawagain-");
console.log(dir);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
});
try {
  const p = await browser.newPage({ viewport: { width: 375, height: 800 } });
  p.setDefaultTimeout(30000);
  p.on("pageerror", console.error);
  p.on("response", (r) => {
    if (r.status() >= 400) console.error(r.status(), r.url());
  });
  await p.goto(
    process.env.URL_BASE || "http://127.0.0.1:4176/?lang=fil#create",
  );
  await p.waitForSelector("article");
  assert.equal(await p.locator("html").getAttribute("lang"), "fil");
  await p.check("form>label input[type=checkbox]");
  await p.selectOption("form select >> nth=2", "1");
  for (const lang of "bn ja pa mr te ko gu kn bho ml or uz sd ne si kk as ug tg mn zh-Hant yue bo eu cy gl lb cnr gd ht qu gn ay nah ky tk tt fa he ku ckb az hy ka ur ps prs af ak am ar bm ee ff ha ig lg ln mg nso ny om pcm rn rw sn so st sw ti tn ts wo xh yo zgh zu my ta hi th lo km zh vi fil mi tpi sm to haw id ms jv su ceb tet fj bi ty ilo hil".split(
    " ",
  )) {
    await p.selectOption(".language select", lang);
    assert.equal(await p.locator("html").getAttribute("lang"), lang);
    assert.equal(
      await p.locator("html").getAttribute("dir"),
      ["ug", "sd", "ar", "he", "fa", "ckb", "ps", "prs", "ur"].includes(lang)
        ? "rtl"
        : "ltr",
    );
    const [file] = await Promise.all([
      p.waitForEvent("download"),
      p.click("form button"),
    ]);
    await file.saveAs(dir + "/" + lang + ".pdf");
    console.log(lang, await p.locator("article h2").innerText());
    assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
  }
} finally {
  await browser.close();
}
