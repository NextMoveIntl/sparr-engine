import React from "react";
import { AbsoluteFill, Easing, Img, staticFile, useCurrentFrame } from "remotion";
import { C } from "../SparrPartnerReel/tokens";
import { Grain } from "../SparrStory/Grain";
import * as T from "./timeline";
import { HOST, K, MAP, SESSION, SOUND, isBone, sceneAt } from "./timeline";
import {
  Box,
  BrandPlate,
  Captions,
  CoverTitle,
  EndCard,
  Footage,
  HostGlow,
  Inset,
  JoinStack,
  PLATE,
  Page,
  Ping,
  Radius,
  Seekers,
  Split,
  Tap,
  World,
  WordmarkHit,
  YouDot,
  YourChip,
  ease,
  viewAt,
  win,
  type Proj,
  type View,
} from "./ui";

export const DURATION = T.DURATION;

/** a button press: the plate dips for a few frames */
const press = (t: number, at: number) => win(t, at, at + 0.05, at + 0.1, at + 0.22);
const inOut = Easing.inOut(Easing.cubic);

/* -------------------------------------------------------- the camera keys -- */
const DOT_PUSH: View[] = [
  { t: K.what, cx: MAP.dot[0], cy: MAP.dot[1], z: 3.2 },
  { t: K.what + 0.3, cx: MAP.dot[0], cy: MAP.dot[1] - 0.04, z: 1.0, dur: 1.85, e: inOut },
];
const MAP1: View[] = [
  { t: K.open, cx: MAP.dot[0], cy: MAP.dot[1] - 0.04, z: 1.0 },
  { t: K.open + 0.01, cx: MAP.dot[0], cy: MAP.dot[1] - 0.04, z: 1.04, dur: K.want - K.open, e: Easing.linear },
];
const CHIP: View[] = [{ t: K.want, cx: MAP.live[0] + 0.05, cy: MAP.live[1], z: 1.9 }];
const SESS: View[] = [
  { t: K.find, cx: 0.66, cy: 0.33, z: 1.55 },
  { t: K.join - 0.12, cx: 0.5, cy: SESSION.join[1] - 0.06, z: 1.55, dur: 0.22 },
];
const CHECK: View[] = [
  { t: K.joined, cx: 0.5, cy: 0.63, z: 1.25 },
  { t: K.joined + 0.01, cx: 0.5, cy: 0.63, z: 1.3, dur: 0.8, e: Easing.linear },
];
const HOSTV: View[] = [
  { t: K.make, cx: 0.5, cy: 0.5, z: 1 },
  { t: K.sport, cx: 0.6, cy: HOST.what[1], z: 1.65 },
  { t: K.time, cx: 0.6, cy: HOST.when[1], z: 1.65 },
  { t: K.place, cx: 0.6, cy: HOST.where[1], z: 1.65 },
  { t: K.intensity, cx: HOST.bars[0] + 0.08, cy: HOST.bars[1], z: 2.1 },
  { t: K.publish - 0.42, cx: 0.5, cy: HOST.publish[1] - 0.03, z: 1.45, dur: 0.3 },
];
const PUB: View[] = [
  { t: K.publish, cx: 0.5, cy: 0.2, z: 1.35 },
  { t: K.publish + 0.55, cx: 0.5, cy: 0.42, z: 1.15, dur: 0.5, e: inOut },
];
const MAP2: View[] = [
  { t: K.rest, cx: MAP.dot[0], cy: MAP.dot[1] - 0.02, z: 1.2 },
  { t: K.rest + 0.01, cx: MAP.dot[0], cy: MAP.dot[1] - 0.02, z: 1.24, dur: K.so - K.rest, e: Easing.linear },
];
const MAP3: View[] = [
  { t: K.if, cx: 0.5, cy: 0.5, z: 1.0 },
  { t: K.if + 0.1, cx: MAP.dot[0], cy: MAP.dot[1], z: 1.9, dur: K.youKnow - K.if, e: inOut },
];

/* ------------------------------------------------ the empty map, from real pixels -- */
/**
 * «ما لقيت حدا؟» — the map with every pin removed. No capture of an empty Sparr 3 map
 * exists, so it is assembled from the shipped pixels: the clean map behind the check-in
 * sheet (ar_20) fills the plate, and the search bar, the chip row, the «استضف» button and
 * the tab bar are cut from the map capture (ar_08) and laid back at their own places.
 * Only the blue dot is drawn.
 */
const Cut: React.FC<{ x0: number; y0: number; x1: number; y1: number; sat: number; mask?: string }> = ({ x0, y0, x1, y1, sat, mask }) => (
  <div style={{ position: "absolute", left: x0 * PLATE.w, top: y0 * PLATE.h, width: (x1 - x0) * PLATE.w, height: (y1 - y0) * PLATE.h, overflow: "hidden", WebkitMaskImage: mask, maskImage: mask }}>
    <Img src={staticFile("reel-remember/ui/ar_08-map.jpg")} style={{ position: "absolute", left: -x0 * PLATE.w, top: -y0 * PLATE.h, width: PLATE.w, height: PLATE.h, maxWidth: "none", filter: `saturate(${sat})` }} />
  </div>
);
const EmptyMap: React.FC<{ t: number; sat: number; pressK: number; children?: (P: Proj) => React.ReactNode }> = ({ t, sat, pressK, children }) => {
  const P: Proj = (fx, fy) => [PLATE.left + fx * PLATE.w, PLATE.top + fy * PLATE.h];
  const [dx, dy] = P(MAP.dot[0], MAP.dot[1]);
  const pulse = ((t - K.noOne) % 1.3) / 1.3;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: PLATE.left,
          top: PLATE.top,
          width: PLATE.w,
          height: PLATE.h,
          borderRadius: 38,
          overflow: "hidden",
          boxShadow: `0 34px 74px ${C.ia(0.3)}, 0 4px 14px ${C.ia(0.18)}`,
          border: `1px solid ${C.ia(0.1)}`,
          background: "#ECEBE7",
          transform: `scale(${1 - pressK * 0.012})`,
        }}
      >
        {/* the clean map behind ar_20's sheet: source rows 0.045..0.44, scaled to fill */}
        <div style={{ position: "absolute", left: 0, top: 0, width: PLATE.w, height: PLATE.h, overflow: "hidden" }}>
          <Img src={staticFile("reel-remember/ui/ar_20-checked-in.jpg")} style={{ position: "absolute", left: -PLATE.w * 0.6, top: -PLATE.h * 2.3 * 0.045, width: PLATE.w * 2.3, height: PLATE.h * 2.3, maxWidth: "none", filter: `saturate(${sat})` }} />
        </div>
        <Cut x0={0} y0={0} x1={1} y1={0.175} sat={sat} mask="linear-gradient(to bottom, black 78%, transparent 100%)" />
        <Cut x0={0.052} y0={0.192} x1={0.163} y1={0.249} sat={sat} />
        <Cut x0={0.052} y0={0.252} x1={0.163} y1={0.309} sat={sat} />
        <Cut x0={0.045} y0={0.762} x1={0.375} y1={0.83} sat={sat} mask="radial-gradient(ellipse 50% 50% at 50% 50%, black 70%, transparent 100%)" />
        <Cut x0={0} y0={0.885} x1={1} y1={1} sat={sat} mask="linear-gradient(to top, black 85%, transparent 100%)" />
        {/* the dot */}
        <div style={{ position: "absolute", left: MAP.dot[0] * PLATE.w - 42, top: MAP.dot[1] * PLATE.h - 42, width: 84, height: 84, borderRadius: 999, background: "rgba(43,99,232,0.18)" }} />
        <div style={{ position: "absolute", left: MAP.dot[0] * PLATE.w - 42, top: MAP.dot[1] * PLATE.h - 42, width: 84, height: 84, borderRadius: 999, border: "2px solid rgba(43,99,232,0.45)", transform: `scale(${0.5 + pulse})`, opacity: 1 - pulse }} />
        <div style={{ position: "absolute", left: MAP.dot[0] * PLATE.w - 15, top: MAP.dot[1] * PLATE.h - 15, width: 30, height: 30, borderRadius: 999, background: "#2B63E8", border: "3px solid #fff", boxShadow: "0 2px 8px rgba(0,0,0,0.35)" }} />
      </div>
      {children ? children(P) : null}
      <span style={{ display: "none" }}>{dx + dy}</span>
    </>
  );
};

/* ---------------------------------------------------------------- scenes -- */

const Scene: React.FC<{ t: number }> = ({ t }) => {
  const { id, t0, t1 } = sceneAt(t);
  switch (id) {
    case "inset":
      return <Inset t={t} />;
    case "brand1":
      return <BrandPlate t={t} t0={t0} t1={t1} />;
    case "world":
      return (
        <AbsoluteFill style={{ backgroundColor: C.ink }}>
          <World t={t} corner={false} />
          <YouDot t={t} />
        </AbsoluteFill>
      );
    case "dotPush":
      return <Page src="ar_08-map.jpg" view={viewAt(DOT_PUSH, t)} />;
    case "map1": {
      const v = viewAt(MAP1, t);
      return (
        <Page src="ar_08-map.jpg" view={v}>
          {(P, z) => (
            <>
              {MAP.hubs.map((h, i) => (
                <Ping key={`h${i}`} p={P(h[0], h[1])} t={t} at={K.players2 + i * 0.08} r={44 * z} />
              ))}
              <Ping p={P(MAP.chips[6][0], MAP.chips[6][1])} t={t} at={K.players2 + 0.16} r={44 * z} />
              {MAP.chips.slice(0, 6).map((c, i) => (
                <Ping key={`c${i}`} p={P(c[0], c[1])} t={t} at={K.activities + i * 0.07} r={60 * z} color={C.ink} />
              ))}
              <Radius p={P(MAP.dot[0], MAP.dot[1])} t={t} at={K.around} r={330 * z} />
            </>
          )}
        </Page>
      );
    }
    case "chipPush": {
      const v = viewAt(CHIP, t);
      return (
        <Page src="ar_08-map.jpg" view={v}>
          {(P, z) => <Box p={P(MAP.live[0], MAP.live[1])} w={200 * z} h={74 * z} t={t} at={K.want + 0.12} hold={1.0} />}
        </Page>
      );
    }
    case "session": {
      const v = viewAt(SESS, t);
      return (
        <Page src="ar_11-session.jpg" view={v} press={press(t, K.join + 0.08)}>
          {(P, z) => (
            <>
              <Box p={P(0.725, 0.26)} w={300 * z} h={64 * z} t={t} at={K.find + 0.1} hold={0.45} />
              <Tap p={P(SESSION.join[0], SESSION.join[1])} t={t} at={K.join + 0.08} />
            </>
          )}
        </Page>
      );
    }
    case "checked":
      return <Page src="ar_20-checked-in.jpg" view={viewAt(CHECK, t)} />;
    case "empty":
      return (
        <AbsoluteFill style={{ backgroundColor: C.bone }}>
          <EmptyMap t={t} sat={0.55} pressK={0}>
            {(P) => <HostGlow P={P} z={1} t={t} />}
          </EmptyMap>
        </AbsoluteFill>
      );
    case "host": {
      const slide = ease(t, K.make + 0.14, K.make + 0.56, 1, 0, Easing.out(Easing.cubic));
      const v = viewAt(HOSTV, t);
      const sat = ease(t, K.make, K.make + 0.3, 0.55, 1);
      return (
        <AbsoluteFill style={{ backgroundColor: C.bone }}>
          <EmptyMap t={t} sat={sat} pressK={press(t, K.make + 0.06)}>
            {(P) => <Tap p={P(MAP.host[0], MAP.host[1])} t={t} at={K.make + 0.06} />}
          </EmptyMap>
          <Page src="ar_13-host.png" view={v} slide={slide} press={press(t, K.publish - 0.1)} bg="transparent">
            {(P, z) => (
              <>
                <Box p={P(0.615, HOST.what[1] + 0.005)} w={240 * z} h={62 * z} t={t} at={K.sport + 0.05} hold={0.75} />
                <Box p={P(0.6, HOST.when[1] + 0.008)} w={320 * z} h={60 * z} t={t} at={K.time + 0.05} hold={0.3} />
                <Box p={P(0.64, HOST.where[1] - 0.004)} w={230 * z} h={60 * z} t={t} at={K.place + 0.05} hold={0.35} />
                <Box p={P(HOST.bars[0], HOST.bars[1] + 0.002)} w={120 * z} h={54 * z} t={t} at={K.intensity + 0.05} hold={0.8} />
                <Tap p={P(HOST.publish[0], HOST.publish[1])} t={t} at={K.publish - 0.1} />
              </>
            )}
          </Page>
        </AbsoluteFill>
      );
    }
    case "published":
      return (
        <Page src="ar_17-host-invite.jpg" view={viewAt(PUB, t)}>
          {(P, z) => <Ping p={P(0.9, 0.156)} t={t} at={K.publish + 0.3} r={50 * z} color="#1E6B3A" />}
        </Page>
      );
    case "map2": {
      const v = viewAt(MAP2, t);
      return (
        <Page src="ar_08-map.jpg" view={v}>
          {(P, z) => (
            <>
              <YourChip P={P} z={z} t={t} />
              <Seekers P={P} t={t} />
              <JoinStack t={t} />
            </>
          )}
        </Page>
      );
    }
    case "pair":
      return <Footage src="01_pair" t0={t0} t={t} drift={[1, 1.06]} len={t1 - t0} />;
    case "split":
      return <Split t={t} />;
    case "collapse":
      return (
        <>
          <Footage src="01b_pair" t0={t0} t={t} drift={[1.0, 1.05]} len={t1 - t0} startFrom={12} />
          <Split t={t} />
        </>
      );
    case "map3": {
      const v = viewAt(MAP3, t);
      return (
        <Page src="ar_08-map.jpg" view={v}>
          {(P, z) => (
            <>
              {MAP.chips.map((c, i) => {
                const at = K.if + 0.2 + i * 0.42;
                return <Ping key={i} p={P(c[0], c[1])} t={t} at={at} r={48 * z} color={i % 2 ? C.ink : C.red} />;
              })}
              <Radius p={P(MAP.dot[0], MAP.dot[1])} t={t} at={K.youKnow} r={200 * z} />
            </>
          )}
        </Page>
      );
    }
    case "end":
      return <EndCard t={t} />;
  }
};

export const SparrRememberScene: React.FC<{ t: number; cover?: boolean }> = ({ t, cover = false }) => {
  const { id } = sceneAt(t);
  const bone = isBone(id);
  const planted = t >= SOUND.sweep + 0.5 && t < K.sparr4 && id !== "world";
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      {cover ? (
        <>
          <Split t={K.minutes + 0.3} cover />
          <CoverTitle />
        </>
      ) : (
        <>
          <Scene t={t} />
          {planted ? <World t={t} corner /> : null}
          <Captions t={t} bone={bone} corner={planted} />
          <WordmarkHit t={t} at={K.sparr3} out={K.if - 0.08} />
          {!bone ? <Grain /> : null}
        </>
      )}
    </AbsoluteFill>
  );
};

export const SparrRememberReel: React.FC = () => {
  const frame = useCurrentFrame();
  return <SparrRememberScene t={frame / T.FPS} />;
};

export const SparrRememberCover: React.FC = () => <SparrRememberScene t={0} cover />;
