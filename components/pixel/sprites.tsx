import { PixelArt, Pixels, type PixelRows } from "./PixelArt";

/**
 * The page's pixel drawings, each a few rows of characters. They are drawn
 * here; nothing is taken from the game.
 */

/* ------------------------------------------------------------------ */
/* The mark: the arrowhead of the Aethera logo, in pixels             */
/* ------------------------------------------------------------------ */

const MARK: PixelRows = [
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

const MARK_COLORS = {
  L: "#c9b0ff", // the side the light falls on
  D: "#8b5cf6",
};

export function Mark({ className }: { className?: string }) {
  return (
    <PixelArt width={14} height={14} className={className}>
      <Pixels rows={MARK} colors={MARK_COLORS} />
    </PixelArt>
  );
}

/* ------------------------------------------------------------------ */
/* The sheep: the one from the panel's "Server is online" notification */
/* ------------------------------------------------------------------ */

const SHEEP: PixelRows = [
  "..............",
  "..............",
  "..............",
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
  "..............",
];

const SHEEP_COLORS = {
  W: "#f3f1ec", // wool
  s: "#c9c5bb", // wool in the shade
  F: "#e2b99b", // face
  E: "#231f20", // eye
  N: "#e58f9b", // nose
  L: "#d8ab8b", // leg
  H: "#6f5a4c", // hoof
};

/**
 * Stands still. With `data-hop` set on an element around it (see
 * globals.css, "The sheep"), it hops twice, as it does in the panel.
 */
export function Sheep({ className }: { className?: string }) {
  return (
    <PixelArt width={14} height={14} className={`sheep ${className ?? ""}`}>
      <rect className="sheep-shadow" x={1} y={13} width={8} height={1} fill="#000" opacity={0.25} />
      <g className="sheep-body">
        <Pixels rows={SHEEP} colors={SHEEP_COLORS} />
      </g>
    </PixelArt>
  );
}

/* ------------------------------------------------------------------ */
/* Sky                                                                */
/* ------------------------------------------------------------------ */

const CLOUDS: Record<"wide" | "small" | "long", PixelRows> = {
  wide: [
    ".......WWWWWW.........",
    "....WWWWWWWWWWWW......",
    "..WWWWWWWWWWWWWWWW....",
    "WWWWWWWWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWWWWWWWW",
    ".ssssssssssssssssssss.",
  ],
  small: ["....WWWW....", "..WWWWWWWW..", "WWWWWWWWWWWW", ".ssssssssss."],
  long: [
    "..........WWWWWWWW............",
    "......WWWWWWWWWWWWWWWW........",
    "..WWWWWWWWWWWWWWWWWWWWWWWW....",
    "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
    "..ssssssssssssssssssssssssss..",
  ],
};

const CLOUD_COLORS = { W: "#ffffff", s: "#d9ecfa" };

export function Cloud({ shape, className }: { shape: keyof typeof CLOUDS; className?: string }) {
  const rows = CLOUDS[shape];
  return (
    <PixelArt width={rows[0].length} height={rows.length} className={className}>
      <Pixels rows={rows} colors={CLOUD_COLORS} />
    </PixelArt>
  );
}

const SUN: PixelRows = [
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

export function Sun({ className }: { className?: string }) {
  return (
    <PixelArt width={10} height={10} className={className}>
      <Pixels rows={SUN} colors={SUN_COLORS} />
    </PixelArt>
  );
}

/* ------------------------------------------------------------------ */
/* The surface                                                        */
/* ------------------------------------------------------------------ */

const TREE: PixelRows = [
  "....GGGGGG....",
  "..GGGLGGGGGG..",
  ".GGLLGGGGdGGG.",
  ".GGGGGGLGGGdG.",
  "GGdGGGGLLGGGGG",
  "GGGGLGGGGGGdGG",
  "GdGGGGGdGGGGGG",
  ".GGGLGGGGGLGG.",
  ".GGGGGdGGGGGd.",
  "..GdGGGGGdGG..",
  "....GGddGG....",
  "......TT......",
  "......Tt......",
  "......TT......",
  "......tT......",
  "......TT......",
  "......Tt......",
];

const TREE_COLORS = {
  G: "#3f9142",
  L: "#62b854",
  d: "#2d6e31",
  T: "#7b5433",
  t: "#5e3f26",
};

export function Tree({ className }: { className?: string }) {
  return (
    <PixelArt width={14} height={17} className={className}>
      <Pixels rows={TREE} colors={TREE_COLORS} />
    </PixelArt>
  );
}
