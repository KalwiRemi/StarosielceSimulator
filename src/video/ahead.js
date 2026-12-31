// Shaders ahead of time. The browser builds them side by side on other threads when they
// are all asked for at once, and only holds up the page when something is drawn with one
// that isn't finished. So: ask for everything, wait without blocking, then draw.
import * as THREE from 'three';

const channel = new MessageChannel(), waiting = [];
channel.port1.onmessage = () => waiting.shift()();
// Let the browser draw and handle input. Timers crawl in a tab that isn't being looked at.
export const pause = (ms = 4) => new Promise((done) => {
  if (document.hidden) { waiting.push(done); channel.port2.postMessage(0); } else setTimeout(done, ms);
});
// Run a job that yields between its steps, in between frames. After a slow step a frame gets
// drawn before the next.
export async function gently(steps) {
  for (let t = performance.now(); !steps.next().done; t = performance.now()) await pause(performance.now() - t > 15 ? 40 : 4);
}
export const atOnce = (steps) => { for (const _ of steps); };

// Surfaces with a texture and without would need different shaders. A white pixel makes them
// the same, and leaves the colour as it is.
const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
white.colorSpace = THREE.SRGBColorSpace; white.needsUpdate = true;
export const alike = (material) => { for (const m of [material].flat()) m.map ??= white; };

const ALONE = 1, alone = new THREE.PerspectiveCamera(); // sees only what is on that layer
alone.layers.set(ALONE);

// The renderer swaps a surface's material for one of these to draw it into a shadow map.
const SHADOW_SIDE = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide };
function casters(root) {
  const g = new THREE.Group(), seen = new Set();
  root.traverse((o) => {
    if (!o.isMesh || !o.castShadow) return;
    const { map, alphaMap, alphaTest, side } = o.material;
    const kind = [!!map, map?.channel, !!alphaMap, alphaTest > 0, side, o.isInstancedMesh, !!o.instanceColor, ...Object.keys(o.geometry.attributes)].join();
    if (seen.has(kind)) return;
    seen.add(kind);
    for (const Material of [THREE.MeshDepthMaterial, THREE.MeshDistanceMaterial]) {
      const m = Object.assign(new Material(), { map, alphaMap, alphaTest, side: SHADOW_SIDE[side] });
      const c = o.isInstancedMesh ? new THREE.InstancedMesh(o.geometry, m, 1) : new THREE.Mesh(o.geometry, m);
      if (o.instanceColor) c.instanceColor = o.instanceColor;
      g.add(c);
    }
  });
  return g;
}

export class Ahead {
  // `target` is what the scenes get drawn into: it is part of what a shader depends on.
  constructor(renderer, target) {
    Object.assign(this, { renderer, target, casters: new WeakMap(), known: new Set(), cube: new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }) });
  }

  // Go through the motions of drawing, asking for the shaders but not using them.
  rehearse(draw) {
    const { renderer } = this, { render } = renderer;
    renderer.render = (scene, camera) => renderer.compile(scene, camera);
    try { return draw(); } finally { renderer.render = render; renderer.setRenderTarget(null); }
  }

  // Ask for what `root` needs under the lamps that `scene` has on, its shadows included.
  // The shadows are drawn with the shaders for whichever lamps were on in the last frame,
  // so a group can need those for lamps it is never itself seen by: `lit` is false then.
  // Returns something drawn with each shader that is new.
  compile(root, camera, scene, lit = true) {
    const { renderer, target, known } = this, { fog } = scene, fresh = [];
    if (!this.casters.has(root)) this.casters.set(root, casters(root));
    renderer.setRenderTarget(target);
    if (lit) {
      // what isn't lit keeps the shader it was first drawn with whatever lamps are on, and
      // asking again would only swap that for one that isn't finished
      const settled = (m) => m.isMeshBasicMaterial && renderer.properties.get(m).__version === m.version;
      renderer.compile({ traverse: (f) => root.traverse((o) => { if (!o.isMesh || !settled(o.material)) f(o); }), traverseVisible() {} }, camera, scene);
      root.traverse((o) => {
        if (!o.isMesh) return;
        for (const m of [o.material].flat()) {
          const { currentProgram } = renderer.properties.get(m);
          if (!known.has(currentProgram)) { known.add(currentProgram); fresh.push(o); }
        }
      });
    }
    scene.fog = null; // shadow maps have none
    renderer.compile(this.casters.get(root), camera, scene);
    scene.fog = fog;
    renderer.setRenderTarget(null);
    return fresh;
  }

  // Draw just this, out of sight. The first draw with a shader into each kind of target, the
  // picture or what environment maps are made from, holds up the graphics card for around
  // a tenth of a second, so many of them in one frame would freeze the picture.
  prime(o, scene, target) {
    const { renderer } = this, { frustumCulled } = o, { needsUpdate } = renderer.shadowMap;
    for (const l of scene.children) if (l.isLight) l.layers.enable(ALONE);
    o.layers.enable(ALONE); o.frustumCulled = false;
    renderer.shadowMap.needsUpdate = false;
    renderer.setRenderTarget(target);
    renderer.render(scene, alone);
    renderer.setRenderTarget(null);
    renderer.shadowMap.needsUpdate = needsUpdate;
    o.layers.disable(ALONE); o.frustumCulled = frustumCulled;
  }

  async ready() {
    while (!this.renderer.info.programs.every((p) => p.isReady())) await pause(10);
  }
}
