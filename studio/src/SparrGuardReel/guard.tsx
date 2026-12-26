import React, { useMemo } from "react";
import * as THREE from "three";
import { LINING, TAN, TAN_DARK, gridGeo, sp, tanMat, threadGeo } from "./leather";

/**
 * The headguard, twice.
 *  - `Headguard`: the object, worn on a head or hanging on a post: eight stitched pads on a skull
 *    shape (+z the face, origin the middle of the head), ear holes, a chin strap with a buckle.
 *  - `GuardFrame`: the same object from the inside. It lives in the lens's own space, so while it is
 *    on, its cheek pads and brow pad close the edges of the picture.
 */

const tan = new THREE.Color(TAN);
const tanD = new THREE.Color(TAN_DARK);
const lin = new THREE.Color(LINING);
const DEG = Math.PI / 180;

/* ----------------------------------------------------------- the outside -- */

const RX = 0.097;
const RY = 0.132;
const RZ = 0.124;
/** a point over the skull at azimuth `az` (0 = the face, + = his left) and elevation `el` */
const onHead = (az: number, el: number, lift: number): THREE.Vector3 => {
  const c = Math.cos(el);
  const n = new THREE.Vector3((c * Math.sin(az)) / RX, Math.sin(el) / RY, (c * Math.cos(az)) / RZ);
  const k = 1 / n.length() ;
  // support mapping would square the corners; the plain ray keeps the pad on the skull
  const dir = new THREE.Vector3(c * Math.sin(az), Math.sin(el), c * Math.cos(az));
  const q = 1 / Math.sqrt((dir.x / RX) ** 2 + (dir.y / RY) ** 2 + (dir.z / RZ) ** 2);
  void k;
  return dir.multiplyScalar(q + lift);
};

type Pad = { az: number; ha: number; el: number; he: number; t: number; skew?: number; taper?: number };
const PADS: Pad[] = [
  { az: 0, ha: 60, el: 33, he: 14, t: 0.03 }, // the brow
  { az: 78, ha: 34, el: -8, he: 27, t: 0.034, skew: 14, taper: 0.35 }, // cheek and ear, his left
  { az: -78, ha: 34, el: -8, he: 27, t: 0.034, skew: -14, taper: 0.35 },
  { az: 98, ha: 36, el: 34, he: 13, t: 0.026 }, // temples
  { az: -98, ha: 36, el: 34, he: 13, t: 0.026 },
  { az: 180, ha: 64, el: 2, he: 24, t: 0.028 }, // the back
  { az: 180, ha: 44, el: 44, he: 15, t: 0.022 },
];
const padPoint = (P: Pad, u: number, v: number, extra = 0) => {
  const el = (P.el + v * P.he) * DEG;
  const ha = P.ha * (1 - (P.taper ?? 0) * Math.max(0, -v) * 0.5);
  const az = (P.az + u * ha + (P.skew ?? 0) * -v * 0.6) * DEG;
  const e = Math.pow(Math.max(0, (1 - Math.pow(Math.abs(u), 5)) * (1 - Math.pow(Math.abs(v), 5))), 0.36);
  return onHead(az, el, 0.002 + P.t * e + extra);
};
const padGeo = (P: Pad) =>
  gridGeo(44, 30, (a, b) => {
    // more samples at the edges, where the pad rolls over
    const u = Math.sin((a - 0.5) * Math.PI);
    const v = Math.sin((b - 0.5) * Math.PI);
    const p = padPoint(P, u, v);
    const edge = Math.max(Math.abs(u), Math.abs(v));
    const c = tan.clone().lerp(tanD, Math.pow(edge, 14) * 0.9);
    return { p: [p.x, p.y, p.z], c, uv: [a * 2, b * 2] };
  });
const padStitch = (P: Pad) => {
  const pts: THREE.Vector3[] = [];
  const k = 0.84;
  const N = 120;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    pts.push(padPoint(P, k * sp(Math.cos(a), 0.35), k * sp(Math.sin(a), 0.35), 0.0006));
  }
  return threadGeo(pts, 0.0052, 0.0032, 0.00085);
};

const JAW: [number, number][] = [[-0.098, -0.02], [-0.089, -0.07], [-0.068, -0.108], [-0.03, -0.153], [-0.003, -0.173], [0.02, -0.175], [0.042, -0.169], [0.061, -0.146], [0.079, -0.115], [0.094, -0.068], [0.1, -0.02]];
export type GuardGeo = THREE.Group;
/** one headguard, built once per instance (materials may fade) */
export const buildGuard = () => {
  const g = new THREE.Group();
  const leather = tanMat();
  const dark = new THREE.MeshStandardMaterial({ color: "#17120E", roughness: 0.8, side: THREE.DoubleSide });
  const strap = new THREE.MeshStandardMaterial({ color: "#241B14", roughness: 0.62 });
  const steel = new THREE.MeshStandardMaterial({ color: "#C9C9C6", roughness: 0.25, metalness: 0.95 });
  for (const P of PADS) {
    const m = new THREE.Mesh(padGeo(P), leather);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m, padStitch(P));
  }
  // the lining under the pads, open at the face and the neck, so gaps read as lining and not as head
  const lining = gridGeo(60, 24, (a, b) => {
    const az = (52 + a * 256) * DEG;
    const el = (-34 + b * 92) * DEG;
    const p = onHead(az, el, 0.004);
    return { p: [p.x, p.y, p.z], c: lin };
  });
  const lm = new THREE.Mesh(lining, dark);
  g.add(lm);
  // the crown: two crossed straps
  for (const [a0, w] of [[0, 0.03], [90, 0.026]] as const) {
    const s = gridGeo(40, 4, (a, b) => {
      const th = (a * 2 - 1) * 48 * DEG; // from one side of the crown over to the other
      const across = (b - 0.5) * w;
      const y = Math.cos(th);
      const h = Math.sin(th);
      const dir = a0 === 0 ? new THREE.Vector3(across / 0.13, y, h) : new THREE.Vector3(h, y, across / 0.13);
      dir.normalize();
      const q = 1 / Math.sqrt((dir.x / RX) ** 2 + (dir.y / RY) ** 2 + (dir.z / RZ) ** 2);
      const p = dir.multiplyScalar(q + 0.01 + 0.006 * (1 - Math.pow(Math.abs(b * 2 - 1), 4)));
      return { p: [p.x, p.y, p.z], c: tan, uv: [a * 2, b * 0.3] };
    });
    g.add(new THREE.Mesh(s, leather));
  }
  // the ear holes, with a stitched rim
  for (const s of [1, -1]) {
    const c = padPoint(PADS[1], 0.1, 0.05, 0.001);
    const n = padPoint(PADS[1], 0.1, 0.05, 0.03).sub(c).normalize();
    if (s < 0) {
      c.x *= -1;
      n.x *= -1;
    }
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.013, 28), dark);
    hole.position.copy(c).addScaledVector(n, 0.0012);
    hole.quaternion.copy(q);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.0145, 0.0032, 10, 32), strap);
    rim.position.copy(c).addScaledVector(n, 0.0004);
    rim.quaternion.copy(q);
    g.add(hole, rim);
  }
  // the chin strap: from the foot of one cheek pad, down the jaw, UNDER the chin and up the other side.
  // The road was measured on his head (hull of the jaw at this depth, 4 mm off the skin).
  const jaw = new THREE.CatmullRomCurve3(JAW.map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const band = gridGeo(72, 4, (a, b) => {
    const p = jaw.getPointAt(a);
    return { p: [p.x, p.y, 0.012 + (b - 0.5) * 0.02], c: lin };
  });
  strap.side = THREE.DoubleSide;
  const chin = new THREE.Mesh(band, strap);
  chin.name = "chin";
  g.add(chin);
  const buckle = new THREE.Mesh(new THREE.TorusGeometry(0.0125, 0.0022, 8, 4), steel);
  buckle.position.set(0.0855, -0.104, 0.012);
  buckle.rotation.set(0, Math.PI / 2, Math.PI / 4);
  buckle.name = "chin";
  g.add(buckle);
  return g;
};

/** `p` the middle of the head, `q` its turn. */
export const Headguard: React.FC<{ p: THREE.Vector3; q: THREE.Quaternion; scale?: number; /** strap undone: lifted past a face it would cut through it */ undone?: boolean }> = ({ p, q, scale = 1, undone = false }) => {
  const g = useMemo(buildGuard, []);
  g.position.copy(p);
  g.quaternion.copy(q);
  g.scale.setScalar(scale);
  for (const o of g.children) if (o.name === "chin") o.visible = !undone;
  return <primitive object={g} />;
};

/* ------------------------------------------------------------ the inside -- */

export type FrameState = {
  /** 0 = pulled off, up and out of the frame; 1 = on */
  on: number;
  /** the loose one: how far it has turned across the face, −1..1 (+ covers the right of the frame) */
  slide: number;
  /** how hard the sides close in, 0..1 */
  close: number;
  /** a small lag behind the head, in frame halves */
  lagX: number;
  lagY: number;
  roll: number;
};
export const FRAME_OFF: FrameState = { on: 0, slide: 0, close: 0, lagX: 0, lagY: 0, roll: 0 };

/** depth of the near and the far face of the padding, metres from the eye */
const D0 = 0.15;
const TH = 0.05;

/** one long pad: `line(v)` its centre and half-width across, lying along `dir` */
const longPad = (o: {
  n: number;
  /** centre of the section at v (−1..1), half across, half deep */
  at: (v: number) => { c: [number, number]; a: number; b: number };
  /** true: runs up the frame, sections lie across x; false: runs across, sections lie in y */
  upright: boolean;
  /** the side that faces the middle of the frame, −1 or +1 along the section axis */
  inner: number;
}) => {
  const zc = -(D0 + TH / 2);
  const P = 0.55;
  const point = (th: number, vv: number, extra = 0): THREE.Vector3 => {
    const { c, a, b } = o.at(vv);
    const e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(vv), 9)), 0.3);
    const s = a * (0.55 + 0.45 * e) * sp(Math.cos(th), P) * o.inner;
    const d = b * e * sp(Math.sin(th), P);
    const w = 1 + extra / b;
    return o.upright ? new THREE.Vector3(c[0] + s * (1 + extra / a), c[1], zc + d * w) : new THREE.Vector3(c[0], c[1] + s * (1 + extra / a), zc + d * w);
  };
  const geo = gridGeo(
    64,
    o.n,
    (u, v) => {
      const th = u * Math.PI * 2;
      const vv = Math.sin((v - 0.5) * Math.PI);
      const p = point(th, vv);
      // th 0 faces the middle; sin > 0 is the near face (the lining against the cheek)
      const near = Math.max(0, Math.sin(th));
      const c = tan.clone().lerp(lin, Math.min(1, Math.pow(near, 1.6) * 1.15));
      c.lerp(tanD, Math.pow(Math.abs(vv), 20) * 0.7);
      return { p: [p.x, p.y, p.z], c, uv: [u * 2.2, v * 3] };
    },
    true,
  );
  const line = (th: number, extra: number) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 90; i++) pts.push(point(th, -0.9 + (1.8 * i) / 90, extra));
    return pts;
  };
  return { geo, line };
};

/** the padding round the lens. Render inside a group that follows the camera. */
export const GuardFrame: React.FC<{ s: FrameState; hw: number; hh: number }> = ({ s, hw, hh }) => {
  const parts = useMemo(() => {
    const D = D0 + TH; // the far edge is what the eye measures the opening by
    const X = hw * D;
    const Y = hh * D;
    const port = Math.min(1, hw / 0.29);
    const leather = tanMat();
    const pipe = new THREE.MeshStandardMaterial({ color: "#4A2F1B", roughness: 0.5 });
    const mk = (d: ReturnType<typeof longPad>) => {
      const g = new THREE.Group();
      const m = new THREE.Mesh(d.geo, leather);
      m.castShadow = false;
      g.add(m);
      g.add(threadGeo(d.line(-0.35, 0.0004), 0.0042, 0.0026, 0.0006));
      g.add(threadGeo(d.line(0.42, 0.0004), 0.0042, 0.0026, 0.0006));
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(d.line(0.03, 0.0002)), 90, 0.0013, 8), pipe);
      g.add(tube);
      return g;
    };
    const cheek = (side: 1 | -1) => {
      const a = X * 0.62;
      return mk(
        longPad({
          n: 60,
          upright: true,
          inner: -side,
          at: (v) => {
            const y = Y * (0.02 + v * 0.66);
            // the cheekbone: it swells inward below the eye, and falls away to the strap
            const swell = 0.055 * Math.exp(-Math.pow((v + 0.18) / 0.34, 2)) - 0.05 * Math.max(0, -v - 0.45) - 0.03 * Math.max(0, v - 0.5);
            const inner = X * (0.735 - swell);
            return { c: [side * (inner + a), y], a, b: TH / 2 };
          },
        }),
      );
    };
    const brow = mk(
      longPad({
        n: 60,
        upright: false,
        inner: -1,
        at: (v) => {
          const a = Y * 0.34;
          const inner = Y * (0.735 + 0.03 * (1 - v * v) * port);
          return { c: [v * X * 1.5, inner + a], a, b: TH / 2 + 0.004 };
        },
      }),
    );
    brow.position.z = 0.006;
    return { L: cheek(-1), R: cheek(1), brow, X, Y };
  }, [hw, hh]);
  if (s.on <= 0.001) return null;
  const { L, R, brow, X, Y } = parts;
  const off = 1 - s.on;
  const cl = s.close * X * 0.16;
  // loose: the whole guard turns on the head, so one side comes across the eye and the other leaves
  L.position.set(cl + s.slide * X * -0.62, 0, 0);
  R.position.set(-cl + s.slide * X * -0.62, 0, 0);
  brow.rotation.z = s.slide * 0.1;
  return (
    <group position={[s.lagX * X, off * off * Y * 2.6 + off * Y * 0.35 + s.lagY * Y, off * 0.03]} rotation={[off * 0.5, 0, s.roll + off * 0.16]}>
      <primitive object={L} />
      <primitive object={R} />
      <primitive object={brow} />
    </group>
  );
};
