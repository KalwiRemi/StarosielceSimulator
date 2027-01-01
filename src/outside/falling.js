// Rain and snow coming down about the camera: a box of drops that goes along with it, each
// coming in again at the top when it has left at the bottom. None fall under a roof.
import * as THREE from 'three';
import { rng } from '../room/textures.js';
import { OPEN, shared } from './cover.js';

const vertexShader = /* glsl */ `
attribute vec4 aLuck;
uniform vec3 uBox, uWind; uniform float uTime, uFlake, uPixel;
varying vec2 vAt; varying float vSolid;
${OPEN}
void main() {
  float luck = aLuck.w, t = uTime;
  vec3 go = vec3(uWind.x, -mix(8.0, 1.0, uFlake) * (0.8 + 0.4 * luck), uWind.z), p = aLuck.xyz * uBox + go * t;
  p.xz += uFlake * 0.22 * vec2(sin(t * (0.8 + luck) + luck * 40.0), cos(t * (0.6 + luck) + luck * 90.0));
  p = cameraPosition + mod(p - cameraPosition, uBox) - 0.5 * uBox;
  vec2 q = onLand(p);
  vec3 c = (viewMatrix * vec4(p, 1.0)).xyz, along = mat3(viewMatrix) * go;
  float real = mix(0.0022, 0.007 + 0.006 * luck, uFlake), wide = max(real, -c.z * uPixel);
  vSolid = mix(0.42 * smoothstep(0.9, 3.0, -c.z), 0.95 * smoothstep(0.3, 0.9, -c.z), uFlake) * min(1.0, pow(real / wide, 0.65));
  vec2 way = normalize(along.xy + vec2(1e-5)), side = vec2(way.y, -way.x);
  c.xy += position.x * side * wide + mix(position.y * along.xy * 0.02, position.y * way * wide, uFlake);
  vAt = position.xy;
  gl_Position = !offLand(q) && p.y < heightAt(q) ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * vec4(c, 1.0);
}`;
const fragmentShader = /* glsl */ `
uniform vec3 uTone; uniform float uFlake;
varying vec2 vAt; varying float vSolid;
void main() { float edge = mix(1.0 - abs(vAt.x), 1.0 - smoothstep(0.4, 1.0, length(vAt)), uFlake); gl_FragColor = vec4(uTone, edge * vSolid); }`;

function shower(n, box, flake, tone) {
  const g = new THREE.InstancedBufferGeometry(), r = rng(1201 + flake);
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aLuck', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, r), 4));
  const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uBox: { value: new THREE.Vector3(...box) }, uWind: { value: new THREE.Vector3(0.9, 0, 0.45).multiplyScalar(flake ? 0.6 : 1.4) }, uTime: { value: 0 }, uFlake: { value: flake }, uPixel: { value: 0.0016 }, uTone: { value: tone }, uAbove: shared.uAbove, uLand: shared.uLand } });
  const m = new THREE.Mesh(g, material);
  Object.assign(m, { frustumCulled: false, visible: false, renderOrder: 3 }); m.userData = { noShadow: true, most: n };
  return m;
}

export class Falling {
  constructor() {
    this.tone = new THREE.Color();
    this.rain = shower(8000, [14, 9, 14], 0, this.tone); this.snow = shower(13000, [16, 8, 16], 1, this.tone);
    this.time = 0;
  }

  set({ rain, snow }, tone) {
    this.tone.copy(tone);
    for (const [m, much] of [[this.rain, rain], [this.snow, snow]]) { m.visible = much > 0.02; m.geometry.instanceCount = Math.ceil(m.userData.most * much); }
  }

  // Move on, in a steady wind from the west.
  tick(dt, camera) {
    this.time = (this.time + dt) % 3000;
    for (const { material: { uniforms: u } } of [this.rain, this.snow]) { u.uTime.value = this.time; u.uPixel.value = Math.tan((camera.fov * Math.PI) / 360) / 480; }
  }
}
