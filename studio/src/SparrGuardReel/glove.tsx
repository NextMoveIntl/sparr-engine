import * as THREE from "three";
import { grainTex, gridGeo, threadGeo } from "./leather";

/**
 * A boxing glove with a thumb, a seam, a cuff and a strap. Canonical: the knuckles along +z, the back
 * of the hand +y, the thumb +x, the origin the middle of the fist. About 15 cm long.
 */
const W = 0.056;
const H = 0.052;
const L = 0.074;
const smooth = (a: number, b: number, x: number) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const shape = (x: number, y: number, z: number, lift = 1): [number, number, number] => {
  const w = 0.66 + 0.34 * smooth(-1, 0.05, z) - 0.05 * smooth(0.5, 1, z);
  const back = y > 0 ? 1 + 0.12 * smooth(-0.6, 0.35, z) : 0.84;
  return [x * W * w * lift, (y * H * back * w + 0.004 * smooth(0, 1, z)) * lift, (Math.sign(z) * Math.pow(Math.abs(z), 0.88)) * L * lift];
};
const white = new THREE.Color("#ffffff");
const fist = gridGeo(48, 32, (a, b) => {
  const th = a * Math.PI * 2;
  const ph = b * Math.PI;
  return { p: shape(Math.sin(ph) * Math.cos(th), Math.sin(ph) * Math.sin(th), Math.cos(ph)), c: white, uv: [a * 2, b * 1.4] };
}, true);
const thumb = gridGeo(24, 18, (a, b) => {
  const th = a * Math.PI * 2;
  const ph = b * Math.PI;
  const r = 0.0215 * (0.86 + 0.14 * Math.cos(ph));
  const z = Math.cos(ph) * 0.041;
  // a slight bend in along the fist
  return { p: [0.047 + Math.sin(ph) * Math.cos(th) * r - z * z * 5, -0.012 + Math.sin(ph) * Math.sin(th) * r, 0.006 + z], c: white, uv: [a, b] };
}, true);
const seamPts: THREE.Vector3[] = [];
// the welt where the back of the glove meets the palm, all the way round, and its stitching
const at = (a: number, y: number, k: number) => new THREE.Vector3(...shape(Math.sin(a) * Math.sqrt(1 - y * y), y, Math.cos(a) * Math.sqrt(1 - y * y), k));
for (let i = 0; i <= 120; i++) seamPts.push(at(-2.75 + (5.5 * i) / 120, -0.12, 1.004));
const stitchPts = Array.from({ length: 121 }, (_, i) => at(-2.7 + (5.4 * i) / 120, 0.06, 1.003));
// a second seam over the crown of the fist
const crownPts = Array.from({ length: 61 }, (_, i) => {
  const a = -0.2 + (i / 60) * 2.5;
  return new THREE.Vector3(...shape(0.0, Math.sin(a), Math.cos(a), 1.003));
});
const crown = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(crownPts), 60, 0.0011, 6);
const seam = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seamPts), 120, 0.0016, 6);
const cuffProf = [
  [0.036, -0.062], [0.0385, -0.07], [0.0375, -0.085], [0.039, -0.11], [0.0415, -0.132], [0.043, -0.136], [0.0425, -0.14], [0.039, -0.141], [0.034, -0.139], [0.0, -0.137],
].map(([r, z]) => new THREE.Vector2(r, z));
const cuff = new THREE.LatheGeometry(cuffProf, 40);
cuff.rotateX(Math.PI / 2);
const strapG = new THREE.CylinderGeometry(0.0412, 0.0402, 0.03, 40, 1, true);
strapG.rotateX(Math.PI / 2);
strapG.translate(0, 0, -0.102);
const tab = new THREE.BoxGeometry(0.026, 0.004, 0.022);
tab.translate(0.004, 0.0412, -0.102);

export type GloveMats = { hide: THREE.MeshPhysicalMaterial; trim: THREE.MeshStandardMaterial; strap: THREE.MeshStandardMaterial };
export const gloveMats = (hide: string, strap: string, trim: string): GloveMats => {
  const b = grainTex();
  return {
    hide: new THREE.MeshPhysicalMaterial({ color: hide, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: 0.32, bumpMap: b, bumpScale: 0.22 }),
    trim: new THREE.MeshStandardMaterial({ color: trim, roughness: 0.5 }),
    strap: new THREE.MeshStandardMaterial({ color: strap, roughness: 0.75, side: THREE.DoubleSide }),
  };
};
export const buildGlove = (M: GloveMats, shadows = true) => {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, m: THREE.Material) => {
    const x = new THREE.Mesh(geo, m);
    x.castShadow = shadows;
    x.receiveShadow = shadows;
    g.add(x);
  };
  add(fist, M.hide);
  add(thumb, M.hide);
  add(seam, M.trim);
  add(crown, M.trim);
  const th = threadGeo(stitchPts, 0.0042, 0.003, 0.0006);
  (th.material as THREE.MeshStandardMaterial).color.copy(M.trim.color);
  g.add(th);
  add(cuff, M.hide);
  add(strapG, M.strap);
  add(tab, M.trim);
  return g;
};
/** stand a glove: fist middle at `p`, knuckles along `dir`, thumb toward `thumb`; mirrored by hand */
export const setGlove = (g: THREE.Group, p: THREE.Vector3, dir: THREE.Vector3, thumbTo: THREE.Vector3, k: number) => {
  const z = dir.clone().normalize();
  const x = thumbTo.clone().addScaledVector(z, -thumbTo.dot(z));
  if (x.lengthSq() < 1e-6) x.set(0, 1, 0).addScaledVector(z, -z.y);
  x.normalize();
  const y = new THREE.Vector3().crossVectors(z, x);
  g.matrixAutoUpdate = false;
  // the back of the hand is the side away from the ground: flip the mould for the other hand
  const flip = y.y < 0 ? -1 : 1;
  g.matrix.makeBasis(x.multiplyScalar(k), y.multiplyScalar(k * flip), z.clone().multiplyScalar(k)).setPosition(p);
  g.matrixWorldNeedsUpdate = true;
};
