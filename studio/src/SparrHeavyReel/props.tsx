import React, { useMemo } from "react";
import * as THREE from "three";
import { Boxer } from "../SparrKickReel/rig";
import type { ActorOut } from "../SparrFiveReel/actor";
import type { Rig } from "../SparrFiveReel/fighter";
import type { Bones } from "../SparrKickReel/props";
import { HeavyBag } from "../SparrPressReel/props";

/**
 * What this reel draws that is not a man:
 *  - WeightShadow: the device. His weight as a dark mass on the floor, tied to the way he faces.
 *  - GymRoom: the place (mats in tiles, a wall of bags on chains, padded walls, a round timer,
 *    two hanging lamps with haze). No ring in it.
 *  - Scuff, TurnArc, FootDisc, StruckArrow, EmptySpot: the floor marks of the three points.
 *  - probeOf: the Kick reel's probe with a man's scale (the heavier man is the same rig, bigger).
 */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/* ------------------------------------------------------------ the probe -- */

/** how a man is drawn: `s` overall, `wide` across his own shoulders and hips */
export type Size = { s: number; wide: number };
export const NORMAL: Size = { s: 1, wide: 1 };

let probe: { bx: Boxer; holder: THREE.Group } | null = null;
/** where a posed fighter's gloves, head and joints are this frame, at his size, without drawing him */
export const probeOf = (rig: Rig, out: ActorOut, gs = 1, size: Size = NORMAL): Bones => {
  if (!probe) {
    const bx = new Boxer(rig.scene, rig.clip);
    const holder = new THREE.Group();
    holder.add(bx.obj);
    probe = { bx, holder };
  }
  const { bx, holder } = probe;
  holder.position.set(0, 0, 0);
  holder.rotation.set(0, 0, 0);
  holder.scale.set(1, 1, 1);
  holder.updateMatrixWorld(true);
  bx.apply(out.pose);
  holder.position.set(out.pos[0], 0, out.pos[1]);
  holder.rotation.set(0, out.facing, 0);
  holder.scale.set(size.s * size.wide, size.s, size.s);
  holder.updateMatrixWorld(true);
  const wp = (n: string) => bx.b[n].getWorldPosition(new THREE.Vector3());
  const gl = bx.glove("L");
  const gr = bx.glove("R");
  const head = wp("head");
  const k = gs * size.s;
  return {
    gloveL: gl.p.clone().addScaledVector(gl.dir, 0.06 * k),
    gloveR: gr.p.clone().addScaledVector(gr.dir, 0.06 * k),
    dirL: gl.dir,
    dirR: gr.dir,
    head,
    headC: new THREE.Vector3(head.x, head.y + 0.085 * size.s, head.z),
    chest: wp("spine.003"),
    shL: wp("upper_arm.L"),
    shR: wp("upper_arm.R"),
    hips: wp("hips"),
    hipL: wp("thigh.L"),
    hipR: wp("thigh.R"),
    kneeL: wp("shin.L"),
    kneeR: wp("shin.R"),
    ankleL: wp("foot.L"),
    ankleR: wp("foot.R"),
  };
};

/* ------------------------------------------------------- canvas textures -- */

const texCache: Record<string, THREE.Texture> = {};
const canvasTex = (key: string, w: number, h: number, draw: (x: CanvasRenderingContext2D) => void, repeat = false) => {
  if (texCache[key]) return texCache[key];
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  texCache[key] = t;
  return t;
};

/** soft black: dense in the middle, gone at the edge */
const shadowTex = () =>
  canvasTex("shadow", 256, 256, (x) => {
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(0.45, "rgba(0,0,0,0.92)");
    g.addColorStop(0.78, "rgba(0,0,0,0.55)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
  });

/** a rubber mat tile, a metre square: grey-blue with a fine grain and a dark seam */
const matTex = () =>
  canvasTex(
    "mat",
    256,
    256,
    (x) => {
      x.fillStyle = "#76818F";
      x.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2600; i++) {
        const v = Math.floor(Math.random() * 30) - 15;
        x.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${Math.abs(v) / 400})`;
        x.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
      }
      x.fillStyle = "#23272E";
      x.fillRect(0, 0, 256, 3);
      x.fillRect(0, 0, 3, 256);
      // the jigsaw teeth along two edges
      for (let i = 0; i < 8; i++) {
        x.fillRect(i * 32 + 10, 0, 12, 7);
        x.fillRect(0, i * 32 + 10, 7, 12);
      }
    },
    true,
  );

/** wall pads: vertical padded panels with stitched seams */
const padTex = () =>
  canvasTex(
    "pad",
    256,
    256,
    (x) => {
      const g = x.createLinearGradient(0, 0, 256, 0);
      g.addColorStop(0, "#1B1C1F");
      g.addColorStop(0.5, "#2A2C31");
      g.addColorStop(1, "#1B1C1F");
      x.fillStyle = g;
      x.fillRect(0, 0, 256, 256);
      x.fillStyle = "#0E0E10";
      x.fillRect(0, 0, 4, 256);
      x.fillRect(252, 0, 4, 256);
    },
    true,
  );

/** the concrete wall above the pads */
const wallTex = () =>
  canvasTex(
    "wall",
    256,
    256,
    (x) => {
      x.fillStyle = "#2B2D31";
      x.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 1800; i++) {
        const a = Math.random() * 0.07;
        x.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 1.6})`;
        x.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
      }
    },
    true,
  );

/** a lamp's haze cone, bright at the top and gone at the floor */
const coneTex = () =>
  canvasTex("cone", 8, 128, (x) => {
    const g = x.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.6, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 8, 128);
  });

/** the round timer on the wall: red seven-segment-like digits */
const timerTex = (txt: string, ring: boolean) =>
  canvasTex(`timer${txt}${ring}`, 512, 192, (x) => {
    x.fillStyle = "#0B0B0C";
    x.fillRect(0, 0, 512, 192);
    x.font = "bold 132px monospace";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillStyle = "rgba(227,19,45,0.12)";
    x.fillText("8:88", 256, 100);
    x.fillStyle = ring ? "#FF2A3A" : "#E3132D";
    x.shadowColor = "#E3132D";
    x.shadowBlur = 18;
    x.fillText(txt, 256, 100);
  });

/* ------------------------------------------------------- the weight -- */

export type Weight = {
  /** where he stands and the way he faces */
  x: number;
  z: number;
  facing: number;
  /** 0 = pooled under him, 1 = stretched over the man in front of him */
  spread: number;
  /** 0..1 how dark */
  k: number;
  /** 0..1 the red edge */
  rim: number;
  /** the size of the man (the pool scales with him) */
  s: number;
};
/** the shadow's front edge, metres ahead of his centre, at a given spread */
export const weightFront = (spread: number) => 0.32 + 1.05 * spread;
export const WEIGHT_BACK = 0.38;

/**
 * The device: his weight on the floor. An ellipse along the line he faces, from behind his heels
 * to `weightFront(spread)` ahead of him; dark, soft-edged, with a red rim when it is the subject.
 */
export const WeightShadow: React.FC<{ w: Weight }> = ({ w }) => {
  if (w.k <= 0.01) return null;
  const front = weightFront(w.spread) * w.s;
  const back = WEIGHT_BACK * w.s;
  const len = front + back;
  const wid = (0.95 + 0.35 * w.spread) * w.s;
  const mid = (front - back) / 2;
  const fx = Math.sin(w.facing);
  const fz = Math.cos(w.facing);
  const cx = w.x + fx * mid;
  const cz = w.z + fz * mid;
  return (
    <group position={[cx, 0.014, cz]} rotation={[0, w.facing, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[wid, len, 1]} renderOrder={2}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowTex()} transparent opacity={0.93 * clamp01(w.k)} depthWrite={false} color="#000000" />
      </mesh>
      {w.rim > 0.01 ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[wid * 0.47, len * 0.47, 1]} position={[0, 0.002, 0]} renderOrder={3}>
          <ringGeometry args={[0.955, 1, 96]} />
          <meshBasicMaterial color="#E3132D" transparent opacity={0.9 * clamp01(w.rim) * clamp01(w.k * 1.4)} depthWrite={false} />
        </mesh>
      ) : null}
    </group>
  );
};

/* ------------------------------------------------------- floor marks -- */

/** a scuff on the mats where a foot slid: a short pale streak along `dir` */
export const Scuff: React.FC<{ a: [number, number]; b: [number, number]; alpha: number }> = ({ a, b, alpha }) => {
  if (alpha <= 0.01) return null;
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len = Math.hypot(dx, dz);
  if (len < 0.02) return null;
  return (
    <mesh renderOrder={20} position={[(a[0] + b[0]) / 2, 0.016, (a[1] + b[1]) / 2]} rotation={[-Math.PI / 2, 0, Math.atan2(dx, dz)]}>
      <planeGeometry args={[0.07, len]} />
      <meshBasicMaterial color="#E4E3DE" transparent opacity={0.55 * alpha} depthWrite={false} />
    </mesh>
  );
};

/** an arc on the floor round (x, z) from angle a0 to a1 (world facing angles), drawn out by `reveal` */
export const TurnArc: React.FC<{ x: number; z: number; r: number; a0: number; a1: number; reveal: number; alpha: number; color?: string }> = ({ x, z, r, a0, a1, reveal, alpha, color = "#E3132D" }) => {
  if (alpha <= 0.01 || reveal <= 0.01) return null;
  // facing f points along (sin f, cos f); on the ring geometry laid flat, angle θ points along (cos θ, -sin θ): θ = f - π/2
  const th0 = a0 - Math.PI / 2;
  const th1 = a0 + (a1 - a0) * clamp01(reveal) - Math.PI / 2;
  const st = Math.min(th0, th1);
  const len = Math.abs(th1 - th0);
  const tip = th1;
  return (
    <group position={[x, 0.018, z]}>
      <mesh renderOrder={20} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[r - 0.035, r + 0.035, 96, 1, st, Math.max(0.001, len)]} />
        <meshBasicMaterial color={color} transparent opacity={0.92 * alpha} depthWrite={false} />
      </mesh>
      <mesh renderOrder={20} rotation={[-Math.PI / 2, 0, 0]} position={[Math.cos(tip) * r, 0.001, -Math.sin(tip) * r]}>
        <circleGeometry args={[0.07, 24]} />
        <meshBasicMaterial color={color} transparent opacity={alpha} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** a foot setting: a ring under it that fills as the weight goes into it */
export const FootDisc: React.FC<{ x: number; z: number; k: number; alpha: number; color?: string; r?: number }> = ({ x, z, k, alpha, color = "#E4E3DE", r = 0.2 }) => {
  if (alpha <= 0.01) return null;
  return (
    <group position={[x, 0.019, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh renderOrder={20}>
        <ringGeometry args={[r - 0.016, r, 56]} />
        <meshBasicMaterial color={color} transparent opacity={0.95 * alpha} depthWrite={false} />
      </mesh>
      <mesh renderOrder={20}>
        <circleGeometry args={[Math.max(0.001, (r - 0.016) * Math.sqrt(clamp01(k))), 48]} />
        <meshBasicMaterial color={color} transparent opacity={0.6 * alpha} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** an empty lit spot on the floor: a dashed ring with a soft light in it, nothing drawn inside */
export const EmptySpot: React.FC<{ x: number; z: number; r: number; alpha: number; pulse?: number }> = ({ x, z, r, alpha, pulse = 0 }) => {
  if (alpha <= 0.01) return null;
  const N = 18;
  const rr = r * (1 + 0.08 * pulse);
  return (
    <group position={[x, 0.017, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh renderOrder={20}>
        <circleGeometry args={[rr, 64]} />
        <meshBasicMaterial color="#F1EBDD" transparent opacity={(0.13 + 0.1 * pulse) * alpha} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      {Array.from({ length: N }, (_, i) => (
        <mesh renderOrder={20} key={i}>
          <ringGeometry args={[rr - 0.022, rr + 0.022, 8, 1, (i / N) * Math.PI * 2, (Math.PI * 2) / N / 2]} />
          <meshBasicMaterial color="#E4E3DE" transparent opacity={0.9 * alpha} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

/** an arrow on the floor from a toward b (the push), struck through by a red bar when `strike` > 0 */
export const StruckArrow: React.FC<{ a: [number, number]; b: [number, number]; alpha: number; reveal: number; strike: number }> = ({ a, b, alpha, reveal, strike }) => {
  if (alpha <= 0.01) return null;
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len = Math.hypot(dx, dz) * clamp01(reveal);
  const ang = Math.atan2(dx, dz);
  const ux = dx / Math.hypot(dx, dz);
  const uz = dz / Math.hypot(dx, dz);
  const tipX = a[0] + ux * len;
  const tipZ = a[1] + uz * len;
  const midX = a[0] + ux * Math.hypot(dx, dz) * 0.5;
  const midZ = a[1] + uz * Math.hypot(dx, dz) * 0.5;
  const head = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.16);
    s.lineTo(0.13, -0.04);
    s.lineTo(-0.13, -0.04);
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);
  return (
    <group>
      <mesh renderOrder={20} position={[(a[0] + tipX) / 2, 0.03, (a[1] + tipZ) / 2]} rotation={[-Math.PI / 2, 0, ang]}>
        <planeGeometry args={[0.09, Math.max(0.001, len)]} />
        <meshBasicMaterial color="#E4E3DE" transparent opacity={0.9 * alpha} depthWrite={false} />
      </mesh>
      {reveal > 0.95 ? (
        <mesh renderOrder={20} geometry={head} position={[tipX, 0.031, tipZ]} rotation={[-Math.PI / 2, 0, ang + Math.PI]}>
          <meshBasicMaterial color="#E4E3DE" transparent opacity={0.9 * alpha} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ) : null}
      {strike > 0.01
        ? [Math.PI / 4, -Math.PI / 4].map((r, i) => (
            <mesh renderOrder={21} key={i} position={[midX, 0.033, midZ]} rotation={[-Math.PI / 2, 0, ang + r]}>
              <planeGeometry args={[0.09, 0.95 * clamp01(strike * 2 - i)]} />
              <meshBasicMaterial color="#E3132D" transparent opacity={alpha} depthWrite={false} />
            </mesh>
          ))
        : null}
    </group>
  );
};

/* ------------------------------------------------------------ the gym -- */

const GM = {
  wall: new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 }),
  pad: new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0 }),
  beam: new THREE.MeshStandardMaterial({ color: "#3A3C40", roughness: 0.35, metalness: 0.85 }),
  lamp: new THREE.MeshStandardMaterial({ color: "#1C1D20", roughness: 0.4, metalness: 0.7 }),
  rack: new THREE.MeshStandardMaterial({ color: "#2C2E33", roughness: 0.4, metalness: 0.6 }),
  plate: new THREE.MeshStandardMaterial({ color: "#121214", roughness: 0.5, metalness: 0.3 }),
};

/** the bags on the back wall (x, phase) and on the far side wall (z, phase) */
export const WALL_BAGS: [number, number][] = [
  [-3.3, 0.3],
  [-1.65, 1.7],
  [0.0, 2.6],
  [1.65, 0.9],
  [3.3, 2.1],
];
export const SIDE_BAGS: [number, number][] = [
  [-1.9, 1.1],
  [0.0, 2.9],
  [1.9, 0.5],
];
export const BACK_Z = -3.7;
export const BAG_Z = -2.95;
export const SIDE_X = -5.4;
export const SIDE_BAG_X = -4.6;
export const PAD_X = 4.2;

/** a lamp: the shade, its bulb, and the cone of lit haze under it */
const Lamp: React.FC<{ x: number; z: number; y: number; on: number }> = ({ x, z, y, on }) => (
  <group position={[x, y, z]}>
    <mesh position={[0, 1.2, 0]} material={GM.beam}>
      <cylinderGeometry args={[0.008, 0.008, 2.4, 5]} />
    </mesh>
    <mesh material={GM.lamp}>
      <cylinderGeometry args={[0.06, 0.32, 0.26, 28, 1, true]} />
    </mesh>
    <mesh position={[0, -0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.29, 28]} />
      <meshBasicMaterial color="#FBF4E6" transparent opacity={0.25 + 0.75 * clamp01(on)} side={THREE.DoubleSide} />
    </mesh>
    {on > 0.01 ? (
      <mesh position={[0, -y / 2 - 0.05, 0]}>
        <cylinderGeometry args={[0.28, 1.45, y - 0.1, 40, 1, true]} />
        <meshBasicMaterial color="#EFE6D6" alphaMap={coneTex()} transparent opacity={0.07 * on} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    ) : null}
  </group>
);

/** the round timer on the back wall: mm:ss, red; `ring` flashes it */
export const RoundTimer: React.FC<{ txt: string; ring: boolean }> = ({ txt, ring }) => (
  <group position={[0, 2.75, BACK_Z + 0.06]}>
    <mesh material={GM.plate}>
      <boxGeometry args={[1.0, 0.42, 0.08]} />
    </mesh>
    <mesh position={[0, 0, 0.045]}>
      <planeGeometry args={[0.92, 0.34]} />
      <meshBasicMaterial map={timerTex(txt, ring)} toneMapped={false} />
    </mesh>
  </group>
);

/**
 * The gym. Mats in metre tiles over the whole floor; the back wall (concrete over pads) with five
 * heavy bags on a steel beam; the far side wall with three more; a padded wall behind the man who
 * is being walked back; a weight rack in the dark; two hanging lamps. `lamps` 0..1 dims the house
 * lamps (the turn), `t` swings the bags.
 */
export const GymRoom: React.FC<{ t: number; lamps: number; timer?: { txt: string; ring: boolean } | null; still?: boolean }> = ({ t, lamps, timer = null, still = false }) => {
  const mat = matTex();
  const pad = padTex();
  const wall = wallTex();
  GM.wall.map = wall;
  GM.pad.map = pad;
  mat.repeat.set(16, 16);
  pad.repeat.set(10, 1);
  wall.repeat.set(4, 1.5);
  const sway = (ph: number, amp = 1) => (still ? 0 : amp * (0.03 * Math.sin(t * 1.25 + ph) + 0.012 * Math.sin(t * 2.2 + ph * 1.7)));
  return (
    <group>
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial map={mat} roughness={0.78} metalness={0.02} />
      </mesh>
      {/* the back wall: pads to 1.6 m, concrete above */}
      <mesh position={[0, 0.8, BACK_Z]} material={GM.pad} receiveShadow>
        <planeGeometry args={[16, 1.6]} />
      </mesh>
      <mesh position={[0, 3.3, BACK_Z - 0.01]} material={GM.wall}>
        <planeGeometry args={[16, 3.4]} />
      </mesh>
      {/* the far side wall */}
      <mesh position={[SIDE_X, 0.8, 0]} rotation={[0, Math.PI / 2, 0]} material={GM.pad} receiveShadow>
        <planeGeometry args={[16, 1.6]} />
      </mesh>
      <mesh position={[SIDE_X - 0.01, 3.3, 0]} rotation={[0, Math.PI / 2, 0]} material={GM.wall}>
        <planeGeometry args={[16, 3.4]} />
      </mesh>
      {/* the padded wall behind him (the man being walked back) */}
      <mesh position={[PAD_X, 1.1, 0]} rotation={[0, -Math.PI / 2, 0]} material={GM.pad} receiveShadow>
        <planeGeometry args={[16, 2.2]} />
      </mesh>
      <mesh position={[PAD_X + 0.01, 3.4, 0]} rotation={[0, -Math.PI / 2, 0]} material={GM.wall}>
        <planeGeometry args={[16, 2.6]} />
      </mesh>
      {/* the steel beams the bags hang from */}
      <mesh position={[0, 3.1, BAG_Z]} material={GM.beam}>
        <boxGeometry args={[9, 0.14, 0.14]} />
      </mesh>
      <mesh position={[SIDE_BAG_X, 3.1, 0]} material={GM.beam}>
        <boxGeometry args={[0.14, 0.14, 6]} />
      </mesh>
      {WALL_BAGS.map(([x, ph], i) => (
        <HeavyBag key={`b${i}`} x={x} z={BAG_Z} angle={sway(ph)} hookY={3.03} />
      ))}
      {SIDE_BAGS.map(([z, ph], i) => (
        <HeavyBag key={`s${i}`} x={SIDE_BAG_X} z={z} angle={sway(ph, 0.8)} hookY={3.03} />
      ))}
      {/* a weight rack in the far corner */}
      <group position={[-3.9, 0, -3.2]}>
        {[0, 1].map((i) => (
          <mesh key={i} position={[i * 0.9 - 0.45, 0.6, 0]} material={GM.rack}>
            <boxGeometry args={[0.05, 1.2, 0.35]} />
          </mesh>
        ))}
        {[0.3, 0.7].map((y, i) => (
          <mesh key={`p${i}`} position={[0, y, 0]} rotation={[0, 0, Math.PI / 2]} material={GM.plate}>
            <cylinderGeometry args={[0.2, 0.2, 0.9, 24]} />
          </mesh>
        ))}
      </group>
      {timer ? <RoundTimer txt={timer.txt} ring={timer.ring} /> : null}
      <Lamp x={-1.3} z={0.2} y={3.6} on={lamps} />
      <Lamp x={1.5} z={-0.6} y={3.6} on={lamps} />
      <Lamp x={-0.2} z={-2.2} y={3.7} on={lamps * 0.8} />
    </group>
  );
};

/** the ring's canvas, pale, so his shadow reads on it (the proof) */
export const PaleCanvas: React.FC<{ R: number }> = ({ R }) => (
  <mesh position={[0, 0.009, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
    <planeGeometry args={[R * 2 + 0.6, R * 2 + 0.6]} />
    <meshStandardMaterial color="#B8B1A3" roughness={0.88} metalness={0} />
  </mesh>
);
