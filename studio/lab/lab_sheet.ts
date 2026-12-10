import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Boxer } from "../src/SparrStancesReel/rig";
import { snap } from "../src/SparrStancesReel/timeline";

const q = new URLSearchParams(location.search);
const times = (q.get("t") || "0").split(",").map(Number);
const view = q.get("v") || "side";
const cols = Math.min(4, times.length);
const rows = Math.ceil(times.length / cols);
const W = 1600, Hh = 900;
const canvas = document.getElementById("c") as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, Hh, false);
renderer.setScissorTest(true);
const scene = new THREE.Scene();
scene.background = new THREE.Color("#1c1c1e");
scene.add(new THREE.AmbientLight(0xffffff, 1.1));
const dl = new THREE.DirectionalLight(0xffffff, 2); dl.position.set(2, 4, 5); scene.add(dl);
const grid = new THREE.GridHelper(8, 16); scene.add(grid);
// ring square
const ring = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(4.6, 4.6).rotateX(-Math.PI / 2)), new THREE.LineBasicMaterial({ color: 0xc21026 }));
scene.add(ring);

new GLTFLoader().load("../public/reel-fighter3d/AnimationLibrary_Godot_Standard.gltf", (g) => {
  const clip = g.animations.find((a) => a.name === "Punch_Enter")!;
  const hb = new Boxer(g.scene, clip), ob = new Boxer(g.scene, clip);
  const hh = new THREE.Group(), oh = new THREE.Group();
  hh.add(hb.obj); oh.add(ob.obj); scene.add(hh, oh);
  const mat = new THREE.MeshStandardMaterial({ color: 0x222222 });
  ob.obj.traverse((o: any) => { if (o.isSkinnedMesh) o.material = mat; });
  times.forEach((t, i) => {
    const s = snap(t);
    hh.position.set(0,0,0); hh.rotation.set(0,0,0); oh.position.set(0,0,0); oh.rotation.set(0,0,0); hh.updateMatrixWorld(true); oh.updateMatrixWorld(true);
    hb.apply(s.h.pose); ob.apply(s.o.pose);
    hh.position.set(s.h.pos[0], 0, s.h.pos[1]); hh.rotation.y = s.h.facing;
    oh.position.set(s.o.pos[0], 0, s.o.pos[1]); oh.rotation.y = s.o.facing;
    const cw = W / cols, ch = Hh / rows;
    const cx = (i % cols) * cw, cy = Hh - (Math.floor(i / cols) + 1) * ch;
    renderer.setViewport(cx, cy, cw, ch); renderer.setScissor(cx, cy, cw, ch);
    const cam = new THREE.PerspectiveCamera(36, cw / ch, 0.1, 100);
    if (view === "top") { cam.position.set(0, 9, 0.01); cam.lookAt(0, 0, 0); }
    else if (view === "side") { cam.position.set(0, 1.6, 6.2); cam.lookAt(0, 0.9, 0); }
    else { cam.position.set(2.6, 2.2, 4.4); cam.lookAt(0, 0.9, 0); }
    renderer.render(scene, cam);
  });
});
