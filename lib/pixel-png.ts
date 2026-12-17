import { deflateSync } from "node:zlib";

/**
 * Pixel art as a PNG, made at build time: the strata and the ground are
 * computed (components/pixel/strata.ts), not drawn in an editor, and a tile
 * of a few thousand pixels is a few hundred bytes this way, where the same
 * tile as SVG rectangles would be thousands of elements.
 */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const byte of bytes) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, "ascii");
  const body = Buffer.concat([head.subarray(4), data]);
  const tail = Buffer.alloc(4);
  tail.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([head.subarray(0, 4), body, tail]);
}

/** "#rrggbb", or null for a pixel that shows what is behind it. */
export type PaletteColor = string | null;

/**
 * An indexed PNG as a data URI. `pixels` holds one palette index per pixel,
 * row by row.
 */
export function pngDataUri(width: number, height: number, pixels: Uint8Array, palette: readonly PaletteColor[]): string {
  if (pixels.length !== width * height) throw new Error("pixels do not fill width x height");
  if (palette.length > 256) throw new Error("more than 256 colours");

  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // bits per pixel
  header[9] = 3; // indexed colour

  const colors = Buffer.alloc(palette.length * 3);
  const alpha = Buffer.alloc(palette.length, 255);
  palette.forEach((color, i) => {
    if (color === null) {
      alpha[i] = 0;
      return;
    }
    colors.writeUIntBE(Number.parseInt(color.slice(1), 16), i * 3, 3);
  });

  // Every row starts with its filter type: 0, none.
  const rows = Buffer.alloc((width + 1) * height);
  for (let y = 0; y < height; y += 1) {
    rows.set(pixels.subarray(y * width, (y + 1) * width), y * (width + 1) + 1);
  }

  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("PLTE", colors),
    ...(palette.includes(null) ? [chunk("tRNS", alpha)] : []),
    chunk("IDAT", deflateSync(rows, { level: 9 })),
    chunk("IEND", new Uint8Array(0)),
  ]);

  return `data:image/png;base64,${png.toString("base64")}`;
}
