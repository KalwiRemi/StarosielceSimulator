// Snow lying and rain standing on whatever is out in the open. What that is comes from a
// picture of the yard's heights taken once from straight above: a place is sheltered when
// there is something over it there.
import * as THREE from 'three';
import { LAND } from './paint.js';
import { GROUND } from './house.js';

const [x0, x1, z0, z1] = LAND, TOP = 12, DEEP = 13;
export const shared = {
  uAbove: { value: null }, uCover: { value: 0 }, uWet: { value: 0 },
  uLand: { value: new THREE.Vector4(x0, z1, 1 / (x1 - x0), 1 / (z1 - z0)) },
};

export const OPEN = /* glsl */ `
uniform highp sampler2D uAbove; uniform vec4 uLand;
float heightAt(vec2 q) { return ${TOP.toFixed(1)} - ${DEEP.toFixed(1)} * texture2D(uAbove, q).r; }
vec2 onLand(vec3 p) { return vec2(p.x - uLand.x, uLand.y - p.z) * uLand.zw; }
bool offLand(vec2 q) { return min(q.x, q.y) < 0.005 || max(q.x, q.y) > 0.995; }`;

const PARS = /* glsl */ `
varying vec3 vPlace; uniform float uCover, uWet;
${OPEN}
float openSky(vec3 p) {
  vec2 q = onLand(p), e = uLand.zw * 0.1;
  if (offLand(q)) return 1.0;
  float y = p.y + 0.12;
  return (step(heightAt(q + e * vec2(0.9, 0.4)), y) + step(heightAt(q + e * vec2(-0.4, 0.9)), y) + step(heightAt(q + e * vec2(-0.9, -0.4)), y) + step(heightAt(q + e * vec2(0.4, -0.9)), y)) * 0.25;
}
float speck(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float patchy(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3.0 - 2.0 * f); return mix(mix(speck(i), speck(i + vec2(1, 0)), f.x), mix(speck(i + vec2(0, 1)), speck(i + 1.0), f.x), f.y); }
`;
const LAID = /* glsl */ `
if (uCover + uWet > 0.0) {
  vec3 facing = inverseTransformDirection(normal, viewMatrix);
  #ifdef USE_INSTANCING
  facing.y = abs(facing.y);
  #endif
  float open = openSky(vPlace), spots = patchy(vPlace.xz * 1.3) * 0.6 + patchy(vPlace.xz * 5.1) * 0.4, flatness = smoothstep(0.3, 0.75, facing.y);
  float wet = uWet * mix(0.25, 1.0, open) * mix(0.45, 1.0, flatness), pool = vPlace.y < ${(GROUND + 0.05).toFixed(2)} ? smoothstep(0.5, 0.57, patchy(vPlace.xz * 0.7 + 3.0) * 0.75 + spots * 0.25) * smoothstep(0.35, 0.9, uWet) * open * step(0.8, facing.y) : 0.0;
  diffuseColor.rgb *= mix(1.0, 0.42, wet) * mix(1.0, 0.45, pool);
  roughnessFactor = mix(mix(roughnessFactor, 0.62, wet * flatness), 0.06, pool);
  normal = normalize(mix(normal, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz, pool * 0.97));
  float lie = smoothstep(spots - 0.14, spots + 0.14, uCover * 1.3 - 0.15) * flatness * open;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.83, 0.87) * (0.94 + 0.08 * spots), lie);
  roughnessFactor = mix(roughnessFactor, 0.9, lie);
}`;

// Let it lie on things made of this.
function laid(shader) {
  Object.assign(shader.uniforms, shared);
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPlace;').replace('#include <project_vertex>', `#include <project_vertex>
    vec4 place = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
    place = instanceMatrix * place;
    #endif
    vPlace = (modelMatrix * place).xyz;`);
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${PARS}`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${LAID}`);
}
export function exposed(material) {
  if (!material.isMeshStandardMaterial || material.userData.exposed) return;
  const own = material.onBeforeCompile, key = own.toString();
  material.userData.exposed = true;
  material.onBeforeCompile = (shader, renderer) => { own.call(material, shader, renderer); laid(shader); };
  material.customProgramCacheKey = () => `exposed ${key}`;
}

// Take the picture from above. Leaves, twigs and netting keep nothing off.
export function lookDown(renderer, scene) {
  const camera = new THREE.OrthographicCamera((x0 - x1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, (z0 - z1) / 2, 0, DEEP), target = new THREE.WebGLRenderTarget(1024, 1336, { depthTexture: new THREE.DepthTexture(1024, 1336, THREE.UnsignedIntType) });
  camera.up.set(0, 0, -1); camera.position.set((x0 + x1) / 2, TOP, (z0 + z1) / 2); camera.lookAt(camera.position.x, 0, camera.position.z); camera.updateMatrixWorld();
  const hidden = [], { needsUpdate } = renderer.shadowMap, { overrideMaterial } = scene;
  scene.traverse((o) => { if (o.isMesh && o.visible && (o.userData.thin || o.userData.noShadow || o.material.isMeshBasicMaterial)) { o.visible = false; hidden.push(o); } });
  scene.overrideMaterial = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false });
  renderer.shadowMap.needsUpdate = false;
  renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null);
  renderer.shadowMap.needsUpdate = needsUpdate;
  scene.overrideMaterial.dispose(); scene.overrideMaterial = overrideMaterial;
  for (const o of hidden) o.visible = true;
  shared.uAbove.value = target.depthTexture;
}
