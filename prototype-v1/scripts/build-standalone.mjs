#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, extname, isAbsolute, join, resolve } from "node:path";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    root: { type: "string", default: "." },
    entry: { type: "string" },
    css: { type: "string", multiple: true, default: [] },
    out: { type: "string", multiple: true },
    title: { type: "string", default: "离线交互原型" },
    lang: { type: "string", default: "zh-CN" },
    "keep-temp": { type: "boolean", default: false },
  },
  strict: true,
});

if (!values.entry || !values.out?.length) {
  throw new Error(
    "Usage: node build-standalone.mjs --root . --entry <entry.tsx> " +
      "--css <styles.css> --out <prototype.html> [--out <copy.html>]",
  );
}

const projectRoot = resolve(values.root);
const fromRoot = (path) => (isAbsolute(path) ? path : join(projectRoot, path));
const temporaryRoot = join(projectRoot, ".standalone-build");
const javascriptPath = join(temporaryRoot, "prototype.js");
const requireFromProject = createRequire(join(projectRoot, "package.json"));
const { build } = requireFromProject("esbuild");

const ASSET_MIME_TYPES = {
  ".gif": "image/gif",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".otf": "font/otf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

const escapeHtml = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const usesTailwind = (css) =>
  /@import\s+["']tailwindcss["']|@tailwind\b/.test(css);

// Tailwind v4 ships its CLI as @tailwindcss/cli; v3 bundles it in tailwindcss.
async function resolveTailwindCli() {
  for (const packageName of ["@tailwindcss/cli", "tailwindcss"]) {
    try {
      const packageJsonPath = requireFromProject.resolve(
        `${packageName}/package.json`,
      );
      const packageJson = JSON.parse(await readFile(packageJsonPath, "utf8"));
      const bin =
        typeof packageJson.bin === "string"
          ? packageJson.bin
          : packageJson.bin?.tailwindcss;
      if (bin) return join(dirname(packageJsonPath), bin);
    } catch {
      // try the next package name
    }
  }
  return null;
}

async function loadCss(cssPath, index) {
  const absolutePath = fromRoot(cssPath);
  const raw = await readFile(absolutePath, "utf8");
  if (!usesTailwind(raw)) {
    return { css: raw, baseDirectory: dirname(absolutePath) };
  }

  const cli = await resolveTailwindCli();
  if (!cli) {
    throw new Error(
      `${cssPath} uses Tailwind, but neither @tailwindcss/cli nor tailwindcss ` +
        `is installed in ${projectRoot}. Install one of them, or pass ` +
        `precompiled CSS instead; stripping the import would silently drop ` +
        `every utility class.`,
    );
  }

  const compiledPath = join(temporaryRoot, `compiled-${index}.css`);
  execFileSync(
    process.execPath,
    [cli, "--input", absolutePath, "--output", compiledPath, "--minify"],
    { cwd: projectRoot, stdio: ["ignore", "ignore", "inherit"] },
  );
  return {
    css: await readFile(compiledPath, "utf8"),
    baseDirectory: dirname(absolutePath),
  };
}

// The standalone file must not reach for files next to it, so every local
// url(...) reference gets embedded as a data URI.
async function inlineCssAssets(css, baseDirectory, cssPath) {
  const references = [
    ...css.matchAll(/url\(\s*(?:"([^"]+)"|'([^']+)'|([^)"'\s]+))\s*\)/g),
  ];
  let result = css;
  for (const match of references) {
    const target = match[1] ?? match[2] ?? match[3];
    if (/^(data:|https?:|#)/i.test(target)) continue;
    const cleanedTarget = target.split(/[?#]/)[0];
    const mimeType = ASSET_MIME_TYPES[extname(cleanedTarget).toLowerCase()];
    if (!mimeType) {
      throw new Error(
        `${cssPath} references url(${target}) with an unsupported asset type.`,
      );
    }
    const assetPath = isAbsolute(cleanedTarget)
      ? cleanedTarget
      : join(baseDirectory, cleanedTarget);
    let data;
    try {
      data = await readFile(assetPath);
    } catch {
      throw new Error(`${cssPath} references missing asset: ${target}`);
    }
    result = result.replaceAll(
      match[0],
      `url("data:${mimeType};base64,${data.toString("base64")}")`,
    );
  }
  return result;
}

await mkdir(temporaryRoot, { recursive: true });

try {
  await build({
    entryPoints: [fromRoot(values.entry)],
    outfile: javascriptPath,
    bundle: true,
    charset: "utf8",
    define: {
      "process.env.NODE_ENV": '"production"',
    },
    format: "iife",
    legalComments: "none",
    loader: {
      ".gif": "dataurl",
      ".jpeg": "dataurl",
      ".jpg": "dataurl",
      ".otf": "dataurl",
      ".png": "dataurl",
      ".svg": "dataurl",
      ".ttf": "dataurl",
      ".webp": "dataurl",
      ".woff": "dataurl",
      ".woff2": "dataurl",
    },
    minify: true,
    platform: "browser",
    target: ["safari15"],
  });

  const rawJavascript = await readFile(javascriptPath, "utf8");
  const loadedStyles = await Promise.all(
    values.css.map((path, index) => loadCss(path, index)),
  );
  const inlinedStyles = await Promise.all(
    loadedStyles.map(({ css, baseDirectory }, index) =>
      inlineCssAssets(css, baseDirectory, values.css[index]),
    ),
  );

  const styles = inlinedStyles.join("\n").replaceAll("</style", "<\\/style");
  const javascript = rawJavascript.replaceAll("</script", "<\\/script");

  const html = `<!doctype html>
<html lang="${escapeHtml(values.lang)}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <title>${escapeHtml(values.title)}</title>
    <style>${styles}</style>
  </head>
  <body>
    <div id="root"></div>
    <script>${javascript}</script>
  </body>
</html>
`;

  for (const output of values.out) {
    const outputPath = fromRoot(output);
    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, html);
    console.log(outputPath);
  }
} finally {
  if (!values["keep-temp"]) {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
}
