#!/usr/bin/env node

import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    language: { type: "string", default: "zh" },
    root: { type: "string", default: "." },
    html: { type: "string" },
    selector: { type: "string", default: "[data-screen-id]" },
    "id-attr": { type: "string", default: "data-screen-id" },
    "out-dir": { type: "string", default: "opendesign-export/artifacts" },
    overview: { type: "string" },
    scale: { type: "string", default: "2" },
    width: { type: "string", default: "1440" },
    height: { type: "string", default: "900" },
  },
  strict: true,
});

if (!values.html) {
  throw new Error(
    "Usage: node export-boards.mjs --root . --html <all-pages.html[#hash]> " +
      "[--selector '[data-screen-id]'] [--out-dir artifacts] " +
      "[--overview overview.png] [--scale 2]",
  );
}

const projectRoot = resolve(values.root);
const fromRoot = (path) => (isAbsolute(path) ? path : join(projectRoot, path));
const requireFromProject = createRequire(join(projectRoot, "package.json"));

let chromium;
for (const packageName of ["playwright", "playwright-core", "@playwright/test"]) {
  try {
    ({ chromium } = requireFromProject(packageName));
    if (chromium) break;
  } catch {
    // try the next package name
  }
}
if (!chromium) {
  throw new Error(
    `Neither playwright, playwright-core, nor @playwright/test is installed ` +
      `in ${projectRoot}. Run "npm i -D playwright && npx playwright install ` +
      `chromium" there before exporting boards.`,
  );
}

// Prefer the downloaded Playwright browser; fall back to system Chrome so the
// script also works with playwright-core and no browser download.
let browser;
try {
  browser = await chromium.launch();
} catch (launchError) {
  try {
    browser = await chromium.launch({ channel: "chrome" });
  } catch {
    throw launchError;
  }
}

try {
  const page = await browser.newPage({
    viewport: {
      width: Number(values.width),
      height: Number(values.height),
    },
    deviceScaleFactor: Number(values.scale),
  });

  const [htmlFile, hash] = values.html.split("#");
  const url = pathToFileURL(fromRoot(htmlFile)).href + "?lang=" + values.language + (hash ? `#${hash}` : "");
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts?.ready);

  const outDirectory = fromRoot(values["out-dir"]);
  await mkdir(outDirectory, { recursive: true });

  const screens = page.locator(values.selector);
  const count = await screens.count();
  if (count === 0) {
    console.error(
      `ERROR no elements match ${values.selector} in ${values.html}. ` +
        `Mark every screen root with ${values["id-attr"]} and load the ` +
        `all-pages view, not the focused interactive view.`,
    );
    process.exitCode = 1;
  }

  const written = [];
  for (let index = 0; index < count; index++) {
    const screen = screens.nth(index);
    const id =
      (await screen.getAttribute(values["id-attr"]))?.trim() ||
      String(index + 1).padStart(2, "0");
    const filePath = join(outDirectory, `screen-${id}.png`);
    await screen.scrollIntoViewIfNeeded();
    await screen.screenshot({ path: filePath });
    written.push(filePath);
    console.log(filePath);
  }

  if (values.overview) {
    const overviewPath = fromRoot(values.overview);
    await mkdir(dirname(overviewPath), { recursive: true });
    await page.screenshot({ path: overviewPath, fullPage: true });
    console.log(overviewPath);
  }

  console.log(`Exported ${written.length} screen board(s).`);
} finally {
  await browser.close();
}
