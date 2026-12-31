import * as THREE from 'three';
import { buildShell } from './room/shell.js';
import { buildFurniture } from './room/furniture.js';
import { buildBed } from './room/bed.js';
import { buildWallItems } from './room/wallItems.js';
import { buildClutter } from './room/clutter.js';
import { buildKitchen } from './room/kitchen.js';
import { buildHall } from './room/hall.js';
import { FRONT, PORCH, buildPorch, buildYard } from './room/porch.js';
import { buildBathroom } from './room/bathroom.js';
import { Lighting } from './room/lighting.js';
import { HOUSE } from './outside/house.js';
import { Outside } from './outside/index.js';
import { VideoCamera, CODED } from './video/VideoCamera.js';
import { HandheldCamera, VIEWS, TOURS } from './controls.js';

const FPS = 25;
const SHOT_KEYS = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'];
const canvas = document.querySelector('#video');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;

const scene = new THREE.Scene();
const shell = buildShell();
const kitchen = buildKitchen();
const hall = buildHall(), porch = buildPorch(), yard = buildYard(), bathroom = buildBathroom();
hall.userData.hang(kitchen.userData.doors[0]);
const doors = [kitchen, hall, porch, yard, bathroom].flatMap((r) => r.userData.doors);
const west = [shell, kitchen, buildFurniture(), buildBed(), buildWallItems(), buildClutter()]; // main room and kitchen
scene.add(hall, porch, yard, bathroom, ...west);
scene.updateMatrixWorld(true);
scene.traverse((o) => {
  if (!o.isMesh) return;
  o.matrixAutoUpdate = false;
  if (o.material.isMeshBasicMaterial || o.userData.noShadow) return;
  o.receiveShadow = true;
  o.castShadow = !o.material.transparent || o.material.opacity > 0.8;
});

const camera = new THREE.PerspectiveCamera(45, CODED.w / CODED.h, 0.04, 240);
const hand = new HandheldCamera(camera, canvas, doors);
const video = new VideoCamera(renderer, { fps: FPS });
const lighting = new Lighting(renderer, scene, { shell, kitchen, hall, porch, yard, bathroom, west }), outside = new Outside(renderer);

// Doors follow the camera; a jump to another view finds them already open or shut.
const toHall = kitchen.userData.doors[0], farDoors = [porch, yard, bathroom].flatMap((r) => r.userData.doors);
const ajar = (d) => d.t > 0;
let scenes = [scene];
function moveDoors(dt) {
  for (const d of doors) if (d.update(hand.pos, dt)) lighting.touch(d.lights);
  const { x, z } = hand.pos, out = z < FRONT.out || z > HOUSE.z1 || x > HOUSE.x1, west = !out && (x < 5.1 || ajar(toHall));
  lighting.show({ west, hall: true, east: !west || farDoors.some(ajar) });
  porch.userData.glare.visible = !out;
  outside.door(yard.userData.doors[0].t);
  // the yard is only drawn where it can be seen
  const inPorch = x > PORCH.x0 - 0.1 && z < PORCH.z1;
  scenes = out || inPorch || farDoors.slice(0, 2).some(ajar) ? [outside.scene, scene] : [scene];
}

function setMood(mood) {
  const { balance, exposure } = lighting.set(mood);
  outside.set(mood);
  lighting.warm(camera, video.scene);
  outside.warm(camera, video.scene);
  video.pass.lens.uniforms.uBalance.value.fromArray(balance);
  video.pass.exposure.uniforms.uKeyLevel.value = exposure;
  video.reset();
}
setMood('day');

const turn = {};
function goTo(i) {
  hand.go(i);
  moveDoors(1);
  video.reset();
}

addEventListener('keydown', (e) => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  const shot = SHOT_KEYS.indexOf(e.code);
  if (VIEWS[shot]) goTo(shot);
  if (TOURS[e.code]) {
    const [a, b] = TOURS[e.code], n = turn[e.code] ?? 0;
    turn[e.code] = (n + 1) % (b - a);
    goTo(a + n);
  }
  if (e.code === 'KeyL') setMood(lighting.mood === 'day' ? 'night' : 'day');
  if (e.code === 'KeyV') video.raw = !video.raw;
  if (e.code === 'KeyH') help.classList.toggle('hidden');
});

const help = document.querySelector('#help');
hand.touched = () => { hand.touched = null; setTimeout(() => help.classList.add('hidden'), 3500); };

// The canvas is letterboxed to 16:9 and only ever shows the upscaled 240p frame.
function resize() {
  const w = Math.min(innerWidth, (innerHeight * 16) / 9);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(Math.round(w), Math.round((w * 9) / 16));
}
addEventListener('resize', resize);
resize();

let last = performance.now(), due = 0;
renderer.setAnimationLoop((now) => {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  due += dt;
  if (due >= 1 / FPS) {
    const step = Math.floor(due * FPS) / FPS;
    due -= step;
    hand.update(step);
    moveDoors(step);
    video.capture(scenes, camera);
  }
  video.present();
});

if (import.meta.env.DEV) Object.assign(window, { room: { THREE, scene, outside, frame: () => video.capture(scenes, camera), camera, hand, video, lighting, renderer, doors, goTo, setMood } });
