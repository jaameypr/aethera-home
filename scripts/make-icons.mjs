// Draws the site's icons from the pixel mark: `node scripts/make-icons.mjs`.
// The results (app/icon.png, app/apple-icon.png) are committed; run this
// again only when the mark changes (components/pixel/sprites.tsx has the
// same rows).
import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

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

const COLORS = {
  ".": [0x0b, 0x0c, 0x10],
  L: [0xc9, 0xb0, 0xff],
  D: [0x8b, 0x5c, 0xf6],
};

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

/** The mark on the page's darkest ground: `margin` art pixels around it, each `scale` px. */
function icon(margin, scale) {
  const cells = MARK.length + margin * 2;
  const size = cells * scale;
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 3 + 1);
    for (let x = 0; x < size; x += 1) {
      const key = MARK[Math.floor(y / scale) - margin]?.[Math.floor(x / scale) - margin] ?? ".";
      raw.set(COLORS[key], row + 1 + x * 3);
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 2, 0, 0, 0], 8); // 8 bits, RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

writeFileSync(new URL("../app/icon.png", import.meta.url), icon(1, 12)); // 192 px
writeFileSync(new URL("../app/apple-icon.png", import.meta.url), icon(2, 10)); // 180 px
