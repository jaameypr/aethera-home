"use client";

import { useEffect, useState } from "react";
import { Sheep } from "@/components/pixel/sprites";
import { TOAST_EVENT } from "@/lib/toast";

/**
 * Notifications in the panel's manner: a block in the corner, and the sheep
 * that hops in the panel when a server comes online. One at a time; the
 * newest replaces the one before. It leaves by itself.
 */
export default function Toaster() {
  const [item, setItem] = useState<{ id: number; text: string } | null>(null);

  useEffect(() => {
    let count = 0;
    const show = (event: Event) => {
      count += 1;
      setItem({ id: count, text: (event as CustomEvent<string>).detail });
    };
    window.addEventListener(TOAST_EVENT, show);
    return () => window.removeEventListener(TOAST_EVENT, show);
  }, []);

  useEffect(() => {
    if (!item) return;
    const timer = setTimeout(() => setItem(null), 4500);
    return () => clearTimeout(timer);
  }, [item]);

  return (
    <div className="toaster" role="status" aria-live="polite">
      {item && (
        // A new key starts the entrance and the hop again from their first frame.
        <div key={item.id} className="toast cube" data-hop="">
          <Sheep className="[--px:2px]" />
          <span>{item.text}</span>
        </div>
      )}
    </div>
  );
}
