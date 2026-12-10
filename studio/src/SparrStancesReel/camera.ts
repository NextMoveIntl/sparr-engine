import * as THREE from "three";
import { sss } from "./actor";

export type Focus = "H" | "M" | "O" | [number, number];

/** az: 0 = camera on +z (hero's lead leg is the near one), -90 = in front of him (-x), +90 = behind him. */
export type Shot = {
  a: number;
  b: number;
  f: Focus;
  az: [number, number];
  el: [number, number];
  r: [number, number];
  h: [number, number];
  fov: [number, number];
  /** lateral screen shift of the subject, metres at the focus plane (+ = subject moves right) */
  dx?: [number, number];
  /** fraction of frame height to raise the subject (room for type) */
  up?: number;
  /** hand-held amount, 0..1 */
  sway?: number;
  ease?: "io" | "lin" | "out";
};

export type Cam = { pos: THREE.Vector3; target: THREE.Vector3; fov: number };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const D = Math.PI / 180;

export const shotCam = (
  s: Shot,
  t: number,
  focus: (f: Focus, t: number) => [number, number],
  span?: (t: number) => number,
): Cam => {
  const u0 = (t - s.a) / Math.max(1e-3, s.b - s.a);
  const u = Math.min(1, Math.max(0, u0));
  const k = s.ease === "lin" ? u : s.ease === "out" ? 1 - (1 - u) * (1 - u) : sss(u);
  // focus is low-passed over half a second so the camera follows, not tracks
  const tt = Math.min(s.b, Math.max(s.a, t));
  let fx = 0;
  let fz = 0;
  const N = 6;
  for (let i = 0; i < N; i++) {
    const p = focus(s.f, tt - (i / (N - 1)) * 0.5);
    fx += p[0] / N;
    fz += p[1] / N;
  }
  const az = lerp(s.az[0], s.az[1], k) * D;
  const el = lerp(s.el[0], s.el[1], k) * D;
  let r = lerp(s.r[0], s.r[1], k);
  const fovNow = lerp(s.fov[0], s.fov[1], k);
  if (s.f === "M" && span) {
    // keep both men in a 9:16 frame: the widest gap over the last half second decides
    let dd = 0;
    for (let i = 0; i < 6; i++) dd = Math.max(dd, span(tt - (i / 5) * 0.5));
    const hf = 2 * Math.atan(Math.tan((fovNow * D) / 2) * (9 / 16));
    r = Math.max(r, (dd * 0.8 + 1.55) / (2 * Math.tan(hf / 2)));
  }
  const h = lerp(s.h[0], s.h[1], k);
  const fov = fovNow;
  const sw = (s.sway ?? 0.4) * 0.012;
  const sx = Math.sin(t * 1.3) * sw + Math.sin(t * 3.1) * sw * 0.4;
  const sy = Math.sin(t * 1.1 + 1.0) * sw * 0.7;
  const pos = new THREE.Vector3(
    fx + r * Math.sin(az) * Math.cos(el) + sx,
    h + r * Math.sin(el) + sy,
    fz + r * Math.cos(az) * Math.cos(el),
  );
  const target = new THREE.Vector3(fx, h, fz);
  {
    const shift = (s.up ?? 0.15) * 2 * r * Math.tan((fov * D) / 2);
    // lower the view along the camera's own up so the subject rises in frame
    const dir = target.clone().sub(pos).normalize();
    const up = new THREE.Vector3(0, 1, 0);
    const camUp = up.clone().addScaledVector(dir, -up.dot(dir)).normalize();
    pos.addScaledVector(camUp, -shift);
    target.addScaledVector(camUp, -shift);
  }
  if (s.dx) {
    const sh = lerp(s.dx[0], s.dx[1], k);
    // slide both camera and target sideways, perpendicular to the view, so the subject shifts in frame
    const right = new THREE.Vector3(Math.cos(az), 0, -Math.sin(az));
    pos.addScaledVector(right, -sh);
    target.addScaledVector(right, -sh);
  }
  return { pos, target, fov };
};

const mix = (a: Cam, b: Cam, w: number): Cam => ({
  pos: a.pos.clone().lerp(b.pos, w),
  target: a.target.clone().lerp(b.target, w),
  fov: lerp(a.fov, b.fov, w),
});

/** Shots are contiguous; a boundary is a soft move, never a cut. */
export const camAt = (
  shots: Shot[],
  t: number,
  focus: (f: Focus, t: number) => [number, number],
  span?: (t: number) => number,
  blend = 0.9,
): Cam => {
  let i = shots.findIndex((s) => t >= s.a && t < s.b);
  if (i < 0) i = t < shots[0].a ? 0 : shots.length - 1;
  const cur = shots[i];
  let cam = shotCam(cur, t, focus, span);
  // leaving
  const next = shots[i + 1];
  if (next && t > cur.b - blend / 2) {
    const w = sss((t - (cur.b - blend / 2)) / blend);
    cam = mix(cam, shotCam(next, Math.max(t, next.a), focus, span), w);
  }
  // arriving
  const prev = shots[i - 1];
  if (prev && t < cur.a + blend / 2) {
    const w = sss((t - (cur.a - blend / 2)) / blend);
    cam = mix(shotCam(prev, Math.min(t, prev.b), focus, span), cam, w);
  }
  return cam;
};
