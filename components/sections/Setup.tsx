import { Art, Decor } from "@/components/pixel/Scenery";
import InstallTerminal from "./InstallTerminal";
import { MANUAL_INSTALL_URL } from "@/lib/site";

export default function Setup() {
  return (
    <section id="setup" className="layer layer-soil py-section" aria-labelledby="setup-title">
      <Decor className="right-[7%] top-24 hidden xl:block">
        <Art tile="cave-burrow" />
      </Decor>
      <div className="wrap">
        <h2 id="setup-title" className="title-2 max-w-3xl">
          From an empty machine to a running panel.
        </h2>
        <p className="mt-5 max-w-(--container-prose) text-lead text-quiet">
          The panel comes as a finished image. There is nothing to clone and nothing to build: one line fetches it,
          configures it and starts it.
        </p>

        <div className="mt-12 lg:mt-16">
          <InstallTerminal />
        </div>

        <p className="mt-10 text-quiet">
          Rather do it by hand with Docker Compose?{" "}
          <a href={MANUAL_INSTALL_URL} className="text-link" rel="noopener noreferrer" target="_blank">
            The manual install is in the README
          </a>
          .
        </p>
      </div>
    </section>
  );
}
