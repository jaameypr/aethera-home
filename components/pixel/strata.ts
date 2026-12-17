import { pngDataUri, type PaletteColor } from "@/lib/pixel-png";

/**
 * The ground the page digs through, computed pixel by pixel: the surface
 * under the hero and the bands where one layer turns into the next. Every
 * tile repeats sideways without a seam and comes out the same on every
 * build (the randomness is seeded).
 *
 * These are our own drawings. No game texture was copied or traced.
 */

/** Colours of the layers; the flat ones are the grounds of the sections (globals.css). */
export const EARTH = {
  grass: "#63b33f",
  grassLight: "#82cf55",
  grassShade: "#468f2f",
  dirt: "#8b5e3c",
  dirtLight: "#a5744c",
  dirtShade: "#70492d",
  dirtDeep: "#553622",
  dirtDark: "#3d281b",
  pebble: "#a59a8e",
  soil: "#2b2018",
  stone: "#25272c",
  stoneDeep: "#1e2025",
  deepslate: "#171920",
  deep: "#12131a",
  bedrock: "#0b0c10",
} as const;

/** A small deterministic random source (mulberry32). */
function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** `color` moved towards white (amount > 0) or black (amount < 0). */
function shade(color: string, amount: number): string {
  const target = amount > 0 ? 255 : 0;
  const t = Math.abs(amount);
  const channels = [1, 3, 5].map((i) => {
    const value = Number.parseInt(color.slice(i, i + 2), 16);
    return Math.round(value + (target - value) * t)
      .toString(16)
      .padStart(2, "0");
  });
  return `#${channels.join("")}`;
}

/** Ordered dithering, 4 x 4: the threshold (0 to 1) a pixel must pass to take the next tone. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
const bayer = (x: number, y: number) => BAYER[(y % 4) * 4 + (x % 4)];

class Tile {
  readonly pixels: Uint8Array;
  private readonly palette: PaletteColor[] = [];

  constructor(
    readonly width: number,
    readonly height: number,
    background: PaletteColor,
  ) {
    this.pixels = new Uint8Array(width * height).fill(this.index(background));
  }

  private index(color: PaletteColor): number {
    const known = this.palette.indexOf(color);
    if (known >= 0) return known;
    this.palette.push(color);
    return this.palette.length - 1;
  }

  /** Sets a pixel; x wraps around, so that the tile repeats without a seam. */
  set(x: number, y: number, color: PaletteColor): void {
    if (y < 0 || y >= this.height) return;
    const wrapped = ((x % this.width) + this.width) % this.width;
    this.pixels[y * this.width + wrapped] = this.index(color);
  }

  get(x: number, y: number): PaletteColor {
    const wrapped = ((x % this.width) + this.width) % this.width;
    return this.palette[this.pixels[y * this.width + wrapped]];
  }

  toDataUri(): string {
    return pngDataUri(this.width, this.height, this.pixels, this.palette);
  }
}

export interface TileImage {
  /** Size in art pixels. */
  width: number;
  height: number;
  src: string;
}

const image = (tile: Tile): TileImage => ({ width: tile.width, height: tile.height, src: tile.toDataUri() });

/**
 * A line that wanders up and down in whole pixels and ends where it began:
 * a few waves of whole periods, added and rounded.
 */
function wanderingLine(width: number, rand: () => number, reach: number): number[] {
  const waves = [2, 3, 5, 9].map((periods) => ({ periods, phase: rand() * Math.PI * 2, size: rand() }));
  const total = waves.reduce((sum, wave) => sum + wave.size, 0);
  return Array.from({ length: width }, (_, x) => {
    const value = waves.reduce(
      (sum, wave) => sum + wave.size * Math.sin((x / width) * Math.PI * 2 * wave.periods + wave.phase),
      0,
    );
    return Math.round((value / total) * reach);
  });
}

/** Height of the sky left above the grass, for the blades that stick out. */
export const SURFACE_SKY = 3;

/**
 * The surface under the hero: blades of grass, the grass, then earth that
 * gets darker in steps until it is the ground of the next section.
 */
export function surfaceTile(): TileImage {
  const width = 192;
  const grassTop = SURFACE_SKY;
  const grassDepth = 4;
  const dirtTop = grassTop + grassDepth;
  /** Flat stretches of earth and the dithered steps between them. */
  const tones = [EARTH.dirt, EARTH.dirtShade, EARTH.dirtDeep, EARTH.dirtDark, EARTH.soil];
  const flat = 5;
  const step = 8;
  const height = dirtTop + tones.length * flat + (tones.length - 1) * step;
  const tile = new Tile(width, height, null);
  const rand = random(64);

  // Earth, darker with depth.
  for (let y = dirtTop; y < height; y += 1) {
    const depth = y - dirtTop;
    const band = Math.min(tones.length - 1, Math.floor(depth / (flat + step)));
    const within = depth - band * (flat + step);
    for (let x = 0; x < width; x += 1) {
      const next = tones[Math.min(tones.length - 1, band + 1)];
      const progress = within < flat ? 0 : (within - flat + 1) / (step + 1);
      tile.set(x, y, bayer(x, y) < progress ? next : tones[band]);
    }
  }

  // Lumps and pebbles, fewer the deeper it goes.
  for (let y = dirtTop + 1; y < height - 6; y += 1) {
    const fade = 1 - (y - dirtTop) / (height - dirtTop);
    for (let x = 0; x < width; x += 1) {
      const roll = rand();
      const here = tile.get(x, y) as string;
      if (roll < 0.05 * fade) {
        tile.set(x, y, shade(here, 0.14));
        if (rand() < 0.5) tile.set(x + 1, y, shade(here, 0.14));
      } else if (roll < 0.1 * fade) {
        tile.set(x, y, shade(here, -0.16));
        if (rand() < 0.5) tile.set(x + 1, y, shade(here, -0.16));
      } else if (roll < 0.104 * fade && y < dirtTop + 14) {
        tile.set(x, y, EARTH.pebble);
        tile.set(x + 1, y, EARTH.pebble);
        tile.set(x, y + 1, shade(EARTH.pebble, -0.2));
        tile.set(x + 1, y + 1, shade(EARTH.pebble, -0.2));
      }
    }
  }

  // Grass, hanging into the earth a little further in some places.
  const hang = wanderingLine(width, rand, 1.6);
  for (let x = 0; x < width; x += 1) {
    const bottom = dirtTop + Math.max(0, hang[x]) + (rand() < 0.18 ? 1 : 0);
    for (let y = grassTop; y < bottom; y += 1) {
      const roll = rand();
      const color = y === grassTop ? EARTH.grassLight : roll < 0.16 ? EARTH.grassShade : roll < 0.3 ? EARTH.grassLight : EARTH.grass;
      tile.set(x, y, color);
    }
    tile.set(x, bottom, EARTH.grassShade);
  }

  // Blades that stick out into the sky.
  for (let x = 0; x < width; x += 1) {
    const roll = rand();
    if (roll < 0.16) {
      tile.set(x, grassTop - 1, EARTH.grass);
      if (roll < 0.05) tile.set(x, grassTop - 2, EARTH.grassLight);
    }
  }

  return image(tile);
}

interface Ore {
  /** The stone's colour. */
  color: string;
  /** How many veins lie in 128 art pixels of the band. */
  veins: number;
  /** A pocket worth stopping at: a dozen and more stones close together, not three. */
  rich?: boolean;
}

interface SeamOptions {
  /** The flat ground above and below: the tile starts as one and ends as the other. */
  above: string;
  below: string;
  /** Art pixels; the seam itself lies in the middle. */
  height: number;
  seed: number;
  /** "grain" for loose specks, "slate" for short level strokes, "rubble" for dense noise at the bottom. */
  texture?: "grain" | "slate" | "rubble";
  ores?: readonly Ore[];
}

/**
 * The band where one layer turns into the next: a ragged line, both layers
 * rougher towards it and flat again towards the sections they belong to.
 */
export function seamTile({ above, below, height, seed, texture = "grain", ores = [] }: SeamOptions): TileImage {
  // Wide enough that a screen shows a band two times at most before it repeats.
  const width = 256;
  const tile = new Tile(width, height, above);
  const rand = random(seed);
  const middle = Math.floor(height * 0.42);
  const line = wanderingLine(width, rand, 2.4);
  const edge = (x: number) => middle + line[((x % width) + width) % width];

  for (let x = 0; x < width; x += 1) {
    for (let y = edge(x); y < height; y += 1) tile.set(x, y, below);
  }

  // Grain: denser at the seam, gone at the tile's upper and lower end.
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const lower = y >= edge(x);
      const distance = Math.abs(y - edge(x));
      const room = lower ? height - middle : middle;
      const density = Math.max(0, 1 - distance / room) ** 1.5;
      const base = lower ? below : above;
      const roll = rand();

      if (texture === "rubble" && lower) {
        if (roll < 0.5 * density) tile.set(x, y, shade(base, roll < 0.28 * density ? 0.1 : -0.35));
        continue;
      }
      if (roll < 0.11 * density) {
        const tone = shade(base, roll < 0.055 * density ? 0.09 : -0.22);
        const length = texture === "slate" && lower ? 2 + Math.floor(rand() * 3) : rand() < 0.4 ? 2 : 1;
        for (let i = 0; i < length; i += 1) {
          if (y >= edge(x + i) === lower) tile.set(x + i, y, tone);
        }
      }
    }
  }

  // Lumps of each layer in the other, close to the seam.
  for (let i = 0; i < width / 5; i += 1) {
    const x = Math.floor(rand() * width);
    const up = rand() < 0.5;
    const y = edge(x) + (up ? -2 - Math.floor(rand() * 3) : 1 + Math.floor(rand() * 3));
    const color = up ? below : above;
    const size = rand() < 0.35 ? 2 : 1;
    for (let dx = 0; dx <= size; dx += 1) {
      for (let dy = 0; dy < size; dy += 1) {
        if (y + dy >= edge(x + dx) !== up) tile.set(x + dx, y + dy, color);
      }
    }
  }

  // Ore: small veins in the lower layer, each with one bright pixel.
  for (const ore of ores) {
    for (let i = 0; i < (ore.veins * width) / 128; i += 1) {
      const x = Math.floor(rand() * width);
      const y = middle + 4 + Math.floor(rand() * Math.max(1, height - middle - 8));
      if (ore.rich) {
        const stones = 14 + Math.floor(rand() * 8);
        for (let k = 0; k < stones; k += 1) {
          // Two rolls added: most stones lie near the middle of the pocket.
          const px = x + Math.round((rand() + rand() - 1) * 5);
          const py = Math.max(middle + 3, Math.min(height - 2, y + Math.round((rand() + rand() - 1) * 3)));
          const tone = k % 4 === 0 ? shade(ore.color, 0.4) : k % 3 === 0 ? shade(ore.color, -0.3) : ore.color;
          tile.set(px, py, tone);
          if (k % 2 === 0) tile.set(px + 1, py, tone);
        }
        continue;
      }
      const shape = [
        [0, 0],
        [1, 0],
        [rand() < 0.5 ? 0 : 1, 1],
        ...(rand() < 0.5 ? [[2, 1]] : []),
        ...(rand() < 0.4 ? [[-1, 1]] : []),
      ];
      shape.forEach(([dx, dy], n) => tile.set(x + dx, y + dy, n === 0 ? shade(ore.color, 0.35) : ore.color));
      tile.set(x + 1, y + 2, shade(ore.color, -0.35));
    }
  }

  return image(tile);
}

/**
 * A strip that turns one flat tone into the next by ordered dithering, for
 * where two bands of the sky meet.
 */
export function ditherStrip(above: string, below: string): TileImage {
  const width = 4;
  const height = 4;
  const tile = new Tile(width, height, above);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (bayer(x, y) < (y + 0.5) / height) tile.set(x, y, below);
    }
  }
  return image(tile);
}

/* ------------------------------------------------------------------ */
/* Below the surface: what makes each layer a place                    */
/* ------------------------------------------------------------------ */

/** `a` moved towards `b` by `t` (0 to 1). */
export function mix(a: string, b: string, t: number): string {
  const channels = [1, 3, 5].map((i) => {
    const from = Number.parseInt(a.slice(i, i + 2), 16);
    const to = Number.parseInt(b.slice(i, i + 2), 16);
    return Math.round(from + (to - from) * t)
      .toString(16)
      .padStart(2, "0");
  });
  return `#${channels.join("")}`;
}

/**
 * A layer's own grain, to lie behind a whole section: sparse marks one tone
 * off the ground and nothing in between, faint enough for text to stand on.
 * Earth is specks and pebbles, stone the corners of blocks, slate long level
 * strokes.
 */
export function grainTile(ground: string, kind: "soil" | "stone" | "slate" | "deep", seed: number): TileImage {
  const size = 64;
  const tile = new Tile(size, size, null);
  const rand = random(seed);
  const light = shade(ground, 0.07);
  const dark = shade(ground, -0.3);
  const at = () => Math.floor(rand() * size);

  const marks = kind === "soil" ? 150 : kind === "deep" ? 70 : 110;
  for (let i = 0; i < marks; i += 1) {
    const x = at();
    const y = at();
    const tone = rand() < 0.45 ? light : dark;
    if (kind === "soil") {
      tile.set(x, y, tone);
      if (rand() < 0.25) tile.set(x + 1, y + (rand() < 0.5 ? 0 : 1), tone);
    } else if (kind === "stone") {
      const length = 2 + Math.floor(rand() * 3);
      for (let k = 0; k < length; k += 1) tile.set(x + k, y, tone);
      if (rand() < 0.5) tile.set(x, y + 1, tone);
    } else {
      const length = (kind === "slate" ? 4 : 2) + Math.floor(rand() * 5);
      for (let k = 0; k < length; k += 1) tile.set(x + k, y, tone);
    }
  }

  if (kind === "soil") {
    for (let i = 0; i < 6; i += 1) {
      const x = at();
      const y = at();
      tile.set(x, y, shade(ground, 0.3));
      tile.set(x + 1, y, shade(ground, 0.2));
      tile.set(x, y + 1, shade(ground, 0.12));
    }
  }
  if (kind === "deep") {
    for (let i = 0; i < 5; i += 1) tile.set(at(), at(), mix(ground, "#7fd9e6", 0.35));
  }
  return image(tile);
}

/** The light around a torch: a disc that thins out in ordered dither, brighter close to the flame. */
export function glowTile(radius: number, ground: string): TileImage {
  const size = radius * 2;
  const tile = new Tile(size, size, null);
  const inner = mix(ground, "#ffb347", 0.34);
  const outer = mix(ground, "#ffb347", 0.15);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const distance = Math.hypot(x + 0.5 - radius, y + 0.5 - radius) / radius;
      if (distance >= 1) continue;
      if (bayer(x, y) < (1 - distance) ** 1.3 * 1.15) tile.set(x, y, distance < 0.42 ? inner : outer);
    }
  }
  return image(tile);
}

interface CaveOptions {
  /** Art pixels. */
  width: number;
  height: number;
  seed: number;
  /** The rock the cave is in. */
  rock: string;
  /** What stands on its floor. */
  pool?: "water" | "lava";
  /** Roots from above instead of stone teeth. */
  roots?: boolean;
}

/**
 * A cave seen from the side: a dark opening with a ragged ceiling, teeth of
 * stone (or roots) hanging from it, and water or lava on its floor.
 */
export function caveTile({ width, height, seed, rock, pool, roots = false }: CaveOptions): TileImage {
  const tile = new Tile(width, height, null);
  const rand = random(seed);
  const dark = shade(rock, -0.58);
  const darker = shade(rock, -0.8);
  const centre = height / 2;
  const wobble = wanderingLine(width, rand, 1.7);
  const top: number[] = [];
  const floor: number[] = [];

  for (let x = 0; x < width; x += 1) {
    const t = (x + 0.5 - width / 2) / (width / 2);
    const half = Math.sqrt(Math.max(0, 1 - t * t)) * (height / 2 - 2);
    const open = half >= 1;
    // The floor is flatter than the ceiling.
    top.push(open ? Math.round(centre - half + wobble[x]) : -1);
    floor.push(open ? Math.round(centre + half * 0.6 + wobble[(x + 9) % width] * 0.4) : -1);
  }

  for (let x = 0; x < width; x += 1) {
    if (top[x] < 0) continue;
    for (let y = top[x]; y <= floor[x]; y += 1) {
      tile.set(x, y, Math.min(y - top[x], floor[x] - y) > 2 ? darker : dark);
    }
    if (top[x] > 0) tile.set(x, top[x] - 1, shade(rock, 0.12));
    tile.set(x, floor[x] + 1, shade(rock, -0.3));
  }

  const hanging = roots ? "#7d5a38" : shade(rock, 0.08);
  for (let i = 0; i < width / 6; i += 1) {
    const x = 3 + Math.floor(rand() * (width - 6));
    if (top[x] < 0) continue;
    const length = Math.min(floor[x] - top[x] - 4, 2 + Math.floor(rand() * (roots ? 8 : 4)));
    let dx = 0;
    for (let k = 0; k < length; k += 1) {
      if (roots && k > 1 && rand() < 0.3) dx += rand() < 0.5 ? -1 : 1;
      tile.set(x + dx, top[x] + k, hanging);
    }
    if (!roots && length > 2) tile.set(x + 1, top[x], hanging);
  }

  if (pool) {
    const [surface, body, spark] =
      pool === "water" ? ["#6aa6e8", "#2f62b3", "#a9d0f7"] : ["#f7a63a", "#d9541f", "#ffd97a"];
    const level = Math.round(centre + (height / 2 - 2) * 0.6) - 3;
    for (let x = 0; x < width; x += 1) {
      if (top[x] < 0) continue;
      for (let y = Math.max(level, top[x] + 1); y <= floor[x]; y += 1) {
        tile.set(x, y, y === level ? (rand() < 0.18 ? spark : surface) : body);
      }
      if (pool !== "lava") continue;
      // Lava lights the air above it.
      for (let y = Math.max(top[x] + 1, level - 6); y < level; y += 1) {
        if (bayer(x, y) < (1 - (level - y) / 7) * 0.6) tile.set(x, y, mix(darker, "#ff7a2e", 0.4));
      }
    }
  }
  return image(tile);
}

/**
 * Bedrock: blocks of two by two art pixels in four greys, thrown at random,
 * with a ragged upper edge. Where the page ends.
 */
export function bedrockTile(seed = 97): TileImage {
  const width = 128;
  const height = 26;
  const tile = new Tile(width, height, null);
  const rand = random(seed);
  const tones = ["#16171d", "#262830", "#393c48", "#565a69"];
  const line = wanderingLine(width, rand, 2);
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const roll = rand();
      if (y < 4 + line[x]) continue;
      const tone = tones[roll < 0.34 ? 0 : roll < 0.66 ? 1 : roll < 0.9 ? 2 : 3];
      for (let i = 0; i < 4; i += 1) tile.set(x + (i % 2), y + (i >> 1), tone);
    }
  }
  return image(tile);
}

/** A pocket of ore by itself, for the rock beside a section. */
export function pocketTile(color: string, seed: number): TileImage {
  const width = 22;
  const height = 14;
  const tile = new Tile(width, height, null);
  const rand = random(seed);
  for (let k = 0; k < 34; k += 1) {
    const x = Math.max(0, Math.min(width - 2, Math.round(width / 2 + (rand() + rand() - 1) * 9)));
    const y = Math.max(0, Math.min(height - 2, Math.round(height / 2 + (rand() + rand() - 1) * 5.5)));
    const tone = k % 4 === 0 ? shade(color, 0.4) : k % 3 === 0 ? shade(color, -0.3) : color;
    tile.set(x, y, tone);
    if (k % 2 === 0) tile.set(x + 1, y, tone);
    if (k % 5 === 0) tile.set(x, y + 1, tone);
  }
  return image(tile);
}

/**
 * The shaft the page is dug along: dark, ragged at both sides, a ladder in
 * it. One piece of it; the stylesheet repeats it downwards.
 */
export function shaftTile(seed = 71): TileImage {
  const width = 16;
  const height = 48;
  const tile = new Tile(width, height, null);
  const rand = random(seed);
  let left = 2;
  let right = 13;
  for (let y = 0; y < height; y += 1) {
    if (y % 3 === 0) {
      left = 1 + Math.floor(rand() * 2);
      right = 13 + Math.floor(rand() * 2);
    }
    for (let x = left; x <= right; x += 1) tile.set(x, y, "#08090c");
    tile.set(5, y, "#6b4a2f");
    tile.set(10, y, "#6b4a2f");
    if (y % 4 === 1) for (let x = 6; x < 10; x += 1) tile.set(x, y, "#8f6a44");
  }
  return image(tile);
}
