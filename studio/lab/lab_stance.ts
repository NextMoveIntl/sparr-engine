import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Boxer, type Pose } from "../src/SparrStancesReel/rig";

const canvas = document.getElementById("c") as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(1600, 900, false);
const scene = new THREE.Scene();
scene.background = new THREE.Color("#222");
scene.add(new THREE.AmbientLight(0xffffff, 1.2));
const dl = new THREE.DirectionalLight(0xffffff, 2); dl.position.set(2, 4, 5); scene.add(dl);
scene.add(new THREE.GridHelper(20, 20));
const cam = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 100);

const mk = (lat: number, st: number, crouch: number, weight: number): Pose => ({
  footL: { x: lat / 2, z: st / 2, lift: 0, yaw: 0.35 },
  footR: { x: -lat / 2, z: -st / 2, lift: 0, yaw: 0.6 },
  weight, crouch, torsoYaw: 0.5, torsoLean: 0, torsoSide: 0,
  handL: { x: 0, y: 0, z: 0 }, handR: { x: 0, y: 0, z: 0 }, headNod: 0,
});
const view = (new URLSearchParams(location.search).get("v") || "front");
new GLTFLoader().load("../public/reel-fighter3d/AnimationLibrary_Godot_Standard.gltf", (g) => {
  const clip = g.animations.find((a) => a.name === "Punch_Enter")!;
  const poses: Pose[] = [
    mk(0.40, 0.36, 0.10, 0.5),   // neutral
    mk(0.66, 0.30, 0.20, 0.55),  // wide
    mk(0.22, 0.34, 0.05, 0.35),  // narrow
    mk(0.40, 0.34, 0.12, 0.5),   // 50/50
  ];
  const jab = mk(0.40, 0.36, 0.10, 0.6); jab.handL = { x: 0, y: 0.05, z: 0.5 }; jab.torsoYaw = 0.3;
  const cross = mk(0.40, 0.36, 0.10, 0.4); cross.handR = { x: 0.1, y: 0.05, z: 0.55 }; cross.torsoYaw = -0.3;
  poses.push(jab, cross);
  poses.forEach((p, i) => {
    const bx = new Boxer(g.scene, clip);
    bx.apply(p);
    if (i===0){const w=(n:string)=>bx.b[n].getWorldPosition(new THREE.Vector3()).toArray().map(v=>+v.toFixed(2));console.log('guardHandL',bx.guard.handL.toArray().map(v=>+v.toFixed(2)),'shL',bx.guard.shoulderL.toArray().map(v=>+v.toFixed(2)),'nowHandL',w('hand.L'),'nowUpL',w('upper_arm.L'),'forearm',w('forearm.L'),'len',bx.lenUp,bx.lenFore);}
    bx.obj.position.set((i - 2.5) * 1.5, 0, 0);
    scene.add(bx.obj);
  });
  if (view === "front") { cam.position.set(0, 1.1, 9); cam.lookAt(0, 0.9, 0); }
  else { cam.position.set(9, 1.1, 0); cam.lookAt(0, 0.9, 0); }
  renderer.render(scene, cam);
});
