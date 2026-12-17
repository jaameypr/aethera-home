"use client";

import { useState } from "react";
import { Chest } from "@/components/pixel/props";
import { toast } from "@/lib/toast";

/** For those who dug all the way down: a chest in the bedrock. It opens once. */
export default function Treasure() {
  const [open, setOpen] = useState(false);

  return (
    <button
      type="button"
      className="treasure"
      aria-pressed={open}
      aria-label={open ? "The chest in the bedrock, open" : "A chest in the bedrock. Open it."}
      onClick={() => {
        if (open) return;
        setOpen(true);
        toast("You reached bedrock");
      }}
    >
      <Chest open={open} />
    </button>
  );
}
