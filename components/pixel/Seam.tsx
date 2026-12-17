import type { CSSProperties } from "react";
import type { TileImage } from "./strata";

/**
 * A strip of computed ground across the full width: the surface, or the band
 * where one layer turns into the next. Decoration.
 */
export function Seam({ tile, className }: { tile: TileImage; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`seam ${className ?? ""}`}
      style={
        {
          "--tile-w": tile.width,
          "--tile-h": tile.height,
          backgroundImage: `url(${tile.src})`,
        } as CSSProperties
      }
    />
  );
}
