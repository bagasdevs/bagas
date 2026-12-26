# Glitch portfolio redesign

## Intent

Rebuild bagasdevs.vercel.app with a glitch theme and dithered imagery in the
spirit of nousresearch.com, using the six cinematic images Bagas supplied.
Visitors should remember the visuals and still find his work and email quickly.

## Goals

- One long page: hero, about, work, skills, contact, footer.
- Every picture is drawn as dots in the page palette and decodes to its original
  colours under the pointer (scenes) or on hover, tap or keyboard (projects).
- Same facts as the old site: 7 projects, 10 technologies, 4 tools, 3 contacts.

## Non-goals

- New project content, a CMS, a blog, a language switch, a new build tool.

## Anti-goals

- A copy of Nous: no Nous fonts, logo, blue `#0000F2`, or artwork.
- Effects that make text hard to read or run without pause.

## Constraints

- Vue 3, Tailwind 3 and Vue CLI stay. No WebGL or animation library.
- Copy stays English. Positioning is "Web developer" until Bagas says otherwise.
- `prefers-reduced-motion: reduce` turns off tearing and text slicing by default.
  A "Play glitch / Stop glitch" button in the hero overrides it and is remembered:
  Windows with "Animation effects" off reports reduced motion too.
- `/about` and `/portfolio` must land on their sections.
- `bagas.in` link removed and resume button hidden: the domain does not resolve
  and no PDF exists. Canonical origin is `https://bagasdevs.vercel.app`.

## Scenes

| Place   | Image   | Why                                        |
| ------- | ------- | ------------------------------------------ |
| Hero    | night   | Glowing boat on blue sets the palette      |
| About   | portrait, crown | Bagas himself, then craft          |
| Work    | gallery | Walking through a gallery of finished work |
| Skills  | salon   | Instruments                                |
| After Skills | fool | Tarot card zero, the start of a journey, leads into Contact |
| Contact | banquet | A conversation at a table                  |
| Footer  | field   | The boat from the hero has landed          |

The tarot card is a loose object, not a scene: its cut-out file has transparent
margins, so torn slices fly past the card's edge, and some show the printed
colours. Hover, tap or keyboard shows the whole card in colour. The scan is the
public domain `RWS_Tarot_00_Fool.jpg` from Wikimedia Commons.

## Palette

Ground `#070a1e`, cobalt `#2447ff`, ice `#cfd8ff`, coral `#ff7d68`. Coral marks
only what is red in the source picture, plus tears and focus.

## Approaches

1. **2D canvas, dithered in the browser (chosen).** Dots match the screen at any
   size, colours come from the page, and only a small source file is downloaded.
2. Pre-dithered image files. Simplest, but dots blur or moire when scaled.
3. WebGL shader. Smoothest motion, but one context per picture and far more code.

Bagas approved the one-page design and dotted imagery; the canvas route is the
builder's call.
