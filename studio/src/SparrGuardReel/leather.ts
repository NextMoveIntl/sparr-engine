import * as THREE from "three";

/** Shared surfaces: a grained tan leather, a suede lining, glove leather. Built once, in code. */
let grain: THREE.Texture | null = null;
export const grainTex = () => {
  if (grain) return grain;
  const S = 512;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const x = c.getContext("2d")!;
  x.fillStyle = "#808080";
  x.fillRect(0, 0, S, S);
  let s = 7;
  const r = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  // leather: small soft cells with darker creases between them
  for (let i = 0; i < 5200; i++) {
    const px = r() * S;
    const py = r() * S;
    const q = 2.5 + r() * 5;
    const v = 105 + r() * 95;
    for (const [ox, oy] of [[0, 0], [S, 0], [0, S], [-S, 0], [0, -S]]) {
      if (px + ox < -9 || px + ox > S + 9 || py + oy < -9 || py + oy > S + 9) continue;
      const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, q);
      g.addColorStop(0, `rgba(${v},${v},${v},0.55)`);
      g.addColorStop(0.75, `rgba(${v},${v},${v},0.25)`);
      g.addColorStop(1, "rgba(60,60,60,0.12)");
      x.fillStyle = g;
      x.beginPath();
      x.arc(px + ox, py + oy, q, 0, 7);
      x.fill();
    }
  }
  grain = new THREE.CanvasTexture(c);
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  return grain;
};

export const TAN = "#B07A43";
export const TAN_DARK = "#7A5230";
export const LINING = "#3A2A1E";

export const tanMat = () => {
  const t = grainTex().clone();
  t.needsUpdate = true;
  t.repeat.set(3, 3);
  return new THREE.MeshPhysicalMaterial({ color: "#ffffff", vertexColors: true, roughness: 0.52, metalness: 0, clearcoat: 0.28, clearcoatRoughness: 0.45, bumpMap: t, bumpScale: 0.6, side: THREE.DoubleSide });
};

/* a superellipse helper: keeps the sign, flattens the sides, rounds the corners */
export const sp = (v: number, p: number) => Math.sign(v) * Math.pow(Math.abs(v), p);

/** a grid mesh from a function (i/nu, j/nv) → position + colour; normals are smooth */
export const gridGeo = (nu: number, nv: number, f: (u: number, v: number) => { p: [number, number, number]; c: THREE.Color; uv?: [number, number] }, closeU = false) => {
  const pos: number[] = [];
  const col: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const o = f(i / nu, j / nv);
      pos.push(...o.p);
      col.push(o.c.r, o.c.g, o.c.b);
      uv.push(...(o.uv ?? [i / nu, j / nv]));
    }
  const w = nu + 1;
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * w + i;
      idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w);
    }
  // turn every face outward: the volume the faces enclose from the origin must be positive
  let vol = 0;
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3];
    vol += pos[a] * (pos[b + 1] * pos[c + 2] - pos[b + 2] * pos[c + 1]) - pos[a + 1] * (pos[b] * pos[c + 2] - pos[b + 2] * pos[c]) + pos[a + 2] * (pos[b] * pos[c + 1] - pos[b + 1] * pos[c]);
  }
  if (vol < 0) for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (closeU) {
    // the seam of a closed tube: average the first and last column so no line shows
    const n = g.getAttribute("normal") as THREE.BufferAttribute;
    for (let j = 0; j <= nv; j++) {
      const a = j * w;
      const b = a + nu;
      const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
      n.setXYZ(a, v.x, v.y, v.z);
      n.setXYZ(b, v.x, v.y, v.z);
    }
  }
  return g;
};

/** thread: short capsules laid end to end along a polyline */
export const threadGeo = (pts: THREE.Vector3[], len: number, gap: number, r: number) => {
  const geos: { p: THREE.Vector3; q: THREE.Quaternion }[] = [];
  const Y = new THREE.Vector3(0, 1, 0);
  let acc = 0;
  let next = gap;
  for (let i = 1; i < pts.length; i++) {
    const d = pts[i].distanceTo(pts[i - 1]);
    while (acc + d >= next) {
      const k = (next - acc) / d;
      const p = pts[i - 1].clone().lerp(pts[i], k);
      const dir = pts[i].clone().sub(pts[i - 1]).normalize();
      geos.push({ p, q: new THREE.Quaternion().setFromUnitVectors(Y, dir) });
      next += len + gap;
    }
    acc += d;
  }
  const im = new THREE.InstancedMesh(new THREE.CapsuleGeometry(r, len, 4, 8), new THREE.MeshStandardMaterial({ color: "#E9DFC9", roughness: 0.7 }), geos.length);
  const m = new THREE.Matrix4();
  geos.forEach((g, i) => im.setMatrixAt(i, m.compose(g.p, g.q, new THREE.Vector3(1, 1, 1))));
  im.instanceMatrix.needsUpdate = true;
  im.frustumCulled = false;
  return im;
};
