# Complete App Prototype Delivery Standard

## Contents

1. Definition of done
2. Screen inventory method
3. Visual and interaction quality
4. File contract
5. Local-first packaging
6. Verification checklist

## 1. Definition of done

A prototype is complete when a reviewer can:

- understand the value proposition and product scope;
- traverse the primary journey without explanation;
- inspect every required page and important state;
- compare the focused interaction with an all-pages overview;
- open the prototype locally without a server;
- inspect editable source and product/design documentation;
- verify the delivered artifacts correspond to the same version.

A polished landing page or a handful of disconnected phone mockups is not a complete app prototype.

## 2. Screen inventory method

Build a table with:

| ID | Journey | Screen/state | Entry | Main action | Exit | Data state | Notes |
|---|---|---|---|---|---|---|---|

Use stable IDs from inventory through implementation, screenshots, and documentation.

Apply this state test to every important feature:

- before data exists;
- after representative data exists;
- while an action is being entered;
- invalid or missing input;
- success;
- recoverable failure;
- confirmation before destructive or costly action.

Do not inflate screen count with cosmetic duplicates. Do not hide meaningful states inside a single generic row.

## 3. Visual and interaction quality

### Product shell

- Give the handoff page a clear project identity, view switcher, page map, canvas, and annotations. Adapt `studio-shell-template.html` in this directory rather than rebuilding the shell from scratch.
- Keep the app screen visually distinct from the studio shell.
- Keep page numbering visible and consistent.

### Mobile screens

- Respect status bar, safe areas, bottom navigation, and thumb reach.
- Keep primary actions stable across a flow.
- Use no more than one dominant CTA per state.
- Avoid tiny text in board exports.
- Ensure long localized labels wrap intentionally.

### Interaction

- Connect onboarding/setup to the first meaningful success.
- Connect home cards and navigation to detail views.
- Support form validation and cancellation.
- Support edit/delete confirmation where present.
- Provide a route back from every non-terminal state.
- Keep prototype state deterministic after reload.

### All-pages boards

- Split boards by journey rather than forcing every screen into one strip.
- Prefer 4–8 phone screens per board depending on output resolution.
- Include group title, screen number, screen name, and short purpose.
- Export at readable resolution and inspect the final raster.
- Export mechanically with `scripts/export-boards.mjs` against elements marked `data-screen-id`; do not hand-crop screenshots.

## 4. File contract

Minimum local handoff:

```text
interactive.html              no-server executable prototype
index.html                    static handoff and board gallery
README.md                     opening instructions and package map
PRD.md                        product scope and requirements
DESIGN.md                     tokens, components, copy, interaction rules
SCREEN-MANIFEST.csv           ID-to-state and artifact mapping
artifacts/*.png               overview and complete journey boards
source/                       editable source snapshot
```

At the project root, add friendly local entry files and an offline ZIP.

Keep filenames stable, human-readable, and appropriate for the reviewer's language, but always keep one ASCII-named double-clickable entry (`index.html`) so the package survives Windows ZIP extraction and does not depend on the macOS-only `.command` launcher.

## 5. Local-first packaging

The primary interactive HTML must:

- contain its application JavaScript inline;
- contain required CSS inline;
- use local or inline assets;
- avoid remote fonts, CDN code, API calls, preview tokens, and cloud redirects;
- avoid `localhost` as the entry destination;
- open through ordinary Finder double-click.

The static handoff should link to the packaged interactive HTML with a relative URL.

The root launcher should call the operating system’s file opener on the standalone HTML. A dev-server launcher may exist separately, but it must not be the normal viewing path.

## 6. Verification checklist

### Product

- Inventory and implementation counts match.
- Screen manifest IDs map one-to-one to implementation states and exported images.
- Primary and recovery journeys are connected.
- Empty/error/success/destructive states are represented where relevant.
- Copy matches the requested language.

### Visual

- Representative screens inspected at actual output size.
- No cropped phone shell, hidden CTA, overlapping text, or unreadable chart.
- Boards collectively cover all inventory IDs.

### Technical

- Source build succeeds.
- Tests pass.
- Standalone files match byte-for-byte.
- No external script, stylesheet, image, iframe, or media dependency; no network API calls.
- No `localhost`/`127.0.0.1` or temporary preview link in local entry files.
- Screen manifest IDs are unique and every ID maps to an existing exported image (`validate-delivery.mjs --manifest`).
- ZIP integrity test passes (`validate-delivery.mjs --zip`).
- Launchers carry the executable bit (`validate-delivery.mjs --exec`).

### Handoff

- Local links are clickable and absolute in the final response.
- Instructions lead with the easiest opening method.
- Verification claims are precise.
- Cloud deployment is absent unless requested.
