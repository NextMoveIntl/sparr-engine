import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { ALEX, C, mono } from "../SparrPartnerReel/tokens";
import { Grain } from "../SparrHowReel/Grain";
import { SCENES, WIPE, V3_REEL_DURATION, type Scene } from "./edl";

export { V3_REEL_DURATION };

const W = 1080;
const H = 1920;
const SLANT = 0.12; // the wipe edge leans like the logomark's slash
const PLATE_W = 640;
const PLATE_H = 1385;
const PLATE_TOP = 500;
const digits = ["٠", "١", "٢", "٣", "٤", "٥"];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const WIPE_EASE = Easing.bezier(0.7, 0, 0.2, 1);

/** [word] markup -> red span. */
const Marked: React.FC<{ text: string; ink: string }> = ({ text, ink }) => (
  <>
    {text.split(/(\[[^\]]+\])/).map((part, i) =>
      part.startsWith("[") ? (
        <span key={i} style={{ color: C.red }}>
          {part.slice(1, -1)}
        </span>
      ) : (
        <span key={i} style={{ color: ink }}>
          {part}
        </span>
      ),
    )}
  </>
);

const Ground: React.FC<{ g: Scene["ground"] }> = ({ g }) => {
  if (g === "graphite") {
    return (
      <AbsoluteFill style={{ backgroundColor: C.graphite }}>
        <AbsoluteFill
          style={{
            backgroundImage: `repeating-linear-gradient(115deg, ${C.ba(0.035)} 0px, ${C.ba(0.035)} 1px, transparent 1px, transparent 13px)`,
          }}
        />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: g === "ink" ? C.ink : C.bone }}>
      {g === "ink" ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 70% 40% at 50% 62%, ${C.ba(0.07)} 0%, transparent 70%)`,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

const Plate: React.FC<{
  scene: Scene;
  f: number;
  wipe: number;
  p: number;
}> = ({ scene, f, wipe, p }) => {
  // one linear push for the whole scene, plus the settle that rides the wipe
  const push = interpolate(f, [0, scene.len + wipe], [1, 1.035], clamp);
  const slide = (1 - p) * 70;
  const dark = scene.ground === "ink";
  const chipIn = interpolate(f, [wipe + 4, wipe + 14], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: (W - PLATE_W) / 2,
        top: PLATE_TOP,
        width: PLATE_W,
        height: PLATE_H,
        transform: `translateX(${slide}px) scale(${push})`,
        transformOrigin: "50% 30%",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 58,
          overflow: "hidden",
          boxShadow: dark
            ? `0 0 0 1.5px ${C.ba(0.26)}, 0 50px 110px ${C.ia(0.7)}`
            : `0 0 0 1px ${C.ia(0.1)}, 0 44px 90px ${C.ia(0.28)}`,
          background: dark ? C.graphite : C.paper,
        }}
      >
        <Img
          src={staticFile(scene.screen!)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 0%",
          }}
        />
      </div>
      {scene.chip ? (
        <div
          style={{
            position: "absolute",
            top: -26,
            right: 34,
            opacity: chipIn,
            transform: `translateY(${(1 - chipIn) * 10}px)`,
            fontFamily: ALEX,
            fontWeight: 700,
            fontSize: 34,
            lineHeight: 1,
            padding: "14px 30px 16px",
            borderRadius: 999,
            color: scene.chip === "قبل" ? C.bone : C.paper,
            background: scene.chip === "قبل" ? C.slate : C.red,
            boxShadow: `0 10px 30px ${C.ia(0.3)}`,
            direction: "rtl",
          }}
        >
          {scene.chip}
        </div>
      ) : null}
    </div>
  );
};

const Headline: React.FC<{ scene: Scene; f: number; wipe: number }> = ({
  scene,
  f,
  wipe,
}) => {
  const ink = scene.ground === "ink" ? C.bone : C.ink;
  const t0 = scene.id === "before" ? -22 : Math.round(wipe * 0.55);
  const size = scene.size ?? 80;
  const lines = scene.lines ?? [];
  const hasRow = scene.num !== undefined || scene.kicker !== undefined;

  const rule = interpolate(f, [t0 + 8, t0 + 26], [0, 120], clamp);
  const rowIn = interpolate(f, [t0, t0 + 10], [0, 1], clamp);

  return (
    <div
      style={{
        position: "absolute",
        top: hasRow ? 188 : 190,
        right: 96,
        left: 96,
        direction: "rtl",
        textAlign: "right",
      }}
    >
      {scene.num !== undefined ? (
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 14,
            height: 74,
            opacity: rowIn,
          }}
        >
          <span
            style={{
              fontFamily: ALEX,
              fontWeight: 900,
              fontSize: 64,
              lineHeight: 1,
              color: C.red,
            }}
          >
            {digits[scene.num]}
          </span>
          <span
            style={{
              fontFamily: ALEX,
              fontWeight: 400,
              fontSize: 32,
              color: C.steel,
            }}
          >
            من ٥
          </span>
          <span style={{ flex: 1 }} />
          <span style={{ display: "flex", gap: 8, direction: "rtl" }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <span
                key={n}
                style={{
                  width: 34,
                  height: 5,
                  borderRadius: 3,
                  background: n <= scene.num! ? C.red : C.ia(0.16),
                }}
              />
            ))}
          </span>
        </div>
      ) : null}
      {scene.kicker ? (
        <div
          style={{
            fontFamily: ALEX,
            fontWeight: 400,
            fontSize: 38,
            lineHeight: 1.2,
            color: C.steel,
            height: 70,
            opacity: rowIn,
          }}
        >
          {scene.kicker}
        </div>
      ) : null}
      {lines.map((line, i) => {
        const s = t0 + i * 5;
        const p = interpolate(f, [s, s + 15], [0, 1], {
          ...clamp,
          easing: Easing.out(Easing.cubic),
        });
        const rise = interpolate(f, [s, s + 18], [26, 0], {
          ...clamp,
          easing: Easing.out(Easing.cubic),
        });
        return (
          <div
            key={i}
            style={{
              fontFamily: ALEX,
              fontWeight: 900,
              fontSize: size,
              lineHeight: 1.22,
              letterSpacing: 0,
              whiteSpace: "nowrap",
              transform: `translateY(${rise}px)`,
              clipPath: `inset(-14% 0% -22% ${(1 - p) * 100}%)`,
            }}
          >
            <Marked text={line} ink={ink} />
          </div>
        );
      })}
      <div
        style={{
          marginTop: 20,
          width: rule,
          height: 3,
          backgroundColor: C.red,
          marginRight: 2,
        }}
      />
    </div>
  );
};

const EndBody: React.FC<{ f: number }> = ({ f }) => {
  const a = (s: number, e: number) => interpolate(f, [s, e], [0, 1], clamp);
  const rule = interpolate(f, [26, 46], [0, 210], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: 200,
      }}
    >
      <Img
        src={staticFile("reel-ar/wordmark_white.png")}
        style={{
          width: 430,
          opacity: a(18, 34),
          transform: `translateY(${(1 - a(18, 38)) * 22}px)`,
        }}
      />
      <div
        style={{
          width: rule,
          height: 4,
          backgroundColor: C.red,
          margin: "42px 0 38px",
        }}
      />
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 400,
          fontSize: 40,
          color: C.steel,
          direction: "rtl",
          opacity: a(34, 48),
        }}
      >
        النسخة الجديدة من سبار
      </div>
      <div
        style={{
          fontFamily: ALEX,
          fontWeight: 900,
          fontSize: 88,
          lineHeight: 1.24,
          marginTop: 14,
          color: C.bone,
          direction: "rtl",
          textAlign: "center",
          opacity: a(40, 56),
          transform: `translateY(${(1 - a(40, 60)) * 20}px)`,
        }}
      >
        حدّث التطبيق،
        <br />
        ثم <span style={{ color: C.red }}>افتحه.</span>
      </div>
      <div
        style={{
          display: "flex",
          gap: 26,
          marginTop: 56,
          opacity: a(58, 72),
          alignItems: "center",
        }}
      >
        <Img src={staticFile("app-store-badge.svg")} style={{ height: 74 }} />
        <Img src={staticFile("google-play-badge.svg")} style={{ height: 74 }} />
      </div>
      <div
        style={{
          marginTop: 34,
          fontFamily: mono,
          fontSize: 26,
          letterSpacing: 4,
          color: C.steel,
          opacity: a(66, 80) * 0.8,
        }}
      >
        SPARR.WORLD
      </div>
    </AbsoluteFill>
  );
};

const SceneView: React.FC<{ scene: Scene; index: number }> = ({
  scene,
  index,
}) => {
  const f = useCurrentFrame();
  const wipe = WIPE[index];
  const p =
    index === 0
      ? 1
      : interpolate(f, [0, wipe], [0, 1], { ...clamp, easing: WIPE_EASE });

  // The incoming scene is revealed to the right of a slanted edge that travels
  // right -> left, the direction an Arabic reader's eye travels.
  const base = interpolate(p, [0, 1], [W + SLANT * H, -SLANT * H]);
  const xt = base - (SLANT * H) / 2;
  const xb = base + (SLANT * H) / 2;
  const clip =
    index === 0 || p >= 1
      ? undefined
      : `polygon(${xt}px 0px, ${W + 10}px 0px, ${W + 10}px ${H}px, ${xb}px ${H}px)`;
  const edgeOpacity = index === 0 ? 0 : 1 - interpolate(p, [0.8, 1], [0, 1], clamp);

  return (
    <>
      <AbsoluteFill style={{ clipPath: clip }}>
        <Ground g={scene.ground} />
        {scene.screen ? <Plate scene={scene} f={f} wipe={wipe} p={p} /> : null}
        {scene.lines && scene.screen ? (
          <Headline scene={scene} f={f} wipe={wipe} />
        ) : null}
        {scene.id === "end" ? <EndBody f={f} /> : null}
      </AbsoluteFill>
      {edgeOpacity > 0.01 && p < 1 ? (
        <svg
          width={W}
          height={H}
          style={{ position: "absolute", inset: 0, opacity: edgeOpacity }}
        >
          <line
            x1={xt}
            y1={0}
            x2={xb}
            y2={H}
            stroke={C.red}
            strokeWidth={5}
          />
        </svg>
      ) : null}
    </>
  );
};

export const SparrV3Reel: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    <Audio src={staticFile("reel-v3/mix.wav")} />
    {SCENES.map((scene, i) => {
      const next = SCENES[i + 1];
      // stay underneath until the next scene's wipe has fully covered us
      const dur = scene.len + (next ? WIPE[i + 1] : 0);
      return (
        <Sequence
          key={scene.id}
          from={scene.from}
          durationInFrames={dur}
          layout="none"
        >
          <SceneView scene={scene} index={i} />
        </Sequence>
      );
    })}
    <Grain />
  </AbsoluteFill>
);

/**
 * Cover — the before/after in one still. Everything that matters sits inside the
 * centre 1080x1350 band (y 285-1635) so the 4:5 profile-grid crop keeps it.
 */
export const SparrV3Cover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bone }}>
    <div
      style={{
        position: "absolute",
        top: 318,
        right: 96,
        left: 96,
        direction: "rtl",
        textAlign: "right",
        fontFamily: ALEX,
        fontWeight: 900,
        fontSize: 112,
        lineHeight: 1.2,
        whiteSpace: "nowrap",
      }}
    >
      <div style={{ color: C.ink }}>أعدنا بناء سبار</div>
      <div>
        <Marked text="من [الصفر]." ink={C.ink} />
      </div>
      <div
        style={{ marginTop: 22, width: 150, height: 4, background: C.red }}
      />
    </div>
    {[
      { src: "reel-v3/old_map-ar.jpg", x: 70, y: 842, w: 400, rot: -3, dark: true, chip: "قبل" },
      { src: "reel-v3/ar_08-map.jpg", x: 400, y: 800, w: 520, rot: 2, dark: false, chip: "بعد" },
    ].map((p) => (
      <div
        key={p.src}
        style={{
          position: "absolute",
          left: p.x + (p.dark ? 0 : 130),
          top: p.y,
          width: p.w,
          height: p.w * 2.164,
          transform: `rotate(${p.rot}deg)`,
          borderRadius: 44,
          overflow: "hidden",
          boxShadow: `0 0 0 1px ${C.ia(0.12)}, 0 40px 80px ${C.ia(0.32)}`,
        }}
      >
        <Img
          src={staticFile(p.src)}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0%" }}
        />
      </div>
    ))}
    <div
      style={{
        position: "absolute",
        left: 120,
        top: 810,
        fontFamily: ALEX,
        fontWeight: 700,
        fontSize: 34,
        padding: "13px 30px 15px",
        borderRadius: 999,
        background: C.slate,
        color: C.bone,
        direction: "rtl",
      }}
    >
      قبل
    </div>
    <div
      style={{
        position: "absolute",
        left: 560,
        top: 768,
        fontFamily: ALEX,
        fontWeight: 700,
        fontSize: 34,
        padding: "13px 30px 15px",
        borderRadius: 999,
        background: C.red,
        color: C.paper,
        direction: "rtl",
      }}
    >
      بعد
    </div>
    <Grain />
  </AbsoluteFill>
);
