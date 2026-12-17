import { TypeIcon } from "@/components/pixel/props";
import { Art, Decor } from "@/components/pixel/Scenery";

/**
 * The first step of the panel's "create server" wizard, rebuilt: its ten
 * types in its three groups, with the panel's own descriptions. Choosing one
 * shows what the wizard asks next. Radio buttons and CSS; no script. The
 * small pictures are the page's own: each shows what the type's name says
 * (a sheet of paper, a tap, an anvil), not the project's logo.
 */

const groups = [
  {
    label: "Vanilla & Plugins",
    kind: "plain",
    types: [
      { id: "vanilla", label: "Vanilla", text: "Pure vanilla server without mods" },
      { id: "paper", label: "Paper", text: "Optimized Bukkit fork with plugin support", recommended: true },
      { id: "spigot", label: "Spigot", text: "Proven Bukkit fork with plugin support" },
      { id: "purpur", label: "Purpur", text: "Paper fork with extended configuration options" },
    ],
  },
  {
    label: "Mods",
    kind: "loader",
    types: [
      { id: "forge", label: "Forge", text: "Classic mod loader for extensive mods" },
      { id: "fabric", label: "Fabric", text: "Lightweight mod loader, fast updates", recommended: true },
      { id: "neoforge", label: "NeoForge", text: "Modern Forge fork, actively developed" },
      { id: "quilt", label: "Quilt", text: "Fabric-compatible loader with extensions" },
    ],
  },
  {
    label: "Modpacks",
    kind: "pack",
    types: [
      { id: "curseforge", label: "CurseForge", text: "Install a modpack from CurseForge" },
      { id: "modrinth", label: "Modrinth", text: "Install a modpack from Modrinth (.mrpack)" },
    ],
  },
] as const;

const next = {
  plain: "Next, the wizard asks for a Minecraft version. On “latest”, the panel tells you when a new release is out, and backs the server up before it updates.",
  loader: "Next, the wizard asks for a Minecraft version. The loader version can stay empty: the panel takes the newest stable one.",
  pack: "Next, the wizard asks for the pack: its slug or ID, or an uploaded .mrpack. Minecraft version and loader come from the pack.",
};

function TypePicker() {
  return (
    <form className="pane type-picker p-4 sm:p-5" data-theme="dark" aria-label="A piece of the panel: choosing a server type">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-base font-semibold">Server Type</span>
        <span className="pane-quiet text-xs">Create Server</span>
      </div>

      {groups.map((group) => (
        <fieldset key={group.label} className="mt-4">
          <legend className="pane-quiet text-xs font-medium">{group.label}</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {group.types.map((type) => (
              <label key={type.id} className="type-option">
                <input
                  type="radio"
                  name="server-type"
                  value={type.id}
                  data-kind={group.kind}
                  defaultChecked={type.id === "paper"}
                  className="sr-only"
                />
                <span className="type-slot cube" aria-hidden="true">
                  <TypeIcon type={type.id} className="[--px:3px]" />
                </span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-x-2 font-medium">
                    {type.label}
                    {"recommended" in type && <span className="type-badge">Recommended</span>}
                  </span>
                  <span className="pane-quiet mt-0.5 block text-xs">{type.text}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      <div className="type-next mt-4" aria-live="polite">
        <p data-for="plain">{next.plain}</p>
        <p data-for="loader">{next.loader}</p>
        <p data-for="pack">{next.pack}</p>
      </div>
    </form>
  );
}

export default function Servers() {
  return (
    <section id="servers" className="layer layer-stone py-section" aria-labelledby="servers-title">
      <Decor className="right-[5%] top-[56%] hidden 2xl:block">
        <Art tile="pocket-copper" />
      </Decor>
      {/* On a narrow screen the picker comes before the facts; on a wide one it stands beside both. */}
      <div className="wrap grid gap-10 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-8">
        <div className="lg:col-span-5">
          <h2 id="servers-title" className="title-2">
            Vanilla, plugins, mods or a whole modpack.
          </h2>
          <p className="mt-5 text-lead text-quiet">
            A wizard creates the server. You choose what it runs; the panel works out the rest.
          </p>
        </div>

        <div className="lg:col-span-7 lg:row-span-2">
          <TypePicker />
        </div>

        <dl className="facts content-start lg:col-span-5">
          <div>
            <dt>Modpacks</dt>
            <dd>
              From Modrinth or CurseForge, by slug or ID, or as an uploaded .mrpack. Add your own mods on top, or
              leave out ones the pack brings. CurseForge needs your own API key.
            </dd>
          </div>
          <div>
            <dt>Worlds</dt>
            <dd>Generate one from a seed, upload your own as a ZIP, or bring one back from a backup.</dd>
          </div>
          <div>
            <dt>Java</dt>
            <dd>The right version is picked for the Minecraft version, and you can overrule it.</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
