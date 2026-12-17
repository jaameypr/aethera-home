"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The panel's "Move to another host", as a model: two machines, one server,
 * and the steps the panel names while it moves it. The old copy stays where
 * it was until the move is confirmed, as in the panel.
 */

const HOSTS = ["This machine", "node-2"] as const;

/** The panel's own names for the steps (shortened by the ones that only wait). */
const STEPS = [
  "Stopping the server",
  "Copying the files",
  "Checking the copy",
  "Copying the backups",
  "Switching to the new host",
  "Starting the server on the new host",
  "Done",
] as const;

/** From this step on the server is at home on the new host. */
const SWITCHED = 4;

type Phase = "idle" | "moving" | "moved";

export default function MoveDemo() {
  /** Where the server is at home, and where it was before a move that is not confirmed yet. */
  const [home, setHome] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [step, setStep] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const target = 1 - home;

  function move() {
    setPhase("moving");
    setStep(0);
    STEPS.forEach((_, i) => {
      if (i > 0) timers.current.push(setTimeout(() => setStep(i), i * 650));
    });
    timers.current.push(setTimeout(() => setPhase("moved"), (STEPS.length - 1) * 650 + 300));
  }

  function confirm() {
    setHome(target);
    setPhase("idle");
    setStep(0);
  }

  const arrived = phase === "moved" || (phase === "moving" && step >= SWITCHED);
  const stopped = phase === "moving" && step < STEPS.length - 1;

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-8">
      <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:col-span-7">
        {HOSTS.map((host, i) => {
          const here = phase === "idle" ? i === home : arrived ? i === target : i === home;
          const oldCopy = phase !== "idle" && arrived && i === home;
          return (
            <div key={host} className="machine cube">
              <div className="flex items-center justify-between gap-2">
                <span className="machine-name">{host}</span>
                <span className="machine-leds" aria-hidden="true" />
              </div>
              <div className="pane-quiet mt-1 text-xs">{i === 0 ? "panel and servers" : "runner and servers"}</div>
              <div className="machine-slot">
                {here && (
                  <div className="pane machine-server" data-theme="dark">
                    <span className="font-medium">survival</span>
                    <span className="status" data-state={stopped ? "stopped" : "running"}>
                      {stopped ? "Stopped" : "Running"}
                    </span>
                  </div>
                )}
                {oldCopy && (
                  <div className="pane machine-server" data-theme="dark" data-old="">
                    <span className="font-medium">survival</span>
                    <span className="pane-quiet text-xs">old copy</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="pane p-4 sm:p-5 lg:col-span-5" data-theme="dark" role="group" aria-label="A piece of the panel: moving a server, with example data">
        <div className="text-base font-semibold">Move to another host</div>
        <p className="pane-quiet mt-1 text-xs">The server goes to another host with its files and backups.</p>

        <div className="mt-4 min-h-[12.5rem]" role="status">
          {phase === "idle" && (
            <>
              <div className="pane-quiet text-xs">Target host</div>
              <div className="target mt-2">{HOSTS[target]}</div>
              <button type="button" className="pane-btn mt-4" onClick={move}>
                Move to {HOSTS[target]}…
              </button>
            </>
          )}

          {phase === "moving" && (
            <ol className="move-steps">
              {STEPS.map((name, i) => (
                <li key={name} data-state={i < step ? "done" : i === step ? "now" : undefined}>
                  <span className="move-mark" aria-hidden="true" />
                  {name}
                </li>
              ))}
            </ol>
          )}

          {phase === "moved" && (
            <>
              <p className="font-medium">
                Moved from {HOSTS[home]} to {HOSTS[target]}.
              </p>
              <p className="pane-quiet mt-1 text-xs">Left on {HOSTS[home]}: 1.2 GB (2 backups)</p>
              <button type="button" className="pane-btn mt-4" onClick={confirm}>
                Confirm move
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
