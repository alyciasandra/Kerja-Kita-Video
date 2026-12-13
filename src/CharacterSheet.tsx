import React from "react";
import { AbsoluteFill } from "remotion";
import { Character, Expression, Pose } from "./components/Character";
import { C } from "./theme";

// Model sheet used to check character consistency (not part of the final video).
const LIST: [Expression, Pose][] = [
  ["neutral", "laptop"], ["focus", "laptop"], ["frustrated", "headHand"], ["confused", "chin"], ["worried", "laptop"],
  ["shocked", "phone"], ["curious", "phone"], ["excited", "fists"], ["happy", "phone"], ["proud", "laptop"],
];
export const CharacterSheet: React.FC = () => (
  <AbsoluteFill style={{ background: C.cream, flexDirection: "row", flexWrap: "wrap", padding: 10 }}>
    {LIST.map(([e, p], i) => (
      <Character key={i} expression={e} pose={p} screenGlow={p === "phone" ? 0.8 : 0} style={{ width: 210, height: 300 }} />
    ))}
  </AbsoluteFill>
);
