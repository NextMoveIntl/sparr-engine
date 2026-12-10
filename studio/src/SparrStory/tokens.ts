import { loadFont as loadZain } from "@remotion/google-fonts/Zain";
import { C, poppins } from "../SparrTrailer/tokens";

// Zain — the real Sparr app's body/UI font (Poppins Black is reserved for hero display text only)
export const { fontFamily: zain } = loadZain("normal", {
  weights: ["400", "700", "800"],
});

export { C, poppins };
