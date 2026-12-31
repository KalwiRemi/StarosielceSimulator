// Everything out of doors is a scene of its own, drawn before the rooms into the same
// picture and depth. Its lamps are the sun or the moon, the sky, and at night whatever the
// porch lamp throws out through the front door.
import * as THREE from 'three';
import * as P from './paint.js';
import { GROUND, buildHouse } from './house.js';
import { buildGrounds } from './yard.js';
import { buildStreet } from './street.js';
import { PORCH_LAMP } from '../room/porch.js';

const SUN = new THREE.Vector3(0.62, 0.6, 0.5).normalize(); // towards it: low, in the south-east
const MOODS = {
  day: { sun: 27, color: '#fff0d8', sky: '#ffffff', gain: 5.6, fill: 0.3, shade: '#9fbcff', lamp: 0 },
  night: { sun: 0.5, color: '#a9beff', sky: '#22345c', gain: 0.32, fill: 0.8, shade: '#22345c', lamp: 14 },
};

export class Outside {
  constructor(renderer) {
    this.renderer = renderer;
    const scene = (this.scene = new THREE.Scene());
    const grounds = buildGrounds(), street = buildStreet();
    grounds.position.y = street.position.y = GROUND;
    scene.add(buildHouse(), grounds, street);
    const u = Math.atan2(SUN.z, -SUN.x) / (Math.PI * 2) + 0.5;
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(116, 48, 24), new THREE.MeshBasicMaterial({ map: P.sky(u, Math.acos(SUN.y) / Math.PI), side: THREE.BackSide, depthWrite: false, fog: false }));
    this.horizon = new THREE.Mesh(new THREE.CylinderGeometry(105, 105, 13, 64, 1, true), new THREE.MeshBasicMaterial({ map: P.skyline(), side: THREE.BackSide, transparent: true, depthWrite: false, fog: false }));
    this.horizon.position.set(9, GROUND + 5.6, -4); this.horizon.material.map.repeat.x = 3;
    this.dome.position.set(9, 0, -4); this.dome.renderOrder = -2; this.horizon.renderOrder = -1;
    scene.add(this.dome, this.horizon);
    scene.fog = new THREE.Fog('#ffffff', 26, 210);
    scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      if (!o.isMesh) return;
      o.matrixAutoUpdate = false;
      if (o.material.isMeshBasicMaterial) return;
      o.receiveShadow = true; o.castShadow = !o.userData.noShadow;
    });
    const sun = (this.sun = new THREE.DirectionalLight('#fff', 1)), c = sun.shadow.camera;
    sun.target.position.set(9, 0, -3); sun.position.copy(sun.target.position).addScaledVector(SUN, 40);
    sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.autoUpdate = false;
    Object.assign(c, { left: -19, right: 19, top: 17, bottom: -17, near: 5, far: 75 });
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 1.6;
    scene.add(sun, sun.target);
    const spill = (this.spill = new THREE.SpotLight('#ffcf9c', 0, 0, 0.95, 0.4, 2)), { x, y, z } = PORCH_LAMP;
    spill.position.set(x, y, z); spill.target.position.set(8.75, -0.4, -9); spill.castShadow = true;
    Object.assign(spill.shadow, { autoUpdate: false, bias: -0.0006, normalBias: 0.02, radius: 3 }); spill.shadow.mapSize.set(1024, 1024);
    spill.shadow.camera.near = 0.5; spill.shadow.camera.far = 30;
    scene.add(spill, spill.target);
    this.pmrem = new THREE.PMREMGenerator(renderer);
  }

  set(mood) {
    const m = MOODS[mood], { scene, sun, dome, horizon } = this;
    sun.color.set(m.color); sun.intensity = m.sun;
    dome.material.color.set(m.sky).multiplyScalar(m.gain); horizon.material.color.set(m.sky).multiplyScalar(m.gain * 0.62);
    scene.fog.color.set(m.sky).multiplyScalar(m.gain * 0.8);
    // the sky alone lights the shade: bluer than it looks to an overexposed camera, and
    // dimmer for the house and trees in its way
    const sky = new THREE.Scene(), seen = dome.material.color.clone(); sky.add(dome); dome.material.color.set(m.shade).multiplyScalar(m.gain);
    this.env?.dispose(); this.env = this.pmrem.fromScene(sky, 0.02, 1, 200);
    scene.add(dome); dome.material.color.copy(seen);
    scene.environment = this.env.texture; scene.environmentIntensity = m.fill;
    this.lamp = m.lamp;
    sun.shadow.needsUpdate = this.spill.shadow.needsUpdate = true;
  }

  // How far the front door stands open, 0 to 1.
  door(t) { this.spill.intensity = this.lamp * t; }

  // Draw all of it once, shadows too, so that nothing is left to build when the door opens.
  warm(camera, target) {
    const { renderer, scene } = this, culled = [];
    scene.traverse((o) => { if (o.isMesh && o.frustumCulled) { o.frustumCulled = false; culled.push(o); } });
    renderer.shadowMap.needsUpdate = true;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.shadowMap.needsUpdate = true;
    for (const o of culled) o.frustumCulled = true;
  }
}
