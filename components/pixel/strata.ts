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
  /** How many veins lie in one tile. */
  veins: number;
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
  const width = 128;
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
    for (let i = 0; i < ore.veins; i += 1) {
      const x = Math.floor(rand() * width);
      const y = middle + 4 + Math.floor(rand() * Math.max(1, height - middle - 8));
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
