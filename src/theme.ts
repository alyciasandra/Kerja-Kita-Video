import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import timeline from "./timeline.json";

export const jakarta = loadJakarta("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
}).fontFamily;
export const serif = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;

// Colours taken from the KerjaKita app (style.css) + warm supporting neutrals.
export const C = {
  p: "#5B3DF5",
  p2: "#8A63FF",
  deep: "#2A1A6E",
  night: "#120C33",
  coral: "#FF7A59",
  ink: "#14132B",
  muted: "#76748F",
  cream: "#FBF6EE",
  beige: "#EFE4D2",
  sand: "#D9C7AA",
  white: "#FFFFFF",
  ok: "#0E9F77",
  er: "#E5435F",
};

export const T = timeline;
export const scene = (id: string) => T.scenes.find((s) => s.id === id)!;
