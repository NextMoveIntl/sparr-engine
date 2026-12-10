import { loadFont } from "@remotion/google-fonts/Poppins";

export const { fontFamily: poppins } = loadFont("normal", {
  weights: ["400", "700", "900"],
  subsets: ["latin"],
});

export const C = {
  black: "#000000",       // OledBlack — SparrBackground
  surface: "#0A0A0A",     // SparrSurface
  s11: "#111111",         // SparrSurfaceVariant
  s1A: "#1A1A1A",
  s22: "#222222",
  s2A: "#2A2A2A",
  red: "#E62020",         // CrimsonStrike — official Sparr red
  redLight: "#FF6B6B",    // SparrLightRed
  redDim: "#A01018",
  white: "#FFFFFF",
  offWhite: "#E8E8E8",
  steel: "#9BA4B5",       // MutedSteel — secondary text
  gray: "#555555",
  dimGray: "#3A3A3A",
  ra: (a: number) => `rgba(230,32,32,${a})`,
  wa: (a: number) => `rgba(255,255,255,${a})`,
} as const;

export const PHONE = {
  w: 380,
  h: 820,
  r: 50,
  borderColor: "#2A2A2A",
  islandW: 118,
  islandH: 33,
};
