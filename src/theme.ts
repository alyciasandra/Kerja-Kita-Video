import { continueRender, delayRender, staticFile } from "remotion";
import timeline from "./timeline.json";

// Fonts are bundled in public/fonts (Google Fonts, OFL) so rendering works offline.
export const jakarta = "Plus Jakarta Sans";
export const serif = "Instrument Serif";
const faces: [string, string, string, string][] = [
  ...["400", "500", "600", "700", "800"].map((w) => [jakarta, `PlusJakartaSans-${w}-normal.woff2`, w, "normal"] as [string, string, string, string]),
  [serif, "InstrumentSerif-400-italic.woff2", "400", "italic"],
];
if (typeof document !== "undefined") {
  const handle = delayRender("Loading local fonts");
  Promise.all(
    faces.map(([fam, file, weight, style]) => {
      const ff = new FontFace(fam, `url(${staticFile(`fonts/${file}`)}) format("woff2")`, { weight, style });
      return ff.load().then((f) => document.fonts.add(f));
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
}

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
