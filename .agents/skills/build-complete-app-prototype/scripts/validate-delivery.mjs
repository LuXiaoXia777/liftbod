#!/usr/bin/env node

import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { access, readFile, stat } from "node:fs/promises";
import { constants } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const { values } = parseArgs({
  options: {
    root: { type: "string", default: "." },
    html: { type: "string", multiple: true },
    require: { type: "string", multiple: true, default: [] },
    manifest: { type: "string" },
    zip: { type: "string", multiple: true, default: [] },
    exec: { type: "string", multiple: true, default: [] },
    lang: { type: "string" },
  },
  strict: true,
});

if (!values.html?.length) {
  throw new Error(
    "Usage: node validate-delivery.mjs --root . --html <prototype.html> " +
      "[--html <mirror.html>] [--require <file>] [--manifest <manifest.csv>] " +
      "[--zip <package.zip>] [--exec <launcher.command>]",
  );
}

const root = resolve(values.root);
const fromRoot = (path) => (isAbsolute(path) ? path : join(root, path));
const failures = [];
const warnings = [];
const results = [];

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Minimal CSV parser: quoted fields, escaped quotes, CRLF.
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const character = text[i];
    if (inQuotes) {
      if (character === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += character;
      }
    } else if (character === '"') {
      inQuotes = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      if (row.some((value) => value.trim() !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += character;
    }
  }
  row.push(field);
  if (row.some((value) => value.trim() !== "")) rows.push(row);
  return rows;
}

for (const requiredPath of values.require) {
  try {
    await access(fromRoot(requiredPath));
  } catch {
    failures.push(`Missing required file: ${requiredPath}`);
  }
}

for (const executablePath of values.exec) {
  try {
    await access(fromRoot(executablePath), constants.X_OK);
  } catch {
    failures.push(
      `${executablePath} is missing or not executable (chmod +x it before packaging)`,
    );
  }
}

for (const htmlPath of values.html) {
  const absolutePath = fromRoot(htmlPath);
  let html;
  let fileStat;

  try {
    [html, fileStat] = await Promise.all([
      readFile(absolutePath, "utf8"),
      stat(absolutePath),
    ]);
  } catch {
    failures.push(`Cannot read HTML: ${htmlPath}`);
    continue;
  }

  const checks = [
    [fileStat.size >= 20_000, "is unexpectedly small"],
    [
      values.lang
        ? new RegExp(
            `<html[^>]+lang=["']${escapeRegExp(values.lang)}["']`,
            "i",
          ).test(html)
        : /<html[^>]+lang=["'][^"']+["']/i.test(html),
      values.lang
        ? `does not declare ${values.lang}`
        : "does not declare an HTML language",
    ],
    [/<style>[\s\S]+<\/style>/i.test(html), "does not contain inline CSS"],
    [/<script>[\s\S]+<\/script>/i.test(html), "does not contain inline JavaScript"],
    [!/<script[^>]+src\s*=/i.test(html), "contains an external script"],
    [
      !/<link(?=[^>]*rel=["'][^"']*(?:stylesheet|preload|preconnect|prefetch)[^"']*["'])(?=[^>]*href\s*=\s*["']?\s*(?:https?:)?\/\/)[^>]*>/i.test(
        html,
      ),
      "loads an external resource through <link>",
    ],
    [!/url\(\s*["']?https?:\/\//i.test(html), "contains a remote CSS asset"],
    [
      !/<(?:img|source|iframe|frame|video|audio|embed|object|track)\b[^>]*\s(?:src|srcset|poster|data)\s*=\s*["']?\s*(?:https?:)?\/\//i.test(
        html,
      ),
      "embeds a remote resource (img/iframe/video/audio/…)",
    ],
    [!/\bwss?:\/\//i.test(html), "contains a WebSocket URL"],
    [
      !/localhost(?::\d+)?|127\.0\.0\.1|0\.0\.0\.0|\[::1\]/i.test(html),
      "contains a localhost dependency",
    ],
  ];

  for (const [passed, message] of checks) {
    if (!passed) failures.push(`${htmlPath} ${message}`);
  }

  const networkApiPatterns = [
    [/\bfetch\s*\(/, "calls fetch()"],
    [/new\s+WebSocket\s*\(/, "constructs a WebSocket"],
    [/new\s+XMLHttpRequest\s*\(/, "constructs an XMLHttpRequest"],
    [/new\s+EventSource\s*\(/, "constructs an EventSource"],
    [/\bsendBeacon\s*\(/, "calls sendBeacon()"],
  ];
  for (const [pattern, message] of networkApiPatterns) {
    if (pattern.test(html)) {
      warnings.push(
        `${htmlPath} ${message}; confirm the prototype never performs network I/O`,
      );
    }
  }

  const remoteLiterals = (html.match(/https?:\/\/[^\s"'<>)]+/gi) ?? []).filter(
    (url) => !url.startsWith("http://www.w3.org/"),
  );
  if (remoteLiterals.length) {
    warnings.push(
      `${htmlPath} contains ${remoteLiterals.length} remote URL literal(s) ` +
        `(first: ${remoteLiterals[0]}); confirm they are display copy, not loaded resources`,
    );
  }

  results.push({
    htmlPath,
    bytes: fileStat.size,
    hash: createHash("sha256").update(html).digest("hex"),
  });
}

if (values.manifest) {
  const manifestPath = fromRoot(values.manifest);
  try {
    const manifestText = await readFile(manifestPath, "utf8");
    const rows = parseCsv(manifestText);
    if (rows.length < 2) {
      failures.push(`${values.manifest} has no data rows`);
    } else {
      const header = rows[0].map((value) => value.trim());
      const findColumn = (pattern) =>
        header.findIndex((name) => pattern.test(name));
      let idColumn = findColumn(/^(id|screen[_ -]?id|编号)$/i);
      if (idColumn === -1) idColumn = 0;
      const imageColumn = findColumn(/image|artifact|board|截图|图/i);
      if (imageColumn === -1) {
        failures.push(
          `${values.manifest} has no image/artifact column mapping IDs to exported boards`,
        );
      }

      const seenIds = new Set();
      const manifestDirectory = dirname(manifestPath);
      for (const [index, row] of rows.slice(1).entries()) {
        const line = index + 2;
        const id = (row[idColumn] ?? "").trim();
        if (!id) {
          failures.push(`${values.manifest} line ${line} has an empty ID`);
          continue;
        }
        if (seenIds.has(id)) {
          failures.push(`${values.manifest} duplicates ID ${id} (line ${line})`);
        }
        seenIds.add(id);
        if (imageColumn !== -1) {
          const imagePath = (row[imageColumn] ?? "").trim();
          if (!imagePath) {
            failures.push(`${values.manifest} ID ${id} has no image path`);
          } else {
            try {
              await access(
                isAbsolute(imagePath)
                  ? imagePath
                  : join(manifestDirectory, imagePath),
              );
            } catch {
              failures.push(
                `${values.manifest} ID ${id} references missing image: ${imagePath}`,
              );
            }
          }
        }
      }
      console.log(
        `Manifest ${values.manifest}: ${seenIds.size} screen ID(s) declared`,
      );
    }
  } catch {
    failures.push(`Cannot read manifest: ${values.manifest}`);
  }
}

for (const zipPath of values.zip) {
  const absolutePath = fromRoot(zipPath);
  try {
    await access(absolutePath);
  } catch {
    failures.push(`Missing ZIP: ${zipPath}`);
    continue;
  }
  try {
    await execFileAsync("unzip", ["-t", absolutePath]);
    console.log(`OK ${zipPath} (unzip -t passed)`);
  } catch (error) {
    if (error.code === "ENOENT") {
      const buffer = await readFile(absolutePath);
      const hasLocalHeader = buffer
        .subarray(0, 4)
        .equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
      const hasCentralDirectoryEnd = buffer.includes(
        Buffer.from([0x50, 0x4b, 0x05, 0x06]),
      );
      if (hasLocalHeader && hasCentralDirectoryEnd) {
        warnings.push(
          `${zipPath}: unzip is unavailable; only the ZIP signature was checked`,
        );
      } else {
        failures.push(`${zipPath} fails the ZIP signature check`);
      }
    } else {
      failures.push(`${zipPath} fails unzip -t`);
    }
  }
}

if (results.length > 1) {
  const expectedHash = results[0].hash;
  for (const result of results.slice(1)) {
    if (result.hash !== expectedHash) {
      failures.push(`${result.htmlPath} does not match ${results[0].htmlPath}`);
    }
  }
}

for (const result of results) {
  console.log(`OK ${result.htmlPath} (${result.bytes} bytes)`);
}

for (const warning of warnings) console.warn(`WARN ${warning}`);

if (failures.length) {
  for (const failure of failures) console.error(`ERROR ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Delivery validation passed for ${results.length} HTML file(s).`);
}
