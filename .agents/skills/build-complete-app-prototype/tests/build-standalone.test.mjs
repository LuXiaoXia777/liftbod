import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import {
  mkdir,
  mkdtemp,
  readFile,
  stat,
  symlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const script = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "scripts",
  "build-standalone.mjs",
);

const ONE_BY_ONE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

async function runBuild(cwd, args) {
  try {
    const result = await execFileAsync(
      process.execPath,
      [script, "--root", ".", ...args],
      { cwd },
    );
    return { code: 0, ...result };
  } catch (error) {
    return {
      code: error.code ?? 1,
      stdout: error.stdout ?? "",
      stderr: error.stderr ?? "",
    };
  }
}

async function writeFixtureSources(fixture) {
  await writeFile(join(fixture, "dot.png"), ONE_BY_ONE_PNG);
  await writeFile(
    join(fixture, "icon.svg"),
    '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"/>',
  );
  await writeFile(
    join(fixture, "entry.ts"),
    'import icon from "./icon.svg";\n' +
      'const el = document.createElement("div");\n' +
      'el.className = "p-4";\n' +
      "el.style.backgroundImage = `url(${icon})`;\n" +
      "document.body.append(el);\n",
  );
  await writeFile(
    join(fixture, "styles.css"),
    '@import "tailwindcss";\n.hero{background:url("./dot.png") no-repeat}\n',
  );
}

// One installed fixture is shared across tests; installing esbuild twice
// would double the slowest step for no coverage gain.
let installedFixture = null;
let installError = null;

async function getInstalledFixture(t) {
  if (installError) return t.skip(`npm install failed: ${installError}`);
  if (installedFixture) return installedFixture;
  const fixture = await mkdtemp(join(tmpdir(), "bs-"));
  await writeFile(
    join(fixture, "package.json"),
    JSON.stringify({ name: "fixture", private: true }),
  );
  await writeFixtureSources(fixture);
  try {
    await execFileAsync(
      "npm",
      ["install", "--no-audit", "--no-fund", "esbuild", "@tailwindcss/cli"],
      { cwd: fixture },
    );
  } catch (error) {
    installError = error.message.split("\n")[0];
    return t.skip(`npm install failed: ${installError}`);
  }
  installedFixture = fixture;
  return fixture;
}

test("compiles Tailwind and inlines local assets", async (t) => {
  const fixture = await getInstalledFixture(t);
  if (!fixture) return;

  const result = await runBuild(fixture, [
    "--entry",
    "entry.ts",
    "--css",
    "styles.css",
    "--out",
    "out.html",
    "--out",
    "mirror/out.html",
    "--title",
    "Test",
  ]);
  assert.equal(result.code, 0, result.stderr);

  const html = await readFile(join(fixture, "out.html"), "utf8");
  assert.match(html, /\.p-4\{/, "Tailwind utilities must be compiled");
  assert.ok(
    html.includes('url("data:image/png;base64'),
    "CSS url() assets must be inlined as data URIs",
  );
  assert.ok(
    html.includes("data:image/svg+xml"),
    "imported images must be bundled as data URIs",
  );
  assert.equal(
    await readFile(join(fixture, "mirror", "out.html"), "utf8"),
    html,
    "all --out copies must be identical",
  );
  await assert.rejects(
    stat(join(fixture, ".standalone-build")),
    "temporary build directory must be removed",
  );
});

test("fails loudly when Tailwind is used but not installed", async (t) => {
  const fixture = await getInstalledFixture(t);
  if (!fixture) return;

  // esbuild is borrowed via symlink; Node resolves its own dependencies from
  // the real path, so Tailwind stays genuinely unresolvable here.
  const bare = await mkdtemp(join(tmpdir(), "bs-bare-"));
  await writeFile(
    join(bare, "package.json"),
    JSON.stringify({ name: "bare", private: true }),
  );
  await writeFixtureSources(bare);
  await mkdir(join(bare, "node_modules"), { recursive: true });
  await symlink(
    join(fixture, "node_modules", "esbuild"),
    join(bare, "node_modules", "esbuild"),
  );

  const result = await runBuild(bare, [
    "--entry",
    "entry.ts",
    "--css",
    "styles.css",
    "--out",
    "out.html",
  ]);
  assert.equal(result.code, 1);
  assert.match(result.stderr, /uses Tailwind/);
  await assert.rejects(
    stat(join(bare, "out.html")),
    "no output may be written on failure",
  );
});

test("missing CSS asset fails the build", async (t) => {
  const fixture = await getInstalledFixture(t);
  if (!fixture) return;

  await writeFile(
    join(fixture, "broken.css"),
    '.hero{background:url("./missing.png")}\n',
  );
  const result = await runBuild(fixture, [
    "--entry",
    "entry.ts",
    "--css",
    "broken.css",
    "--out",
    "broken.html",
  ]);
  assert.equal(result.code, 1);
  assert.match(result.stderr, /missing asset: \.\/missing\.png/);
});
