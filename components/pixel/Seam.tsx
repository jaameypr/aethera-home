import type { ReactNode } from "react";
import type { TileName } from "./world";

/**
 * A strip of computed ground across the full width: the surface, or the band
 * where one layer turns into the next. Decoration. What is given to it as
 * children stands in that band (caves, torches) and may reach into the
 * padding of the sections above and below.
 */
export function Seam({ tile, className, children }: { tile: TileName; className?: string; children?: ReactNode }) {
  return (
    <div aria-hidden="true" className={`seam t-${tile} ${className ?? ""}`}>
      {children}
    </div>
  );
}
