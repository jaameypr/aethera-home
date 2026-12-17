"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import CommandText from "@/components/site/CommandText";

/**
 * The installer's output (install.sh, shortened but in its own words), and
 * the three steps of the setup beside it.
 *
 * Everything is in the page as it comes from the server. Where JavaScript
 * runs and motion is welcome, the lines appear one after another the first
 * time the terminal scrolls into view, and each step lights up when the
 * output reaches it: the playback shows what the installer does and which
 * step you are in. It runs once, for a few seconds, and can be played again.
 */

const tag = <span className="text-(--signal-text)">[aethera]</span>;

/** `at`: milliseconds after the start; `step`: the step this line belongs to. */
const LINES: readonly { at: number; step: 1 | 2 | 3; text: ReactNode }[] = [
  {
    at: 0,
    step: 1,
    text: (
      <>
        <span className="command-prompt">$ </span>
        <CommandText />
      </>
    ),
  },
  { at: 700, step: 1, text: <>{tag} Installing into /home/mc/aethera</> },
  { at: 1000, step: 1, text: <>{tag} Downloading docker-compose.prod.yml ...</> },
  { at: 1400, step: 1, text: <>{tag} Generated JWT_SECRET and MONGO_PASS in .env</> },
  { at: 2000, step: 2, text: <>{tag} How do you want to reach the panel?</> },
  { at: 2000, step: 2, text: "    1) Published on this host  (http://host:3000)        [default]" },
  { at: 2000, step: 2, text: "    2) Localhost only          (127.0.0.1 — behind Caddy/nginx)" },
  { at: 2000, step: 2, text: "    3) Cloudflare Tunnel       (HTTPS, no open port)" },
  { at: 2900, step: 2, text: "  Choice [1]: 1" },
  { at: 3300, step: 2, text: <>{tag} Pulling images...</> },
  { at: 4000, step: 2, text: <>{tag} Starting Aethera (app + mongo)...</> },
  { at: 4700, step: 3, text: <>{tag} ✅  Aethera is running at http://localhost:3000</> },
  { at: 4900, step: 3, text: <>{tag} First run: set ADMIN_PASSWORD in .env, or complete the /setup wizard:</> },
  { at: 4900, step: 3, text: <>{tag}     http://localhost:3000/setup</> },
];

const STEPS = [
  {
    title: "Run the command",
    text: "On a machine with Docker and Compose v2. The installer makes a folder, generates the secrets, pulls the image and starts the panel with its database.",
  },
  {
    title: "Say how you want to reach it",
    text: "Published on the host, on localhost behind your own reverse proxy, or through a Cloudflare Tunnel with no open port. The installer asks.",
  },
  {
    title: "Create your admin account",
    text: "Open the panel in the browser. The setup wizard asks for a username and a password, and you are in.",
  },
];

export default function InstallTerminal() {
  /** How many lines are shown; all of them unless a playback is under way. */
  const [shown, setShown] = useState(LINES.length);
  const [played, setPlayed] = useState(false);
  const terminal = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const stop = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const play = useCallback(() => {
    stop();
    setShown(0);
    LINES.forEach((line, i) => {
      timers.current.push(setTimeout(() => setShown((n) => Math.max(n, i + 1)), 300 + line.at));
    });
    timers.current.push(setTimeout(() => setPlayed(true), 300 + LINES[LINES.length - 1].at));
  }, [stop]);

  useEffect(() => {
    const element = terminal.current;
    if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // The first report tells whether the terminal is on screen already. If
    // it is, it stays as it is. If not, it is emptied and plays on arrival.
    let first = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (first) {
          first = false;
          if (entry.isIntersecting) observer.disconnect();
          else setShown(0);
          return;
        }
        if (!entry.isIntersecting) return;
        observer.disconnect();
        play();
      },
      { threshold: 0.35 },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      stop();
    };
  }, [play, stop]);

  const reached = shown === 0 ? 0 : LINES[shown - 1].step;

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
      <div className="min-w-0 lg:col-span-7 xl:col-span-8">
        <div ref={terminal} className="cube terminal" role="group" aria-label="What the installer prints">
          <div className="terminal-lines">
            {LINES.map((line, i) => (
              <div key={i} className="terminal-line" data-shown={i < shown ? "" : undefined}>
                {line.text}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-3 flex min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-1 px-1 text-small text-quiet">
          <p>The installer&apos;s own output, shortened.</p>
          {played && (
            <button type="button" onClick={play} className="text-link min-h-11 cursor-pointer">
              Play it again
            </button>
          )}
        </div>
      </div>

      <ol className="grid content-start gap-8 lg:col-span-5 lg:pl-4 xl:col-span-4">
        {STEPS.map((step, i) => (
          <li key={step.title} className="flex gap-5">
            <span className="step-number cube" data-reached={reached > i ? "" : undefined} aria-hidden="true">
              {i + 1}
            </span>
            <div>
              <h3 className="text-h3">{step.title}</h3>
              <p className="mt-2 text-quiet">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
