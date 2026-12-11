---
name: build-complete-app-prototype
description: Build and deliver a complete high-fidelity mobile app prototype from a PRD, product idea, competitor brief, or existing partial design. Use when the user asks for a full app prototype, OpenDesign-style handoff, localization, exhaustive screens and states, clickable flows, all-screen board images, editable source, PRD/design documentation, or a local offline HTML package that opens without a server.
---

# Build Complete App Prototype

Turn product requirements into a reviewable, clickable, editable, and fully local prototype delivery. Optimize for completeness and handoff quality, not a single attractive hero screen.

## Start

1. Read the PRD, product brief, competitor notes, images, and existing source.
2. Inspect the workspace before creating files. Preserve unrelated user changes.
3. Infer ordinary product details when safe. Ask only when a missing choice materially changes the product.
4. State the product language, target device, local/cloud expectation, and important assumptions.
5. Read [references/delivery-standard.md](references/delivery-standard.md) before designing the screen inventory.

Default to:

- The language requested in the brief; otherwise follow the user's language.
- The platform specified in the brief; otherwise use an iPhone-oriented mobile frame.
- Local-first prototype data and a local-only handoff.
- No deployment unless the user explicitly requests publishing.

## Build the page and state matrix first

Create an explicit inventory before drawing screens. Group it by user journey and number every state.

Include applicable:

- onboarding, privacy, permissions, setup, and first success;
- home/today, primary task entry, detail, edit, delete confirmation, and completion;
- empty, populated, loading, validation, error, offline, and success states;
- history, search, filtering, progress, insights, reports, and export;
- settings, data/privacy controls, subscription, help, legal, and destructive confirmations.

Do not count tabs, overlays, and state changes vaguely. Name the user-visible state and its entry/exit interaction. Reconcile the final implemented count with the inventory.

### Inventory checkpoint

Show the inventory table to the user and get confirmation **before** implementing screens whenever the scope is large (roughly more than 12 screens) or the brief leaves the journey structure ambiguous. Changing direction at the inventory stage costs minutes; changing it after 40 implemented screens costs the whole build. Skip the checkpoint only when the user explicitly asked for an end-to-end delivery without review stops.

## Design the prototype

1. Define a compact design system before multiplying screens: color roles, type scale, spacing, radii, elevation, icon style, charts, and motion.
2. Keep visual hierarchy consistent across all states. Avoid a collage of unrelated component styles.
3. Use realistic localized copy and representative local sample data. Do not fill screens with lorem ipsum.
4. Make the primary path clickable end to end.
5. Add a prototype studio shell when useful:
   - numbered page map;
   - focused interactive mode;
   - “all pages” mode;
   - annotation panel with purpose, entry, exit, and implementation notes.
   Start from [references/studio-shell-template.html](references/studio-shell-template.html) and replace its `PROJECT` and `SCREENS` data instead of reinventing the shell; keep `SCREENS` in lockstep with `SCREEN-MANIFEST.csv`. In the prototype's all-pages mode, put `data-screen-id="<manifest ID>"` on every phone-screen root so board images can be exported mechanically.
6. Make all controls visually and semantically discoverable. A rendered button must either work or be clearly marked as illustrative.
7. Keep phone screens at a stable mobile frame size. Keep the handoff shell responsive enough for common desktop widths.

Use original design decisions appropriate to the product. Competitor products are evidence for information architecture and feature expectations, not assets to copy.

## Implement and package

Produce editable source and a no-server single-file version.

Recommended React structure:

```text
app/
  prototype.tsx
  globals.css
standalone-entry.tsx
scripts/
tests/
```

Keep prototype data deterministic and local. Avoid login, analytics, APIs, remote fonts, CDN scripts, and cloud storage unless explicitly requested.

To create the standalone file, copy or adapt `scripts/build-standalone.mjs` from this skill and run:

```bash
node scripts/build-standalone.mjs \
  --root . \
  --entry standalone-entry.tsx \
  --css app/globals.css \
  --out "AppName-Interactive-Prototype.html" \
  --out "opendesign-export/interactive.html" \
  --title "AppName — Offline Interactive Prototype"
```

The target project must provide `esbuild`. Adjust paths for the actual project instead of forcing this layout.

Make static entry-page buttons use relative links such as `interactive.html`. Never leave `localhost`, preview-host, or cloud-only links as the primary local entry.

## Create the complete handoff

Deliver the smallest coherent package that contains:

```text
AppName-Interactive-Prototype.html
打开 AppName 本地原型.command
查看 AppName 全部页面.html
AppName-OpenDesign.zip
opendesign-export/
  index.html
  interactive.html
  README.md
  PRD.md
  DESIGN.md
  SCREEN-MANIFEST.csv
  artifacts/
  source/
```

Required artifacts:

- one overview image of the interactive prototype;
- readable board images covering every numbered screen;
- a screen manifest mapping every ID to its journey, state, entry, exit, and image;
- no board so wide that individual screens become illegible;
- source snapshot matching the delivered prototype;
- local instructions that start with the no-server method.

Export the board images with `scripts/export-boards.mjs` instead of manual screenshots: open the all-pages view and screenshot every `data-screen-id` element plus a full-page overview.

```bash
node scripts/export-boards.mjs \
  --root . \
  --html "查看 AppName 全部页面.html" \
  --out-dir opendesign-export/artifacts \
  --overview opendesign-export/artifacts/overview.png
```

The target project needs `playwright` installed (or `playwright-core` plus a system Chrome). Pass `--selector` targeting journey containers to export composed boards instead of single screens.

The `.command` launcher should open the standalone HTML directly. Do not require Node.js for routine viewing.

Cross-platform packaging rules:

- `chmod +x` every `.command` launcher before zipping; verify with `validate-delivery.mjs --exec`.
- `.command` only works on macOS. When the reviewer may use Windows or Linux, make `index.html`/`interactive.html` double-clickable entry the documented first path, and mention it first in `README.md`.
- Non-ASCII filenames (e.g. `打开 AppName 本地原型.command`) can garble when a ZIP is extracted on Windows. Keep at least one ASCII-named entry file (`index.html`) that works regardless of extraction tool.

## Verify

1. Run the project’s typecheck, build, tests, and lint as applicable.
2. Inspect the primary flow and representative edge states in a browser when the environment permits.
3. Confirm the all-pages mode exposes the exact declared screen count.
4. Check localized text wrapping, phone-frame clipping, desktop overflow, chart labels, dialogs, and fixed navigation.
5. Confirm the standalone file contains inline executable JavaScript and CSS and has no external runtime dependency.
6. Confirm the root standalone file and packaged `interactive.html` are identical.
7. Validate the package:

```bash
node scripts/validate-delivery.mjs \
  --root . \
  --html "AppName-Interactive-Prototype.html" \
  --html "opendesign-export/interactive.html" \
  --manifest "opendesign-export/SCREEN-MANIFEST.csv" \
  --zip "AppName-OpenDesign.zip" \
  --exec "打开 AppName 本地原型.command" \
  --require "opendesign-export/index.html" \
  --require "opendesign-export/PRD.md" \
  --require "opendesign-export/DESIGN.md" \
  --require "opendesign-export/README.md"
```

The validator cross-checks the manifest: every ID must be unique and map to an existing exported image, ZIP integrity is tested, and launcher executables are checked for the executable bit. Fix every ERROR; investigate every WARN.

8. Do not claim browser interaction was verified if only source or static checks ran. Report the exact verification performed.

## Handoff response

Lead with the result. Provide clickable absolute local links for:

- the standalone interactive prototype;
- the all-pages handoff;
- the offline ZIP.

State:

- implemented screen count and journey groups;
- whether interaction was browser-verified;
- tests run and their results;
- any deliberate scope exclusions;
- whether anything was deployed.

Do not make the user reconstruct a `file://` URL or start a terminal for normal viewing.
