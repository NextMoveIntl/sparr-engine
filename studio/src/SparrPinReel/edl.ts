// SparrPinReel — the cut list. 30fps, 1080×1920.
//
// Every product frame is the real /apply flow, recorded headless at 390×844 (3× DPR) off a scratch
// worktree of sparr_website — see SPARR/Assets/video/reel-pin/recording/record.cjs. The map is a
// real Arabic capture of the Sparr app in Irbid; the gym pin is drawn to SparrHubPinMarker.kt's
// spec (52dp rounded square, the logo fills it, red pointer).

export const FPS = 30;

/** Camera key: `t` in CLIP seconds, `s` canvas px per CSS px, `fy` the screen-y (CSS px) held at ANCHOR_Y. */
export type Key = { t: number; s: number; fy: number };

export type Shot = {
  from: number;
  clip: string;
  /** clip seconds in and out */
  a: number;
  b: number;
  keys: Key[];
};

/** Where on the canvas the camera's focus sits — the middle of the band between captions and IG's bottom UI. */
export const ANCHOR_Y = 1085;
export const PHONE_TOP = 548;

const FULL = 1.34; // the whole phone on screen
const NEAR = 2.2; // readable UI, bezel still at the sides

// ── Beats ────────────────────────────────────────────────────────────────────
export const HOOK = { from: 0, len: 156 };
export const TURN = { from: 156, len: 96 };

const shots: Omit<Shot, "from">[] = [
  {
    clip: "gym", a: 1.6, b: 9.35,
    keys: [
      { t: 1.6, s: FULL, fy: 470 }, { t: 2.0, s: NEAR, fy: 470 }, { t: 3.6, s: NEAR, fy: 500 },
      { t: 4.2, s: NEAR, fy: 650 }, { t: 5.5, s: NEAR, fy: 650 }, { t: 6.5, s: NEAR, fy: 560 },
      { t: 8.2, s: NEAR, fy: 600 }, { t: 9.0, s: 1.7, fy: 640 },
    ],
  },
  {
    clip: "location", a: 0.75, b: 8.35,
    keys: [
      { t: 0.75, s: NEAR, fy: 400 }, { t: 2.0, s: NEAR, fy: 420 }, { t: 2.6, s: NEAR, fy: 560 },
      { t: 3.3, s: NEAR, fy: 620 }, { t: 7.4, s: NEAR, fy: 640 }, { t: 8.1, s: 1.7, fy: 650 },
    ],
  },
  {
    clip: "contact", a: 0.95, b: 5.95,
    keys: [
      { t: 0.95, s: NEAR, fy: 330 }, { t: 2.1, s: NEAR, fy: 400 }, { t: 2.9, s: NEAR, fy: 600 },
      { t: 5.0, s: NEAR, fy: 640 }, { t: 5.8, s: 1.7, fy: 650 },
    ],
  },
  {
    clip: "review", a: 0.45, b: 7.55,
    keys: [
      { t: 0.45, s: NEAR, fy: 420 }, { t: 1.5, s: NEAR, fy: 420 }, { t: 3.4, s: NEAR, fy: 400 },
      { t: 5.4, s: NEAR, fy: 480 }, { t: 6.6, s: NEAR, fy: 560 }, { t: 7.3, s: 1.9, fy: 640 },
    ],
  },
  {
    clip: "pending", a: 0.3, b: 3.9,
    keys: [{ t: 0.3, s: 2.0, fy: 110 }, { t: 3.9, s: 2.08, fy: 100 }],
  },
  {
    clip: "approved", a: 0.3, b: 2.0,
    keys: [{ t: 0.3, s: 2.08, fy: 110 }, { t: 2.0, s: 2.1, fy: 110 }],
  },
];

/** Playback rate per clip — the recording is at a person's pace; the reel is a little quicker. */
export const RATE: Record<string, number> = {
  gym: 1.35, location: 1.35, contact: 1.4, review: 1.5, pending: 1, approved: 1,
};

export const SHOTS: Shot[] = [];
{
  let at = TURN.from + TURN.len;
  for (const s of shots) {
    SHOTS.push({ ...s, from: at });
    at += Math.round(((s.b - s.a) / RATE[s.clip]) * FPS);
  }
}
export const shotLen = (s: Shot) => Math.round(((s.b - s.a) / RATE[s.clip]) * FPS);
/** Composition frame of a clip time inside a shot. */
export const clipToFrame = (s: Shot, t: number) => s.from + ((t - s.a) / RATE[s.clip]) * FPS;

const lastShot = SHOTS[SHOTS.length - 1];
export const PAYOFF = { from: lastShot.from + shotLen(lastShot), len: 204 };
export const END = { from: PAYOFF.from + PAYOFF.len, len: 186 };
/** The last frames fade back to frame 0, so the reel loops without a seam. */
export const LOOP_FADE = 14;
export const PIN_REEL_DURATION = END.from + END.len;

// ── Captions ─────────────────────────────────────────────────────────────────
// One caption block on screen at a time; each ends where the next begins, so nothing ever stacks.
export type Cap = { at: number; kicker?: string; head: string; sub?: string; big?: boolean };

const S = (clip: string) => SHOTS.find((s) => s.clip === clip)!;
const f = (clip: string, t: number) => Math.round(clipToFrame(S(clip), t));

export const CAPTIONS: Cap[] = [
  { at: 0, head: "متدرب جديد\nفي منطقتك", sub: "يبحث الآن عن نادٍ يتدرب فيه.", big: true },
  { at: 78, head: "هل سيجد ناديك؟", big: true },
  { at: TURN.from, kicker: "sparr.world/apply", head: "أضف ناديك بنفسك", sub: "من هاتفك، في 3 دقائق. مجانًا." },
  { at: S("gym").from, kicker: "الخطوة 1 من 4 · النادي", head: "الاسم والشعار", sub: "الشعار يصبح علامة ناديك على الخريطة." },
  { at: f("gym", 5.7), kicker: "الخطوة 1 من 4 · النادي", head: "المرافق", sub: "المتدربون يبحثون بها عن النادي المناسب." },
  { at: S("location").from, kicker: "الخطوة 2 من 4 · الموقع", head: "موقع النادي", sub: "من داخل النادي: «استخدام موقعي الحالي»، أو الصق رابطه من خرائط Google." },
  { at: S("contact").from, kicker: "الخطوة 3 من 4 · التواصل", head: "رقم للتواصل", sub: "نتصل بك مرة واحدة قبل النشر، ولا يراه إلا فريق Sparr." },
  { at: S("review").from, kicker: "الخطوة 4 من 4 · الإرسال", head: "أنشئ حسابك وأرسل", sub: "مجاني، دون بطاقة ودون رسوم إعداد." },
  { at: S("pending").from, kicker: "قيد المراجعة", head: "نراجع كل نادٍ يدويًا", sub: "ونتصل بك للتأكيد قبل نشره." },
  { at: S("pending").from + 60, kicker: "قيد المراجعة", head: "خلال 24 ساعة", sub: "ونتصل بك للتأكيد قبل نشره.", big: true },
  { at: S("approved").from, kicker: "منشور", head: "ناديك الآن على Sparr" },
  { at: PAYOFF.from + 16, head: "ناديك على الخريطة" },
];
export const CAPTION_END = END.from;

/** What a live gym gets — the payoff list, one row at a time, under the payoff caption. */
export const GETS: { at: number; text: string }[] = [
  { at: PAYOFF.from + 40, text: "يراه المتدربون القريبون ويتابعونه" },
  { at: PAYOFF.from + 66, text: "تنشر حصصك فتظهر على الخريطة" },
  { at: PAYOFF.from + 92, text: "يسجّلون حضورهم عند بابك برمز QR" },
  { at: PAYOFF.from + 118, text: "وإدارة الأعضاء والاشتراكات والمدفوعات، مجانًا" },
];

/** Frame the pin lands on the map. */
export const PIN_DROP = PAYOFF.from + 6;
