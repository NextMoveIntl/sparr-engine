import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Boxer } from "../src/SparrStancesReel/rig";
import { Actor, STANCE } from "../src/SparrStancesReel/actor";

const q = new URLSearchParams(location.search);
const times = (q.get("t") || "0,0.2,0.4,0.6,0.8").split(",").map(Number);
const view = q.get("v") || "side";
const test = q.get("test") || "jab";
const canvas = document.getElementById("c") as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(1600, 900, false);
const scene = new THREE.Scene();
scene.background = new THREE.Color("#222");
scene.add(new THREE.AmbientLight(0xffffff, 1.2));
const dl = new THREE.DirectionalLight(0xffffff, 2); dl.position.set(2, 4, 5); scene.add(dl);
scene.add(new THREE.GridHelper(30, 30));

const build = (): Actor => {
  const a = new Actor(0, 0, 0, STANCE.neutral);
  if (test === "jab") { a.punch(0.5, "jab"); a.punch(1.0, "cross"); a.punch(1.4,"jab"); }
  if (test === "stances") { a.setStance(0.5, 1.2, STANCE.wide); a.setStance(2.0, 2.8, STANCE.narrow); a.setStance(3.5, 4.3, STANCE.even); }
  if (test === "move") { a.setStance(0,0.1,STANCE.narrow); a.shuffle(0.5,[0,1],0.4,0.5); a.shuffle(1.1,[0,1],0.4,0.5); a.shuffle(1.7,[1,0],0.4,0.5); a.shuffle(2.3,[0,-1],0.4,0.5); }
  if (test === "push") { a.setStance(0,0.1,STANCE.narrow); a.push(0.5,0,-1,0.35); }
  return a;
};
new GLTFLoader().load("../public/reel-fighter3d/AnimationLibrary_Godot_Standard.gltf", (g) => {
  const clip = g.animations.find((a) => a.name === "Punch_Enter")!;
  const act = build();
  times.forEach((t, i) => {
    const bx = new Boxer(g.scene, clip);
    const o = act.at(t);
    bx.apply(o.pose);
    const holder = new THREE.Group();
    holder.add(bx.obj);
    holder.position.set(o.pos[0] + (i - (times.length - 1) / 2) * 2.2 * (view === "side" ? 0 : 1), 0, o.pos[1]);
    if (view === "side") holder.position.x = o.pos[0]; 
    holder.rotation.y = o.facing;
    if (view === "side") holder.position.z = o.pos[1] + 0; 
    scene.add(holder);
    if (view === "side") holder.position.x = o.pos[0] + 0, holder.position.z = o.pos[1] + (i - (times.length - 1) / 2) * 2.2;
  });
  const cam = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 100);
  if (view === "front") { cam.position.set(0, 1.2, 14); cam.lookAt(0, 0.9, 0); }
  else if (view === "side") { cam.position.set(-14, 1.2, 0); cam.lookAt(0, 0.9, 0); }
  else { cam.position.set(0, 16, 0.01); cam.lookAt(0, 0, 0); }
  renderer.render(scene, cam);
  (window as any).done = 1;
});
