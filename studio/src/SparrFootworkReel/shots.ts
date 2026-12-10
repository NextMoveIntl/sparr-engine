import type { Shot } from "../SparrFiveReel/camera";
import * as T from "./timeline";
import { type WorldId, K, D0, D2, D3, D4, D5, D6, D7, D9 } from "./timeline";

/**
 * Camera plan against the VO. az 0 = camera on +z (profile: the hero screen-right, the rival
 * screen-left). +90 = behind the hero, -90 = behind the rival. `up` lifts the subject so the lower
 * third stays clear for the captions. The rig's man is ~1.9 m, so a one-man shot wants r ≥ 4.5 at
 * fov 34 and up ≤ 0.05; a FEET shot sits at h ≈ 0.35 with r ≈ 3.4 (the frame is 2.2 m tall there,
 * floor to the chest); a fixed-focus two-shot r ≈ 6.
 */
const S = (
  a: number,
  b: number,
  f: Shot["f"],
  az: [number, number],
  el: [number, number],
  r: [number, number],
  h: [number, number],
  fov: [number, number] = [34, 34],
  extra: Partial<Shot> = {},
): Shot => ({ a, b, f, az, el, r, h, fov, up: 0.1, sway: 0.35, ...extra });

const c = (w: WorldId) => T.CUTS.find(([, id]) => id === w)![0];
const n = (w: WorldId) => {
  const i = T.CUTS.findIndex(([, id]) => id === w);
  return T.CUTS[i + 1]?.[0] ?? T.END_SECONDS;
};

export const SHOTS: Record<WorldId, Shot[]> = {
  // the hook: profile, the right lands; the lens DROPS to his feet on «رجليك»; back up for the
  // flurry; still on «الحقيقة»; straight up on «حركة القدمين» and the prints; back down for the three
  W0: [
    S(-1.5, D0.hit, "M", [-4, 4], [8, 7], [4.4, 4.2], [1.05, 1.05], [34, 34], { up: 0.12, sway: 0.3 }),
    S(D0.hit, K.legs, "M", [4, 8], [7, 5], [4.2, 4.0], [1.05, 1.0], [34, 34], { up: 0.12, sway: 0.5 }),
    S(K.legs, K.manyThink, "H", [8, 16], [5, 4], [3.4, 3.3], [0.38, 0.42], [34, 34], { up: 0.08, sway: 0.25 }),
    S(K.manyThink, D0.freeze, "M", [16, 4], [6, 7], [4.2, 4.2], [1.1, 1.05], [34, 34], { up: 0.12, sway: 0.45 }),
    S(D0.freeze, D0.crane, "M", [4, 2], [7, 8], [4.3, 4.3], [1.05, 1.05], [34, 34], { up: 0.12, sway: 0.1 }),
    S(D0.crane, K.control, "M", [2, 20], [8, 82], [4.3, 5.6], [1.0, 0.3], [34, 34], { up: 0.1, sway: 0.1, ease: "lin" }),
    S(K.control, K.letMe, "M", [20, 34], [82, 78], [5.6, 5.6], [0.3, 0.3], [34, 34], { up: 0.12, sway: 0.08, ease: "lin" }),
    S(K.letMe, n("W0"), "M", [34, 16], [78, 14], [5.6, 4.4], [0.3, 1.05], [34, 34], { up: 0.12, sway: 0.2 }),
  ],
  // first: high on his feet, then nearly straight down for the crossing, pulled back for the lurch,
  // and wide for the rival's step beside it
  W2: [
    S(c("W2"), K.cross, "H", [-20, -10], [40, 42], [3.8, 3.6], [0.5, 0.45], [34, 34], { up: 0.1, sway: 0.2 }),
    S(K.cross, K.thisMakes, "H", [-10, 4], [42, 66], [3.6, 3.8], [0.45, 0.3], [34, 34], { up: 0.1, sway: 0.1, ease: "lin" }),
    S(K.thisMakes, K.slower, "H", [4, 10], [66, 30], [3.8, 4.4], [0.3, 0.8], [34, 34], { up: 0.1, sway: 0.4 }),
    S(K.slower, n("W2"), "M", [10, 0], [30, 28], [5.0, 5.2], [0.6, 0.6], [34, 34], { up: 0.12, sway: 0.15, ease: "lin" }),
  ],
  // second: low profile on the feet, from each side; the lens rises for the result and the jab
  W3: [
    S(c("W3"), K.orAway, "H", [-6, 6], [4, 4], [3.4, 3.3], [0.35, 0.35], [34, 34], { up: 0.15, sway: 0.2 }),
    S(K.orAway, K.result, "H", [6, -8], [4, 5], [3.3, 3.4], [0.35, 0.35], [34, 34], { up: 0.15, sway: 0.2 }),
    S(K.result, K.exposed, "M", [-8, -14], [5, 10], [4.2, 4.2], [0.5, 1.0], [34, 34], { up: 0.12, sway: 0.3 }),
    S(K.exposed, n("W3"), "M", [-14, -20], [10, 8], [4.0, 3.8], [1.05, 1.1], [34, 34], { up: 0.12, sway: 0.5 }),
  ],
  // third: a high three-quarter to read the bands, down for the jab that falls short, tight as he
  // walks in and pays for it
  W4: [
    S(c("W4"), K.far, "M", [30, 40], [48, 52], [5.6, 5.4], [0.4, 0.4], [34, 34], { up: 0.12, sway: 0.1, ease: "lin" }),
    S(K.far, K.close, "M", [40, 24], [52, 20], [5.4, 4.8], [0.4, 0.9], [34, 34], { up: 0.12, sway: 0.25 }),
    S(K.close, n("W4"), "M", [24, 10], [20, 8], [4.8, 4.0], [0.9, 1.1], [34, 34], { up: 0.12, sway: 0.5 }),
  ],
  // Lomachenko: profile under the card, tighter for the hands, straight up for the two steps off
  // the line, then a long orbit down behind the rival's shoulder as the left arrives from the side
  W5: [
    S(c("W5"), K.power, "M", [-6, 0], [8, 8], [4.6, 4.4], [1.05, 1.05], [34, 34], { up: 0.12, sway: 0.15 }),
    S(K.power, K.angles, "M", [0, 8], [8, 7], [4.4, 4.0], [1.1, 1.1], [34, 34], { up: 0.12, sway: 0.35 }),
    S(K.angles, K.ability, "M", [8, 30], [7, 80], [4.0, 5.6], [1.0, 0.3], [34, 34], { up: 0.12, sway: 0.1, ease: "lin" }),
    S(K.ability, n("W5"), "M", [30, -60], [80, 14], [5.6, 4.6], [0.3, 1.0], [34, 34], { up: 0.1, sway: 0.25 }),
  ],
  // taller: low, looking up at the big man; hand-held as the hero goes in under the right
  W6: [
    S(c("W6"), K.taller, "M", [10, 2], [2, 1], [4.6, 4.4], [1.0, 1.05], [34, 34], { up: 0.06, sway: 0.3 }),
    S(K.taller, n("W6"), "M", [2, -10], [1, 4], [4.4, 4.0], [1.1, 1.1], [34, 34], { up: 0.1, sway: 0.55 }),
  ],
  // real people: profile; the glass comes up and the lens swings to see the reflection at an angle
  W7: [
    S(c("W7"), K.notOnly, "M", [-6, 4], [8, 7], [4.4, 4.2], [1.05, 1.05], [34, 34], { up: 0.12, sway: 0.3 }),
    S(K.notOnly, n("W7"), "M", [4, -26], [7, 9], [4.2, 4.6], [1.05, 1.05], [34, 34], { up: 0.12, sway: 0.15, ease: "lin" }),
  ],
  // the app: the map floor under the phone
  W8: [S(c("W8"), n("W8"), [0, 0], [0, 24], [86, 86], [17, 15], [0.3, 0.3], [34, 34], { ease: "lin", up: 0, sway: 0.05 })],
  // alone: a slow profile in the dark; «من النادي للعالم»: the lens cranes up and back as the floor
  // becomes the city, and holds high
  W9: [
    S(c("W9"), D9.open, "H", [-30, -10], [8, 8], [4.8, 4.6], [1.0, 1.0], [34, 34], { up: 0.03, sway: 0.2, ease: "lin" }),
    S(D9.open, D9.mapDone + 1.4, "H", [-10, 10], [8, 58], [4.6, 10.5], [1.0, 0.4], [34, 34], { up: 0.05, sway: 0.1 }),
    S(D9.mapDone + 1.4, n("W9"), "H", [10, 16], [58, 60], [10.5, 11.5], [0.4, 0.4], [34, 34], { up: 0.05, sway: 0.05, ease: "lin" }),
  ],
};

export { D2, D3, D4, D5, D6, D7 };
