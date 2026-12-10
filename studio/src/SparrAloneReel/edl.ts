/**
 * SparrAloneReel — the cut list. Reel #15, "لا تنزّل سبار لحالك".
 *
 * ✅ CUT TO THE DELIVERED READ. The take (52.27s, ElevenLabs v3, the v2 "smooth"
 * script, one generation) was analysed before a frame was placed: silencedetect
 * at -40 dB / 250 ms found 19 spoken segments, and faster-whisper gave the words.
 * Every cut sits inside a pause or on the word it illustrates.
 *
 * The voice sits VO_OFFSET into the reel, so frame 0 already carries the hook
 * type when the first word lands — a feed autoplay never opens on an empty frame.
 *
 * Structure — the send reel, and the order is load-bearing:
 *   0.0s   HOOK      type only: "لا تنزّل سبار" … "لحالك." (the ask, in the hook)
 *   3.2s   the viewer's own near future: a lit face, an EMPTY map, the app deleted
 *   8.0s   blame taken off him
 *  10.1s   THE MATH  (device, act 1+2): 1000 scattered → 0 sessions; 10 close → a gym
 *  17.1s   the thesis in pictures: crowd ≠ growth, closeness = growth
 *  21.3s   nobody is coming — from fighters, to fighters
 *  30.9s   THE TURN  — flash onto a face, "عليك إنت"
 *  33.8s   THE CHAIN (device, act 3): one send, then his, then theirs — the neighbourhood lights
 *  40.0s   the three people he already knows
 *  47.9s   second flash — the ask: "ابعت لشباب ناديك. هسّا."
 *  50.6s   end card = the hook again, so the loop replays the ask
 *
 * Graded intermediates are 1188x2112 (110% of canvas). NOTHING HERE MAY EXCEED 1.10.
 */
import type { Shot } from "../SparrPartnerReel/edl";

export type { Shot };

export const VO_OFFSET = 0.2;

export const HOOK_LEN = 96;
/** "لحالك" lands at 2.06s in the read. */
export const ALONE_AT = 68;

export const SHOTS: Shot[] = [
  // "لأنك رح تفتح الخريطة" — a face lit only by the phone. The hook's promise,
  // made personal before the device has said anything.
  { src: "01_face_phone", from: 96, len: 50, drift: [1.0, 1.07] },

  // [146–180 the EMPTY map — device, "فاضية"]

  // "وتحذف التطبيق بعد يومين" — sitting on the bed edge with it. Two days, told as a posture.
  { src: "02_phone_down", from: 180, len: 58, drift: [1.06, 1.0], pan: -14 },
  // "وهذا مش ذنبك" — gloving up alone. Nothing wrong with him; there is just nobody.
  { src: "03_sit_alone", from: 238, len: 64, drift: [1.0, 1.06] },

  // [302–513 THE MATH — device]

  // "Sparr ما يكبر بعدد التنزيلات" — a crowd from above: a lot of people, which
  // is exactly the number the line says does not matter.
  { src: "04_crowd", from: 513, len: 59, drift: [1.06, 1.0] },
  // "يكبر لما تكونوا قريبين من بعض" — two men inside each other's guard. The
  // closest two bodies in the library, under the word for close.
  { src: "05_close", from: 572, len: 67, drift: [1.0, 1.08] },
  // "وما في شركة رح تعبّي الخريطة عنكم" — an empty ring. Nobody is coming.
  { src: "06_empty", from: 639, len: 79, drift: [1.06, 1.0] },
  // "من المقاتلين، للمقاتلين" — a real gym, then a gi: one art each half of the line.
  { src: "07_gym", from: 718, len: 48, drift: [1.0, 1.06], pan: 16 },
  { src: "08_gi", from: 766, len: 40, drift: [1.06, 1.0] },
  // "ورا كل جلسة، ناس مثلك" — two fighters touching gloves on the floor.
  { src: "09_touch", from: 806, len: 78, drift: [1.0, 1.07] },

  // [884–926 the map again — "يعني الخريطة"]

  // THE TURN. "عليك إنت" — the only look into the lens in the reel.
  { src: "10_face", from: 926, len: 50, drift: [1.06, 1.0] },
  // "كل واحد تبعت له هذا الفيديو" — a thumb on a phone. The send, literal.
  { src: "11_send", from: 976, len: 37, drift: [1.0, 1.06] },

  // [1013–1201 THE CHAIN — device]

  // "مين؟ الشب اللي يتمرّن جنبك" — two people side by side in one room.
  { src: "12_beside", from: 1201, len: 65, drift: [1.06, 1.0] },
  // "اللي ترك النادي وصار يتمرّن في البيت" — a living room and a mat.
  { src: "13_home", from: 1266, len: 71, drift: [1.0, 1.07], pan: -14 },
  // "وصاحبك اللي بدأ يتدرّب، وما لقى شريك" — sitting ringside, alone.
  { src: "14_alone", from: 1337, len: 99, drift: [1.06, 1.0] },
  // THE ASK. "ابعت الفيديو لشباب ناديك. هسّا." — the room full of the people he sends it to.
  { src: "15_club", from: 1436, len: 83, drift: [1.0, 1.08] },
];

/**
 * The device — one abstract network of 1000 dots on ink, used four times so it
 * reads as one idea: empty around you, scattered, gathered, and grown by sends.
 * No map, no country, no border (a drawn map picks a country).
 */
export type Graphic = { mode: "empty" | "map" | "math" | "chain"; from: number; len: number };

export const GRAPHICS: Graphic[] = [
  { mode: "empty", from: 146, len: 34 },
  { mode: "math", from: 302, len: 211 },
  { mode: "map", from: 884, len: 42 },
  { mode: "chain", from: 1013, len: 188 },
];

export const END_CARD_FROM = 1519;
export const END_CARD_LEN = 121;
export const ALONE_REEL_DURATION = 1640; // 54.7s — the read plus the card

/** Two in the whole reel — the Visual System's limit. */
export const FLASHES = [
  { at: 926, hold: 2, fall: 7 }, // the turn: onto the face, on "عليك"
  { at: 1436, hold: 2, fall: 6 }, // the ask
];

export type Line = { text: string; from: number; len: number; accent?: string };

/**
 * Burned-in Arabic. Ten lines in 54.7s, never a subtitle of the voice — the one
 * phrase worth reading with the sound off. Every line ≤16 characters (§18f).
 */
export const LINES: Line[] = [
  { text: "فاضية", from: 150, len: 30, accent: "فاضية" },
  { text: "مش ذنبك", from: 244, len: 56 },
  { text: "قريبين من بعض", from: 590, len: 48, accent: "قريبين" },
  { text: "ما في شركة", from: 648, len: 66 },
  { text: "ناس مثلك", from: 846, len: 38, accent: "مثلك" },
  { text: "عليك إنت", from: 928, len: 46, accent: "إنت" },
  { text: "مين؟", from: 1203, len: 32, accent: "مين؟" },
  { text: "وما لقى شريك", from: 1386, len: 49 },
  { text: "ابعت لشباب ناديك", from: 1440, len: 50 },
  { text: "هسّا", from: 1492, len: 27, accent: "هسّا" },
];
