import { continueRender, delayRender, staticFile } from "remotion";
import { loadFont as loadMono } from "@remotion/google-fonts/SplineSansMono";

/**
 * SparrPartnerReel — Arabic VO reel, 16s, built 2026-08-28.
 *
 * PALETTE NOTE: this composition deliberately does NOT use ../SparrTrailer/tokens.
 * That token file is the retired reel palette (#000000 ground + #E62020). On
 * 2026-08-28 Musab retired deep-black + bright-red for video. The values below are
 * the `Sparr Visual System` set (the one the grid was rebuilt on), carried into
 * motion — neutral darks, a bone ceiling, and #C21026 as an accent only.
 */
export const C = {
  ink: "#0D0D0E", // deepest ground. NEVER #000 — that is what made the grid read as voids
  graphite: "#191A1B", // the other dark ground — end card sits here
  slate: "#262728", // raised block inside a dark ground
  steel: "#8E9094", // secondary text on dark (neutral, not the product's #9BA4B5)
  bone: "#E4E3DE", // primary light — display type and the flash
  paper: "#F1F0EC", // second light
  red: "#C21026", // accent ONLY. One red surface per piece.
  ba: (a: number) => `rgba(228,227,222,${a})`,
  ia: (a: number) => `rgba(13,13,14,${a})`,
  ra: (a: number) => `rgba(194,16,38,${a})`,
} as const;

/** Latin mono — labels and the URL only. Arabic never gets set in this. */
export const { fontFamily: mono } = loadMono("normal", {
  weights: ["400", "500"],
  subsets: ["latin"],
});

/**
 * Arabic display face. Vendored from the reel pack rather than pulled from Google
 * so a render never depends on the network — same rule the post-builder follows.
 * Alexandria covers Arabic AND Latin in one family, so a line containing "SPARR"
 * stays typographically whole.
 */
export const ALEX = "AlexandriaSparr";

const fontHandle = delayRender("Loading Alexandria");
const faces: [string, string][] = [
  ["Alexandria-Black.ttf", "900"],
  ["Alexandria-Bold.ttf", "700"],
  ["Alexandria-Regular.ttf", "400"],
];
Promise.all(
  faces.map(([file, weight]) => {
    const face = new FontFace(ALEX, `url(${staticFile(`reel-ar/${file}`)})`, {
      weight,
    });
    return face.load().then((loaded) => document.fonts.add(loaded));
  }),
)
  .then(() => continueRender(fontHandle))
  .catch(() => continueRender(fontHandle));

export const FPS = 30;
export const REEL_DURATION = 480; // 16.0s
