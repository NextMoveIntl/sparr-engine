import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";

const canvas = document.getElementById("c") as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(1600, 900, false);
const scene = new THREE.Scene();
scene.background = new THREE.Color("#222");
scene.add(new THREE.AmbientLight(0xffffff, 1.2));
const dl = new THREE.DirectionalLight(0xffffff, 2); dl.position.set(2, 4, 5); scene.add(dl);
const grid = new THREE.GridHelper(20, 20); scene.add(grid);
const cam = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 100);
cam.position.set(0, 1.1, 9); cam.lookAt(0, 0.9, 0);

new GLTFLoader().load("../public/reel-fighter3d/AnimationLibrary_Godot_Standard.gltf", (g) => {
  const picks: [string, number][] = [["Idle_Loop", 0], ["Punch_Enter", 99], ["Punch_Jab", 0], ["Punch_Jab", 0.5], ["Punch_Cross", 0], ["Punch_Cross", 0.5], ["Punch_Jab", 99]];
  picks.forEach(([name, tfrac], i) => {
    const obj = clone(g.scene);
    const clip = g.animations.find((a) => a.name === name)!;
    const mx = new THREE.AnimationMixer(obj);
    const a = mx.clipAction(clip); a.play();
    a.time = tfrac === 99 ? clip.duration - 0.001 : tfrac * clip.duration;
    mx.update(0);
    obj.position.set((i - 3) * 1.6, 0, 0);
    scene.add(obj);
    console.log(name, clip.duration, tfrac);
  });
  renderer.render(scene, cam);
  (window as any).done = true;
});
