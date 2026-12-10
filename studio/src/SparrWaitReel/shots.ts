import type { Shot } from "../SparrFiveReel/camera";
import type { WorldId } from "./timeline";

/**
 * Camera plan against the VO. az 0 = camera on +z, +90 = on +x (behind a man who faces -x),
 * -90 = in front of him. The top-down worlds look along -x so the long row of bags runs down
 * the tall frame. `up` lifts the subject so the lower third stays clear for the captions.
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

/** the whole room from above: six bags in the tall frame */
const ROOM: [number, number] = [-0.1, 0];

export const SHOTS: Record<WorldId, Shot[]> = {
  // the hook: straight down on the room, drifting very slowly
  W0: [S(-1, 2.26, ROOM, [90, 88], [74, 72], [8.8, 8.5], [0.4, 0.4], [50, 50], { up: 0.06, sway: 0.08, ease: "lin" })],
  // the hero at his bag from the front three-quarter, chest height
  W1: [S(2.26, 5.23, [-0.4, 0], [-150, -136], [8, 7], [3.7, 3.4], [1.0, 1.0], [36, 36], { up: 0.0, sway: 0.3 })],
  // the neighbour, the mirror of it: from the other side
  W2: [S(5.23, 7.65, [-0.4, -2.1], [-30, -44], [8, 7], [3.7, 3.4], [1.0, 1.0], [36, 36], { up: 0.0, sway: 0.3 })],
  // the two bags side by side, from behind the row so both men are in profile
  W3: [
    S(7.65, 9.8, [0.2, -1.0], [138, 126], [10, 9], [5.0, 4.7], [1.1, 1.1], [40, 40], { up: 0.1 }),
    S(9.8, 11.4, "H", [60, 44], [8, 8], [3.7, 3.5], [1.4, 1.4], [34, 34], { up: 0.0 }),
  ],
  // he turns and walks: the lens follows him to the new man
  W4: [
    S(11.4, 13.3, [0, 0.6], [178, 156], [12, 9], [3.5, 3.3], [1.1, 1.1], [36, 36], { up: 0.12 }),
    S(13.3, 16.33, [0, 1.6], [156, 112], [8, 8], [3.5, 3.7], [1.1, 1.1], [38, 42], { up: 0.12 }),
  ],
  // wide and calm: the room on a normal night
  W5: [S(16.33, 21.6, ROOM, [48, 30], [16, 14], [9.0, 8.4], [1.0, 1.0], [40, 40], { up: 0.1, sway: 0.2, ease: "lin" })],
  // the crane: up to straight down as the clocks come back
  W6: [
    S(21.6, 24.4, ROOM, [30, 86], [14, 70], [8.4, 8.6], [1.0, 0.5], [40, 50], { up: 0.08, sway: 0.1 }),
    S(24.4, 25.9, ROOM, [86, 88], [70, 72], [8.6, 8.7], [0.5, 0.4], [50, 50], { up: 0.06, sway: 0.06, ease: "lin" }),
  ],
  // down onto the neighbour shadowboxing; on «أنت» a whip over to the hero
  W7: [
    S(25.9, 28.7, "O", [-40, -62], [12, 8], [3.9, 3.4], [1.1, 1.1], [34, 34], { up: 0.12, sway: 0.3 }),
    S(28.7, 30.21, "O", [-62, -70], [8, 7], [3.4, 3.2], [1.1, 1.1], [34, 34], { up: 0.12, sway: 0.2 }),
    S(30.21, 33.71, "H", [-110, -96], [7, 6], [3.3, 2.8], [1.15, 1.2], [34, 32], { up: 0.1, sway: 0.25 }),
  ],
  // the floor is the map, seen from straight above, the phone over it
  W9: [S(33.71, 41.18, [0, 0], [0, 20], [86, 86], [17, 15], [0.3, 0.3], [34, 34], { ease: "lin", up: 0, sway: 0.05 })],
  // the two invitations, in profile along the row
  W10: [
    S(41.18, 42.5, [0, -1.35], [-100, -86], [9, 8], [4.3, 4.0], [1.05, 1.05], [44, 44], { up: 0.12 }),
    S(42.5, 43.83, [0, -0.45], [-86, -70], [8, 8], [4.0, 4.1], [1.05, 1.05], [44, 44], { up: 0.12 }),
  ],
  // the room again, straight down, now in pairs
  W11: [S(43.83, 48.0, ROOM, [88, 90], [72, 74], [8.5, 8.8], [0.4, 0.4], [50, 50], { up: 0.06, sway: 0.08, ease: "lin" })],
};
