import React from "react";
import { AbsoluteFill, Sequence, interpolateColors, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { DiscoveryScene, OpeningScene, SolutionScene, StruggleScene } from "./scenes/StoryScenes";
import { ApplyScene, BookmarkScene, DetailsScene, EndingScene, SafeBuddyScene, SearchScene } from "./scenes/FeatureScenes";
import { LightSweeps } from "./components/Transitions";
import { C, T, scene, vo } from "./theme";

const SCENES: Record<string, React.FC> = {
  opening: OpeningScene,
  struggle: StruggleScene,
  discovery: DiscoveryScene,
  solution: SolutionScene,
  search: SearchScene,
  details: DetailsScene,
  bookmark: BookmarkScene,
  apply: ApplyScene,
  safebuddy: SafeBuddyScene,
  ending: EndingScene,
};

/** Base colour under the scenes, blended across every cut so scene fades never flash another colour. */
const BASE: [number, string][] = (() => {
  const k: [number, string][] = [];
  const add = (id: string, col: string, colEnd = col) => {
    const s = scene(id);
    k.push([s.from + 4, col], [s.from + s.dur - 4, colEnd]);
  };
  add("opening", C.cream);
  add("struggle", C.cream);
  const d = scene("discovery");
  k.push([d.from + 4, C.cream], [vo(19.49) - 8, C.night], [d.from + d.dur - 10, C.night], [d.from + d.dur, C.lilac]);
  add("solution", C.cream, C.night);
  add("search", C.night);
  add("details", C.lilac);
  add("bookmark", C.night);
  add("apply", C.lilac);
  add("safebuddy", C.night);
  add("ending", C.deep);
  return k;
})();

export const KerjaKitaPromo: React.FC = () => {
  const f = useCurrentFrame();
  const base = interpolateColors(f, BASE.map((b) => b[0]), BASE.map((b) => b[1]));
  return (
  <AbsoluteFill style={{ background: base }}>
    {T.scenes.map((s) => {
      const Scene = SCENES[s.id];
      return (
        <Sequence key={s.id} name={s.id} from={s.from} durationInFrames={s.dur} premountFor={30}>
          <Scene />
        </Sequence>
      );
    })}
    <LightSweeps />
    {/* music + SFX + voice-over, mixed by scripts/make_audio.py */}
    <Audio src={staticFile("audio/soundtrack.wav")} />
  </AbsoluteFill>
  );
};
