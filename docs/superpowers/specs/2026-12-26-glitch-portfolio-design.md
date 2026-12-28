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
- Copy stays English. Since 28 December 2026 Bagas presents himself as a forward deployed engineer,
  and the page calls him "I'm Bagas". His full name is only in the metadata, for search engines.
- Only the hero, the footer and the tarot card tear by themselves, with pauses of
  4 to 9 seconds (half that for the card). Every picture tears once when it comes
  into view. Tearing all pictures all the time was tried and rejected as too much.
- Bagas chose to play this for everyone, without a button and regardless of
  `prefers-reduced-motion`; his own Windows reports that setting too.
- A pixel hand strokes the hero by itself to show that pictures react to a pointer.
  It repeats until the visitor strokes a picture there. No written instructions.
  It draws another shape every round; an arch was tried and rejected.
- Links within the page never slide. The page breaks up into dots, jumps while
  nothing of it can be seen, and comes back at the new section.
- Large slices hold for 150 ms, so no spot flashes more than 3 times a second.
- `/about` and `/portfolio` must land on their sections.
- `bagas.in` link removed and resume button hidden: the domain does not resolve
  and no PDF exists. Canonical origin is `https://bagasdevs.vercel.app`.

## Scenes

| Place   | Image   | Why                                        |
| ------- | ------- | ------------------------------------------ |
| Hero    | arch    | A gate to walk through; blue, white and coral set the palette |
| About   | portrait, crown | Bagas himself, then craft          |
| Work    | gallery | Walking through a gallery of finished work |
| Skills  | salon   | Instruments                                |
| After Skills | fool | Tarot card zero, the start of a journey, leads into Contact |
| Contact | banquet | A conversation at a table                  |
| Footer  | greenhouse | The same red field further on, now with a home in it |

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
