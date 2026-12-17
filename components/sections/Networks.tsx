import { Crystals } from "@/components/pixel/props";
import { Art, Decor } from "@/components/pixel/Scenery";
import { NETWORKS_DOCS_URL } from "@/lib/site";

/**
 * A network as the panel draws it, with example data: the same services
 * seen by game mode and by machine. The switch is the panel's own ("View":
 * Game modes, Nodes). Radio buttons and CSS; no script.
 */

const services = [
  { name: "lobby-1", mode: "Lobby", node: "node-a", players: 12 },
  { name: "lobby-2", mode: "Lobby", node: "node-b", players: 9 },
  { name: "survival-1", mode: "Survival", node: "node-a", players: 7 },
  { name: "arena-1", mode: "Arena", node: "node-b", players: 8 },
  { name: "arena-2", mode: "Arena", node: "node-b", players: 8 },
  { name: "arena-3", mode: "Arena", node: "node-b", players: 2 },
] as const;

const modes = [
  { name: "Lobby", kind: "static" },
  { name: "Survival", kind: "static" },
  { name: "Arena", kind: "rotating" },
] as const;

const nodes = ["node-a", "node-b"] as const;

const total = services.reduce((sum, service) => sum + service.players, 0);

function Service({ name, players }: { name: string; players: number }) {
  return (
    <li className="service">
      <span className="font-medium">{name}</span>
      <span className="pane-quiet text-xs">
        {players} <span className="sr-only">players</span>
      </span>
    </li>
  );
}

function Diagram() {
  return (
    <form className="pane network p-4 sm:p-5" data-theme="dark" aria-label="A piece of the panel: a network, with example data">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-base font-semibold">friends-net</span>
          <span className="pane-quiet ml-3 text-xs">{total} players</span>
        </div>
        <fieldset>
          <legend className="sr-only">View</legend>
          <div className="segments">
            <label>
              <input type="radio" name="view" value="modes" defaultChecked className="sr-only" />
              <span>Game modes</span>
            </label>
            <label>
              <input type="radio" name="view" value="nodes" className="sr-only" />
              <span>Nodes</span>
            </label>
          </div>
        </fieldset>
      </div>

      <div className="mt-5" aria-live="polite">
        <div className="proxy">
          <span className="font-medium">proxy-1</span>
          <span className="pane-quiet text-xs">Players join here</span>
        </div>

        <div className="network-groups" data-view="modes">
          {modes.map((mode) => (
            <section key={mode.name} className="network-group">
              <h3>
                {mode.name} <span className="pane-quiet font-normal">· {mode.kind}</span>
              </h3>
              <ul>
                {services
                  .filter((service) => service.mode === mode.name)
                  .map((service) => (
                    <Service key={service.name} name={service.name} players={service.players} />
                  ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="network-groups" data-view="nodes">
          {nodes.map((node) => (
            <section key={node} className="network-group">
              <h3>
                {node}
                {node === "node-a" && <span className="pane-quiet font-normal"> · runs proxy-1</span>}
              </h3>
              <ul>
                {services
                  .filter((service) => service.node === node)
                  .map((service) => (
                    <Service key={service.name} name={service.name} players={service.players} />
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </form>
  );
}

const facts = [
  {
    term: "Servers that come and go",
    text: "Static services keep their world. Rotating ones are made from a template and are gone when they stop.",
  },
  {
    term: "Several machines, one network",
    text: "The machines of a network are joined over WireGuard and show up as one.",
  },
  {
    term: "Set up from the panel",
    text: "The panel installs CloudNet on machines of its own, watches it and updates it.",
  },
];

export default function Networks() {
  return (
    <section id="networks" className="layer layer-deep py-section" aria-labelledby="networks-title">
      <Decor className="right-[9%] top-28 hidden items-end gap-6 lg:flex">
        <Crystals className="[--px:6px]" />
        <Crystals className="[--px:4px]" />
      </Decor>
      <Decor className="right-[4%] top-[64%] hidden 2xl:block">
        <Art tile="pocket-ice" />
      </Decor>
      <div className="wrap">
        <h2 id="networks-title" className="title-2 max-w-3xl">
          More than one server: a whole network.
        </h2>
        <p className="mt-5 max-w-(--container-prose) text-lead text-quiet">
          A proxy that players join, lobbies behind it, and game modes whose servers start and stop by themselves.
          Aethera runs such a network with CloudNet 4, and draws it live.
        </p>

        <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-12 lg:items-start lg:gap-8">
          <div className="min-w-0 lg:col-span-7">
            <Diagram />
            <p className="mt-4 px-1 text-small text-quiet">Example data. In the panel, the numbers are live.</p>
          </div>
          <div className="lg:col-span-5 lg:pl-4">
            <dl className="facts">
              {facts.map((fact) => (
                <div key={fact.term}>
                  <dt>{fact.term}</dt>
                  <dd>{fact.text}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-8 text-quiet">
              Console, logs, files, backups and templates of a network are in the panel as well.{" "}
              <a href={NETWORKS_DOCS_URL} className="text-link" rel="noopener noreferrer" target="_blank">
                Networks in the README
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
