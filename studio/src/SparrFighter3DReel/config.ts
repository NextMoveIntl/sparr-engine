import type { Cap } from "../SparrRingIQReel/edl";

/**
 * SparrFighter3DReel — the cut list. 1080×1920 @ 30.
 *
 * PROVISIONAL TIMINGS: laid out against the script's natural pace until the
 * ElevenLabs take exists. When it lands, whisper it and move CAPS/PINS/phases
 * to the word onsets — everything below is a frame number in this one file.
 */
export const FPS = 30;
export const DURATION = 630; // 21.0s

/** Camera + world phases (frames). */
export const T = {
  hookEnd: 84, // shot 1 — jab/cross, low angle, push-in
  riseEnd: 216, // shot 2 — crane up, he is small and alone
  mapStart: 200, // the floor starts becoming the map
  mapEnd: 330, // reveal radius reaches the pins
  phone: 468, // map scene hands over to the real app
  end: 546, // end card
};

/** Nearest first. xz in world units from the fighter; `at` = frame it ignites. */
export const PINS = [
  { x: 3.4, z: -2.6, at: 338, km: "1.2", seed: 0, yaw: 2.2 },
  { x: -4.8, z: -3.2, at: 358, km: "2.0", seed: 1, yaw: -1.0 },
  { x: 4.8, z: 5.0, at: 378, km: "2.9", seed: 2, yaw: 3.4 },
  { x: -3.8, z: 8.6, at: 398, km: "4.1", seed: 3, yaw: 0.6 },
  { x: 5.4, z: -9.6, at: 418, km: "5.3", seed: 4, yaw: -2.2 },
];

export const CAPS: Cap[] = [
  { from: 10, len: 70, text: "لا تتدرّب وحدك." },
  { from: 100, len: 100, text: "على بُعد دقائق منك،\nمقاتلٌ يضرب الهواء الآن" },
  { from: 236, len: 100, text: "هذه خريطة سبار" },
  { from: 336, len: 78, text: "كل نقطة حمراء\nمقاتلٌ قريب", accent: ["حمراء"] },
  { from: 414, len: 54, text: "الأقرب يظهر أولًا" },
  { from: 480, len: 66, text: "أرسل دعوة،\nوابدأ جلسة تدريب حقيقية" },
];
