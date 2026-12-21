import { chromium } from "playwright";
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: [],
});
try {
  const p = await b.newPage({ viewport: { width: 1366, height: 900 } });
  p.on("pageerror", console.error);
  p.setDefaultTimeout(7000);
  await p.goto("http://localhost:5173/");
  await p.waitForSelector("h1");
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "/tmp/home.png" });
  await p.click(".hero .primary");
  await p.selectOption(".language select", "hu");
  await p.check("form>label input[type=checkbox]");
  await p.click(".pager button:last-child");
  for (const url of ["create", "library/hearts"]) {
    await p.goto("http://localhost:5173/#" + url);
    const [file] = await Promise.all([
      p.waitForEvent("download"),
      p.click("form button"),
    ]);
    await file.saveAs("/tmp/" + url.split("/")[0] + ".pdf");
  }
  for (const width of [320, 390, 900, 1200]) {
    await p.setViewportSize({ width, height: 800 });
    for (const r of ["home", "create", "library", "about", "contribute"]) {
      await p.goto("http://localhost:5173/#" + r);
      await p.waitForTimeout(100);
      if (await p.evaluate(() => document.body.scrollWidth > innerWidth))
        throw Error("overflow " + width + " " + r);
    }
  }
} finally {
  await b.close();
}
