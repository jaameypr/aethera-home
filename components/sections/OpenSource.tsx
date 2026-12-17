import { Art } from "@/components/pixel/Scenery";
import CopyCommand from "@/components/site/CopyCommand";
import { DISCORD_URL, GITHUB_URL, LICENSE_URL } from "@/lib/site";
import Treasure from "./Treasure";

export default function OpenSource() {
  return (
    <section id="install" className="layer layer-bedrock pt-section" aria-labelledby="install-title">
      <div className="wrap">
        <h2 id="install-title" className="title-2 max-w-3xl">
          <span className="block sm:inline">Open source.</span> On your own machine.
        </h2>
        <p className="mt-5 max-w-(--container-prose) text-lead text-quiet">
          Aethera is free and{" "}
          <a href={LICENSE_URL} className="text-link" rel="noopener noreferrer" target="_blank">
            MIT-licensed
          </a>
          . It runs where you put it, and your worlds stay there. You have reached bedrock: all that is left is the
          command.
        </p>

        <div className="mt-10">
          <CopyCommand />
        </div>

        <div className="mt-8 flex flex-wrap gap-x-4 gap-y-3">
          <a href={GITHUB_URL} className="cube-btn" data-tone="plain" rel="noopener noreferrer" target="_blank">
            Source on GitHub
          </a>
          <a href={DISCORD_URL} className="cube-btn" data-tone="plain" rel="noopener noreferrer" target="_blank">
            Join the Discord
          </a>
        </div>
      </div>

      {/* The bottom of the world, and a chest for those who dug this far. */}
      <div className="bedrock">
        <div className="wrap relative">
          <Treasure />
        </div>
        <Art tile="bedrock" className="bedrock-rock" />
      </div>
    </section>
  );
}
