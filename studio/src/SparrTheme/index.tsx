import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { ALEX, C } from "../SparrPartnerReel/tokens";

/**
 * SparrTheme: «the city is the map» (vault: Sparr Social Theme, ratified by Musab 2026-12-07).
 * Every feed post and every Story from 2026-12-07 is rendered from here, one still per tile.
 *   feed  1080×1350, the profile grid shows the centre 3:4, so type and pins stay in the middle 1012 px
 *   story 1080×1920, headline at the top, the bottom 300 px left to Instagram's own reply bar
 * The pins are the app's own vocabulary and nothing else: a black time pill with intensity bars, a red
 * live pill «مباشر · بقي ٢», a Paper pill for a later date, a gym square with a letter and a red corner,
 * and the blue "you" dot. At most five, never over a face.
 * A missing layout is added HERE, in the same style, so the next piece has it too.
 */
export type Pin =
  | { kind: "time"; x: number; y: number; text: string; bars?: 1 | 2 | 3 }
  | { kind: "live"; x: number; y: number; text: string }
  | { kind: "later"; x: number; y: number; text: string }
  | { kind: "gym"; x: number; y: number; letter: string }
  | { kind: "me"; x: number; y: number };
export type Chip = { text: string; x: number; y: number; tone?: "paper" | "red"; ok?: boolean };
export type SessionRow = { time: string; discipline: string; intensity?: string; country?: string; left?: number | null };

export type Tile =
  | { layout: "photo"; photo: string; headline?: string; at?: "top" | "bottom"; pins?: Pin[]; chip?: Chip; card?: { title: string; line: string; cta: string }; label?: string }
  | { layout: "screen"; ground?: "bone" | "paper"; headline: string; label?: string; screen: string; frame?: "device" | "card" | "full" }
  | { layout: "statement"; ground?: "ink" | "graphite"; headline: string; label?: string }
  | { layout: "proof"; number: string; headline: string; date: string; label?: string }
  | { layout: "marker"; label?: string }
  | { layout: "tonight"; title: string; sub?: string; sessions: SessionRow[]; ask?: string }
  | { layout: "question"; lead?: string; photo?: string; kicker?: string; question: string; options?: [string, string]; ask: string; pins?: Pin[] }
  | { layout: "score"; photo: string; title: string; number: string; question: string; address?: string; sub?: string; ask: string }
  | { layout: "steps"; ground?: "bone" | "paper"; step: string; headline: string; screen: string; label?: string };

export type ThemeProps = { tile: Tile; format: "feed" | "story"; index?: number; total?: number };
export const THEME_W = 1080, FEED_H = 1350, STORY_H = 1920;
export const defaultThemeProps: ThemeProps = {
  format: "feed",
  tile: { layout: "statement", headline: "مئتا شخص في مجموعة النادي، ولا شريك سبارينغ واحد.", label: "sparr.world" },
};

const AR = "٠١٢٣٤٥٦٧٨٩";
export const ar = (n: number | string) => String(n).replace(/\d/g, (d) => AR[+d]);
const u = (n: number) => n * 10.8; // 1cqw of a 1080 px tile: the mockup's unit
const src = (p: string) => (/^(https?:|data:)/.test(p) ? p : staticFile(p));
// One grade for every photograph, so the grid reads as one shoot (theme §2: grade by measurement).
const GRADE = "contrast(1.07) saturate(0.78) brightness(0.9)";
const GROUND = { bone: C.bone, paper: C.paper, ink: C.ink, graphite: C.graphite, red: C.red };

const Hatch: React.FC = () => <AbsoluteFill style={{ background: "repeating-linear-gradient(115deg,rgba(255,255,255,.035) 0 1px,transparent 1px 26px)" }} />;
const Cut: React.FC<{ center?: boolean }> = ({ center }) => <div style={{ width: u(17), height: u(1.5), background: C.red, clipPath: "polygon(0 0,100% 0,100% 100%,7% 100%)", marginTop: u(4), flex: "none", alignSelf: center ? "center" : "flex-start" }} />;
const Mark: React.FC<{ tone: "white" | "ink" | "red" | "bone"; size?: number }> = ({ tone, size = 6.5 }) => <Img src={staticFile(`theme/marks/${tone}.png`)} style={{ width: u(size), height: u(size), objectFit: "contain", flex: "none" }} />;
const Head: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 9.6, color, style }) => (
  <p style={{ margin: 0, fontFamily: ALEX, fontWeight: 700, fontSize: u(size), lineHeight: 1.25, color, textWrap: "balance", direction: "rtl", ...style }}>{children}</p>
);
const Label: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color, style }) => (
  <span style={{ fontFamily: ALEX, fontWeight: 500, fontSize: u(3.6), lineHeight: 1.45, opacity: 0.82, color, direction: "rtl", ...style }}>{children}</span>
);

const Bars: React.FC<{ n?: number }> = ({ n = 2 }) => (
  <span style={{ display: "flex", alignItems: "flex-end", gap: u(0.5), height: u(3.4) }}>
    {[45, 75, 100].map((h, i) => <i key={i} style={{ width: u(1.2), height: `${h}%`, background: "currentColor", borderRadius: u(0.3), opacity: i < n ? 1 : 0.4 }} />)}
  </span>
);
const PinView: React.FC<{ p: Pin; H: number }> = ({ p, H }) => {
  const pos: React.CSSProperties = { position: "absolute", left: `${p.x}%`, top: (p.y / 100) * H, zIndex: 3 };
  if (p.kind === "me") return <span style={{ ...pos, width: u(3.6), height: u(3.6), borderRadius: "50%", background: "#2f6fe4", outline: `${u(0.8)}px solid #fff`, boxShadow: `0 0 0 ${u(5)}px rgba(47,111,228,.22)`, transform: "translate(-50%,-50%)" }} />;
  if (p.kind === "gym")
    return (
      <span style={{ ...pos, transform: "translate(-50%,-50%)", width: u(10), height: u(10), borderRadius: u(2.4), background: "#1d1d1f", color: "#fff", display: "grid", placeItems: "center", fontFamily: "system-ui", fontWeight: 700, fontSize: u(5), outline: `${u(0.7)}px solid #e9e8e3`, overflow: "hidden" }}>
        {p.letter}
        <span style={{ position: "absolute", right: 0, bottom: 0, borderStyle: "solid", borderWidth: u(1.4), borderColor: `transparent ${C.red} ${C.red} transparent` }} />
      </span>
    );
  const bg = p.kind === "live" ? "#C8102E" : p.kind === "later" ? "#F7F6F2" : "#121213";
  const fg = p.kind === "later" ? C.ink : "#fff";
  return (
    <span style={{ ...pos, transform: "translate(-50%,-100%)", display: "flex", alignItems: "center", gap: u(1.4), padding: `${u(1.8)}px ${u(3.2)}px`, borderRadius: 99, fontFamily: `${ALEX}, system-ui`, fontWeight: 700, fontSize: u(4.4), lineHeight: 1, whiteSpace: "nowrap", background: bg, color: fg, direction: "rtl", boxShadow: `0 ${u(1.5)}px ${u(3)}px rgba(0,0,0,.35)`, outline: p.kind === "live" ? `${u(1.4)}px solid rgba(200,16,46,.3)` : p.kind === "later" ? `${u(0.6)}px solid ${C.ink}` : undefined }}>
      {p.kind === "live" ? <span style={{ width: u(1.8), height: u(1.8), borderRadius: "50%", background: "#fff" }} /> : null}
      {p.kind === "time" ? <Bars n={p.bars ?? 2} /> : null}
      {p.text}
      <span style={{ position: "absolute", left: "50%", bottom: -u(1.3), transform: "translateX(-50%)", borderStyle: "solid", borderWidth: `${u(1.5)}px ${u(1.5)}px 0`, borderColor: `${p.kind === "later" ? C.ink : bg} transparent transparent` }} />
    </span>
  );
};
const Pins: React.FC<{ pins?: Pin[]; H: number }> = ({ pins, H }) => <>{(pins ?? []).slice(0, 5).map((p, i) => <PinView key={i} p={p} H={H} />)}</>;

const Photo: React.FC<{ photo: string; scrim?: boolean }> = ({ photo, scrim = true }) => (
  <>
    <Img src={src(photo)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: GRADE }} />
    {scrim ? <AbsoluteFill style={{ background: "linear-gradient(rgba(13,13,14,.62),transparent 34%,transparent 62%,rgba(13,13,14,.7))" }} /> : null}
  </>
);

// A city drawn as streets, the ground of a map Story: no tile server, no place you could name.
const CityMap: React.FC<{ H: number; seed?: number }> = ({ H, seed = 7 }) => {
  let s = seed;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const roads: string[] = [];
  for (let i = 0; i < 26; i++) {
    const vertical = i % 2 === 0, a = r() * (vertical ? THEME_W : H), tilt = (r() - 0.5) * 260;
    roads.push(vertical ? `M${a} -20 C ${a + tilt} ${H * 0.35}, ${a - tilt} ${H * 0.65}, ${a + tilt / 2} ${H + 20}` : `M-20 ${a} C ${THEME_W * 0.35} ${a + tilt}, ${THEME_W * 0.65} ${a - tilt}, ${THEME_W + 20} ${a + tilt / 2}`);
  }
  return (
    <AbsoluteFill style={{ background: "#121314" }}>
      <svg width={THEME_W} height={H} style={{ position: "absolute", inset: 0 }}>
        {roads.map((d, i) => <path key={i} d={d} stroke={i % 5 === 0 ? "#2c2e31" : "#1f2123"} strokeWidth={i % 5 === 0 ? 16 : 6} fill="none" strokeLinecap="round" />)}
        <path d={`M-20 ${H * 0.58} C ${THEME_W * 0.3} ${H * 0.5}, ${THEME_W * 0.7} ${H * 0.7}, ${THEME_W + 20} ${H * 0.62}`} stroke="#16242b" strokeWidth={70} fill="none" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 30%, rgba(13,13,14,.85) 100%)" }} />
    </AbsoluteFill>
  );
};

const Inner: React.FC<{ children: React.ReactNode; story: boolean; style?: React.CSSProperties }> = ({ children, story, style }) => (
  <div style={{ position: "absolute", top: story ? u(22) : u(9), left: u(8), right: u(8), bottom: story ? u(30) : u(8), zIndex: 4, display: "flex", flexDirection: "column", direction: "rtl", ...style }}>{children}</div>
);

const DISC: Record<string, string> = { boxing: "ملاكمة", "muay thai": "مواي تاي", kickboxing: "كيك بوكسينغ", bjj: "جيو جيتسو", mma: "MMA", wrestling: "مصارعة", judo: "جودو", karate: "كاراتيه", taekwondo: "تايكوندو", sanda: "ساندا", grappling: "جرابلينغ" };
const INT: Record<string, string> = { light: "خفيف", medium: "متوسط", moderate: "متوسط", hard: "قوي" };
const COUNTRY: Record<string, string> = { jordan: "الأردن", "saudi arabia": "السعودية", egypt: "مصر", morocco: "المغرب", algeria: "الجزائر", tunisia: "تونس", iraq: "العراق", "türkiye": "تركيا", turkey: "تركيا", "united arab emirates": "الإمارات", uae: "الإمارات", kuwait: "الكويت", qatar: "قطر", bahrain: "البحرين", oman: "عُمان", lebanon: "لبنان", syria: "سوريا", palestine: "فلسطين", libya: "ليبيا", sudan: "السودان", yemen: "اليمن" };
const tr = (m: Record<string, string>, v?: string) => (v ? m[v.toLowerCase()] ?? v : "");

export const SparrTheme: React.FC<ThemeProps> = ({ tile: t, format }) => {
  const story = format === "story";
  const H = story ? STORY_H : FEED_H;

  if (t.layout === "photo") {
    const top = (t.at ?? "top") === "top";
    return (
      <AbsoluteFill style={{ background: C.graphite, color: C.bone }}>
        <Photo photo={t.photo} />
        <Pins pins={t.pins} H={H} />
        {t.chip ? <span style={{ position: "absolute", zIndex: 3, left: `${t.chip.x}%`, top: (t.chip.y / 100) * H, display: "flex", alignItems: "center", gap: u(2), background: t.chip.tone === "red" ? "#C8102E" : "#F7F6F2", color: t.chip.tone === "red" ? "#fff" : C.ink, borderRadius: 99, padding: `${u(2.2)}px ${u(4)}px`, fontFamily: ALEX, fontWeight: 600, fontSize: u(4), whiteSpace: "nowrap", direction: "rtl", boxShadow: `0 ${u(2)}px ${u(5)}px rgba(0,0,0,.35)` }}>{t.chip.ok ? <span style={{ width: u(5.4), height: u(5.4), borderRadius: "50%", background: "#1f7a3a", display: "grid", placeItems: "center", color: "#fff", fontSize: u(3.4) }}>✓</span> : null}{t.chip.text}</span> : null}
        {t.card ? (
          <div style={{ position: "absolute", zIndex: 3, left: u(8), right: u(8), bottom: story ? u(34) : u(8), background: "#F7F6F2", color: C.ink, borderRadius: u(4), padding: `${u(4.5)}px ${u(5)}px`, fontFamily: ALEX, fontWeight: 500, fontSize: u(3.6), lineHeight: 1.35, direction: "rtl", boxShadow: `0 ${u(3)}px ${u(8)}px rgba(0,0,0,.4)` }}>
            <b style={{ display: "block", fontWeight: 700, fontSize: u(5.6), lineHeight: 1.2 }}>{t.card.title}</b>
            {t.card.line}
            <div style={{ marginTop: u(3), background: "#C8102E", color: "#fff", borderRadius: 99, textAlign: "center", padding: u(2.4), fontWeight: 700, fontSize: u(4) }}>{t.card.cta}</div>
          </div>
        ) : null}
        {t.headline ? (
          <Inner story={story} style={{ justifyContent: top ? "flex-start" : "flex-end" }}>
            <Head color="#fff">{t.headline}</Head>
            {t.label ? <Label color="#fff" style={{ marginTop: u(3) }}>{t.label}</Label> : null}
          </Inner>
        ) : null}
      </AbsoluteFill>
    );
  }

  if (t.layout === "screen" || t.layout === "steps") {
    const ground = GROUND[t.ground ?? "bone"];
    const frame = t.layout === "steps" ? "device" : t.frame ?? "card";
    return (
      <AbsoluteFill style={{ background: ground, color: C.ink, overflow: "hidden" }}>
        <Inner story={story}>
          {t.layout === "steps" ? <span style={{ fontFamily: ALEX, fontWeight: 700, fontSize: u(14), lineHeight: 1, color: C.red, marginBottom: u(3) }}>{ar(t.step)}</span> : null}
          <Head size={t.layout === "steps" ? 8.4 : 9.6}>{t.headline}</Head>
          <Cut />
          {t.label ? <Label style={{ marginTop: u(3) }}>{t.label}</Label> : null}
        </Inner>
        {frame === "device" ? (
          <div style={{ position: "absolute", left: "50%", ...(story ? { top: u(72) } : { bottom: -u(40) }), width: u(story ? 62 : 60), transform: "translateX(-50%)", border: `${u(1.7)}px solid #0b0b0c`, borderRadius: u(8), overflow: "hidden", boxShadow: `0 ${u(5)}px ${u(9)}px -${u(3)}px rgba(0,0,0,.35)`, background: "#0b0b0c", zIndex: 1 }}>
            <Img src={src(t.screen)} style={{ display: "block", width: "100%" }} />
          </div>
        ) : frame === "full" ? (
          <Img src={src(t.screen)} style={{ position: "absolute", left: 0, right: 0, bottom: 0, width: "100%", height: "70%", objectFit: "cover", objectPosition: "top" }} />
        ) : (
          <div style={{ position: "absolute", left: u(8), right: u(8), top: story ? u(78) : u(62), borderRadius: u(3.4), overflow: "hidden", boxShadow: `0 ${u(3)}px ${u(8)}px -${u(2)}px rgba(0,0,0,.28)`, zIndex: 1 }}>
            <Img src={src(t.screen)} style={{ display: "block", width: "100%" }} />
          </div>
        )}
      </AbsoluteFill>
    );
  }

  if (t.layout === "statement") {
    return (
      <AbsoluteFill style={{ background: GROUND[t.ground ?? "ink"], color: C.bone }}>
        <Hatch />
        <Inner story={story}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <Label>{t.label ?? "sparr.world"}</Label>
            <Mark tone="white" />
          </div>
          <Head size={story ? 11 : 10} style={{ marginTop: "auto" }}>{t.headline}</Head>
          <Cut />
        </Inner>
      </AbsoluteFill>
    );
  }

  if (t.layout === "proof") {
    return (
      <AbsoluteFill style={{ background: C.paper, color: C.ink }}>
        <Inner story={story}>
          <Label>{t.date}</Label>
          <div style={{ marginTop: "auto" }}>
            <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: u(30), lineHeight: 1, direction: "rtl" }}>{ar(t.number)}</div>
            <Head size={7}>{t.headline}</Head>
            <Cut />
          </div>
          <div style={{ marginTop: u(6), display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <Label>{t.label ?? "على Sparr"}</Label>
            <Mark tone="red" />
          </div>
        </Inner>
      </AbsoluteFill>
    );
  }

  if (t.layout === "marker") {
    return (
      <AbsoluteFill style={{ background: C.red, alignItems: "center", justifyContent: "center" }}>
        <Mark tone="ink" size={44} />
        {t.label ? <span style={{ position: "absolute", bottom: story ? u(36) : u(9), fontFamily: "monospace", fontSize: u(2.9), letterSpacing: "0.14em", textTransform: "uppercase", color: C.ink }}>{t.label}</span> : null}
      </AbsoluteFill>
    );
  }

  if (t.layout === "tonight") {
    const rows = t.sessions.slice(0, 6);
    return (
      <AbsoluteFill style={{ color: C.bone }}>
        <CityMap H={H} />
        <PinView H={H} p={{ kind: "me", x: 30, y: 38 }} />
        <Inner story>
          <Head size={11} color="#fff">{t.title}</Head>
          {t.sub ? <Label color="#fff" style={{ marginTop: u(2) }}>{ar(t.sub)}</Label> : null}
        </Inner>
        <div style={{ position: "absolute", left: u(6), right: u(6), bottom: u(32), zIndex: 5, display: "flex", flexDirection: "column", gap: u(1.6), direction: "rtl" }}>
          {rows.slice(0, 4).map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: u(2.4), whiteSpace: "nowrap", background: "rgba(247,246,242,.96)", color: C.ink, borderRadius: u(3), padding: `${u(2.6)}px ${u(4)}px`, fontFamily: ALEX, boxShadow: `0 ${u(1.5)}px ${u(4)}px rgba(0,0,0,.35)` }}>
              <b style={{ fontWeight: 700, fontSize: u(5), fontFamily: `${ALEX}, system-ui`, direction: "ltr", minWidth: u(14) }}>{s.time}</b>
              <span style={{ fontWeight: 700, fontSize: u(4.2) }}>{tr(DISC, s.discipline)}</span>
              {s.intensity ? <span style={{ fontWeight: 500, fontSize: u(3.6), opacity: 0.7 }}>· {tr(INT, s.intensity)}</span> : null}
              <span style={{ marginInlineStart: "auto", fontWeight: 500, fontSize: u(3.4), opacity: 0.75 }}>{tr(COUNTRY, s.country)}</span>
              {s.left != null ? <span style={{ fontWeight: 700, fontSize: u(3.4), color: s.left <= 3 ? C.red : C.ink, opacity: s.left <= 3 ? 1 : 0.55 }}>بقي {ar(s.left)}</span> : null}
            </div>
          ))}
          {t.ask ? <div style={{ marginTop: u(2), textAlign: "center", fontFamily: ALEX, fontWeight: 700, fontSize: u(4.6), color: "#fff" }}>{t.ask}</div> : null}
        </div>
      </AbsoluteFill>
    );
  }

  // The game's score to beat (standards/SHADOW.md §6). Figures as the game shows them, so the number he lands on is the one he saw.
  if (t.layout === "score") {
    return (
      <AbsoluteFill style={{ background: C.ink, color: "#fff" }}>
        <Img src={src(t.photo)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: "translateY(-3%) scale(1.07)" }} />
        <AbsoluteFill style={{ background: "linear-gradient(rgba(13,13,14,.82),rgba(13,13,14,.1) 30%,transparent 38%,rgba(13,13,14,.94) 62%)" }} />
        <Inner story={story} style={{ alignItems: "center", textAlign: "center" }}>
          <Head size={8} color="#fff">{t.title}</Head>
          <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ fontFamily: ALEX, fontWeight: 700, fontSize: u(story ? 32 : 26), lineHeight: 0.95, direction: "ltr" }}>{t.number}</div>
            <Head size={10} color="#fff">{t.question}</Head>
            {t.address ? <span style={{ marginTop: u(5), background: "#F7F6F2", color: C.ink, borderRadius: 99, padding: `${u(2.6)}px ${u(6)}px`, fontFamily: ALEX, fontWeight: 700, fontSize: u(5.4), lineHeight: 1.2, direction: "ltr" }}>{t.address}</span> : null}
            {t.sub ? <Label color="#fff" style={{ marginTop: u(2.4) }}>{t.sub}</Label> : null}
            <Head size={5} color="#fff" style={{ marginTop: u(5) }}>{t.ask}</Head>
          </div>
        </Inner>
      </AbsoluteFill>
    );
  }

  if (t.layout === "question") {
    return (
      <AbsoluteFill style={{ background: C.ink, color: C.bone }}>
        {t.photo ? <Photo photo={t.photo} /> : <><CityMap H={H} seed={13} /><Hatch /></>}
        <Pins pins={t.pins} H={H} />
        <Inner story={story}>
          {t.kicker ? <Label color="#fff" style={{ marginBottom: u(2) }}>{t.kicker}</Label> : null}
          {t.lead ? <Head size={6} color="#fff" style={{ marginBottom: u(2) }}>{t.lead}</Head> : null}
          <Head size={11} color="#fff">{t.question}</Head>
          <Cut />
        </Inner>
        <div style={{ position: "absolute", left: u(10), right: u(10), bottom: story ? u(36) : u(10), zIndex: 5, direction: "rtl" }}>
          {t.options ? (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: u(2.4) }}>
              {t.options.map((o, i) => (
                <div key={i} style={{ background: i === 0 ? "#F7F6F2" : C.red, color: i === 0 ? C.ink : "#fff", borderRadius: u(3.4), padding: `${u(5)}px ${u(3)}px`, textAlign: "center", fontFamily: ALEX, fontWeight: 700, fontSize: u(5.4), lineHeight: 1.2 }}>
                  <div style={{ fontSize: u(9), lineHeight: 1, marginBottom: u(1.6) }}>{ar(i + 1)}</div>{o}
                </div>
              ))}
            </div>
          ) : null}
          <div style={{ marginTop: u(4), textAlign: "center", fontFamily: ALEX, fontWeight: 700, fontSize: u(4.6), color: "#fff" }}>{t.ask}</div>
        </div>
      </AbsoluteFill>
    );
  }
  return <AbsoluteFill style={{ background: C.ink }} />;
};
