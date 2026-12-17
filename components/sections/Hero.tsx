import type { CSSProperties } from "react";
import { Seam } from "@/components/pixel/Seam";
import { Cloud, Sheep, Sun, Tree } from "@/components/pixel/sprites";
import { SURFACE_SKY, ditherStrip, surfaceTile } from "@/components/pixel/strata";
import CopyCommand from "@/components/site/CopyCommand";
import HopOnCopy from "@/components/site/HopOnCopy";
import { GITHUB_URL, INSTALL_SCRIPT_URL } from "@/lib/site";

const servers = [
  { name: "survival", detail: "Paper · 4.0 GB", state: "running", label: "Running" },
  { name: "creative", detail: "Vanilla · 2.0 GB", state: "stopped", label: "Stopped" },
  { name: "skyfactory", detail: "Modrinth pack · 8.0 GB", state: "starting", label: "Starting" },
] as const;

/** A piece of the panel, as it looks in its light theme: the servers of a project. */
function ServerList() {
  return (
    <div
      className="pane w-full max-w-sm p-2"
      data-theme="light"
      role="img"
      aria-label="A piece of the panel: the servers of a project. survival is running, creative is stopped, skyfactory is starting."
    >
      <div className="flex items-center justify-between px-3 pb-2 pt-2">
        <span className="text-base font-semibold">Servers</span>
        <span className="pane-quiet text-xs">Friends SMP</span>
      </div>
      <ul>
        {servers.map((server) => (
          <li
            key={server.name}
            className="flex items-center justify-between gap-3 rounded-[0.625rem] px-3 py-2.5 odd:bg-(--pane-fill)"
          >
            <span className="min-w-0">
              <span className="block truncate font-medium">{server.name}</span>
              <span className="pane-quiet block truncate text-xs">{server.detail}</span>
            </span>
            <span className="status" data-state={server.state}>
              {server.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The sky's four bands and where each ends, as a share of the hero's height. */
const SKY = [
  { color: "#6fb1ea", until: 22 },
  { color: "#86c0ee", until: 48 },
  { color: "#a3d2f4", until: 72 },
  { color: "#c3e3f8", until: 100 },
];

/** Flat bands, and a dithered strip over each line where two of them meet. */
function skyStyle(): CSSProperties {
  const seams = SKY.slice(0, -1).map((band, i) => ({
    at: band.until,
    strip: ditherStrip(band.color, SKY[i + 1].color),
  }));
  const bands = SKY.map((band, i) => `${band.color} ${i === 0 ? 0 : SKY[i - 1].until}% ${band.until}%`).join(", ");

  return {
    backgroundImage: [...seams.map((seam) => `url(${seam.strip.src})`), `linear-gradient(to bottom, ${bands})`].join(", "),
    backgroundPosition: [...seams.map((seam) => `0 ${seam.at}%`), "0 0"].join(", "),
    backgroundSize: [...seams.map(() => "calc(4 * var(--px)) calc(4 * var(--px))"), "auto"].join(", "),
    backgroundRepeat: [...seams.map(() => "repeat-x"), "no-repeat"].join(", "),
  };
}

const step = (i: number) => ({ "--i": i }) as CSSProperties;

export default function Hero() {
  const surface = surfaceTile();

  return (
    <section className="layer layer-sky hero" style={skyStyle()} aria-labelledby="hero-title">
      <div className="hero-sky" aria-hidden="true">
        <Sun className="right-[6%] top-8 lg:right-[9%] lg:top-12" />
        <Cloud shape="wide" className="cloud right-[34%] top-5 lg:right-[30%] lg:top-10" />
        <Cloud shape="small" className="cloud right-[-3%] top-36 [--drift:12] lg:top-56" />
      </div>

      <div className="wrap relative pb-16 pt-12 sm:pt-20 lg:pb-24 lg:pt-24">
        <h1 id="hero-title" className="enter title-1" style={step(0)}>
          <span className="block">Your Minecraft servers.</span> <span className="block">One command away.</span>
        </h1>

        <div className="mt-8 grid gap-12 lg:mt-10 lg:grid-cols-12 lg:items-start lg:gap-8">
          <div className="lg:col-span-8">
            <p className="enter max-w-(--container-prose) text-lead text-quiet" style={step(1)}>
              Aethera is a free, open-source panel that you host yourself. Install it with one line, then create, run
              and share your servers from the browser.
            </p>
            <div className="enter mt-8 max-w-3xl" style={step(2)}>
              <CopyCommand />
              <p className="mt-3 px-1 text-small text-quiet">
                Needs Docker with Compose v2.{" "}
                <a href={INSTALL_SCRIPT_URL} className="text-link" rel="noopener noreferrer" target="_blank">
                  Read the script first
                </a>{" "}
                or{" "}
                <a href={GITHUB_URL} className="text-link" rel="noopener noreferrer" target="_blank">
                  see the source on GitHub
                </a>
                .
              </p>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-4 lg:justify-end">
            <ServerList />
          </div>
        </div>
      </div>

      <div
        className="hero-ground"
        style={{ "--grass-top": SURFACE_SKY, "--ground-px": "var(--px)" } as CSSProperties}
      >
        <HopOnCopy className="stands left-[7%] [--sink:1] lg:left-[11%]">
          <Sheep />
        </HopOnCopy>
        <Tree className="stands right-[9%] lg:right-[16%]" />
        <Seam tile={surface} />
      </div>
    </section>
  );
}
