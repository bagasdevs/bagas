# Portfolio of Bagas Pamungkas

The source of [bagasdevs.vercel.app](https://bagasdevs.vercel.app/): one page, built with Vue 3,
Tailwind CSS 3 and Vue CLI. Every picture is drawn in the browser as dots in the page's four
colours, glitches now and then, and shows its original colours under the pointer.

## Run it

```
npm ci            # install exactly what package-lock.json says
npm run serve     # develop, with hot reload
npm test          # unit tests, needs Node 18 or newer
npm run lint      # check the code style and fix what can be fixed
npm run build     # production files in dist/
```

## Change the content

| What | Where |
| --- | --- |
| Projects, skills, contact links | `src/content.js` |
| Other text | the matching file in `src/sections/` |
| Page title, description, share data | `public/index.html` |
| Colours | the variables at the top of `src/assets/tailwind.css` |

### Add a project

1. Save the screenshot as WebP in two widths, 640 and 1280 pixels, in `src/assets/projects/`.
2. Import both in `src/content.js` and add an entry to `projects`.

Check screenshots for real names, balances and addresses first: everything here is public.

### Change a scene

1. Save the picture as WebP in two widths, 960 and 1920 pixels, in `src/assets/scenes/`.
2. Point the `src` (small) and `full` (large) of the `DitherImage` in that section at them, and
   rewrite its `alt`.
3. Adjust `focus` (which part stays in view), `gamma` and `gain` (dark and bright) by eye.

After changing the hero, make a new 1200 by 630 share image, `public/og.jpg`.

## How it works

- `src/lib/dither.mjs`: the picture maths, without any browser code, so it can be tested.
- `src/lib/touch.mjs`: decides whether a finger on a picture paints colours or scrolls the page.
- `src/components/DitherImage.vue`: loads a picture, draws the dots, tears them and shows colours.
- `src/components/HoverDemo.vue`: the hand in the hero that shows what a pointer does.
- `src/lib/strokes.mjs`: the shapes that hand draws, one per round.
- `src/components/GlitchJump.vue`: breaks the page up into dots while a link jumps to a section.
- `src/lib/legacy-path.mjs`: sends the old `/about` and `/portfolio` links to their sections.

The reasons behind the design are in `docs/superpowers/specs/`.

## Credits

The Fool is a card of the Rider-Waite tarot, drawn by Pamela Colman Smith. The scan is
[in the public domain](https://commons.wikimedia.org/wiki/File:RWS_Tarot_00_Fool.jpg).
