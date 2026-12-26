import * as THREE from "three";
import type { Boxer } from "../SparrFiveReel/rig";

/**
 * The waist of the trunks, cut to the man. Every frame his skin is sliced at a few heights in the
 * hips' own frame; the cloth is the outline round each slice, let out by a few millimetres. So the
 * waistband sits on his body in every pose, front, back and sides, and there is no lid to see.
 */
const N = 72;
/** height over the hips, how far the cloth stands off the skin */
const CLOTH: [number, number][] = [[-0.1, 0.009], [-0.075, 0.01], [-0.04, 0.011], [0, 0.011], [0.035, 0.01], [0.07, 0.008], [0.1, 0.007]];
/** the band: a flat strip 3.4 cm tall; the doubled heights keep its edges crisp */
const BAND: [number, number][] = [[0.093, 0.004], [0.093, 0.0105], [0.0932, 0.0105], [0.11, 0.0112], [0.1268, 0.0105], [0.127, 0.0105], [0.129, 0.006], [0.128, -0.006]];
/** each leg: how far down the thigh (metres from the hip joint), how far off the skin; it flares to the hem */
const LEG: [number, number][] = [[0.045, 0.006], [0.075, 0.009], [0.11, 0.012], [0.15, 0.017], [0.185, 0.023], [0.205, 0.027], [0.206, 0.024], [0.19, 0.016]];

type Skin = { mesh: THREE.SkinnedMesh; ids: number[]; tris: [number, number, number][] };
export type Trunks = { waist: Skin[]; legL: Skin[]; legR: Skin[]; cloth: THREE.BufferGeometry; band: THREE.BufferGeometry; L: THREE.BufferGeometry; R: THREE.BufferGeometry };

const tube = (rows: number) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(rows * N * 3), 3));
  const ix: number[] = [];
  for (let r = 0; r < rows - 1; r++)
    for (let i = 0; i < N; i++) {
      const a = r * N + i;
      const b = r * N + ((i + 1) % N);
      ix.push(a, b, a + N, b, b + N, a + N);
    }
  g.setIndex(ix);
  return g;
};

const skinOf = (bx: Boxer, bones: RegExp): Skin[] => {
  const skins: Skin[] = [];
  bx.obj.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isSkinnedMesh) return;
    const si = m.geometry.attributes.skinIndex;
    const sw = m.geometry.attributes.skinWeight;
    const ok = (i: number) => {
      let k = 0;
      for (let q = 1; q < 4; q++) if (sw.getComponent(i, q) > sw.getComponent(i, k)) k = q;
      return bones.test(m.skeleton.bones[si.getComponent(i, k)].name);
    };
    const ix = m.geometry.index!;
    const map = new Map<number, number>();
    const ids: number[] = [];
    const tris: [number, number, number][] = [];
    const add = (i: number) => {
      if (!map.has(i)) {
        map.set(i, ids.length);
        ids.push(i);
      }
      return map.get(i)!;
    };
    for (let i = 0; i < ix.count; i += 3) {
      const [a, b, c] = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)];
      if (ok(a) && ok(b) && ok(c)) tris.push([add(a), add(b), add(c)]);
    }
    if (tris.length) skins.push({ mesh: m, ids, tris });
  });
  return skins;
};
export const makeTrunks = (bx: Boxer): Trunks => ({
  waist: skinOf(bx, /hips|thigh|spine0?0?1|spine$/),
  legL: skinOf(bx, /thighL/),
  legR: skinOf(bx, /thighR/),
  cloth: tube(CLOTH.length),
  band: tube(BAND.length),
  L: tube(LEG.length),
  R: tube(LEG.length),
});

/** lay rows of cloth round the skin, in the frame (origin `p`, turn `q`, rows along its y) */
const wrap = (skins: Skin[], p: THREE.Vector3, q: THREE.Quaternion, pieces: [THREE.BufferGeometry, [number, number][]][]) => {
  const inv = q.clone().invert();
  const pts = skins.map((s) =>
    s.ids.map((i) => {
      const w = new THREE.Vector3();
      s.mesh.getVertexPosition(i, w);
      return w.applyMatrix4(s.mesh.matrixWorld).sub(p).applyQuaternion(inv);
    }),
  );
  /** the outline at height y: the reach of the slice in each direction (its support), then its edge */
  const outline = (y: number, off: number): [number, number][] => {
    const cut: [number, number][] = [];
    skins.forEach((s, k) => {
      for (const t of s.tris)
        for (let e = 0; e < 3; e++) {
          const a = pts[k][t[e]];
          const b = pts[k][t[(e + 1) % 3]];
          if (a.y > y === b.y > y) continue;
          const u = (y - a.y) / (b.y - a.y);
          cut.push([a.x + (b.x - a.x) * u, a.z + (b.z - a.z) * u]);
        }
    });
    if (!cut.length) return Array.from({ length: N }, () => [0, 0] as [number, number]);
    const h = Array.from({ length: N }, (_, i) => {
      const c = Math.sin((i / N) * Math.PI * 2);
      const d = Math.cos((i / N) * Math.PI * 2);
      let m = -9;
      for (const [x, z] of cut) m = Math.max(m, x * c + z * d);
      return m;
    });
    // cloth has no corners: the support smoothed round, never inside the skin
    const w = [0.06, 0.24, 0.4, 0.24, 0.06];
    const sm = h.map((_, i) => w.reduce((n, k, j) => n + k * h[(i + j - 2 + N) % N], 0) + off);
    const step = (Math.PI * 2) / N;
    return sm.map((r, i) => {
      const dr = (sm[(i + 1) % N] - sm[(i + N - 1) % N]) / (2 * step);
      const c = Math.sin(i * step);
      const d = Math.cos(i * step);
      return [r * c + dr * d, r * d - dr * c];
    });
  };
  const write = (g: THREE.BufferGeometry, rows: [number, number][]) => {
    const pos = g.attributes.position as THREE.BufferAttribute;
    rows.forEach(([y, off], r) => outline(y, off).forEach(([x, z], i) => pos.setXYZ(r * N + i, x, y, z)));
    pos.needsUpdate = true;
    g.computeVertexNormals();
  };
  for (const [g, rows] of pieces) write(g, rows);
};
/** reshape every piece for the pose the rig is in: the waist in the hips' frame, each leg along its thigh */
export const fitTrunks = (T: Trunks, hips: { p: THREE.Vector3; q: THREE.Quaternion }, legL: { p: THREE.Vector3; q: THREE.Quaternion }, legR: { p: THREE.Vector3; q: THREE.Quaternion }) => {
  wrap(T.waist, hips.p, hips.q, [[T.cloth, CLOTH], [T.band, BAND]]);
  const down = LEG.map(([d, o]) => [-d, o] as [number, number]);
  wrap(T.legL, legL.p, legL.q, [[T.L, down]]);
  wrap(T.legR, legR.p, legR.q, [[T.R, down]]);
};
