import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { chmod, mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const script = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "scripts",
  "validate-delivery.mjs",
);

async function runValidator(cwd, args) {
  try {
    const result = await promisify(execFile)(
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

const padding = "\n<!-- " + "x".repeat(25_000) + " -->\n";

function htmlDocument(body) {
  return (
    '<!doctype html>\n<html lang="zh-CN">\n<head><meta charset="utf-8">' +
    "<title>t</title><style>body{margin:0}</style></head>\n<body>" +
    '<div id="root"></div><script>document.title="ok";</script>' +
    body +
    "</body>\n</html>" +
    padding
  );
}

// Minimal stored (uncompressed) ZIP writer so tests need no zip binary.
function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeStoredZip(fileName, content) {
  const name = Buffer.from(fileName);
  const data = Buffer.from(content);
  const checksum = crc32(data);

  const localHeader = Buffer.alloc(30);
  localHeader.writeUInt32LE(0x04034b50, 0);
  localHeader.writeUInt16LE(20, 4);
  localHeader.writeUInt32LE(checksum, 14);
  localHeader.writeUInt32LE(data.length, 18);
  localHeader.writeUInt32LE(data.length, 22);
  localHeader.writeUInt16LE(name.length, 26);

  const centralHeader = Buffer.alloc(46);
  centralHeader.writeUInt32LE(0x02014b50, 0);
  centralHeader.writeUInt16LE(20, 4);
  centralHeader.writeUInt16LE(20, 6);
  centralHeader.writeUInt32LE(checksum, 16);
  centralHeader.writeUInt32LE(data.length, 20);
  centralHeader.writeUInt32LE(data.length, 24);
  centralHeader.writeUInt16LE(name.length, 28);

  const centralOffset = localHeader.length + name.length + data.length;
  const centralSize = centralHeader.length + name.length;
  const endRecord = Buffer.alloc(22);
  endRecord.writeUInt32LE(0x06054b50, 0);
  endRecord.writeUInt16LE(1, 8);
  endRecord.writeUInt16LE(1, 10);
  endRecord.writeUInt32LE(centralSize, 12);
  endRecord.writeUInt32LE(centralOffset, 16);

  return Buffer.concat([
    localHeader,
    name,
    data,
    centralHeader,
    name,
    endRecord,
  ]);
}

test("clean offline HTML passes", async () => {
  const fixture = await mkdtemp(join(tmpdir(), "vd-"));
  await writeFile(join(fixture, "clean.html"), htmlDocument(""));
  const result = await runValidator(fixture, [
    "--html",
    "clean.html",
    "--lang",
    "zh-CN",
  ]);
  assert.equal(result.code, 0, result.stderr);
  assert.match(result.stdout, /Delivery validation passed/);
});

test("remote embeds and localhost fail", async () => {
  const fixture = await mkdtemp(join(tmpdir(), "vd-"));
  await writeFile(
    join(fixture, "bad.html"),
    htmlDocument(
      '<img src="https://cdn.example.com/x.png">' +
        '<iframe src="https://example.com/embed"></iframe>' +
        "<script>new WebSocket(\"ws://127.0.0.1:9000\")</script>",
    ),
  );
  const result = await runValidator(fixture, ["--html", "bad.html"]);
  assert.equal(result.code, 1);
  assert.match(result.stderr, /embeds a remote resource/);
  assert.match(result.stderr, /WebSocket URL/);
  assert.match(result.stderr, /localhost dependency/);
});

test("network API use is warned, not fatal", async () => {
  const fixture = await mkdtemp(join(tmpdir(), "vd-"));
  await writeFile(
    join(fixture, "warn.html"),
    htmlDocument("<script>if (false) fetch(\"/never\");</script>"),
  );
  const result = await runValidator(fixture, ["--html", "warn.html"]);
  assert.equal(result.code, 0, result.stderr);
  assert.match(result.stderr, /WARN .*fetch/);
});

test("manifest cross-check catches duplicates and missing images", async () => {
  const fixture = await mkdtemp(join(tmpdir(), "vd-"));
  await writeFile(join(fixture, "clean.html"), htmlDocument(""));
  await mkdir(join(fixture, "export", "artifacts"), { recursive: true });
  await writeFile(join(fixture, "export", "artifacts", "screen-01.png"), "x");
  await writeFile(
    join(fixture, "export", "SCREEN-MANIFEST.csv"),
    "ID,Journey,Screen,Image\n" +
      '01,Onboarding,"欢迎页,首屏",artifacts/screen-01.png\n' +
      "02,Onboarding,权限,artifacts/screen-02.png\n" +
      "01,Main,重复,artifacts/screen-01.png\n",
  );
  const result = await runValidator(fixture, [
    "--html",
    "clean.html",
    "--manifest",
    "export/SCREEN-MANIFEST.csv",
  ]);
  assert.equal(result.code, 1);
  assert.match(result.stderr, /duplicates ID 01/);
  assert.match(result.stderr, /missing image: artifacts\/screen-02\.png/);
});

test("valid manifest passes and reports the screen count", async () => {
  const fixture = await mkdtemp(join(tmpdir(), "vd-"));
  await writeFile(join(fixture, "clean.html"), htmlDocument(""));
  await mkdir(join(fixture, "export", "artifacts"), { recursive: true });
  await writeFile(join(fixture, "export", "artifacts", "screen-01.png"), "x");
  await writeFile(join(fixture, "export", "artifacts", "screen-02.png"), "x");
  await writeFile(
    join(fixture, "export", "SCREEN-MANIFEST.csv"),
    "ID,Journey,Screen,Image\n" +
      "01,Onboarding,欢迎页,artifacts/screen-01.png\n" +
      "02,Onboarding,权限,artifacts/screen-02.png\n",
  );
  const result = await runValidator(fixture, [
    "--html",
    "clean.html",
    "--manifest",
    "export/SCREEN-MANIFEST.csv",
  ]);
  assert.equal(result.code, 0, result.stderr);
  assert.match(result.stdout, /2 screen ID\(s\) declared/);
});

test("zip integrity and launcher executable bit", async () => {
  const fixture = await mkdtemp(join(tmpdir(), "vd-"));
  await writeFile(join(fixture, "clean.html"), htmlDocument(""));
  const zip = makeStoredZip("index.html", "hello");
  await writeFile(join(fixture, "good.zip"), zip);
  await writeFile(join(fixture, "bad.zip"), zip.subarray(0, 20));
  await writeFile(join(fixture, "open.command"), "#!/bin/sh\nopen clean.html\n");

  let result = await runValidator(fixture, [
    "--html",
    "clean.html",
    "--zip",
    "good.zip",
    "--zip",
    "bad.zip",
    "--exec",
    "open.command",
  ]);
  assert.equal(result.code, 1);
  assert.match(result.stderr, /bad\.zip fails/);
  assert.match(result.stderr, /open\.command is missing or not executable/);

  await chmod(join(fixture, "open.command"), 0o755);
  result = await runValidator(fixture, [
    "--html",
    "clean.html",
    "--zip",
    "good.zip",
    "--exec",
    "open.command",
  ]);
  assert.equal(result.code, 0, result.stderr);
});
