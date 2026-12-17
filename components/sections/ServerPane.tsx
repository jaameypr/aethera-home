"use client";

import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Sheep } from "@/components/pixel/sprites";

/**
 * A server's page in the panel, rebuilt with example data: start it and the
 * console fills, the badge turns, and the panel's own notification comes up
 * ("Server is online", with the sheep that hops in the panel too). Files and
 * backups are the two tabs beside it.
 *
 * Nothing here talks to a server: it is a model that shows how the real one
 * answers.
 */

type Status = "stopped" | "starting" | "running" | "stopping";

const STATUS_LABEL: Record<Status, string> = {
  stopped: "Stopped",
  starting: "Starting",
  running: "Running",
  stopping: "Stopping",
};

const START_LINES = [
  "[init] Resolving type given PAPER",
  '[Server thread/INFO]: Preparing level "world"',
  "[Server thread/INFO]: Preparing spawn area: 84%",
  '[Server thread/INFO]: Done (6.2s)! For help, type "help"',
];

const STOP_LINES = [
  "[Server thread/INFO]: Stopping the server",
  "[Server thread/INFO]: Saving worlds",
  "[Server thread/INFO]: All chunks are saved",
];

const TABS = ["Console", "Files", "Backups"] as const;
type Tab = (typeof TABS)[number];

const FILES = [
  { name: "plugins", folder: true, size: "" },
  { name: "world", folder: true, size: "" },
  { name: "world_nether", folder: true, size: "" },
  { name: "logs", folder: true, size: "" },
  { name: "server.properties", folder: false, size: "1.3 KB" },
  { name: "whitelist.json", folder: false, size: "412 B" },
  { name: "ops.json", folder: false, size: "148 B" },
];

const PROPERTIES = ["motd=Friends SMP", "max-players=20", "difficulty=normal", "white-list=true", "view-distance=10"];

interface Backup {
  id: number;
  title: string;
  parts: string;
  size: string;
}

const FIRST_BACKUPS: Backup[] = [
  { id: 2, title: "Full Backup", parts: "world, config, plugins", size: "412 MB" },
  { id: 1, title: "Custom Backup", parts: "world", size: "388 MB" },
];

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function ServerPane() {
  const id = useId();
  const [status, setStatus] = useState<Status>("stopped");
  const [lines, setLines] = useState<string[]>([]);
  const [tab, setTab] = useState<Tab>("Console");
  const [toast, setToast] = useState(0);
  const [command, setCommand] = useState("");
  const [backups, setBackups] = useState(FIRST_BACKUPS);
  const [progress, setProgress] = useState<number | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const well = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const later = useCallback((ms: number, run: () => void) => {
    timers.current.push(setTimeout(run, ms));
  }, []);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // The console follows its last line, as the panel's does.
  useEffect(() => {
    if (well.current) well.current.scrollTop = well.current.scrollHeight;
  }, [lines, tab]);

  const print = useCallback((line: string) => setLines((all) => [...all.slice(-40), line]), []);

  function start() {
    setStatus("starting");
    setTab("Console");
    setLines([]);
    START_LINES.forEach((line, i) => later(350 + i * 550, () => print(line)));
    later(350 + START_LINES.length * 550, () => {
      setStatus("running");
      setToast((n) => n + 1);
    });
  }

  function stop() {
    setStatus("stopping");
    setToast(0);
    STOP_LINES.forEach((line, i) => later(250 + i * 450, () => print(line)));
    later(250 + STOP_LINES.length * 450, () => setStatus("stopped"));
  }

  // The notification leaves by itself, like the panel's.
  useEffect(() => {
    if (toast === 0) return;
    const timer = setTimeout(() => setToast(0), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  function send(event: FormEvent) {
    event.preventDefault();
    const text = command.trim();
    if (!text || status !== "running") return;
    print(`> ${text}`);
    if (text.replace(/^\//, "") === "list") print("[Server thread/INFO]: There are 0 of a max of 20 players online");
    setCommand("");
  }

  function createBackup() {
    if (progress !== null) return;
    const done = () => {
      setProgress(null);
      setBackups((all) => [{ id: all.length + 1, title: "Full Backup", parts: "world, config, plugins", size: "413 MB" }, ...all]);
    };
    if (reducedMotion()) {
      setProgress(100);
      later(400, done);
      return;
    }
    [0, 20, 45, 70, 90, 100].forEach((value, i) => later(i * 350, () => setProgress(value)));
    later(6 * 350 + 200, done);
  }

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!move) return;
    event.preventDefault();
    const next = (index + move + TABS.length) % TABS.length;
    setTab(TABS[next]);
    tabs.current[next]?.focus();
  }

  const busy = status === "starting" || status === "stopping";

  return (
    <div className="relative">
      <div className="pane" data-theme="dark" role="group" aria-label="A piece of the panel: the page of a server, with example data">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="truncate text-lg font-semibold">survival</span>
            <span className="status" data-state={status} role="status">
              {STATUS_LABEL[status]}
            </span>
          </div>
          {status === "stopped" || status === "starting" ? (
            <button type="button" className="pane-btn" onClick={start} disabled={busy}>
              Start
            </button>
          ) : (
            <button type="button" className="pane-btn" data-tone="quiet" onClick={stop} disabled={busy}>
              Stop
            </button>
          )}
        </div>

        <div role="tablist" aria-label="Pages of the server" className="pane-tabs px-2 sm:px-3">
          {TABS.map((name, i) => (
            <button
              key={name}
              ref={(element) => {
                tabs.current[i] = element;
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${name}`}
              aria-selected={tab === name}
              aria-controls={`${id}-panel-${name}`}
              tabIndex={tab === name ? 0 : -1}
              className="pane-tab"
              onClick={() => setTab(name)}
              onKeyDown={(event) => onTabKey(event, i)}
            >
              {name}
            </button>
          ))}
        </div>

        <div role="tabpanel" id={`${id}-panel-${tab}`} aria-labelledby={`${id}-tab-${tab}`} className="pane-panel p-3 sm:p-4">
          {tab === "Console" && (
            <>
              <div ref={well} className="pane-well h-52" tabIndex={0} role="log" aria-label="Console output">
                {lines.length === 0 ? (
                  <span className="pane-quiet">The server is stopped. Press Start.</span>
                ) : (
                  lines.map((line, i) => <div key={i}>{line}</div>)
                )}
              </div>
              <form onSubmit={send} className="mt-3 flex gap-2">
                <label className="sr-only" htmlFor={`${id}-command`}>
                  Command for the server
                </label>
                <input
                  id={`${id}-command`}
                  className="pane-input"
                  value={command}
                  onChange={(event) => setCommand(event.target.value)}
                  placeholder={status === "running" ? "Enter command… (try: list)" : "Enter command…"}
                  disabled={status !== "running"}
                  maxLength={60}
                  autoComplete="off"
                  spellCheck={false}
                />
                <button type="submit" className="pane-btn" data-tone="quiet" disabled={status !== "running"}>
                  Send
                </button>
              </form>
            </>
          )}

          {tab === "Files" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <ul className="pane-list">
                {FILES.map((file) => (
                  <li key={file.name} data-current={file.name === "server.properties" ? "" : undefined}>
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="file-icon" data-folder={file.folder ? "" : undefined} aria-hidden="true" />
                      <span className="truncate">{file.name}</span>
                    </span>
                    <span className="pane-quiet text-xs">{file.size}</span>
                  </li>
                ))}
              </ul>
              <div>
                <div className="pane-quiet px-1 pb-2 text-xs">server.properties</div>
                <div className="pane-well">
                  {PROPERTIES.map((line) => (
                    <div key={line}>{line}</div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "Backups" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 px-1 pb-3">
                <span className="pane-quiet text-xs" role="status">
                  {progress === null ? `${backups.length} Backups` : `Creating… ${progress}%`}
                </span>
                <button type="button" className="pane-btn" onClick={createBackup} disabled={progress !== null}>
                  Create Backup
                </button>
              </div>
              {progress !== null && (
                <div className="progress mb-3" aria-hidden="true">
                  <span style={{ width: `${progress}%` }} />
                </div>
              )}
              <ul className="pane-list">
                {backups.map((backup) => (
                  <li key={backup.id}>
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{backup.title}</span>
                      <span className="pane-quiet block truncate text-xs">{backup.parts}</span>
                    </span>
                    <span className="pane-quiet text-xs">{backup.size}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <div className="toast-corner" aria-live="polite">
        {toast > 0 && (
          <div key={toast} className="toast cube" data-hop="">
            <Sheep className="[--px:2px]" />
            <span>Server is online</span>
          </div>
        )}
      </div>
    </div>
  );
}
