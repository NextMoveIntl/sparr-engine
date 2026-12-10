import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";

/**
 * SparrPost — the one template every feed post is rendered from (1080×1350 stills).
 * The look is the posted carousels of 2026-11-08..10 (standards/reference/grid/): a dark cover,
 * inside slides that step Bone / Paper / Ink as posted, and an ask that is Ink (POST_STANDARD) or,
 * with ground "red", the full-red ask of the posted decks. Fed by slides.json through inputProps; one still per slide.
 * A missing layout is added HERE so the next post has it too, never drawn as a one-off.
 */
export type Slide =
  | { layout: "cover"; kicker?: string; number?: string; title: string[]; red?: number; body?: string; swipe?: string }
  // item.ground: left out, the items step Bone, Paper, Ink, Bone, Paper… as the posted deck does.
  | { layout: "item"; number: string; of?: string; title: string[]; body?: string; ground?: "bone" | "paper" | "ink" }
  | { layout: "text"; kicker?: string; title: string[]; red?: number; body?: string }
  // body: "\n" in the string breaks it where a sentence ends, when the balanced wrap would split a phrase.
  // ask.line: the Sparr line at the foot; "\n" in the string breaks it where a sentence ends.
  // ask.ground "red": the posted ask (red ground, black rule, bone 700 body, bone Sparr line, @SPARR.WORLD).
  | { layout: "ask"; kicker?: string; title: string[]; red?: number; body?: string; line?: string; ground?: "ink" | "red" }
  | { layout: "news"; kicker: string; title: string[]; red?: number; body?: string; photo?: string; credit?: string };

export type PostProps = { slide: Slide; index: number; total: number };
export const POST_W = 1080, POST_H = 1350;
export const defaultPostProps: PostProps = {
  index: 0, total: 6,
  slide: { layout: "cover", kicker: "بعد الحصة", number: "٥", title: ["أسئلة اسألها", "لحالك", "بعد كل سبارينغ."], red: 2, body: "خمس دقايق بعد الحصة، بتفرق معك أكثر من ساعة زيادة.", swipe: "اسحب ←" },
};

const AR = "٠١٢٣٤٥٦٧٨٩";
export const ar = (n: number | string) => String(n).replace(/\d/g, (d) => AR[+d]);
const PAD = 88;

type Tone = "graphite" | "ink" | "bone" | "paper" | "red";
const BG: Record<Tone, string> = { graphite: "#161617", ink: C.ink, bone: C.bone, paper: C.paper, red: C.red };
const ITEM_STEP: Tone[] = ["bone", "paper", "ink"];

const Progress: React.FC<{ index: number; total: number; dark: boolean; red?: boolean }> = ({ index, total, dark, red }) => (
  <div style={{ position: "absolute", top: 156, left: PAD, display: "flex", gap: 10, direction: "rtl" }}>
    {Array.from({ length: total }).map((_, i) => (
      <div key={i} style={{ width: 26, height: 5, background: i === index ? (dark ? C.bone : C.ink) : dark ? C.ba(red ? 0.4 : 0.22) : C.ia(0.16) }} />
    ))}
  </div>
);
const Lock: React.FC<{ dark: boolean; red?: boolean }> = ({ dark, red }) => (
  <div style={{ position: "absolute", bottom: 72, left: PAD, display: "flex", alignItems: "center", gap: 16, direction: "ltr" }}>
    <Img src={staticFile("reel-ar/mark_white.png")} style={{ height: 40, filter: dark ? "none" : "invert(1) brightness(0.06)" }} />
    <span style={{ fontFamily: mono, fontWeight: 500, fontSize: 21, letterSpacing: 5, color: red ? C.ba(0.9) : dark ? C.steel : "#6B6C6E" }}>{red ? "@SPARR.WORLD" : "SPARR.WORLD"}</span>
  </div>
);
const Kicker: React.FC<{ text?: string; dark: boolean; red?: boolean }> = ({ text, dark, red }) =>
  text ? <div style={{ position: "absolute", top: 138, right: PAD, fontFamily: ALEX, fontWeight: 700, fontSize: 30, color: red ? C.ba(0.85) : dark ? C.steel : "#6B6C6E" }}>{text}</div> : null;
const Rule: React.FC<{ color?: string }> = ({ color = C.red }) => <div style={{ width: 150, height: 7, background: color, margin: "34px 0 40px" }} />;
// The swipe arrow is drawn, not typed: the runner has no font with U+2190 and the fallback glyph is a stub.
const Swipe: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", bottom: 66, right: PAD, display: "flex", alignItems: "center", gap: 18, direction: "rtl", fontFamily: ALEX, fontWeight: 700, fontSize: 34, color: C.steel }}>
    <span>{text.replace(/[←→‹›<>]/g, "").trim()}</span>
    <svg width={50} height={22} viewBox="0 0 50 22" style={{ marginTop: 8 }}>
      <path d="M49 11H2M11 2L2 11L11 20" fill="none" stroke={C.steel} strokeWidth={2.6} strokeLinecap="square" strokeLinejoin="miter" />
    </svg>
  </div>
);
const Title: React.FC<{ lines: string[]; red?: number; size: number; color: string; lh?: number }> = ({ lines, red, size, color, lh = 1.32 }) => (
  <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: size, lineHeight: lh, letterSpacing: -1 }}>
    {lines.map((l, i) => <div key={i} style={{ color: i === red ? C.red : color, whiteSpace: "nowrap" }}>{l}</div>)}
  </div>
);
const Body: React.FC<{ text?: string; color: string; size?: number; weight?: number }> = ({ text, color, size = 36, weight = 400 }) =>
  text ? <div style={{ fontFamily: ALEX, fontWeight: weight, fontSize: size, lineHeight: 1.8, color, maxWidth: 880, textWrap: "balance", whiteSpace: "pre-line" }}>{text}</div> : null;
const Ground: React.FC<{ tone: Tone; children: React.ReactNode }> = ({ tone, children }) => {
  const dark = tone === "graphite" || tone === "ink";
  return (
  <AbsoluteFill style={{ background: BG[tone], direction: "rtl" }}>
    {dark ? <AbsoluteFill style={{ background: `repeating-linear-gradient(115deg, ${C.ba(0.028)} 0 2px, transparent 2px 46px)` }} /> : null}
    {dark ? <AbsoluteFill style={{ background: "radial-gradient(120% 90% at 50% 40%, transparent 55%, rgba(0,0,0,0.42) 100%)" }} /> : null}
    {tone === "red" ? <AbsoluteFill style={{ background: `repeating-linear-gradient(115deg, ${C.ia(0.07)} 0 2px, transparent 2px 46px)` }} /> : null}
    {children}
  </AbsoluteFill>
  );
};
// Longest line decides the size, so a title never wraps or leaves the frame.
// Alexandria 900 sets Arabic at about 0.66 em a letter (measured on a 15-letter line that overflowed at
// 0.56). Tashkeel takes no width.
const fit = (lines: string[], max: number, min: number) => {
  // A space or a mark (. ، ؟ : !) is about a third of an em, not a letter: counted as letters, a three-space
  // 17-character cover line was set at 80 px and filled 750 of the 904 px (2026-12-08 deck).
  const em = (l: string) => { const t = l.replace(/[ً-ْـ]/g, ""); const thin = (t.match(/[ .،؟:!]/g) ?? []).length; return (t.length - thin) * 0.66 + thin * 0.33; };
  const longest = Math.max(...lines.map(em));
  return Math.round(Math.max(min, Math.min(max, (1080 - 2 * PAD) / longest)));
};

export const SparrPost: React.FC<PostProps> = ({ slide, index, total }) => {
  const s = slide;
  if (s.layout === "item") {
    const tone: Tone = s.ground ?? ITEM_STEP[(Math.max(1, index) - 1) % ITEM_STEP.length];
    const dk = tone === "ink";
    return (
      <Ground tone={tone}>
        <Progress index={index} total={total} dark={dk} />
        <Kicker text={s.of ?? `${ar(s.number)} من ${ar(total - 2)}`} dark={dk} />
        <div style={{ position: "absolute", top: 230, right: PAD, left: PAD }}>
          <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 250, lineHeight: 1, color: C.red }}>{ar(s.number)}</div>
          <div style={{ height: 26 }} />
          <Title lines={s.title} size={fit(s.title, 104, 64)} color={dk ? C.bone : C.ink} />
          <Rule />
          <Body text={s.body} color={dk ? C.ba(0.86) : "#2A2B2C"} size={38} />
        </div>
        <Lock dark={dk} />
      </Ground>
    );
  }
  if (s.layout === "news") {
    return (
      <Ground tone="graphite">
        {s.photo ? (
          <AbsoluteFill>
            <Img src={staticFile(s.photo)} style={{ width: "100%", height: "62%", objectFit: "cover", filter: "grayscale(1) contrast(1.08) brightness(0.82)" }} />
            <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(22,22,23,0) 30%, #161617 62%)" }} />
          </AbsoluteFill>
        ) : null}
        <Kicker text={s.kicker} dark />
        <div style={{ position: "absolute", bottom: 190, right: PAD, left: PAD }}>
          <Title lines={s.title} red={s.red} size={fit(s.title, 100, 60)} color={C.bone} />
          <Rule />
          <Body text={s.body} color={C.ba(0.86)} />
        </div>
        <Lock dark />
      </Ground>
    );
  }
  const isCover = s.layout === "cover";
  const red = s.layout === "ask" && s.ground === "red";
  return (
    <Ground tone={red ? "red" : "graphite"}>
      <Progress index={index} total={total} dark red={red} />
      <Kicker text={"kicker" in s ? s.kicker : undefined} dark red={red} />
      <div style={{ position: "absolute", top: isCover && s.number ? 250 : 330, right: PAD, left: PAD }}>
        {isCover && s.number ? <div style={{ fontFamily: ALEX, fontWeight: 900, fontSize: 230, lineHeight: 1, color: C.red, marginBottom: 20 }}>{ar(s.number)}</div> : null}
        {/* The cover title is set at 1.45 as posted; its body and the ask's Sparr line sit at the foot, above the mark. */}
        <Title lines={s.title} red={s.red} size={fit(s.title, 112, 66)} color={C.bone} lh={isCover ? 1.45 : 1.32} />
        <Rule color={red ? C.ink : C.red} />
        {isCover ? null : <Body text={s.body} color={red ? C.bone : C.ba(0.86)} size={red ? 44 : 36} weight={red ? 700 : 400} />}
      </div>
      <div style={{ position: "absolute", bottom: 166, right: PAD, left: PAD }}>
        {isCover ? <Body text={s.body} color={C.ba(0.86)} size={34} /> : null}
        {s.layout === "ask" && s.line ? <div style={{ fontFamily: ALEX, fontWeight: 500, fontSize: red ? 34 : 30, color: red ? C.bone : C.steel, lineHeight: 1.8, textWrap: "balance", whiteSpace: "pre-line" }}>{s.line}</div> : null}
      </div>
      {isCover ? <Swipe text={s.swipe ?? "اسحب"} /> : null}
      <Lock dark red={red} />
    </Ground>
  );
};
