import type { Shot } from "../SparrFiveReel/camera";
import type { GymWorld } from "./timeline";

/**
 * Gym camera. az 0 = camera on +z, +90 = on +x (behind a man who faces -x), -90 = in front of him.
 * Frame 0 and the last frame are the SAME wide shot: the room empty, then the room full.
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

const ROOM: [number, number] = [0, 0];
export const WIDE = { az: -128, el: 21, r: 9.6, h: 0.9, fov: 42 };

/** each inner list is one continuous move; between lists the cut is hard */
export const SHOTS: Record<GymWorld, Shot[][]> = {
  G0: [
   [
    // the hook: the whole empty room, then straight in to the one man in it
    S(0, 2.72, ROOM, [WIDE.az, -142], [WIDE.el, 9], [WIDE.r, 4.4], [WIDE.h, 1.05], [WIDE.fov, 36], { up: 0.08, sway: 0.2, ease: "out" }),
   ],
   [
    // «خليني أسألك سؤال»: he is looking at you
    S(2.72, 4.5, "H", [-130, -119], [6, 5], [4.1, 3.7], [1.08, 1.1], [36, 36], { up: 0.1, sway: 0.25 }),
   ],
   [
    // the question: the room behind the card, turning slowly
    S(4.5, 10.5, ROOM, [-66, -34], [13, 16], [6.4, 7.4], [1.0, 1.0], [40, 40], { up: 0.04, sway: 0.15, ease: "lin" }),
    // the roof pulls out
    S(10.5, 11.2, ROOM, [-34, -10], [16, 88], [7.4, 30], [1.0, 0.4], [40, 46], { up: 0, sway: 0 }),
   ],
  ],
  G6: [
   [
    // down out of the map onto him
    S(27.3, 28.15, "H", [-134, -130], [84, 9], [16, 4.3], [0.6, 1.15], [44, 34], { up: 0.08, sway: 0.1, ease: "out" }),
    S(28.15, 30.2, "H", [-130, -120], [9, 6], [4.3, 3.7], [1.05, 1.1], [36, 35], { up: 0.1, sway: 0.25 }),
   ],
  ],
  G10: [
   [
    // down out of the map: the room, full
    S(40.3, 41.25, ROOM, [-120, -124], [84, 18], [18, 8.6], [0.5, 0.95], [46, 42], { up: 0.06, sway: 0.1, ease: "out" }),
    S(41.25, 42.45, ROOM, [-124, -138], [18, 13], [8.6, 7.4], [0.95, 1.0], [42, 42], { up: 0.08, sway: 0.2, ease: "lin" }),
   ],
   [
    // the new man walks to him: both in profile
    S(42.45, 45.0, [0, -0.62], [-98, -80], [8, 8], [4.5, 4.0], [1.05, 1.05], [44, 44], { up: 0.12 }),
   ],
   [
    // frame 0's shot again, with the room full
    S(45.0, 48.0, ROOM, [-121, WIDE.az], [18, WIDE.el], [8.4, WIDE.r], [0.95, WIDE.h], [WIDE.fov, WIDE.fov], { up: 0.08, sway: 0.2, ease: "out" }),
   ],
  ],
};
