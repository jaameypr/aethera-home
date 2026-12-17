import { Seam } from "@/components/pixel/Seam";
import { EARTH, seamTile } from "@/components/pixel/strata";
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

/**
 * The bands where one layer turns into the next, each with what lies in it.
 * The colours of the ores are our own, as the drawings are.
 */
const seams = {
  soilToStone: seamTile({
    above: EARTH.soil,
    below: EARTH.stone,
    height: 28,
    seed: 11,
    ores: [
      { color: "#d8af93", veins: 4 },
      { color: "#d9834f", veins: 2 },
    ],
  }),
  stoneToDeep: seamTile({
    above: EARTH.stone,
    below: EARTH.stoneDeep,
    height: 20,
    seed: 23,
    ores: [{ color: "#c9ccd4", veins: 4 }],
  }),
  deepToDeepslate: seamTile({
    above: EARTH.stoneDeep,
    below: EARTH.deepslate,
    height: 28,
    seed: 37,
    texture: "slate",
    ores: [
      { color: "#e8c24a", veins: 3 },
      { color: "#c9ccd4", veins: 2 },
    ],
  }),
  deepslateToDeep: seamTile({
    above: EARTH.deepslate,
    below: EARTH.deep,
    height: 24,
    seed: 41,
    texture: "slate",
    ores: [
      { color: "#e2574c", veins: 3 },
      { color: "#5fd6e0", veins: 2 },
    ],
  }),
  deepToBedrock: seamTile({
    above: EARTH.deep,
    below: EARTH.bedrock,
    height: 28,
    seed: 53,
    texture: "rubble",
  }),
};

export default function Home() {
  return (
    <>
      <Header depth />
      <main id="content">
        <Hero />
        <Setup />
        <Seam tile={seams.soilToStone} />
        <Servers />
        <Seam tile={seams.stoneToDeep} />
        <Run />
        <Team />
        <Seam tile={seams.deepToDeepslate} />
        <Nodes />
        <Names />
        <Seam tile={seams.deepslateToDeep} />
        <Networks />
        <Seam tile={seams.deepToBedrock} />
        <OpenSource />
      </main>
      <Footer />
    </>
  );
}
