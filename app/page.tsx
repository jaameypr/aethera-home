import { Crystals } from "@/components/pixel/props";
import { Art, Decor, Torch } from "@/components/pixel/Scenery";
import { Seam } from "@/components/pixel/Seam";
import { WORLD_CSS_VERSION } from "@/components/pixel/world";
import Hero from "@/components/sections/Hero";
import Names from "@/components/sections/Names";
import Networks from "@/components/sections/Networks";
import Nodes from "@/components/sections/Nodes";
import OpenSource from "@/components/sections/OpenSource";
import Run from "@/components/sections/Run";
import Servers from "@/components/sections/Servers";
import Setup from "@/components/sections/Setup";
import Team from "@/components/sections/Team";
import Footer from "@/components/site/Footer";
import Header from "@/components/site/Header";

export default function Home() {
  return (
    <>
      {/* The computed pictures of the world: one stylesheet, made when the page is built (world.css/route.ts). */}
      <link rel="stylesheet" href={`/world.css?v=${WORLD_CSS_VERSION}`} precedence="default" />
      <Header depth />
      <main id="content" className="world">
        <Hero />
        <div className="underground">
          {/* The shaft the page is dug along, where a wide screen leaves room beside the words. */}
          <div aria-hidden="true" className="shaft t-shaft" />
          <Setup />
          <Seam tile="seam-soil-stone">
            <Decor className="left-[5%] top-14 2xl:left-[16%]">
              <Art tile="cave-roots" />
            </Decor>
            <Torch ground="stone" className="right-[10%] -top-2 hidden sm:block" />
          </Seam>
          <Servers />
          <Seam tile="seam-stone-deep">
            <Torch ground="stone-deep" className="left-[6%] -top-4 2xl:left-[18%]" />
            <Decor className="right-[6%] top-6 hidden sm:block">
              <Art tile="cave-spring" />
            </Decor>
          </Seam>
          <Run />
          <Team />
          <Seam tile="seam-deep-deepslate">
            <Decor className="left-[4%] top-8 2xl:left-[16%]">
              <Art tile="cave-gallery" />
            </Decor>
            <Torch ground="deepslate" className="left-[58%] -top-2 hidden sm:block" />
          </Seam>
          <Nodes />
          <Names />
          <Seam tile="seam-deepslate-deep">
            <Decor className="left-[4%] top-16 sm:left-[8%] 2xl:left-[18%]">
              <Crystals className="[--px:6px]" />
            </Decor>
            <Decor className="-right-[12%] top-10 sm:right-[8%]">
              <Art tile="cave-ember" />
            </Decor>
          </Seam>
          <Networks />
          <Seam tile="seam-deep-bedrock">
            <Decor className="left-[calc(50%-240px)] top-6">
              <Art tile="cave-lake" />
            </Decor>
          </Seam>
          <OpenSource />
        </div>
      </main>
      <Footer />
    </>
  );
}
