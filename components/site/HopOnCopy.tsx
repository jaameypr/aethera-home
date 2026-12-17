"use client";

import { useEffect, useState, type ReactNode } from "react";
import { COPIED_EVENT } from "./CopyCommand";

/**
 * Makes what is inside hop each time the install command is copied: the
 * copy is confirmed where the eye already is. (Standing still for people who
 * asked for less motion: globals.css.)
 */
export default function HopOnCopy({ children, className }: { children: ReactNode; className?: string }) {
  const [hops, setHops] = useState(0);

  useEffect(() => {
    const hop = () => setHops((n) => n + 1);
    window.addEventListener(COPIED_EVENT, hop);
    return () => window.removeEventListener(COPIED_EVENT, hop);
  }, []);

  return (
    // A new key starts the hop again from its first frame.
    <span key={hops} data-hop={hops > 0 ? "" : undefined} className={className}>
      {children}
    </span>
  );
}
