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

// Brand: KerjaKita purple. App primary (#5B3DF5) kept for app-faithful details; video accents lean violet/lavender.
export const C = {
  p: "#5B3DF5", // app primary (used only where it mirrors the app)
  p2: "#8B5CF6", // violet
  violet: "#7C3AED",
  lavender: "#C4B5FD",
  lilac: "#EDE5FF",
  deep: "#2E1065", // deep purple
  night: "#170B33",
  coral: "#FF7A59", // from the logo gradient
  ink: "#1C1430",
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
/** VO-time (seconds, from the user's voice-over file) → frame in the video */
export const vo = (sec: number) => Math.round(sec * T.fps) + T.voOffset;
/** VO-time → frame local to a scene */
export const voLocal = (id: string, sec: number) => vo(sec) - scene(id).from;
