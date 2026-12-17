import { Art, Decor } from "@/components/pixel/Scenery";
/**
 * The wizard's "How players connect", rebuilt with its own two choices and
 * their hints. Choosing one shows the address a player types. Radio buttons
 * and CSS; no script.
 */
function Connect() {
  return (
    <form className="pane connect p-4 sm:p-5" data-theme="dark" aria-label="A piece of the panel: how players connect">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-base font-semibold">How players connect</span>
        <span className="pane-quiet text-xs">Create Server</span>
      </div>

      <fieldset className="mt-4 grid gap-2 sm:grid-cols-2">
        <legend className="sr-only">How players connect</legend>
        <label className="type-option items-start">
          <input type="radio" name="connect" value="name" defaultChecked className="sr-only" />
          <span>
            <span className="font-medium">By name</span>
            <span className="pane-quiet mt-0.5 block text-xs">
              One address like survival.mc.example.com. No port to remember.
            </span>
          </span>
        </label>
        <label className="type-option">
          <input type="radio" name="connect" value="port" className="sr-only" />
          <span>
            <span className="font-medium">Own port</span>
            <span className="pane-quiet mt-0.5 block text-xs">
              The host&apos;s address plus a port of this server&apos;s own.
            </span>
          </span>
        </label>
      </fieldset>

      <div className="mt-4" aria-live="polite">
        <div className="pane-quiet text-xs">Players type</div>
        <div className="pane-well address mt-2">
          <span data-for="name">survival.mc.example.com</span>
          <span data-for="port">mc.example.com:25566</span>
        </div>
      </div>
    </form>
  );
}

export default function Names() {
  return (
    <section id="names" className="layer layer-deepslate pb-section" aria-labelledby="names-title">
      <Decor className="right-[5%] top-[46%] hidden 2xl:block">
        <Art tile="pocket-red" />
      </Decor>
      <div className="wrap">
        <div className="rule" aria-hidden="true" />
        <div className="grid gap-12 pt-section lg:grid-cols-12 lg:items-start lg:gap-8">
          <div className="lg:col-span-6">
            <h2 id="names-title" className="title-2">
              Players join by name, not by port.
            </h2>
            <p className="mt-5 text-lead text-quiet">
              Give a machine one wildcard DNS record, and every server on it can have an address of its own. All of
              them share the default port.
            </p>
            <dl className="facts mt-8">
              <div>
                <dt>One record per machine</dt>
                <dd>
                  <code className="code">*.mc.example.com</code> points at the machine. New servers need no DNS
                  change and no open port of their own.
                </dd>
              </div>
              <div>
                <dt>Real addresses arrive</dt>
                <dd>
                  On Paper, Purpur, Fabric, Quilt and NeoForge the server still sees each player&apos;s own address,
                  so IP bans keep working.
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-6">
            <Connect />
          </div>
        </div>
      </div>
    </section>
  );
}
