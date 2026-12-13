import React from "react";
import { Composition } from "remotion";
import { KerjaKitaPromo } from "./Video";
import { CharacterSheet } from "./CharacterSheet";
import { T } from "./theme";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="KerjaKitaPromo"
        component={KerjaKitaPromo}
        durationInFrames={T.total}
        fps={T.fps}
        width={1080}
        height={1920}
        defaultProps={{ captions: true }}
      />
      <Composition id="CharacterSheet" component={CharacterSheet} durationInFrames={1} fps={30} width={1080} height={940} />
    </>
  );
};
