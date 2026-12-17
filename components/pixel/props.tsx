import { PixelArt, Pixels, type PixelRows } from "./PixelArt";

/**
 * Things found below the surface, and the small pictures of the models.
 * All drawn here. This file has no build-time code in it, so the page's
 * interactive parts may use it too.
 */

type Sprite = { className?: string };

/* A torch: a flame on a stick. Its light is a computed picture of its own (world.ts). */
const TORCH: PixelRows = ["..Y..", ".YYY.", ".YOY.", "..O..", "..B..", "..B..", "..B..", "..B.."];

export function TorchStick({ className }: Sprite) {
  return (
    <PixelArt width={5} height={8} className={className}>
      <Pixels rows={TORCH} colors={{ Y: "#ffd97a", O: "#f28a2e", B: "#b07a45" }} />
    </PixelArt>
  );
}

/* Crystals, in the violet of the Aethera mark. */
const CRYSTALS: PixelRows = [
  "....C.....",
  "...CcC....",
  "...CcC..C.",
  ".C.CcC.CcC",
  "CcCCcC.CcC",
  "CcCCcCCCcC",
  "CcCCcCCcCC",
  ".CCCCCCCC.",
];

export function Crystals({ className }: Sprite) {
  return (
    <PixelArt width={10} height={8} className={className}>
      <Pixels rows={CRYSTALS} colors={{ C: "#6a4fc0", c: "#b9a2f5" }} />
    </PixelArt>
  );
}

/* A mine cart, seen from the side. Loaded, it carries a crate. */
const CART: PixelRows = [
  "..............",
  "..............",
  "..............",
  "RRRRRRRRRRRRRR",
  ".GggggggggggG.",
  ".GggggggggggG.",
  "..GGGGGGGGGG..",
  "..WWW....WWW..",
  "...W......W...",
];

const CRATE: PixelRows = ["...cccccccc...", "...cCCCCLCc...", "...cCCCCCCc..."];

export function Cart({ loaded, className }: Sprite & { loaded: boolean }) {
  return (
    <PixelArt width={14} height={9} className={className}>
      {loaded && <Pixels rows={CRATE} colors={{ c: "#6b4a2f", C: "#a5744c", L: "#58c96b" }} />}
      <Pixels rows={CART} colors={{ R: "#aab0bc", G: "#565c68", g: "#737a87", W: "#c9ccd4" }} />
    </PixelArt>
  );
}

/* A chest in the bedrock. Open, it shows what was buried in it. */
const CHEST_SHUT: PixelRows = [
  "............",
  "............",
  ".BBBBBBBBBB.",
  "BbbbbbbbbbbB",
  "BbbbbbbbbbbB",
  "BBBBBLLBBBBB",
  "BbbbbLLbbbbB",
  "BbbbbbbbbbbB",
  "BbbbbbbbbbbB",
  "BBBBBBBBBBBB",
];

const CHEST_OPEN: PixelRows = [
  ".BBBBBBBBBB.",
  "BbbbbbbbbbbB",
  "BBBBBBBBBBBB",
  "BkkkkVvkkkkB",
  "BkkkVVvvkkkB",
  "BBBBBLLBBBBB",
  "BbbbbLLbbbbB",
  "BbbbbbbbbbbB",
  "BbbbbbbbbbbB",
  "BBBBBBBBBBBB",
];

export function Chest({ open, className }: Sprite & { open: boolean }) {
  return (
    <PixelArt width={12} height={10} className={className}>
      <Pixels
        rows={open ? CHEST_OPEN : CHEST_SHUT}
        colors={{ B: "#5a3d24", b: "#a5744c", L: "#d9d9e0", k: "#150f08", V: "#8b5cf6", v: "#c9b0ff" }}
      />
    </PixelArt>
  );
}

/* A key: held (gold) or not (an outline in the pane's quiet tone). */
const KEY: PixelRows = [".KK.....", "K..KKKKK", "K..K.K.K", ".KK....."];

export function Key({ held, className }: Sprite & { held: boolean }) {
  return (
    <PixelArt width={8} height={4} className={className}>
      <Pixels rows={KEY} colors={{ K: held ? "#e8c24a" : "#3d465c" }} />
    </PixelArt>
  );
}

/* ------------------------------------------------------------------ */
/* The ten server types, each a picture of its name (not anyone's logo) */
/* ------------------------------------------------------------------ */

const ANVIL: PixelRows = [
  "........",
  "aaaaaaa.",
  ".AAAAAAA",
  "..AAAA..",
  "...AA...",
  "...AA...",
  "..AAAA..",
  ".AAAAAA.",
];

const TYPE_ICONS: Record<string, { rows: PixelRows; colors: Record<string, string> }> = {
  // Earth with grass on it.
  vanilla: {
    rows: ["GgGGGgGG", "GGGgGGGg", "dGddGddG", "dddddddd", "dDdddDdd", "dddDdddd", "dddddddD", "dDdddddd"],
    colors: { G: "#63b33f", g: "#82cf55", d: "#8b5e3c", D: "#70492d" },
  },
  // A sheet of paper.
  paper: {
    rows: [".WWWWW..", ".WWWWWW.", ".WllllW.", ".WWWWWW.", ".WlllWW.", ".WWWWWW.", ".WllllW.", ".WWWWWW."],
    colors: { W: "#f1f1ea", l: "#9aa3ad" },
  },
  // A tap.
  spigot: {
    rows: ["...SS...", "..SSSS..", "...SS...", "sSSSSSS.", "sSSSSSSS", "......SS", "......SS", "......b."],
    colors: { S: "#c9ccd4", s: "#8e939e", b: "#6aa6e8" },
  },
  // A purple block.
  purpur: {
    rows: ["PPPPPPPP", "PpPPPPpP", "PPPppPPP", "PPpPPpPP", "PPpPPpPP", "PPPppPPP", "PpPPPPpP", "PPPPPPPP"],
    colors: { P: "#a66bd4", p: "#d7b3f2" },
  },
  // An anvil.
  forge: { rows: ANVIL, colors: { a: "#aab0bc", A: "#6f7580" } },
  // Woven cloth.
  fabric: {
    rows: ["FFffFFff", "FFffFFff", "ffFFffFF", "ffFFffFF", "FFffFFff", "FFffFFff", "ffFFffFF", "ffFFffFF"],
    colors: { F: "#e6d9b8", f: "#bfa97a" },
  },
  // An anvil, still hot.
  neoforge: { rows: ANVIL, colors: { a: "#f7b267", A: "#d2752e" } },
  // A quilt of four patches.
  quilt: {
    rows: ["RRRRBBBB", "RRrRBBbB", "RRRRBBBB", "RRRRBBBB", "YYYYGGGG", "YYyYGGgG", "YYYYGGGG", "YYYYGGGG"],
    colors: { R: "#c95f6b", r: "#f0b0b8", B: "#5f86c9", b: "#b0c6f0", Y: "#d9b84a", y: "#f5e3a0", G: "#5fae6b", g: "#b0e0b8" },
  },
  // A flame.
  curseforge: {
    rows: ["...o....", "..oo.o..", "..ooooo.", ".oOOOoo.", ".oOYYOo.", ".oOYYOo.", "..oOOo..", "...oo..."],
    colors: { o: "#e2632a", O: "#f7a63a", Y: "#ffd97a" },
  },
  // A crate: a pack.
  modrinth: {
    rows: ["MMMMMMMM", "MmmmmmmM", "MmMMMMmM", "MmMmmMmM", "MmMmmMmM", "MmMMMMmM", "MmmmmmmM", "MMMMMMMM"],
    colors: { M: "#1f9d57", m: "#6fdc97" },
  },
};

export function TypeIcon({ type, className }: Sprite & { type: string }) {
  const icon = TYPE_ICONS[type];
  return (
    <PixelArt width={8} height={8} className={className}>
      <Pixels rows={icon.rows} colors={icon.colors} />
    </PixelArt>
  );
}
