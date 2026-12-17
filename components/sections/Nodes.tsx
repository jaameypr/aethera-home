import MoveDemo from "./MoveDemo";
import { Art, Decor, Torch } from "@/components/pixel/Scenery";
import { NODES_DOCS_URL } from "@/lib/site";

const facts = [
  {
    term: "One command per machine",
    text: "Linux on amd64 or arm64. The panel shows a command; you run it on the new machine. It installs Docker if it is missing, after asking, and opens no port.",
  },
  {
    term: "Checked before the switch",
    text: "A move copies the files and the backups and checks the copy. If the server does not start on the new host, it goes back by itself.",
  },
  {
    term: "Servers outlast the panel",
    text: "Servers on a node keep running while the panel is down.",
  },
  {
    term: "The panel moves too",
    text: "Empty a whole host, or take the panel itself to another machine.",
  },
];

export default function Nodes() {
  return (
    <section id="nodes" className="layer layer-deepslate py-section" aria-labelledby="nodes-title">
      <Torch ground="deepslate" className="right-[9%] top-14 hidden lg:block" />
      <Decor className="right-[5%] top-[58%] hidden 2xl:block">
        <Art tile="pocket-gold" />
      </Decor>
      <div className="wrap">
        <h2 id="nodes-title" className="title-2 max-w-3xl">
          One machine is full? Add another.
        </h2>
        <p className="mt-5 max-w-(--container-prose) text-lead text-quiet">
          The panel runs servers on other machines as well, and moves a server from one to the other with its files
          and backups. Try it.
        </p>

        <div className="mt-12 lg:mt-16">
          <MoveDemo />
          <p className="mt-4 px-1 text-small text-quiet">A model with example data. It moves nothing.</p>
        </div>

        <dl className="facts mt-12 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.term}>
              <dt>{fact.term}</dt>
              <dd>{fact.text}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-10 text-quiet">
          What a node needs and how it is secured:{" "}
          <a href={NODES_DOCS_URL} className="text-link" rel="noopener noreferrer" target="_blank">
            Nodes in the README
          </a>
          .
        </p>
      </div>
    </section>
  );
}
