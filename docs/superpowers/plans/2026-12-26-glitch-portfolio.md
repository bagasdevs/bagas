# Glitch Portfolio Implementation Plan

> Done. Later changes (tarot card, glitches for everyone, new hero and footer pictures) are in the spec, which wins.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the three-page portfolio with one dithered, glitching page.

**Architecture:** `src/lib/dither.mjs` holds pure functions (pixels in, cells out). `DitherImage.vue` owns canvases, observers and pointer input. Sections only place content.

**Tech Stack:** Vue 3, Tailwind 3, Vue CLI 5, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-26-glitch-portfolio-design.md`

## Global Constraints

- Ground `#070a1e`, cobalt `#2447ff`, ice `#cfd8ff`, coral `#ff7d68`.
- No new runtime dependency except the two self-hosted fonts.
- Reduced motion disables every tear and text slice.

## Review Focus

- Pointer leaves the picture mid-reveal: blocks fade out, nothing stays stuck.
- Very wide or very tall box: crop stays inside the source image.
- Old deep links with a trailing slash (`/about/`): still reach the section.
- Touch or keyboard only: project screenshots can still be shown in colour.
- Resize while a picture is visible: dots are redrawn at the right size.

### Task 1: Dither engine

**Files:** `src/lib/dither.mjs`, `tests/dither.test.mjs`

**Produces:**
- `quantize(rgba, w, h, { gamma, gain, fade }) -> Uint8Array` (0 ground, 1 mid, 2 light, 3 accent)
- `paint(cells, w, colors, tears, out: Uint32Array)`
- `packHex('#rrggbb') -> number`
- `makeTears(h, count, random) -> [{ y, height, shift, accent }]`
- `coverCrop(srcW, srcH, boxW, boxH, fx, fy) -> { x, y, w, h }`
- `stamp(heat, cols, rows, cx, cy, radius)`, `cool(heat, amount) -> boolean`

- [ ] Write the tests, see them fail, implement, see them pass.

### Task 2: Legacy links

**Files:** `src/lib/legacy-path.mjs`, `tests/legacy-path.test.mjs`

**Produces:** `sectionFor(pathname) -> '#about' | '#work' | null`

- [ ] Write the tests, see them fail, implement, see them pass.

### Task 3: Page head and config (subagent)

**Files:** `public/index.html`, `public/sitemap.xml`, `public/robots.txt`, `vue.config.js`

- [ ] English document, canonical origin, structured data, no dead critical CSS.
- [ ] `npm run build` succeeds.

### Task 4: Components and sections

**Files:** `src/components/{DitherImage,GlitchText}.vue`, `src/sections/*.vue`, `src/content.js`, `src/App.vue`, `src/main.js`, `src/assets/*`, `tailwind.config.js`

- [ ] Build, then check in a browser at 1440, 768 and 375 px.
- [ ] Remove the router, old views, unused components and replaced PNGs.

### Task 5: Review

- [ ] Code reviewer and interface auditor, in parallel; fix findings.
- [ ] `npm test`, `npm run lint`, `npm run build`, final browser pass.
