import { createHash } from "node:crypto";
import {
  EARTH,
  bedrockTile,
  caveTile,
  glowTile,
  grainTile,
  pocketTile,
  seamTile,
  shaftTile,
  surfaceTile,
  type TileImage,
} from "./strata";

/**
 * Every computed picture of the page, by name. They are drawn once, when the
 * page is built, and go out as one stylesheet (`/world.css`): a class per
 * picture. So a picture is sent once, however often the page shows it, and
 * the browser keeps it. The colours of the ores are our own, as the drawings
 * are.
 */
export const TILES = {
  surface: surfaceTile(),

  // The bands where one layer turns into the next, each with what lies in it.
  "seam-soil-stone": seamTile({
    above: EARTH.soil,
    below: EARTH.stone,
    height: 28,
    seed: 11,
    ores: [
      { color: "#d8af93", veins: 4 },
      { color: "#d9834f", veins: 2, rich: true },
    ],
  }),
  "seam-stone-deep": seamTile({
    above: EARTH.stone,
    below: EARTH.stoneDeep,
    height: 24,
    seed: 23,
    ores: [
      { color: "#c9ccd4", veins: 3 },
      { color: "#d8af93", veins: 2, rich: true },
    ],
  }),
  "seam-deep-deepslate": seamTile({
    above: EARTH.stoneDeep,
    below: EARTH.deepslate,
    height: 28,
    seed: 37,
    texture: "slate",
    ores: [
      { color: "#e8c24a", veins: 3, rich: true },
      { color: "#c9ccd4", veins: 2 },
    ],
  }),
  "seam-deepslate-deep": seamTile({
    above: EARTH.deepslate,
    below: EARTH.deep,
    height: 26,
    seed: 41,
    texture: "slate",
    ores: [
      { color: "#e2574c", veins: 3, rich: true },
      { color: "#5fd6e0", veins: 2, rich: true },
    ],
  }),
  "seam-deep-bedrock": seamTile({
    above: EARTH.deep,
    below: EARTH.bedrock,
    height: 28,
    seed: 53,
    texture: "rubble",
  }),

  // The light of a torch, mixed for the layer it stands in.
  "glow-stone": glowTile(20, EARTH.stone),
  "glow-stone-deep": glowTile(20, EARTH.stoneDeep),
  "glow-deepslate": glowTile(20, EARTH.deepslate),

  // The caves, from the burrow under the grass to the lava above bedrock.
  "cave-burrow": caveTile({ width: 60, height: 22, seed: 8, rock: EARTH.soil, roots: true }),
  "cave-roots": caveTile({ width: 64, height: 24, seed: 5, rock: EARTH.stone, pool: "water", roots: true }),
  "cave-spring": caveTile({ width: 88, height: 28, seed: 12, rock: EARTH.stoneDeep, pool: "water" }),
  "cave-dry": caveTile({ width: 56, height: 22, seed: 31, rock: EARTH.stoneDeep }),
  "cave-gallery": caveTile({ width: 96, height: 30, seed: 19, rock: EARTH.deepslate, pool: "water" }),
  "cave-ember": caveTile({ width: 72, height: 26, seed: 44, rock: EARTH.deep, pool: "lava" }),
  "cave-lake": caveTile({ width: 120, height: 30, seed: 58, rock: EARTH.deep, pool: "lava" }),

  // Ore in the rock beside the sections, where a wide screen leaves room.
  "pocket-copper": pocketTile("#d9834f", 2),
  "pocket-iron": pocketTile("#c9ccd4", 4),
  "pocket-gold": pocketTile("#e8c24a", 6),
  "pocket-red": pocketTile("#e2574c", 9),
  "pocket-ice": pocketTile("#5fd6e0", 14),

  shaft: shaftTile(),
  bedrock: bedrockTile(),
} satisfies Record<string, TileImage>;

export type TileName = keyof typeof TILES;

/** Each layer's own grain, to lie behind its sections (globals.css sets it there). */
const GRAIN: Record<string, TileImage> = {
  soil: grainTile(EARTH.soil, "soil", 3),
  stone: grainTile(EARTH.stone, "stone", 7),
  "stone-deep": grainTile(EARTH.stoneDeep, "stone", 13),
  deepslate: grainTile(EARTH.deepslate, "slate", 17),
  deep: grainTile(EARTH.deep, "deep", 29),
};

export const WORLD_CSS = [
  `:root{${Object.entries(GRAIN)
    .map(([layer, tile]) => `--grain-${layer}:url(${tile.src})`)
    .join(";")}}`,
  ...Object.entries(TILES).map(
    ([name, tile]) => `.t-${name}{--tile-w:${tile.width};--tile-h:${tile.height};background-image:url(${tile.src})}`,
  ),
].join("\n");

/** Changes when a picture does: it goes into the stylesheet's address, so that the browser may keep the file for good. */
export const WORLD_CSS_VERSION = createHash("sha256").update(WORLD_CSS).digest("hex").slice(0, 10);
