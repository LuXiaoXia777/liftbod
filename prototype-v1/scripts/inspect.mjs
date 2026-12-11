import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { writeFile, mkdir } from "node:fs/promises";
await mkdir("output/playwright", { recursive: true });
let browser;
try {
  browser = await chromium.launch();
} catch {
  browser = await chromium.launch({ channel: "chrome" });
}
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
});
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const url = pathToFileURL(resolve("Strength-Interactive-Prototype.html")).href + "?lang=en";
await page.goto(url);
await page.waitForSelector(".phone");
await page.screenshot({ path: "output/playwright/welcome.png" });
for (const id of ["P02-01", "P07-03", "P11-02", "P03-01", "P08-04", "P05-03"]) {
  await page.evaluate((id) => window.__FORM__.openState(id), id);
  await page.waitForTimeout(100);
  await page.screenshot({ path: "output/playwright/" + id + ".png" });
}
await page.goto(url + "#boards");
await page.reload();
await page.waitForSelector("[data-screen-id]");
const count = await page.locator("[data-screen-id]").count();
const overflow = await page
  .locator("[data-screen-id] .screen")
  .evaluateAll((es) =>
    es
      .filter((e) => e.scrollWidth > e.clientWidth + 2)
      .map((e) => ({
        id: e.closest("[data-screen-id]").dataset.screenId,
        width: e.clientWidth,
        scroll: e.scrollWidth,
      })),
  );
const chinese = await page
  .locator("[data-screen-id]")
  .evaluateAll((es) =>
    es
      .filter(
        (e) =>
          !e.dataset.screenId.startsWith("D00") &&
          /[\u4e00-\u9fff]/.test(e.innerText),
      )
      .map((e) => e.dataset.screenId),
  );
await writeFile(
  "output/playwright/render-audit.json",
  JSON.stringify({ count, errors, overflow, chinese }, null, 2),
);
console.log(JSON.stringify({ count, errors, overflow, chinese }));
await browser.close();
