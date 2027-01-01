// Lamps and windows of the house. Two sets of settings come from the reference footage, grey
// daylight and a bare bulb at night; what is used is mixed from them for the time it is.
import * as THREE from 'three';
import { WIN, D, LAMP, K, KITCHEN_LAMP } from './shell.js';
import { PANE } from './kitchen.js';
import { HALL_LAMP } from './hall.js';
import { PORCH, PORCH_LAMP } from './porch.js';
import { BATH_LAMP, BATH_WIN } from './bathroom.js';
import { STUDY, STUDY_LAMP, STUDY_WIN } from './study.js';
import { UNUSED, UNUSED_LAMP, UNUSED_WIN } from './unused.js';
import { daylit, mix, through } from '../daylight.js';

const MOODS = {
  day: { window: 34, windowColor: '#e9efff', bulb: 5.5, bulbColor: '#ffd9a6', kitchen: 9, pane: 18, hall: 3.6, hallColor: '#ffecd0', hallPane: 0.34, porch: 0, porchWindow: 26, yard: 260, garden: 2.2, bath: 2.4, bathWindow: 17, bathView: 3.4, study: 5, studyLamp: 0, studyWindow: 9, studyView: ['#8cc0ff', 2.6], unused: 6.5, unusedLamp: 0, unusedWindow: 7, unusedView: 2.4, sky: '#f4f8ff', skyGain: 5, glow: 22, hemi: 0.05, bounce: 0.75, exposure: 0.165, balance: [1.0, 0.99, 1.04] },
  night: { window: 0, windowColor: '#ffffff', bulb: 13, bulbColor: '#ffcf9c', kitchen: 9, pane: 0, hall: 7, hallColor: '#ffdcae', hallPane: 0.012, porch: 7, porchWindow: 0, yard: 0, garden: 0.06, bath: 6.5, bathWindow: 0, bathView: 0.05, study: 5, studyLamp: 2.6, studyWindow: 0, studyView: ['#1f74d6', 0.3], unused: 7, unusedLamp: 3, unusedWindow: 0, unusedView: 0.12, sky: '#26303f', skyGain: 0.5, glow: 60, hemi: 0.02, bounce: 0.7, exposure: 0.145, balance: [1.03, 0.94, 1.2] },
};

// Lamps that are only on in one of the two, and which side of the house each window is on.
// Every other number or colour goes smoothly from one to the other.
const SWITCHED = ['porch', 'studyLamp', 'unusedLamp'];
const WINDOWS = { window: 's', pane: 'w', porchWindow: 'e', yard: 'n', bathWindow: 'n', studyWindow: 'n', unusedWindow: 's' };
// The settings under this sky. Window lamps stay on, if only just, for as long as the day's
// set of lamps is: how many are lit decides which shaders are used.
function settings(sky) {
  const { day, night } = MOODS, m = {}, set = MOODS[sky.lamps];
  for (const k in day) m[k] = SWITCHED.includes(k) ? set[k] : k in WINDOWS ? (set[k] && Math.max(1e-3, day[k] * sky.light)) : ['studyView', 'sky', 'windowColor'].includes(k) ? day[k] : mix(day[k], night[k], sky.dusk);
  return m;
}

// Where each room's indirect light is seen from. All but the main room's lights only that room.
const EYES = { main: [2.85, 1.45, 2.3], kitchen: [2.3, 1.45, -1.3], hall: [7.8, 1.4, -0.85], porch: [9.25, 1.45, -5.0], yard: [8.9, 1.3, -7.9], bathroom: [7.15, 1.4, -5.5], study: [3.4, 1.5, -3.7], unused: [6.75, 1.5, 1.9] };
// The parts of the house whose lamps can be on together: the hall is always one of them. The
// gabinet and the unused room are never lit along with the east or each other, and have as
// many lamps of each kind, so that they can do with the shaders there are for that.
const ANNEX = { study: { west: true, hall: true, east: false, study: true }, unused: { west: true, hall: true, east: false, unused: true } };
const annexOf = (parts) => Object.keys(ANNEX).find((name) => parts[name]);
const SETS = [...[[true, false], [false, true], [true, true]].map(([west, east]) => ({ west, hall: true, east })), ...Object.values(ANNEX).flatMap((s) => [s, { ...s, west: false }])];
const nowhere = new THREE.PerspectiveCamera(); nowhere.position.y = 1e4; nowhere.updateMatrixWorld();

export class Lighting {
  // `black` is an environment map with no light in it. Surfaces start with that rather than
  // with none, which would take a second set of shaders just for the first bounce.
  constructor(renderer, scene, pmrem, black) {
    Object.assign(this, { renderer, scene, pmrem, black, west: [], east: [], garden: [], closed: false, level: new Map(), fresh: [] });
    this.scenery = { mats: new Set(), painted: [] };
    this.rooms = [{ eye: EYES.main }];
    scene.environment = black;
    const cx = (WIN.x0 + WIN.x1) / 2;
    const spot = (x, y, tx, tz, z = D - 0.42, size = 2048) => {
      const l = new THREE.SpotLight('#fff', 1, 0, 1.25, 1, 2);
      l.position.set(x, y, z);
      l.target.position.set(tx, 0.55, tz);
      l.castShadow = true;
      l.shadow.mapSize.set(size, size);
      l.shadow.camera.near = 0.1; l.shadow.camera.far = 16;
      l.shadow.autoUpdate = false;
      l.shadow.radius = 5; l.shadow.bias = -0.0004; l.shadow.normalBias = 0.012;
      scene.add(l, l.target);
      return l;
    };
    // several emitters spread over the window soften the shadows
    this.windows = [spot(cx - 0.45, 1.95, 2.9, 1.0), spot(cx + 0.45, 1.55, 2.3, 0.9), spot(cx, 2.15, 2.6, 0.4)];
    this.pane = spot(K.x0 + 0.34, 1.75, 2.2, -1.35, (PANE.z0 + PANE.z1) / 2, 1024);
    this.porchWindow = spot(PORCH.x1 - 0.3, 1.8, 8.6, -4.3, -4.8, 1024);
    this.bathWindow = spot((BATH_WIN.x0 + BATH_WIN.x1) / 2 + 0.1, 1.85, 7.15, -4.9, -6.84, 1024);
    this.bathWindow.shadow.camera.near = 0.3;
    const sx = (STUDY_WIN.x0 + STUDY_WIN.x1) / 2;
    this.studyWindows = [[-0.3, 1.5, 3.6, -3.3], [0.3, 1.75, 3.9, -2.95], [0, 1.95, 2.9, -3.4]].map(([dx, y, tx, tz]) => spot(sx + dx, y, tx, tz, STUDY.z0 + 0.3, 1024));
    const ux = (UNUSED_WIN.x0 + UNUSED_WIN.x1) / 2;
    this.unusedWindows = [[-0.35, 1.6, 6.6, 1.2], [0.35, 1.75, 7.6, 1.4], [0, 1.95, 7.0, 2.0]].map(([dx, y, tx, tz]) => spot(ux + dx, y, tx, tz, UNUSED.z1 - 0.34, 1024));
    for (const l of [...this.studyWindows, ...this.unusedWindows]) l.shadow.camera.near = 0.3;
    // sky over the yard, in through the front door and the window beside it
    this.yard = spot(9.9, 3.4, 9.0, -6.6, -12.2);
    this.yard.angle = 0.6;
    this.yard.shadow.camera.near = 3; // the bias grows with distance over near, and this lamp is far off
    const point = (x, y, z) => {
      const l = new THREE.PointLight('#fff', 1, 0, 2);
      l.position.set(x, y, z);
      l.castShadow = true;
      l.shadow.mapSize.set(1024, 1024);
      l.shadow.camera.near = 0.06; l.shadow.camera.far = 16;
      l.shadow.autoUpdate = false;
      l.shadow.radius = 4; l.shadow.bias = -0.002; l.shadow.normalBias = 0.015;
      scene.add(l);
      return l;
    };
    this.bulb = point(LAMP.x, LAMP.y, LAMP.z);
    this.kitchenBulb = point(KITCHEN_LAMP.x, KITCHEN_LAMP.y, KITCHEN_LAMP.z);
    this.hallBulb = point(HALL_LAMP.x, HALL_LAMP.y, HALL_LAMP.z);
    this.porchBulb = point(PORCH_LAMP.x, PORCH_LAMP.y, PORCH_LAMP.z);
    this.bathBulb = point(BATH_LAMP.x, BATH_LAMP.y, BATH_LAMP.z);
    this.studyBulb = point(STUDY_LAMP.x, STUDY_LAMP.y, STUDY_LAMP.z);
    this.studyLamp = point(STUDY_LAMP.x + 0.35, STUDY_LAMP.y + 0.05, STUDY_LAMP.z + 0.5);
    this.unusedBulb = point(UNUSED_LAMP.x, UNUSED_LAMP.y, UNUSED_LAMP.z);
    this.unusedLamp = point(UNUSED_LAMP.x + 0.35, UNUSED_LAMP.y + 0.05, UNUSED_LAMP.z - 0.75);
    for (const l of [this.kitchenBulb, this.hallBulb, this.porchBulb, this.bathBulb, this.studyBulb, this.studyLamp, this.unusedBulb, this.unusedLamp]) l.shadow.camera.near = 0.3;
    // lamps by the part of the house they light, for show()
    this.parts = { west: [...this.windows, this.bulb, this.kitchenBulb, this.pane], hall: [this.hallBulb], east: [this.porchBulb, this.porchWindow, this.yard, this.bathBulb, this.bathWindow], study: [this.studyBulb, this.studyLamp, ...this.studyWindows], unused: [this.unusedBulb, this.unusedLamp, ...this.unusedWindows] };
    this.shown = { west: true, hall: true, east: false };
    this.hemi = new THREE.HemisphereLight('#fff6e6', '#6b5136', 0.1);
    scene.add(this.hemi);
  }

  // Take on some rooms. Those in the west are shell, kitchen and what stands in them; the
  // rest stay out of the picture until open().
  add({ west = [], ...rooms }) {
    this.west.push(...west);
    for (const name in rooms) {
      const g = rooms[name], mats = new Set();
      if (name in EYES) {
        g.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) if (m.isMeshStandardMaterial) { mats.add(m); m.envMap = this.black; } });
        this.rooms.push({ eye: EYES[name], mats, parts: ANNEX[name] });
      }
      if (name === 'yard') {
        this.garden = g.userData.unlit;
        g.userData.standIn.traverse((o) => { if (o.isMesh) o.userData.noShadow ? this.scenery.painted.push(o) : this.scenery.mats.add(o.material); });
        this.standIn(false);
      } else this[name] = g;
      if (['porch', 'yard', 'bathroom'].includes(name)) { this.east.push(g); g.visible = false; this.closed = true; }
      if (name in ANNEX) g.visible = false;
    }
  }

  open() { this.closed = false; this.show(this.shown); }
  get annexes() { return Object.keys(ANNEX).filter((name) => this[name]).map((name) => this[name]); }
  get groups() { return [...this.west, this.hall, ...this.east, ...this.annexes]; }

  // How bright each lamp is.
  levels(m) {
    const { windows } = this;
    return new Map([...windows.map((l) => [l, m.window / windows.length]), [this.bulb, m.bulb], [this.kitchenBulb, m.kitchen], [this.pane, m.pane], [this.hallBulb, m.hall], [this.porchBulb, m.porch], [this.porchWindow, m.porchWindow], [this.yard, m.yard], [this.bathBulb, m.bath], [this.bathWindow, m.bathWindow], [this.studyBulb, m.study], [this.studyLamp, m.studyLamp], ...this.studyWindows.map((l) => [l, m.studyWindow / 3]), [this.unusedBulb, m.unused], [this.unusedLamp, m.unusedLamp], ...this.unusedWindows.map((l) => [l, m.unusedWindow / 3])]);
  }

  // Set the lamps, and everything that glows, for the light there is. Unless it is a fresh
  // start, lamps that were off must have had their shadows drawn: see shadows().
  paint(sky, fresh = false) {
    const m = settings(sky), glow = (o, v = m.glow) => o.userData.glow.color.set(m.bulbColor).multiplyScalar(v), { shell, kitchen, hall, porch, bathroom, study, unused } = this;
    this.sky = sky;
    this.level = this.levels(m);
    for (const [l, v] of this.level) { l.intensity = v; if (l.isPointLight) l.color.set(m.bulbColor); }
    const { windows, pane, porchWindow, yard, bathWindow, studyWindows, unusedWindows } = this;
    for (const [side, lamps] of Object.entries({ s: [...windows, ...unusedWindows], w: [pane], e: [porchWindow], n: [yard, bathWindow, ...studyWindows] })) {
      const light = new THREE.Color(m.windowColor).multiply(through(sky, side));
      for (const l of lamps) l.color.copy(light);
    }
    // what shows through a window on that side
    const view = (o, side, gain, color = (k) => k.sky) => { const [a, b] = [MOODS.day, MOODS.night].map((k) => new THREE.Color(color(k)).multiplyScalar(gain(k))); o.color.copy(daylit(sky, a.multiply(through(sky, side)), b)); };
    const dim = (k) => daylit(sky, new THREE.Color().setScalar(MOODS.day[k]), new THREE.Color().setScalar(MOODS.night[k])).g;
    this.hallBulb.color.set(m.hallColor);
    this.hemi.intensity = m.hemi;
    this.scene.environmentIntensity = m.bounce;
    for (const { mats } of this.rooms) for (const k of mats ?? []) k.envMapIntensity = m.bounce;
    shell.userData.bulb.color.set(m.bulbColor).multiplyScalar(m.glow);
    view(shell.userData.view, 's', (k) => k.skyGain);
    glow(kitchen); view(kitchen.userData.daylight, 'w', (k) => k.skyGain * 0.9);
    glow(hall); hall.userData.pane.color.setScalar(dim('hallPane')); hall.userData.glint.color.set('#dfeaf5').multiplyScalar(dim('hallPane') * 0.8);
    if (porch) {
      if (m.porch) glow(porch); else porch.userData.glow.color.set('#8d8a80').multiplyScalar(0.3);
      porch.userData.cloth.emissiveIntensity = m.porchWindow * 0.022;
      view(porch.userData.daylight, 'e', (k) => k.skyGain);
    }
    for (const g of this.garden) view(g, 'n', (k) => k.garden);
    if (bathroom) { glow(bathroom); view(bathroom.userData.daylight, 'n', (k) => k.bathView); }
    if (study) { glow(study); view(study.userData.daylight, 'n', (k) => k.studyView[1], (k) => k.studyView[0]); }
    if (unused) { glow(unused, m.glow * 0.5); view(unused.userData.daylight, 's', (k) => k.unusedView); }
    if (fresh) for (const l of this.level.keys()) l.shadow.needsUpdate = this.renderer.shadowMap.needsUpdate = true;
    return m;
  }

  // Whether the yard's stand-in is drawn, or only casts its shadows.
  standIn(on) {
    for (const m of this.scenery.mats) m.colorWrite = m.depthWrite = on;
    for (const o of this.scenery.painted) o.visible = on;
    if (on && this.porch) this.porch.userData.glare.visible = true; // hidden while the camera is out of doors
  }

  // Every lit surface pays for every lamp in the scene, so the ones in parts of the house
  // that are out of sight behind shut doors are switched off.
  show(parts, level = this.level, closed = this.closed) {
    this.shown = parts;
    for (const g of this.west) g.visible = parts.west;
    for (const g of this.east) g.visible = !closed && !annexOf(parts);
    for (const name in ANNEX) if (this[name]) this[name].visible = !!parts[name];
    for (const part in this.parts) for (const l of this.parts[part]) {
      const on = !!parts[part] && level.get(l) > 0;
      if (l.visible !== on) { l.visible = on; this.renderer.shadowMap.needsUpdate = true; }
    }
  }

  // Do something with the whole house showing, as far as there is any yet, and then put
  // back what the camera sees.
  whole(act, parts = { west: true, hall: true, east: this.east.length > 0 }, level = this.level) {
    const { shown } = this;
    this.show(parts, level, false);
    this.standIn(true);
    const result = act();
    this.standIn(false);
    this.show(shown);
    return result;
  }

  // The steps below can be spread over many frames.

  // Ask for the shaders these groups need with the day's or the night's lamps on, in each
  // part of the house.
  *compile(ahead, camera, lamps, groups = this.groups, sets = SETS) {
    const level = this.levels(MOODS[lamps]);
    for (const parts of sets) for (const g of groups) {
      const annex = this[annexOf(parts)];
      if (annex && g !== annex) continue;
      const lit = this.annexes.includes(g) ? g === annex : parts.west || !this.west.includes(g);
      const fresh = this.whole(() => ahead.compile(g, camera, this.scene, lit), parts, level);
      this.fresh.push(...fresh.map((o) => ({ o, parts, level })));
      yield;
    }
  }

  // Use each of those shaders for the first time.
  *prime(ahead) {
    for (const { o, parts, level } of this.fresh.splice(0)) for (const target of annexOf(parts) || (parts.west && parts.east) ? [ahead.target, ahead.cube] : [ahead.target]) {
      this.whole(() => ahead.prime(o, this.scene, target), parts, level);
      yield;
    }
  }

  // Draw the shadows, a lamp at a time: of all that are on, or of those that `next` will
  // have on and that are still off.
  *shadows(target, next) {
    const { renderer, scene } = this, level = next ? this.levels(settings(next)) : this.level;
    for (const [l, v] of level) {
      if (!v || (next && this.level.get(l))) continue;
      l.shadow.needsUpdate = renderer.shadowMap.needsUpdate = true;
      this.whole(() => { renderer.setRenderTarget(target); renderer.render(scene, nowhere); renderer.setRenderTarget(null); }, Object.values(ANNEX).find((s) => this.parts[annexOf(s)].includes(l)), level);
      yield;
    }
  }

  // Draw everything once under each set of lamps. The first time it is drawn, a thing has
  // to be handed to the graphics card, and that would stall the picture as a door opens.
  *warm(camera, target) {
    const { renderer, scene, groups } = this;
    for (const parts of SETS) for (const g of groups) {
      if ((!parts.west && this.west.includes(g)) || (this.annexes.includes(g) ? g : undefined) !== this[annexOf(parts)]) continue;
      this.whole(() => {
        const others = groups.filter((o) => o !== g && o.visible), culled = [], { needsUpdate } = renderer.shadowMap;
        renderer.shadowMap.needsUpdate = false; // not with most things missing
        for (const o of others) o.visible = false;
        g.traverse((o) => { if (o.isMesh && o.frustumCulled) { o.frustumCulled = false; culled.push(o); } });
        renderer.setRenderTarget(target);
        renderer.render(scene, camera);
        renderer.setRenderTarget(null);
        renderer.shadowMap.needsUpdate = needsUpdate;
        for (const o of culled) o.frustumCulled = true;
        for (const o of others) o.visible = true;
      }, parts);
      yield;
    }
  }

  // Redraw these lamps' shadows on the next frame.
  touch(names) {
    for (const n of names) this[n].shadow.needsUpdate = true;
    this.renderer.shadowMap.needsUpdate = true;
  }

  // Capture each of these rooms into an environment map and light it with that, twice,
  // which stands in for the first bounces of indirect light. Between steps the rooms look as
  // they did before, so it can be done anew while somebody is walking about.
  *bounce(rooms = this.rooms) {
    const light = ({ mats }, map) => { if (mats) for (const m of mats) m.envMap = map; else this.scene.environment = map; };
    const { sky } = this;
    let envs = [], next = [];
    try {
      for (let i = 0; i < 2; i++) {
        for (const { eye, parts } of rooms) {
          rooms.forEach((r, k) => light(r, envs[k]?.texture ?? this.black));
          next.push(this.whole(() => this.pmrem.fromScene(this.scene, 0.03, 0.05, 20, { position: new THREE.Vector3(...eye) }), parts));
          for (const r of rooms) light(r, r.env?.texture ?? this.black);
          yield;
        }
        for (const e of envs) e.dispose();
        [envs, next] = [next, []];
      }
      rooms.forEach((r, k) => { light(r, envs[k].texture); r.env?.dispose(); r.env = envs[k]; });
      envs = [];
      this.bounced = sky;
    } finally { for (const e of [...envs, ...next]) e.dispose(); } // given up half way
  }
}
