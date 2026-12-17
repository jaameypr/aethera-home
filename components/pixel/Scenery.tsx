import type { ReactNode } from "react";
import { TorchStick } from "./props";
import type { TileName } from "./world";

/**
 * What stands in the ground between and beside the sections: caves, ore,
 * torches and their light. Decoration. The pictures themselves are computed
 * in world.ts and come with the stylesheet made from it.
 */

/** A computed picture, one art pixel of it as large as `--px` says. */
export function Art({ tile, className }: { tile: TileName; className?: string }) {
  return <div aria-hidden="true" className={`tile-art t-${tile} ${className ?? ""}`} />;
}

/** Something placed in the ground: out of the way of the pointer and of assistive technology. */
export function Decor({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div aria-hidden="true" className={`decor ${className ?? ""}`}>
      {children}
    </div>
  );
}

/** A torch and the ground it lights. `ground` is the layer it stands in. */
export function Torch({ ground, className }: { ground: "stone" | "stone-deep" | "deepslate"; className?: string }) {
  return (
    <Decor className={`torch ${className ?? ""}`}>
      <Art tile={`glow-${ground}`} />
      <TorchStick />
    </Decor>
  );
}
