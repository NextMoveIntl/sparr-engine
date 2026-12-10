/**
 * SparrV3Reel — "we rebuilt Sparr" — edit decision list.
 *
 * Brief (Musab, 2026-10-04): tell people about 3.0 so that they OPEN the app,
 * because the first thing they meet there is a page asking for missing profile
 * data. The reel must never say that. It sells the new look and the reason to
 * see it; the page is the app's job.
 *
 * Shape: one before/after reveal as the hook (dark 2.x map -> light 3.0 map),
 * then FIVE numbered things, then "update the app, then open it". The five is
 * a promise made in scene 1 that is only paid off at scene 6, which is what
 * holds a viewer through the middle.
 *
 * Ground: Ink for the OLD app only, Bone for everything new. The colour change
 * is the redesign. After the reveal the ground never flips again — alternating
 * ink/bone every beat read as flashing on the first pass of the storyboard.
 *
 * Markup in `lines`: [word] is painted red. One red idea per scene.
 */
export const FPS = 30;

export type Scene = {
  id: string;
  from: number;
  len: number; // frames until the NEXT scene's wipe begins
  ground: "ink" | "bone" | "graphite";
  screen?: string;
  old?: boolean;
  chip?: "قبل" | "بعد";
  num?: number;
  kicker?: string;
  lines?: string[];
  size?: number;
};

/** Frames the wipe INTO scene i takes. The reveal is slower, it is the event. */
export const WIPE = [0, 24, 14, 14, 14, 14, 14, 16];

const ITEM = 96;
const S = [0, 72, 150, 150 + ITEM, 150 + ITEM * 2, 150 + ITEM * 3, 150 + ITEM * 4, 150 + ITEM * 5];

export const SCENES: Scene[] = [
  {
    id: "before",
    from: S[0],
    len: S[1] - S[0],
    ground: "ink",
    screen: "reel-v3/old_map-ar.jpg",
    old: true,
    chip: "قبل",
    lines: ["أعدنا بناء سبار", "من [الصفر]."],
    size: 96,
  },
  {
    id: "after",
    from: S[1],
    len: S[2] - S[1],
    ground: "bone",
    screen: "reel-v3/ar_08-map.jpg",
    chip: "بعد",
    kicker: "خمسة أشياء ستلاحظها",
    lines: ["هذا سبار [الآن]."],
    size: 96,
  },
  {
    id: "today",
    from: S[2],
    len: ITEM,
    ground: "bone",
    screen: "reel-v3/ar_05-today.jpg",
    num: 1,
    lines: ["جلستك القادمة", "تظهر [أولاً]."],
  },
  {
    id: "session",
    from: S[3],
    len: ITEM,
    ground: "bone",
    screen: "reel-v3/ar_11-session.jpg",
    num: 2,
    lines: ["اعرف [من سيحضر]", "قبل أن تنضم."],
  },
  {
    id: "host",
    from: S[4],
    len: ITEM,
    ground: "bone",
    screen: "reel-v3/ar_17-host-invite.jpg",
    num: 3,
    lines: ["استضف جلسة،", "وادعُ [أقرب خمسة]."],
  },
  {
    id: "checkin",
    from: S[5],
    len: ITEM,
    ground: "bone",
    screen: "reel-v3/ar_20-checked-in.jpg",
    num: 4,
    lines: ["يُسجَّل حضورك", "[بمسح رمز]، لا بوعد."],
  },
  {
    id: "record",
    from: S[6],
    len: ITEM,
    ground: "bone",
    screen: "reel-v3/ar_28-profile-other.jpg",
    num: 5,
    lines: ["سجلّ حضورك", "[يراه] من حولك."],
  },
  {
    id: "end",
    from: S[7],
    len: 120,
    ground: "graphite",
  },
];

export const V3_REEL_DURATION = S[7] + 120; // 750f = 25.0s

/** Sound cues, in frames. The synth script reads the same numbers. */
export const CUES = {
  riser: [0, 72],
  reveal: S[1] + 8,
  wipes: S.slice(2).map((f) => f),
  ticks: S.slice(2, 7).map((f) => f + WIPE[2] + 4),
  end: S[7],
};
