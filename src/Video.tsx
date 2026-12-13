import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { DiscoveryScene, OpeningScene, SolutionScene, StruggleScene } from "./scenes/StoryScenes";
import { ApplyScene, BookmarkScene, DetailsScene, EndingScene, SafeBuddyScene, SearchScene } from "./scenes/FeatureScenes";
import { Captions } from "./components/Captions";
import { LightSweeps } from "./components/Transitions";
import { C, T } from "./theme";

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

export const KerjaKitaPromo: React.FC<{ captions: boolean }> = ({ captions }) => (
  <AbsoluteFill style={{ background: C.night }}>
    {T.scenes.map((s) => {
      const Scene = SCENES[s.id];
      return (
        <Sequence key={s.id} name={s.id} from={s.from} durationInFrames={s.dur} premountFor={30}>
          <Scene />
        </Sequence>
      );
    })}
    <LightSweeps />
    {captions && <Captions />}
    {/* music + SFX + voice-over, mixed by scripts/make_audio.py */}
    <Audio src={staticFile("audio/soundtrack.wav")} />
  </AbsoluteFill>
);
