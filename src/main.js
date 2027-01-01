import * as THREE from 'three';
import { buildShell } from './room/shell.js';
import { buildFurniture } from './room/furniture.js';
import { buildBed } from './room/bed.js';
import { buildWallItems } from './room/wallItems.js';
import { buildClutter } from './room/clutter.js';
import { buildKitchen } from './room/kitchen.js';
import { HALL, buildHall } from './room/hall.js';
import { FRONT, PORCH, buildPorch, buildYard } from './room/porch.js';
import { buildBathroom } from './room/bathroom.js';
import { buildStudy } from './room/study.js';
import { UNUSED, buildUnused } from './room/unused.js';
import { Upstairs } from './room/upstairs.js';
import { K } from './room/shell.js';
import { Lighting } from './room/lighting.js';
import { HOUSE } from './outside/house.js';
import { Outside } from './outside/index.js';
import { VideoCamera, CODED } from './video/VideoCamera.js';
import { Ahead, alike, atOnce, gently, pause } from './video/ahead.js';
import { HandheldCamera, VIEWS, TOURS } from './controls.js';
import { differs, skyAt } from './daylight.js';
import { seasonOf, weatherAt } from './weather.js';

const FPS = 25;
const SHOT_KEYS = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'];
const canvas = document.querySelector('#video');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;

renderer.debug.checkShaderErrors = import.meta.env.DEV;

const camera = new THREE.PerspectiveCamera(45, CODED.w / CODED.h, 0.04, 240);
const doors = [], farDoors = []; // all there are so far; those beyond the hall
const hand = new HandheldCamera(camera, canvas, doors);
const video = new VideoCamera(renderer, { fps: FPS });
const ahead = new Ahead(renderer, video.scene);
const upstairs = new Upstairs();
const pmrem = new THREE.PMREMGenerator(renderer);
video.rehearse(ahead, camera);
const black = ahead.rehearse(() => pmrem.fromScene(new THREE.Scene(), 0.03, 0.05, 20)).texture;

const scene = new THREE.Scene();
const lighting = new Lighting(renderer, scene, pmrem, black), outside = new Outside(renderer, pmrem);
const FIRST = { west: true, hall: true, east: false }; // what is lit before the rest is there

// The light, the weather and the garden are what they would be at the house at the time the
// visitor's clock shows, but for the light when it is `held` to that of the footage.
const clock = { now: () => new Date(), weather: weatherAt, season: seasonOf };
const present = () => { const date = clock.now(); return skyAt(date, clock.weather(date), clock.season(date), held); };
let held = null, sky = present();
const LAMPS = sky.lamps; // the set that is on to begin with

// Put rooms into the scene, and have their shaders compiled while the next ones are built.
async function furnish(rooms, sets) {
  const groups = [...new Set([...(rooms.west ?? []), ...Object.values(rooms).flat()])];
  for (const g of groups) {
    scene.add(g);
    g.updateMatrixWorld(true);
    g.traverse((o) => {
      if (!o.isMesh) return;
      alike(o.material);
      o.matrixAutoUpdate = false;
      if (o.material.isMeshBasicMaterial || o.userData.noShadow) return;
      o.receiveShadow = true;
      o.castShadow = !o.material.transparent || o.material.opacity > 0.8;
    });
  }
  lighting.add(rooms);
  await gently(lighting.compile(ahead, camera, LAMPS, groups, sets));
}

const outdoors = (x, z) => z < FRONT.out || z > HOUSE.z1 || x < HOUSE.x0 || x > HOUSE.x1;

// Doors follow the camera; a jump to another view finds them already open or shut. Until
// the rest of the house is there, only the one to the hall opens.
let toHall, toStudy, toUnused, scenes = [scene], film = { balance: [1, 1, 1], exposure: 0.15 };
// In the shade west of the house the camera opens up and balances for it, as it did in the
// recording: the wall comes out grey and the sky burns away.
const { smoothstep } = THREE.MathUtils;
function meter(x, z) {
  const shade = outdoors(x, z) ? (1 - smoothstep(x, 2.5, 6.5)) * (1 - smoothstep(z, -1, 4.5)) : 0, [r, g, b] = film.balance;
  video.pass.lens.uniforms.uBalance.value.set(r * (1 + 0.1 * shade), g, b * (1 - 0.17 * shade));
  const weak = outdoors(x, z) ? sky.soft * (1 - sky.dusk) : 0; // without much sun it opens up, until it gets dark
  video.pass.exposure.uniforms.uKeyLevel.value = film.exposure * (1 + 0.5 * shade) * (1 + 0.4 * weak);
}
const ajar = (d) => d.t > 0;
const inUnused = (x, z) => x > 5.1 && x < UNUSED.x1 + 0.2 && z > HALL.z1 && z < UNUSED.z1 + 0.1;
// Lamps whose shadows a moving door has put out of date: two are seen to each frame.
const stale = new Set();
function moveDoors(dt, most = 2) {
  const whole = stage >= WHOLE;
  // the unused room is never lit together with what lies beyond the hall's other doors, so
  // its own waits until those are shut, and they wait for it
  const held = (d) => (d === toUnused ? [toStudy, ...farDoors] : d === toStudy || farDoors.includes(d) ? [toUnused] : []).some(ajar);
  for (const d of whole ? doors : [toHall]) if (d.update(hand.pos, dt, held(d))) for (const l of d.lights) stale.add(l);
  const due = [...stale].slice(0, most);
  if (due.length) { lighting.touch(due); for (const l of due) stale.delete(l); }
  if (!whole) return lighting.show(FIRST);
  const { x, z } = hand.pos, out = outdoors(x, z), inside = !out && x < 5.1 && z < K.z0, study = inside || ajar(toStudy), unused = !study && (inUnused(x, z) || ajar(toUnused));
  const west = !out && (inside ? ajar(toStudy) : x < 5.1 || ajar(toHall));
  lighting.show({ west, hall: true, east: !study && !unused && (!west || farDoors.some(ajar)), study, unused });
  lighting.porch.userData.glare.visible = !out;
  outside.door(farDoors[1].t);
  meter(x, z);
  // the yard is only drawn where it can be seen
  const inPorch = x > PORCH.x0 - 0.1 && z < PORCH.z1;
  scenes = out || inPorch || farDoors.slice(0, 2).some(ajar) ? [outside.scene, scene] : [scene];
}

// The main room, kitchen and hall come first, then the rest of the house and the yard, then
// the shaders for the lamps of the other half of the day. Whatever is asked for too early
// waits, under the loading sign.
const ROOMS = 1, WHOLE = 2, ALL = 3;
let stage = 0;
const asked = { view: null, mood: undefined }, loading = document.querySelector('#loading');
const sign = () => loading.classList.toggle('hidden', stage >= ROOMS && asked.view === null && asked.mood === undefined);
function reach(s) {
  stage = s;
  if (asked.view !== null) goTo(asked.view);
  if (asked.mood !== undefined) setMood(asked.mood);
  sign();
}

function expose(settings) {
  film = settings;
  meter(hand.pos.x, hand.pos.z);
  video.reset();
}

// Go over to the light by 'day' or at 'night' as in the footage, or with null back to what it
// is now. The weather and the season stay as they are.
function setMood(mood) {
  const wait = stage < ALL;
  asked.mood = wait ? mood : undefined;
  sign();
  if (wait) return;
  held = mood;
  sky = present();
  job?.return();
  if (sky.season?.day !== outside.season?.day) atOnce(outside.dress(sky.season));
  const settings = lighting.paint(sky, true);
  outside.set(sky, true);
  atOnce(lighting.bounce());
  atOnce(lighting.warm(camera, video.scene));
  expose(settings);
}

// The light changes as time goes by: lamps and colours a little at a time, and what takes
// longer to work out whenever it has become noticeable, spread over many frames.
let job = null;
const spread = (steps) => gently((job = steps));
async function catchUp() {
  const was = sky, next = present(), switched = next.lamps !== was.lamps;
  if (next.season?.day !== outside.season?.day) await spread(outside.dress(next.season));
  if (switched) await spread(lighting.shadows(video.scene, next)); // for when they come on
  if (sky !== was) return; // went over to something else meanwhile
  sky = next;
  film = lighting.paint(sky);
  meter(hand.pos.x, hand.pos.z);
  outside.set(sky);
  if (switched) await spread(lighting.warm(camera, video.scene));
  if (sky === next && differs(sky, lighting.bounced)) await spread(lighting.bounce());
}
let following = false;
async function follow() {
  if (stage >= ROOMS) tell(clock.now());
  if (following || stage < ALL) return;
  following = true;
  await catchUp();
  following = false;
}
setInterval(follow, 10000);
document.addEventListener('visibilitychange', follow);

const turn = {};
function goTo(i) {
  const [x, , z] = VIEWS[i].p, inside = !outdoors(x, z) && ((x < 5.1 && z > K.z0) || (x < HALL.x1 && z > HALL.z0 && z > K.z0 && !inUnused(x, z))), wait = stage < (inside ? ROOMS : WHOLE);
  asked.view = wait ? i : null;
  sign();
  if (wait) return;
  hand.go(i);
  toStudy.wanted = toUnused.wanted = 0; // whatever view came before
  moveDoors(1, Infinity);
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
  if (e.code === 'KeyL') setMood((asked.mood === undefined ? held : asked.mood) ? null : sky.lamps === 'day' ? 'night' : 'day');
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

const shell = buildShell();
await furnish({ west: [shell], shell }, [FIRST]);
const kitchen = buildKitchen(), hall = buildHall();
[toHall, toStudy] = kitchen.userData.doors;
hall.userData.hang(toHall);
toUnused = hall.userData.toUnused;
await furnish({ west: [kitchen], kitchen, hall }, [FIRST]);
let tell; // sets the clock on the wall
for (const build of [buildFurniture, buildBed, buildWallItems, buildClutter]) {
  const things = build();
  tell ??= things.userData.tell;
  await furnish({ west: [things] }, [FIRST]);
}
tell(clock.now());
doors.push(toHall, toStudy, toUnused, ...hall.userData.doors);
await ahead.ready();
expose(lighting.paint(sky, true));
atOnce(lighting.bounce()); // which draws all there is
lighting.fresh = [];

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
    outside.tick(step, camera);
    upstairs.update(camera, step);
    video.capture(scenes, camera);
  }
  video.present();
});
reach(ROOMS);

async function theRest() {
  const porch = buildPorch(); await pause();
  const yard = buildYard(); await pause();
  const bathroom = buildBathroom(); await pause();
  const study = buildStudy(); await pause();
  const unused = buildUnused(); await pause();
  study.userData.hang(toStudy);
  await furnish({ porch, yard, bathroom, study, unused });
  await gently(lighting.compile(ahead, camera, LAMPS, [...lighting.west, hall]));
  await gently(outside.build());
  await gently(outside.dress(sky.season));
  outside.compile(ahead, camera, sky);
  await ahead.ready();
  await gently(lighting.prime(ahead));
  await gently(outside.prime(ahead));
  lighting.paint(sky, true);
  await gently(lighting.shadows(video.scene));
  await gently(lighting.bounce());
  await gently(lighting.warm(camera, video.scene));
  outside.set(sky, true);
  await gently(outside.warm(camera, video.scene));
  farDoors.push(...[porch, yard, bathroom].flatMap((r) => r.userData.doors));
  doors.push(...farDoors);
  lighting.open();
  reach(WHOLE);
  await gently(lighting.compile(ahead, camera, LAMPS === 'day' ? 'night' : 'day'));
  await ahead.ready();
  await gently(lighting.prime(ahead));
  reach(ALL);
}
const ready = theRest();

if (import.meta.env.DEV) Object.assign(window, { room: { THREE, scene, outside, upstairs, moveDoors, frame: () => video.capture(scenes, camera), camera, hand, video, lighting, renderer, doors, goTo, setMood, ready, clock, follow, VIEWS, stage: () => stage } });
