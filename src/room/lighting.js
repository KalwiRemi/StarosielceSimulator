// Two moods from the reference footage: grey daylight and a bare bulb at night.
import * as THREE from 'three';
import { WIN, D, LAMP, K, KITCHEN_LAMP } from './shell.js';
import { HALL_LAMP } from './hall.js';
import { PORCH, PORCH_LAMP } from './porch.js';
import { BATH_LAMP, BATH_WIN } from './bathroom.js';

const MOODS = {
  day: { window: 34, windowColor: '#e9efff', bulb: 5.5, bulbColor: '#ffd9a6', kitchen: 9, pane: 18, hall: 2.6, hallPane: 0.34, porch: 0, porchWindow: 26, yard: 260, garden: 2.2, bath: 5.5, bathWindow: 9, bathView: 3.4, sky: '#f4f8ff', skyGain: 5, glow: 22, hemi: 0.05, bounce: 0.75, exposure: 0.165, balance: [1.0, 0.99, 1.04] },
  night: { window: 0, windowColor: '#ffffff', bulb: 13, bulbColor: '#ffcf9c', kitchen: 9, pane: 0, hall: 5, hallPane: 0.012, porch: 7, porchWindow: 0, yard: 0, garden: 0.06, bath: 6.5, bathWindow: 0, bathView: 0.05, sky: '#26303f', skyGain: 0.5, glow: 60, hemi: 0.02, bounce: 0.7, exposure: 0.145, balance: [1.03, 0.94, 1.2] },
};

export class Lighting {
  constructor(renderer, scene, { shell, kitchen, hall, porch, yard, bathroom, west }) {
    Object.assign(this, { renderer, scene, shell, kitchen, hall, porch, bathroom, west, yard: null, garden: yard.userData.unlit });
    this.scenery = { mats: new Set(), painted: [] };
    yard.userData.standIn.traverse((o) => { if (o.isMesh) o.userData.noShadow ? this.scenery.painted.push(o) : this.scenery.mats.add(o.material); });
    // rooms off the main one each get their own indirect light, seen from `eye`
    this.rooms = [[kitchen, 2.3, 1.45, -1.3], [hall, 7.8, 1.4, -0.85], [porch, 9.25, 1.45, -5.0], [yard, 8.9, 1.3, -7.9], [bathroom, 6.95, 1.4, -5.0]].map(([g, ...eye]) => {
      const mats = new Set();
      g.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) if (m.isMeshStandardMaterial) mats.add(m); });
      return { eye, mats };
    });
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
    const { pane } = kitchen.userData;
    this.pane = spot(K.x0 + 0.34, 1.75, 2.2, -1.35, (pane.z0 + pane.z1) / 2, 1024);
    this.porchWindow = spot(PORCH.x1 - 0.3, 1.8, 8.6, -4.3, -4.8, 1024);
    this.bathWindow = spot((BATH_WIN.x0 + BATH_WIN.x1) / 2, 1.8, 6.3, -4.4, -6.82, 1024);
    this.bathWindow.shadow.camera.near = 0.8;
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
    for (const l of [this.kitchenBulb, this.hallBulb, this.porchBulb, this.bathBulb]) l.shadow.camera.near = 0.3;
    // lamps by the part of the house they light, for show()
    this.parts = { west: [...this.windows, this.bulb, this.kitchenBulb, this.pane], hall: [this.hallBulb], east: [this.porchBulb, this.porchWindow, this.yard, this.bathBulb, this.bathWindow] };
    this.shown = { west: true, hall: true, east: true };
    this.hemi = new THREE.HemisphereLight('#fff6e6', '#6b5136', 0.1);
    scene.add(this.hemi);
    this.pmrem = new THREE.PMREMGenerator(renderer);
  }

  set(mood) {
    const m = MOODS[mood];
    this.mood = mood;
    for (const l of this.windows) { l.color.set(m.windowColor); l.intensity = m.window / this.windows.length; }
    this.bulb.color.set(m.bulbColor); this.bulb.intensity = m.bulb;
    this.kitchenBulb.color.set(m.bulbColor); this.kitchenBulb.intensity = m.kitchen;
    this.kitchen.userData.glow.color.set(m.bulbColor).multiplyScalar(m.glow);
    this.pane.color.set(m.windowColor); this.pane.intensity = m.pane;
    this.hallBulb.color.set(m.bulbColor); this.hallBulb.intensity = m.hall;
    this.hall.userData.glow.color.set(m.bulbColor).multiplyScalar(m.glow);
    this.hall.userData.pane.color.setScalar(m.hallPane); this.hall.userData.glint.color.set('#dfeaf5').multiplyScalar(m.hallPane * 0.8);
    this.porchBulb.color.set(m.bulbColor); this.porchBulb.intensity = m.porch;
    this.porch.userData.glow.color.set(m.porch ? m.bulbColor : '#8d8a80').multiplyScalar(m.porch ? m.glow : 0.3);
    for (const [l, v] of [[this.porchWindow, m.porchWindow], [this.yard, m.yard], [this.bathWindow, m.bathWindow]]) { l.color.set(m.windowColor); l.intensity = v; }
    this.porch.userData.cloth.emissiveIntensity = m.porchWindow * 0.022;
    this.porch.userData.daylight.color.set(m.sky).multiplyScalar(m.skyGain);
    for (const g of this.garden) g.color.set(m.sky).multiplyScalar(m.garden);
    this.bathBulb.color.set(m.bulbColor); this.bathBulb.intensity = m.bath;
    this.bathroom.userData.glow.color.set(m.bulbColor).multiplyScalar(m.glow);
    this.bathroom.userData.daylight.color.set(m.sky).multiplyScalar(m.bathView);
    this.hemi.intensity = m.hemi;
    this.shell.userData.bulb.color.set(m.bulbColor).multiplyScalar(m.glow);
    this.shell.userData.view.color.set(m.sky).multiplyScalar(m.skyGain);
    this.kitchen.userData.daylight.color.set(m.sky).multiplyScalar(m.skyGain * 0.9);
    this.scene.environmentIntensity = m.bounce;
    for (const { mats } of this.rooms) for (const k of mats) k.envMapIntensity = m.bounce;
    this.touch(['bulb', 'kitchenBulb', 'pane', 'hallBulb', 'porchBulb', 'porchWindow', 'yard', 'bathBulb', 'bathWindow']);
    for (const l of this.windows) l.shadow.needsUpdate = true;
    const { shown } = this;
    this.show({ west: true, hall: true, east: true });
    this.standIn(true);
    this.bounce();
    this.standIn(false);
    this.show(shown);
    return m;
  }

  // Whether the yard's stand-in is drawn, or only casts its shadows.
  standIn(on) {
    for (const m of this.scenery.mats) m.colorWrite = m.depthWrite = on;
    for (const o of this.scenery.painted) o.visible = on;
    if (on) this.porch.userData.glare.visible = true; // hidden while the camera is out of doors
  }

  // Every lit surface pays for every lamp in the scene, so the ones in parts of the house
  // that are out of sight behind shut doors are switched off.
  show(parts) {
    this.shown = parts;
    for (const g of this.west) g.visible = parts.west;
    for (const part in this.parts) for (const l of this.parts[part]) {
      const on = parts[part] && l.intensity > 0;
      if (l.visible !== on) { l.visible = on; this.renderer.shadowMap.needsUpdate = true; }
    }
  }

  // Draw the whole house once under each set of lamps that show() is given. Shaders are
  // only built when first drawn with, and that would stall the picture as a door opens.
  warm(camera, target) {
    const { renderer, scene, shown } = this, culled = [];
    scene.traverse((o) => { if (o.isMesh && o.frustumCulled) { o.frustumCulled = false; culled.push(o); } });
    renderer.setRenderTarget(target);
    for (const [west, east] of [[true, false], [false, true], [true, true]]) { this.show({ west, hall: true, east }); renderer.render(scene, camera); }
    renderer.setRenderTarget(null);
    for (const o of culled) o.frustumCulled = true;
    this.show(shown);
  }

  // Redraw these lamps' shadows on the next frame.
  touch(names) {
    for (const n of names) this[n].shadow.needsUpdate = true;
    this.renderer.shadowMap.needsUpdate = true;
  }

  // Capture each lit room into an environment map and light it with that, twice,
  // which stands in for the first bounces of indirect light.
  bounce() {
    const { scene, pmrem } = this;
    const capture = (x, y, z) => pmrem.fromScene(scene, 0.03, 0.05, 20, { position: new THREE.Vector3(x, y, z) });
    const use = (envs) => {
      scene.environment = envs && envs[0].texture;
      this.rooms.forEach(({ mats }, i) => { for (const m of mats) { if (!m.envMap !== !envs) m.needsUpdate = true; m.envMap = envs && envs[i + 1].texture; } });
      this.envs?.forEach((e) => e.dispose());
      this.envs = envs;
    };
    use(null);
    for (let i = 0; i < 2; i++) use([[2.85, 1.45, 2.3], ...this.rooms.map((r) => r.eye)].map((p) => capture(...p)));
  }
}
