// Draws the picture that stands beside a link to the site (Open Graph,
// 1200 x 630): `node scripts/make-og.mjs`. The result (app/opengraph-image.png)
// is committed; run this again only when the drawing changes.
//
// Everything is drawn here, on a grid of 6 px: the sky and the ground like
// the page's first screen, the mark and the sheep with the same rows as
// components/pixel/sprites.tsx, and the letters as a face of their own, five
// by seven.
import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const WIDTH = 1200;
const HEIGHT = 630;
/** One cell of the grid. Every edge in the picture lies on it. */
const CELL = 6;
const COLUMNS = WIDTH / CELL;
const ROWS = HEIGHT / CELL;

const SKY = { high: "#6fb1ea", middle: "#86c0ee", low: "#a3d2f4" };
const INK = "#0f1b2d";
const EARTH = {
  grass: "#63b33f",
  grassLight: "#82cf55",
  grassShade: "#468f2f",
  dirt: "#8b5e3c",
  dirtLight: "#a5744c",
  dirtShade: "#70492d",
  dirtDeep: "#553622",
  dirtDark: "#3d281b",
  pebble: "#a59a8e",
  pebbleShade: "#847b72",
};

/* ------------------------------------------------------------------ */
/* The canvas: cells of one colour                                     */
/* ------------------------------------------------------------------ */
const cells = Array.from({ length: ROWS }, () => new Array(COLUMNS).fill(SKY.middle));

function set(x, y, color) {
  if (x >= 0 && x < COLUMNS && y >= 0 && y < ROWS) cells[y][x] = color;
}
function fill(x, y, width, height, color) {
  for (let j = 0; j < height; j += 1) for (let i = 0; i < width; i += 1) set(x + i, y + j, color);
}
/** Rows of characters, each character one square of `scale` cells. */
function sprite(rows, colors, x, y, scale) {
  rows.forEach((row, j) => {
    [...row].forEach((key, i) => {
      if (colors[key]) fill(x + i * scale, y + j * scale, scale, scale, colors[key]);
    });
  });
}

/** A small deterministic random source (mulberry32): every run draws the same. */
function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Ordered dithering, 4 x 4. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
const bayer = (x, y) => BAYER[(y % 4) * 4 + (x % 4)];
/** From `from` to `to` over `height` rows, in a dither. */
function blend(y, height, from, to) {
  for (let j = 0; j < height; j += 1) {
    for (let x = 0; x < COLUMNS; x += 1) set(x, y + j, bayer(x, y + j) < (j + 1) / (height + 1) ? to : from);
  }
}

/* ------------------------------------------------------------------ */
/* The drawings                                                        */
/* ------------------------------------------------------------------ */
const MARK = [
  "......LD......",
  "......LD......",
  ".....LLDD.....",
  ".....LLDD.....",
  "....LLLDDD....",
  "....LL..DD....",
  "...LLL..DDD...",
  "...LL....DD...",
  "..LLL.LD.DDD..",
  "..LL.LLDD.DD..",
  ".LLL.LLDD.DDD.",
  ".LLLLL..DDDDD.",
  "LLLL......DDDD",
  "LL..........DD",
];
const MARK_COLORS = { L: "#c9b0ff", D: "#8b5cf6" };

const SHEEP = [
  ".........WWWW.",
  ".WWWWWWWWWFFF.",
  ".WWsWWWsWWFEF.",
  ".WWWWWWWWWFFN.",
  ".WWWWsWWW.FF..",
  ".WsWWWWWW.....",
  ".ssssssss.....",
  "..ss...ss.....",
  "..LL...LL.....",
  "..HH...HH.....",
];
const SHEEP_COLORS = { W: "#f3f1ec", s: "#c9c5bb", F: "#e2b99b", E: "#231f20", N: "#e58f9b", L: "#d8ab8b", H: "#6f5a4c" };

const SUN = [
  "YYYYYYYYYY",
  "YhhhhhhyyY",
  "YhhhhyyyyY",
  "YhhyyyyyyY",
  "YhyyyyyyyY",
  "YhyyyyyyyY",
  "YyyyyyyyyY",
  "YyyyyyyyyY",
  "YyyyyyyyyY",
  "YYYYYYYYYY",
];
const SUN_COLORS = { Y: "#ffd24a", y: "#ffe680", h: "#fff4bf" };

const CLOUD = ["....WWWW....", "..WWWWWWWW..", "WWWWWWWWWWWW", ".ssssssssss."];
const CLOUD_LONG = [
  ".......WWWWWW.........",
  "....WWWWWWWWWWWW......",
  "..WWWWWWWWWWWWWWWW....",
  "WWWWWWWWWWWWWWWWWWWWWW",
  ".ssssssssssssssssssss.",
];
const CLOUD_COLORS = { W: "#ffffff", s: "#d9ecfa" };

/** Capitals, five by seven (the comma hangs one row lower). */
const LETTERS = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["###", ".#.", ".#.", ".#.", ".#.", ".#.", "###"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "#.#.#", "#.#.#", "#..##", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  ",": ["..", "..", "..", "..", "..", ".#", ".#", "#."],
  ".": ["..", "..", "..", "..", "..", "##", "##"],
  " ": ["...", "...", "...", "...", "...", "...", "..."],
};

/** Width of a line of text in cells. */
function measure(text, scale) {
  return [...text].reduce((width, letter) => width + (LETTERS[letter][0].length + 1) * scale, -scale);
}
function write(text, x, y, scale, color) {
  let at = x;
  for (const letter of text) {
    sprite(LETTERS[letter], { "#": color }, at, y, scale);
    at += (LETTERS[letter][0].length + 1) * scale;
  }
}

/* ------------------------------------------------------------------ */
/* The picture                                                         */
/* ------------------------------------------------------------------ */
const HORIZON = 78;

// Sky: darker at the top, lighter towards the ground.
fill(0, 0, COLUMNS, 5, SKY.high);
blend(5, 4, SKY.high, SKY.middle);
blend(68, 4, SKY.middle, SKY.low);
fill(0, 72, COLUMNS, HORIZON - 72, SKY.low);

// Ground: grass, then earth that gets darker in steps.
const rand = random(64);
const tones = [EARTH.dirt, EARTH.dirtShade, EARTH.dirtDeep, EARTH.dirtDark];
const GRASS = 4;
const FLAT = 3;
const STEP = 4;
for (let y = HORIZON + GRASS; y < ROWS; y += 1) {
  const depth = y - HORIZON - GRASS;
  const band = Math.min(tones.length - 1, Math.floor(depth / (FLAT + STEP)));
  const within = depth - band * (FLAT + STEP);
  const next = tones[Math.min(tones.length - 1, band + 1)];
  const progress = within < FLAT ? 0 : (within - FLAT + 1) / (STEP + 1);
  for (let x = 0; x < COLUMNS; x += 1) set(x, y, bayer(x, y) < progress ? next : tones[band]);
}
// Lumps and pebbles.
for (let y = HORIZON + GRASS + 2; y < ROWS - 1; y += 1) {
  for (let x = 0; x < COLUMNS - 1; x += 1) {
    const roll = rand();
    if (roll < 0.012 && y < HORIZON + GRASS + 9) {
      fill(x, y, 2, 1, EARTH.pebble);
      fill(x, y + 1, 2, 1, EARTH.pebbleShade);
    } else if (roll < 0.04) {
      fill(x, y, rand() < 0.5 ? 2 : 1, 1, EARTH.dirtLight);
    }
  }
}
// Grass: blades above it, a ragged edge below.
for (let x = 0; x < COLUMNS; x += 1) {
  const bottom = HORIZON + GRASS + (rand() < 0.3 ? 1 : 0) + (rand() < 0.12 ? 1 : 0);
  for (let y = HORIZON; y < bottom; y += 1) {
    const roll = rand();
    set(x, y, y === HORIZON ? EARTH.grassLight : roll < 0.16 ? EARTH.grassShade : roll < 0.3 ? EARTH.grassLight : EARTH.grass);
  }
  set(x, bottom, EARTH.grassShade);
  if (rand() < 0.14) set(x, HORIZON - 1, EARTH.grassLight);
}

// Sun and clouds, away from the words.
sprite(SUN, SUN_COLORS, 184, -4, 2);
sprite(CLOUD, CLOUD_COLORS, 146, 3, 2);
sprite(CLOUD_LONG, CLOUD_COLORS, 150, 42, 2);

// The mark on a block of the page's darkest ground, and the name beside it.
const BLOCK = { x: 12, y: 12, size: 32 };
fill(BLOCK.x, BLOCK.y, BLOCK.size, BLOCK.size, "#0b0c10");
sprite(MARK, MARK_COLORS, BLOCK.x + 2, BLOCK.y + 2, 2);
write("AETHERA", BLOCK.x + BLOCK.size + 7, BLOCK.y + 5, 3, INK);

// What it is.
write("YOUR MINECRAFT SERVERS,", 12, 52, 1, INK);
write("ONE COMMAND AWAY.", 12, 62, 1, INK);

// The sheep, on the grass.
sprite(SHEEP, SHEEP_COLORS, 158, HORIZON - 20, 2);

console.log(`name: ${measure("AETHERA", 3) * CELL} px, lines: ${measure("YOUR MINECRAFT SERVERS,", 1) * CELL} and ${measure("ONE COMMAND AWAY.", 1) * CELL} px`);

/* ------------------------------------------------------------------ */
/* The file: a PNG with a palette                                      */
/* ------------------------------------------------------------------ */
const CRC = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  let crc = 0xffffffff;
  for (const byte of body) crc = CRC[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE((crc ^ 0xffffffff) >>> 0, body.length + 4);
  return out;
}

const palette = [...new Set(cells.flat())];
const index = new Map(palette.map((color, i) => [color, i]));
const raw = Buffer.alloc((WIDTH + 1) * HEIGHT);
for (let y = 0; y < HEIGHT; y += 1) {
  const row = cells[Math.floor(y / CELL)];
  for (let x = 0; x < WIDTH; x += 1) raw[y * (WIDTH + 1) + 1 + x] = index.get(row[Math.floor(x / CELL)]);
}
const header = Buffer.alloc(13);
header.writeUInt32BE(WIDTH, 0);
header.writeUInt32BE(HEIGHT, 4);
header.set([8, 3, 0, 0, 0], 8); // 8 bits, palette
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", header),
  chunk("PLTE", Buffer.from(palette.flatMap((color) => [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16))))),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);

writeFileSync(new URL("../app/opengraph-image.png", import.meta.url), png);
console.log(`app/opengraph-image.png: ${WIDTH} x ${HEIGHT}, ${palette.length} colours, ${png.length} bytes`);
