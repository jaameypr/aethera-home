import type { CSSProperties, ReactNode } from "react";

/** Rows of characters: one character is one pixel, "." is nothing. */
export type PixelRows = readonly string[];

/** The rectangles of a drawing: each run of one colour in a row is one. */
export function Pixels({ rows, colors }: { rows: PixelRows; colors: Record<string, string> }) {
  const runs: ReactNode[] = [];

  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const color = row[x];
      let end = x + 1;
      while (row[end] === color) end += 1;
      if (color !== ".") {
        runs.push(<rect key={`${x}-${y}`} x={x} y={y} width={end - x} height={1} fill={colors[color]} />);
      }
      x = end;
    }
  });

  return <>{runs}</>;
}

interface PixelArtProps {
  /** Size of the drawing in art pixels. */
  width: number;
  height: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/**
 * A pixel drawing. It is `width` art pixels wide on the page, and one art
 * pixel is as large as `--px` says where it stands (globals.css). Decoration:
 * the text next to it says what there is to say.
 */
export function PixelArt({ width, height, className, style, children }: PixelArtProps) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
      className={`pixel-art ${className ?? ""}`}
      style={{ "--art-w": width, "--art-h": height, ...style } as CSSProperties}
    >
      {children}
    </svg>
  );
}
