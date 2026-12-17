import { Art, Decor, Torch } from "@/components/pixel/Scenery";
import ServerPane from "./ServerPane";

const more = [
  { term: "Logs", text: "Read what the server wrote, also after it has stopped." },
  { term: "Mods/Plugins", text: "Upload them, and switch single ones off and on again." },
  { term: "Players", text: "Whitelist and operators, without opening a JSON file." },
  { term: "Configuration", text: "Change the server's settings in a form." },
];

export default function Run() {
  return (
    <section id="run" className="layer layer-stone-deep py-section" aria-labelledby="run-title">
      <Torch ground="stone-deep" className="right-[12%] top-32 hidden lg:block" />
      <Decor className="right-[4%] top-[62%] hidden 2xl:block">
        <Art tile="pocket-iron" />
      </Decor>
      <div className="wrap">
        <h2 id="run-title" className="title-2 max-w-3xl">
          Start it, talk to it, back it up.
        </h2>
        <p className="mt-5 max-w-(--container-prose) text-lead text-quiet">
          The day-to-day of a server happens in the browser: a live console, a file manager and backups you can
          bring back with a click. Try it.
        </p>

        <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="min-w-0 lg:col-span-7">
            <ServerPane />
            <p className="mt-4 px-1 text-small text-quiet">A model with example data. It talks to no server.</p>
          </div>

          <div className="lg:col-span-5 lg:pl-4">
            <h3 className="text-h3">On the other tabs</h3>
            <dl className="facts mt-6">
              {more.map((item) => (
                <div key={item.term}>
                  <dt>{item.term}</dt>
                  <dd>{item.text}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-8 text-quiet">
              A backup holds the parts you choose: world, config, mods, plugins, datapacks. Big ones run in the
              background and show their progress.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
