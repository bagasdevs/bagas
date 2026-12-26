// Pure picture maths for DitherImage.vue and GlitchJump.vue: pixels in, palette cells out.
// Cell values: 0 ground, 1 mid, 2 light, 3 accent.

const TILE = 8

const THRESHOLDS = (() => {
  let matrix = [[0]]
  while (matrix.length < TILE) {
    matrix = [
      ...matrix.map(row => [...row.map(v => 4 * v), ...row.map(v => 4 * v + 2)]),
      ...matrix.map(row => [...row.map(v => 4 * v + 3), ...row.map(v => 4 * v + 1)])
    ]
  }
  return Float32Array.from(matrix.flat(), v => (v + 0.5) / (TILE * TILE))
})()

// How much stronger red must be than the next channel to count as accent.
// Skin and gold sit near 0.25, red velvet and coral grass above 0.45.
const REDNESS = 0.38

const smoothstep = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))

function edgeRamp(size, start = 0, end = 0) {
  return Float32Array.from({ length: size }, (_, i) => {
    const p = (i + 0.5) / size
    return (start ? smoothstep(p / start) : 1) * (end ? smoothstep((1 - p) / end) : 1)
  })
}

export function quantize(rgba, w, h, { gamma = 1, gain = 1, fade = {} } = {}) {
  const cells = new Uint8Array(w * h)
  const tones = Float32Array.from({ length: 256 }, (_, luma) => 2 * Math.min(1, (luma / 255) * gain) ** gamma)
  const rampX = edgeRamp(w, fade.left, fade.right)
  const rampY = edgeRamp(h, fade.top, fade.bottom)
  for (let y = 0, i = 0; y < h; y++) {
    const tileRow = (y % TILE) * TILE
    for (let x = 0; x < w; x++, i++) {
      const r = rgba[i * 4]
      const g = rgba[i * 4 + 1]
      const b = rgba[i * 4 + 2]
      // Rec. 709 luma in 8 bits; the weights add up to 256.
      const tone = tones[(54 * r + 183 * g + 19 * b) >> 8] * rampX[x] * rampY[y]
      const base = tone >= 1 ? 1 : 0
      const cell = base + (tone - base > THRESHOLDS[tileRow + (x % TILE)] ? 1 : 0)
      cells[i] = cell && r - Math.max(g, b) > REDNESS * r ? 3 : cell
    }
  }
  return cells
}

// `thickness` is the tallest tear as a share of the height, `reach` the longest throw in cells.
export function makeTears(h, count, random, { thickness = 0.06, reach = 24 } = {}) {
  return Array.from({ length: count }, () => {
    const height = 1 + Math.floor(random() * Math.max(1, h * thickness))
    return {
      y: Math.floor(random() * (h - height + 1)),
      height,
      shift: Math.round((random() * 2 - 1) * reach),
      accent: random() < 0.25
    }
  })
}

// `colors` holds four packed pixels indexed by cell value.
export function paint(cells, w, colors, tears, out) {
  for (let i = 0; i < cells.length; i++) out[i] = colors[cells[i]]
  for (const { y, height, shift, accent } of tears) {
    for (let row = y; row < y + height; row++) {
      for (let x = 0; x < w; x++) {
        const cell = cells[row * w + ((((x - shift) % w) + w) % w)]
        out[row * w + x] = colors[accent && cell ? 3 : cell]
      }
    }
  }
}

// '#rrggbb' to a little-endian RGBA pixel, the layout of ImageData.
export function packHex(hex) {
  const n = parseInt(hex.trim().slice(1), 16)
  return ((0xff << 24) | ((n & 0xff) << 16) | (n & 0xff00) | (n >> 16)) >>> 0
}

// Source rectangle that fills the box like `object-fit: cover`; focus is 0..1.
export function coverCrop(srcW, srcH, boxW, boxH, fx, fy) {
  const scale = Math.max(boxW / srcW, boxH / srcH)
  const w = boxW / scale
  const h = boxH / scale
  return { x: (srcW - w) * fx, y: (srcH - h) * fy, w, h }
}

export function stamp(heat, cols, rows, cx, cy, radius, warmth = 1) {
  const top = Math.max(0, Math.ceil(cy - radius))
  const bottom = Math.min(rows - 1, Math.floor(cy + radius))
  const left = Math.max(0, Math.ceil(cx - radius))
  const right = Math.min(cols - 1, Math.floor(cx + radius))
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      const i = y * cols + x
      if ((x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2) heat[i] = Math.max(heat[i], warmth)
    }
  }
}

// Returns whether any block is still warm.
export function cool(heat, amount) {
  let warm = false
  for (let i = 0; i < heat.length; i++) {
    if (heat[i] <= 0) continue
    heat[i] = Math.max(0, heat[i] - amount)
    if (heat[i] > 0) warm = true
  }
  return warm
}

// How GlitchJump.vue hides and shows the page. A band waits, a front crosses it from one side,
// and behind the front its dots fill in; these shares of the time add up to 1.
const BAND_WAIT = 0.3
const BAND_CROSS = 0.25
const BAND_FILL = 0.45
const FLASH = 0.6 // how long a new dot stays bright, as a share of the time to add all dots

export function makeBands(h, random) {
  const sizes = Array.from({ length: 12 }, () => 0.15 + random() ** 2)
  const total = sizes.reduce((sum, size) => sum + size)
  let sum = 0
  let y = 0
  return sizes.map(size => {
    const top = y
    sum += size
    y = Math.round((sum / total) * h)
    return {
      y: top,
      height: y - top,
      wait: random() * BAND_WAIT,
      leftwards: random() < 0.5,
      accent: random() < 0.25
    }
  })
}

// `t` runs from 0, no dots, to 1, solid ground; 0 in `out` is a see-through pixel.
// With `keep`, dots already in `out` stay and settle, whatever bands they came from.
export function drawVeil(out, w, bands, t, colours, keep) {
  for (const band of bands) {
    for (let y = band.y; y < band.y + band.height; y++) drawVeilRow(out, w, y, band, t, colours, keep)
  }
}

// A function of its own: browsers speed up what is called often, so the very first frame gets fast
// after a few rows. As one loop over the screen it froze the first jump.
function drawVeilRow(out, w, y, band, t, { ground, mid, accent }, keep) {
  const flash = band.accent ? accent : mid
  const tileRow = (y % TILE) * TILE
  for (let x = 0; x < w; x++) {
    const i = y * w + x
    const across = (band.leftwards ? w - x : x) / w
    const fill = Math.min(1, (t - band.wait - across * BAND_CROSS) / BAND_FILL) * (1 + FLASH)
    const threshold = THRESHOLDS[tileRow + (x % TILE)]
    const dot = fill <= threshold ? 0 : fill - FLASH > threshold ? ground : flash
    out[i] = keep && out[i] && (!dot || out[i] === ground) ? ground : dot
  }
}
