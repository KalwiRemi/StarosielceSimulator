// What stands and hangs in the hall: the old wardrobe with the stepladder in front of it,
// the board by the far door, and the boxes and wires over the doors.
import * as THREE from 'three';
import * as T from './textures.js';
import { H } from './shell.js';
import { box, rbox, cyl, lathe, cable, mesh, mat, texMat, glassMat, group, at, surface, crumple, heap, weld, n3 } from './shapes.js';

const S = 0.13, N = -1.9, E = 10.5; // south, north and east walls
const cream = mat('#e6dcb4', 0.4), white = mat('#e9e8e2', 0.4), dull = mat('#6f6544', 0.7), flex = mat('#d6d2c4', 0.5);
const alu = mat('#c3c2ba', 0.34, { metalness: 0.55 });

// Dark wardrobe with a heavy cornice, scrolls at the top of its corner posts and one
// panelled door. Faces +z.
export const WARDROBE = { x0: 6.66, x1: 7.78, z: -0.47, h: 2.0 };
function wardrobe() {
  const g = new THREE.Group(), w = WARDROBE.x1 - WARDROBE.x0, d = S - WARDROBE.z - 0.02, h = 1.84, f = d / 2;
  const walnut = texMat(T.wood('#3a1c12', '#140806', 1411), 0.42), edge = texMat(T.wood('#4a2416', '#1c0c07', 1412), 0.36), dark = mat('#120806', 0.7), chip = mat('#d9cdb4', 0.8);
  g.add(box(w, h, d, walnut), box(w + 0.03, 0.13, d + 0.025, edge, 0, 0, 0.005));
  for (const [o, y, t] of [[0.02, h - 0.02, 0.03], [0.06, h + 0.01, 0.05], [0.1, h + 0.06, 0.04], [0.14, h + 0.1, 0.06]]) g.add(rbox(w + o, t, d + o * 0.6, 0.012, edge, 0, y, o * 0.2));
  // corner posts with their scrolls
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.065);
    g.add(box(0.1, h - 0.2, 0.03, edge, x, 0.14, f + 0.01), box(0.05, h - 0.62, 0.012, walnut, x, 0.24, f + 0.028));
    for (const [y, r] of [[h - 0.13, 0.034], [h - 0.33, 0.022]]) g.add(mesh(new THREE.CylinderGeometry(r, r, 0.09, 18), edge, x, y, f + 0.03 + r * 0.3, [0, 0, Math.PI / 2]));
    g.add(surface((u, v) => [x + (u - 0.5) * 0.08, h - 0.34 + v * 0.22, f + 0.03 + 0.035 * v * v + 0.008 * Math.sin(v * 9)], 1, 14, edge));
  }
  // the door: a deep moulded panel over a shallow one
  for (const [y0, y1] of [[0.2, 0.52], [0.6, h - 0.12]]) {
    const m = (y0 + y1) / 2, pw = w - 0.3;
    for (const [t, o, z] of [[0.05, 0, 0.022], [0.02, 0.05, 0.034]]) {
      for (const s of [-1, 1]) g.add(box(t, y1 - y0 - o * 2, 0.02, edge, s * (pw / 2 - o - t / 2), y0 + o, f + z - 0.01), box(pw - o * 2, t, 0.02, edge, 0, s > 0 ? y1 - o - t : y0 + o, f + z - 0.01));
    }
    for (const s of [-1, 1]) g.add(box(0.008, y1 - y0 - 0.15, 0.004, dark, s * (pw / 2 - 0.075), y0 + 0.075, f + 0.002));
    g.add(box(pw - 0.15, 0.008, 0.004, dark, 0, y1 - 0.082, f + 0.002), rbox(pw - 0.24, y1 - y0 - 0.24, 0.016, 0.006, walnut, 0, m - (y1 - y0 - 0.24) / 2, f + 0.004));
  }
  g.add(cyl(0.012, 0.012, 0.03, mat('#a08a58', 0.35, { metalness: 0.6 }), w / 2 - 0.19, 0.98, f + 0.03, 12), box(0.008, h - 0.2, 0.004, dark, w / 2 - 0.118, 0.14, f + 0.002));
  // knocks along the corner nearest the kitchen
  const cx = w / 2 + 0.001, r = T.rng(1413);
  for (const [y, q] of [[1.02, 0.035], [0.95, 0.03], [0.62, 0.02], [0.5, 0.045], [1.36, 0.016], [0.3, 0.03]]) g.add(box(0.012 + r() * 0.01, q, 0.014, chip, cx - 0.006, y, f - 0.004), box(0.004, q * 0.7, 0.012, chip, cx, y + 0.01, f - 0.03 - r() * 0.2));
  return at(weld(g), (WARDROBE.x0 + WARDROBE.x1) / 2, 0, (S + WARDROBE.z) / 2 + 0.01, Math.PI);
}

// On top of it: shoe boxes, a bottle, an open carton, tubs and a few rags.
function onTop() {
  const g = new THREE.Group(), y = WARDROBE.h, orange = mat('#e4561c', 0.5), card = texMat(T.cardboard(), 0.85), film = glassMat('#dfe8ee', 0.4, 0.15), blue = glassMat('#4d9fd8', 0.6, 0.2);
  g.add(box(0.44, 0.045, 0.3, mat('#e2b92c', 0.5), 7.42, y, -0.28, [0, 0.12, 0]), box(0.44, 0.006, 0.31, mat('#c23a24', 0.5), 7.42, y + 0.045, -0.28, [0, 0.12, 0]));
  for (const [x, yy, z, a] of [[7.16, 0, -0.25, 0.08], [7.2, 0.125, -0.24, -0.1]]) g.add(box(0.33, 0.115, 0.21, orange, x, y + yy, z, [0, a, 0]), box(0.34, 0.035, 0.22, mat('#d24a14', 0.5), x, y + yy + 0.088, z, [0, a, 0]), box(0.1, 0.04, 0.004, white, x - 0.08, y + yy + 0.03, z - 0.108, [0, a, 0]));
  // carton, its flaps up
  const c = group(box(0.24, 0.15, 0.2, card));
  for (const [s, t] of [[-1, 0.5], [1, 0.25]]) { const p = group(box(0.24, 0.1, 0.005, card)); p.position.set(0, 0.15, s * 0.1); p.rotation.x = s * t; c.add(p); }
  const side = group(box(0.005, 0.1, 0.19, card)); side.position.set(0.12, 0.15, 0); side.rotation.z = -0.6; c.add(side);
  g.add(at(c, 7.08, y + 0.24, -0.2, 0.2));
  const glass = glassMat('#d8e4dc', 0.5, 0.06);
  g.add(lathe([[0, 0], [0.038, 0], [0.04, 0.01], [0.04, 0.15], [0.03, 0.19], [0.015, 0.22], [0.014, 0.28], [0.017, 0.282], [0.017, 0.295], [0, 0.295]], glass, 7.3, y + 0.24, -0.33, 20), cyl(0.0415, 0.0415, 0.085, mat('#e7e3d6', 0.6), 7.3, y + 0.28, -0.33, 20), cyl(0.0175, 0.0175, 0.02, mat('#d8d2c2', 0.5), 7.3, y + 0.53, -0.33, 14));
  g.add(rbox(0.26, 0.13, 0.2, 0.02, blue, 7.62, y + 0.0, -0.2), rbox(0.27, 0.015, 0.21, 0.006, mat('#3a7fc0', 0.4), 7.62, y + 0.13, -0.2), rbox(0.2, 0.11, 0.17, 0.02, film, 6.93, y, -0.14));
  g.add(at(heap(0.13, 0.055, 0.1, mat('#7a1c34', 0.9), 1421, { detail: 3 }), 6.83, y + 0.04, -0.33), at(heap(0.1, 0.04, 0.08, mat('#5b2450', 0.9), 1422, { detail: 3 }), 6.76, y + 0.05, -0.24, 1), cable([[6.72, y + 0.05, -0.4], [6.8, y + 0.1, -0.38], [6.94, y + 0.07, -0.42]], 0.012, mat('#8f2340', 0.8), 12));
  return weld(g);
}

// Aluminium steps folded up, hoop at the top; feet at the origin, treads towards +z.
function ladder() {
  const g = new THREE.Group(), grey = mat('#8f8f88', 0.5), treads = 6, top = 1.42;
  const w = (y) => 0.205 - y * 0.03;
  for (const s of [-1, 1]) {
    g.add(cable([[s * w(0), 0, 0.03], [s * w(top), top, 0.03]], 0.013, alu, 1), box(0.016, top, 0.05, alu, s * (w(top / 2)), 0, 0.03, [0, 0, s * 0.03]), box(0.014, 1.3, 0.03, alu, s * (w(0.7) + 0.022), 0, -0.05, [0, 0, s * 0.03]));
    g.add(cable([[s * w(top), top, 0.03], [s * w(top), 1.72, 0.02], [s * (w(top) - 0.02), 1.82, 0.015], [s * (w(top) - 0.06), 1.86, 0.015], [0, 1.865, 0.015]], 0.012, alu, 24), rbox(0.03, 0.035, 0.07, 0.008, mat('#2a2a28', 0.7), s * w(0), 0, 0.02));
  }
  for (let i = 0; i < treads - 1; i++) { const y = 0.2 + i * 0.225; g.add(box(w(y) * 2, 0.022, 0.085, alu, 0, y, 0.035), box(w(y) * 2 - 0.02, 0.003, 0.07, grey, 0, y + 0.022, 0.035)); }
  g.add(box(w(1.3) * 2 + 0.02, 0.26, 0.016, alu, 0, 1.16, 0.065, [-0.08, 0, 0]), box(w(1.3) * 2 - 0.04, 0.2, 0.004, grey, 0, 1.19, 0.076, [-0.08, 0, 0]));
  for (const y of [0.28, 0.82]) g.add(box(w(y) * 2 + 0.03, 0.02, 0.014, alu, 0, y, -0.05));
  const o = group(weld(g)); o.children[0].rotation.x = -0.06;
  return o;
}

// Over and between the doors on the north side.
function fittings() {
  const g = new THREE.Group(), z = N + 0.002, black = mat('#1a1c1c', 0.25), rail = mat('#a9a596', 0.4, { metalness: 0.5 });
  // open channel of a curtain rail
  g.add(box(1.75, 0.012, 0.05, rail, 6.75, 2.3, z + 0.025), box(1.75, 0.05, 0.006, rail, 6.75, 2.29, z + 0.003), box(1.75, 0.028, 0.005, rail, 6.75, 2.284, z + 0.048), box(0.03, 0.09, 0.05, rail, 7.63, 2.25, z + 0.025));
  g.add(rbox(0.075, 0.075, 0.04, 0.008, white, 7.98, 2.4, z + 0.02));
  // the bell in its wooden case, the meter under a hood, two switches
  const oak = texMat(T.wood('#d8c48c', '#9a7f48', 1431), 0.5);
  g.add(rbox(0.13, 0.17, 0.06, 0.006, oak, 7.98, 2.15, z + 0.03), mesh(new THREE.TorusGeometry(0.036, 0.004, 8, 30), dull, 7.98, 2.235, z + 0.061), mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.004, 16), dull, 7.98, 2.235, z + 0.061, [Math.PI / 2, 0, 0]));
  g.add(rbox(0.13, 0.19, 0.095, 0.01, white, 8.12, 1.9, z + 0.048), box(0.07, 0.07, 0.003, black, 8.12, 1.99, z + 0.096), box(0.14, 0.012, 0.11, white, 8.12, 2.088, z + 0.052));
  g.add(rbox(0.072, 0.075, 0.03, 0.008, cream, 8.07, 1.48, z + 0.015), box(0.022, 0.032, 0.006, dull, 8.07, 1.5, z + 0.03), rbox(0.08, 0.09, 0.034, 0.01, cream, 8.07, 1.375, z + 0.017), box(0.062, 0.004, 0.003, dull, 8.07, 1.432, z + 0.0345));
  const wire = (pts, r = 0.004) => g.add(cable(pts.map(([x, y, d]) => [x, y, z + d]), r, flex, 24));
  wire([[7.975, H, 0.01], [7.98, 2.475, 0.015]]); wire([[7.97, 2.4, 0.02], [7.955, 2.36, 0.03], [7.985, 2.34, 0.03], [7.97, 2.32, 0.03]]);
  wire([[8.02, 2.2, 0.03], [8.05, 2.13, 0.04], [8.09, 2.12, 0.04], [8.12, 2.1, 0.05]]); wire([[8.14, 2.1, 0.03], [8.15, 2.3, 0.01], [8.15, H, 0.01]], 0.006); wire([[6.0, 2.46, 0.01], [7.0, 2.455, 0.01], [7.95, 2.44, 0.015]]);
  wire([[8.1, 1.9, 0.02], [8.09, 1.7, 0.012], [8.07, 1.55, 0.012]], 0.005);
  return weld(g);
}

export function buildHallThings() {
  const g = group(wardrobe(), onTop(), fittings());
  const steps = at(ladder(), 7.53, 0, -0.66, -1.15); g.add(steps);
  // hardboard panel leaning on the door at the far end
  const slab = texMat(T.wood('#b8622a', '#8a4318', 1441, true), 0.5), lean = box(0.62, 0.95, 0.016, slab);
  lean.position.set(E - 0.13, 0.475, -1.12); lean.rotation.set(0, -Math.PI / 2, 0); lean.rotateX(-0.12); g.add(lean);
  const teal = mat('#1b9aae', 0.32, { side: THREE.DoubleSide });
  g.add(at(crumple(0.15, 0.17, 0.13, teal, 1442, { detail: 4, faces: 24, rough: 0.14 }), 7.18, 0.11, -0.64), at(surface((u, v) => { const a = u * 6.283; return [Math.cos(a) * (0.05 + 0.05 * v), v * 0.16, Math.sin(a) * (0.035 + 0.05 * v) + n3(u * 4, v, 2) * 0.03]; }, 20, 6, teal), 7.2, 0.22, -0.63, 0.4));
  // pail by the way out
  const tub = mat('#2d5a5e', 0.45, { side: THREE.DoubleSide });
  g.add(lathe([[0, 0.004], [0.1, 0], [0.13, 0.2], [0.138, 0.205], [0.138, 0.215], [0.124, 0.21], [0.096, 0.012], [0, 0.012]], tub, 8.02, 0, -1.72, 32), cable(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [8.02 + Math.cos(a) * 0.135, 0.205 + Math.sin(a) * 0.02, -1.72 + Math.sin(a) * 0.145]; }), 0.004, alu, 24));
  return g;
}
