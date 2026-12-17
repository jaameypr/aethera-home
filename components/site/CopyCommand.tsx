"use client";

import { useEffect, useRef, useState } from "react";
import { INSTALL_COMMAND } from "@/lib/site";
import { toast } from "@/lib/toast";
import CommandText from "./CommandText";

/** Sent on `window` when the command was copied; the sheep in the hero listens. */
export const COPIED_EVENT = "aethera:copied";

/**
 * The install command with its copy button. The command is plain text in the
 * page: without JavaScript it can still be selected and copied by hand.
 */
export default function CopyCommand({ id }: { id?: string }) {
  const [copied, setCopied] = useState(false);
  const reset = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(reset.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(INSTALL_COMMAND);
    } catch {
      // No clipboard here (an old browser, no https): the text stays selectable.
      return;
    }
    setCopied(true);
    window.dispatchEvent(new Event(COPIED_EVENT));
    toast("Command copied");
    clearTimeout(reset.current);
    reset.current = setTimeout(() => setCopied(false), 2400);
  }

  return (
    <div id={id} className="cube command flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:py-3 sm:pr-3 lg:w-fit lg:max-w-full">
      <p className="min-w-0 flex-1">
        <span className="command-prompt" aria-hidden="true">
          ${" "}
        </span>
        <code>
          <CommandText />
        </code>
      </p>
      <button type="button" onClick={copy} className="cube-btn shrink-0 font-sans" data-size="small">
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        <span className="sr-only"> the install command</span>
      </button>
    </div>
  );
}
