// Everything out of doors is a scene of its own, drawn before the rooms into the same
// picture and depth. Its lamps are the sun or the moon, the sky, and at night whatever the
// porch lamp throws out through the front door.
import * as THREE from 'three';
import * as P from './paint.js';
import { GROUND, buildHouse } from './house.js';
import { GROUNDS } from './yard.js';
import { WEST } from './west.js';
import { STREET } from './street.js';
import { PORCH_LAMP } from '../room/porch.js';
import { alike } from '../video/ahead.js';
import { REFERENCE as MOON, daylit, looksOther, mix, sunColor } from '../daylight.js';
import { exposed, lookDown, shared } from './cover.js';
import { Falling } from './falling.js';

// As in the footage, by day and at night. See daylight.js.
const MOODS = {
  day: { sun: 27, color: '#fff0d8', sky: '#ffffff', gain: 5.6, fill: 0.3, shade: '#9fbcff', lamp: 0 },
  night: { sun: 0.5, color: '#a9beff', sky: '#22345c', gain: 0.32, fill: 0.8, shade: '#22345c', lamp: 14 },
};

export class Outside {
  constructor(renderer, pmrem) {
    Object.assign(this, { renderer, pmrem, garden: [], falling: new Falling() });
    const scene = (this.scene = new THREE.Scene());
    scene.fog = new THREE.Fog('#ffffff', 26, 210);
    const sun = (this.sun = new THREE.DirectionalLight('#fff', 1)), c = sun.shadow.camera;
    sun.target.position.set(9, 0, -3); sun.position.copy(sun.target.position).addScaledVector(MOON, 40);
    sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.autoUpdate = false;
    Object.assign(c, { left: -19, right: 19, top: 17, bottom: -17, near: 5, far: 75 });
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 1.6;
    scene.add(sun, sun.target);
    const spill = (this.spill = new THREE.SpotLight('#ffcf9c', 0, 0, 0.95, 0.4, 2)), { x, y, z } = PORCH_LAMP;
    spill.position.set(x, y, z); spill.target.position.set(8.75, -0.4, -9); spill.castShadow = true;
    Object.assign(spill.shadow, { autoUpdate: false, bias: -0.0006, normalBias: 0.02, radius: 3 }); spill.shadow.mapSize.set(1024, 1024);
    spill.shadow.camera.near = 0.5; spill.shadow.camera.far = 30;
    scene.add(spill, spill.target);
  }

  // Building it is spread over many frames, and so is all that follows.
  *build() {
    const { scene } = this, add = (o, y = 0) => {
      o.position.y += y;
      scene.add(o);
      o.updateMatrixWorld(true);
      o.traverse((m) => {
        if (!m.isMesh) return;
        alike(m.material); exposed(m.material);
        if (m.userData.dress) this.garden.push(m);
        m.matrixAutoUpdate = false;
        if (m.material.isMeshBasicMaterial) return;
        m.receiveShadow = true; m.castShadow = !m.userData.noShadow;
      });
    };
    add(buildHouse()); yield;
    for (const part of [...GROUNDS, ...WEST, ...STREET]) { add(part(), GROUND); yield; }
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(116, 48, 24), new THREE.MeshBasicMaterial({ map: P.sky(), side: THREE.BackSide, depthWrite: false, fog: false }));
    this.horizon = new THREE.Mesh(new THREE.CylinderGeometry(105, 105, 13, 64, 1, true), new THREE.MeshBasicMaterial({ map: P.skyline(), side: THREE.BackSide, transparent: true, depthWrite: false, fog: false }));
    this.horizon.position.set(9, GROUND + 5.6, -4); this.horizon.material.map.repeat.x = 3;
    this.dome.position.set(9, 0, -4); this.dome.renderOrder = -2; this.horizon.renderOrder = -1;
    add(this.dome); add(this.horizon); yield;
    lookDown(this.renderer, scene);
    scene.add(this.falling.rain, this.falling.snow);
  }

  // Put the garden into that season, a part at a time.
  *dress(season) {
    for (const o of this.garden) { o.userData.dress(season); yield; }
    this.season = season;
    this.drawn = null; // it throws other shadows now
  }

  // Colours follow the clock all the time. What has to be drawn for them, the sky, its light
  // in the shade and the shadows, is only done again once there would be a difference to see.
  set(sky, fresh = false) {
    const { day, night } = MOODS, { scene, sun, dome, horizon } = this, { mist, weather } = sky, up = sky.height > -1.2, late = sky.low * (1 - sky.night);
    // low cloud at night is lit from below by the town, the more so over snow
    const lit = sky.overcast * (0.6 + 1.9 * weather.cover), dark = (k) => mix(night[k], '#4d4a58', sky.overcast * 0.75).multiplyScalar(night.gain * (1 + lit));
    const tone = (k, by = day[k]) => daylit(sky, new THREE.Color(by).multiplyScalar(day.gain), dark(k)), seen = tone('sky');
    sun.color.copy(up ? mix(day.color, sunColor(sky), sky.low) : mix(night.color, night.color, 0));
    sun.intensity = up ? day.sun * sky.beam : night.sun * sky.night * sky.clear;
    dome.material.color.copy(seen); horizon.material.color.copy(seen).multiplyScalar(0.62 * (1 - 0.45 * late));
    horizon.material.opacity = 1 - Math.min(1, mist * 1.4);
    Object.assign(scene.fog, { near: 26 * (1 - mist) ** 2, far: 210 * 0.15 ** mist });
    shared.uCover.value = weather.cover; shared.uWet.value = weather.wet;
    this.falling.set(weather, new THREE.Color().copy(seen).multiplyScalar(0.62));
    scene.fog.color.copy(seen).multiplyScalar(0.8).multiply(mix('#ffffff', '#e8bb9a', late));
    scene.environmentIntensity = mix(mix(day.fill, 0.75, sky.soft), night.fill, sky.dusk);
    this.lamp = MOODS[sky.lamps].lamp;
    if (!fresh && this.drawn && !looksOther(sky, this.drawn)) return;
    this.drawn = sky;
    sun.position.copy(sun.target.position).addScaledVector(up ? sky.sun : MOON, 40); sun.updateMatrixWorld();
    dome.material.map.userData.paint(sky);
    const woods = `${sky.season?.day} ${Math.round(weather.cover * 6)}`;
    if (woods !== this.woods) { this.woods = woods; horizon.material.map.userData.paint(sky.season, weather.cover); }
    // the sky alone lights the shade: bluer than it looks to an overexposed camera, and
    // dimmer for the house and trees in its way
    const above = new THREE.Scene(); above.add(dome); dome.material.color.copy(tone('shade', mix(day.shade, '#dfe6f6', sky.soft * 0.85)));
    this.env?.dispose(); this.env = this.pmrem.fromScene(above, 0.02, 1, 200);
    scene.add(dome); dome.material.color.copy(seen);
    scene.environment = this.env.texture;
    sun.shadow.needsUpdate = this.spill.shadow.needsUpdate = this.renderer.shadowMap.needsUpdate = true;
  }

  // Once a frame, for what is coming down.
  tick(dt, camera) { if (this.falling.rain.visible || this.falling.snow.visible) this.falling.tick(dt, camera); }

  // How far the front door stands open, 0 to 1.
  door(t) { this.spill.intensity = this.lamp * t; }

  // Ask for all the shaders. Its lamps are always both on, so one lot does at any time.
  compile(ahead, camera, sky) {
    ahead.rehearse(() => this.set(sky, true)); // for the picture of the sky
    this.fresh = ahead.compile(this.scene, camera, this.scene);
  }

  *prime(ahead) { for (const o of this.fresh.splice(0)) { ahead.prime(o, this.scene, ahead.target); yield; } }

  // Draw all of it once, shadows too, so that nothing is left to build when the door opens.
  *warm(camera, target) {
    const { renderer, scene } = this, parts = scene.children.filter((o) => o.isMesh || o.isGroup);
    const draw = () => { renderer.setRenderTarget(target); renderer.render(scene, camera); renderer.setRenderTarget(null); };
    for (const part of parts) {
      const culled = [];
      for (const o of parts) o.visible = o === part;
      part.traverse((o) => { if (o.isMesh && o.frustumCulled) { o.frustumCulled = false; culled.push(o); } });
      draw();
      for (const o of culled) o.frustumCulled = true;
      for (const o of parts) o.visible = true;
      yield;
    }
    for (const l of [this.sun, this.spill]) { l.shadow.needsUpdate = renderer.shadowMap.needsUpdate = true; draw(); yield; }
  }
}
