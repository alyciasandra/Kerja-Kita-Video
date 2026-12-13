import React from "react";
import { AbsoluteFill } from "remotion";
import { Character } from "./components/Character";
import { C } from "./theme";

// Model sheet used to check character consistency (not part of the final video).
export const CharacterSheet: React.FC = () => (
  <AbsoluteFill style={{ background: C.cream, flexDirection: "row", flexWrap: "wrap", padding: 20 }}>
    {(["neutral", "worried", "confused", "curious", "happy"] as const).map((e, i) => (
      <Character key={e} expression={e} pose={i === 1 ? "headHand" : i === 3 ? "phone" : "laptop"} screenGlow={i === 3 ? 0.8 : 0} style={{ width: 340, height: 440 }} />
    ))}
  </AbsoluteFill>
);
