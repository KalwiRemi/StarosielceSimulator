// The back of the truck, as photographed: tarpaulin rolled up and strapped, scrap cans in the
// dark behind a white tailgate, and under it the bar with the lamps and the number plate.
// The plate, 52 by 11.4 cm, gave the sizes of the rest.
import * as THREE from 'three';
import * as T from '../room/textures.js';
import { box, rbox, crumple, heap, mat, texMat, mesh, surface, n3 } from '../room/shapes.js';
import { Batch } from './kit.js';
import * as P from './paint.js';

export const plate = (x, y, z, turn = 0) => mesh(new THREE.PlaneGeometry(0.52, 0.114), texMat(P.numberPlate('BI', '13579'), 0.4), x, y, z, [0, turn, 0]);

// `z0` and `z1` are where the bed begins and ends, B half its width, `top` that of the cover.
export function buildBack({ z0, z1, B, top, tarp, white }) {
  const g = new THREE.Group(), b = new Batch(), r = T.rng(1201), DECK = 0.94, GATE = 1.36, metal = '#8b8f92', strap = '#9aa3a2';

  // the dark inside, darker the deeper
  const inside = new Batch(), V = (x, y, z) => new THREE.Vector3(x, y, z), w = B - 0.06, h = top - 0.08, near = new THREE.Color('#0b1010'), deep = new THREE.Color('#020303'), n = 8;
  for (let i = 0; i < n; i++) {
    const a = z1 - 0.05 - ((z1 - z0 - 0.1) * i) / n, c = z1 - 0.05 - ((z1 - z0 - 0.1) * (i + 1)) / n;
    inside.tint.copy(near).lerp(deep, Math.min(1, (i / (n - 1)) * 1.6));
    inside.face(V(-w, DECK, a), V(-w, DECK, c), V(-w, h, c), V(-w, h, a), V(1, 0, 0), 1, 1); inside.face(V(w, DECK, c), V(w, DECK, a), V(w, h, a), V(w, h, c), V(-1, 0, 0), 1, 1);
    inside.face(V(-w, h, c), V(w, h, c), V(w, h, a), V(-w, h, a), V(0, -1, 0), 1, 1); inside.face(V(-w, DECK + 0.005, a), V(w, DECK + 0.005, a), V(w, DECK + 0.005, c), V(-w, DECK + 0.005, c), V(0, 1, 0), 1, 1);
  }
  inside.tint.set('#2b3232'); // seen head-on it takes far less light than the walls do at a glance
  inside.face(V(-w, DECK, z0 + 0.05), V(w, DECK, z0 + 0.05), V(w, h, z0 + 0.05), V(-w, h, z0 + 0.05), V(0, 0, 1), 1, 1);
  g.add(inside.build(mat('#ffffff', 0.95)));

  // a heap of crushed cans and a bag of them in the corner
  const pile = heap(0.52, 0.42, 0.48, mat('#2b2422', 0.9), 1203, { detail: 3, floor: -0.1, wrinkle: 0.1 }); pile.position.set(-0.3, DECK, z1 - 0.72); g.add(pile);
  const tints = ['#6e2f27', '#8f897d', '#a39b88', '#846630', '#472a22', '#2f3d2d', '#b9b09c', '#5f5f62', '#2a354a', '#76523f', '#94845f', '#2b2320', '#54402f'];
  for (let i = 0; i < 150; i++) {
    const q = Math.sqrt(r()), a = r() * 6.283, x = -0.3 + Math.cos(a) * q * 0.58, z = z1 - 0.62 + Math.sin(a) * q * 0.56, y = DECK + 0.53 - q * q * 0.2 - Math.max(0, x + 0.1) * 0.12 + (r() - 0.5) * 0.05;
    const c = tints[(r() * tints.length) | 0], l = 0.03 + r() * 0.028, t = r() * 6.283, up = (r() - 0.5) * 1.6, d = [Math.cos(t) * Math.cos(up) * l, Math.sin(up) * l, Math.sin(t) * Math.cos(up) * l], p = [x - d[0], y - d[1], z - d[2]], e = [x + d[0], y + d[1], z + d[2]], R = 0.026 + r() * 0.008;
    if (r() < 0.3) b.bar(p, e, 0.07, 0.022, c, r() * 3); else b.rod(p, e, R, R * (0.75 + r() * 0.25), c, 7).rod(e, [e[0] + d[0] * 0.04, e[1] + d[1] * 0.04, e[2] + d[2] * 0.04], R * 0.9, 0, '#c9c9c4', 7).rod(p, [p[0] - d[0] * 0.04, p[1] - d[1] * 0.04, p[2] - d[2] * 0.04], R, 0, '#a5a6a3', 7);
  }
  for (const [x, y, z, s, color, k] of [[-0.83, 1.28, z1 - 0.24, 0.17, '#a87772', 1205], [-0.9, 1.33, z1 - 0.34, 0.15, '#857f7b', 1206]]) { const o = crumple(s * 1.05, s, s, mat(color, 0.3), k, { detail: 4 }); o.position.set(x, y, z); g.add(o); }

  // cover at the corners, its eyelets, and the flap rolled up under straps
  const strip = (s, wide) => surface((u, v) => { const e = wide + Math.max(0, v - 0.8) * (s < 0 ? 0.9 : 0.5) + n3(s * 3, v * 5, 2) * 0.02, x = s * (B + 0.005 - (s < 0 ? u : 1 - u) * e); return [x, 1.16 + v * (top - 1.14), z1 + 0.03 + n3(u * 2, v * 6, s * 5) * 0.018]; }, 5, 26, tarp, [0.08, 1]);
  g.add(strip(-1, 0.17), strip(1, 0.11));
  const TIES = [-0.63, -0.04, 0.61], ends = [-0.95, ...TIES, 0.97], low = (x) => { let k = 0; while (k < ends.length - 2 && x > ends[k + 1]) k++; const t = (x - ends[k]) / (ends[k + 1] - ends[k]); return 2.655 - Math.sin(Math.min(1, Math.max(0, t)) * Math.PI) * 0.1; };
  const X = (u) => -0.97 + u * 1.96;
  g.add(surface((u, v) => { const x = X(u), y0 = low(x); return [x, y0 + 0.02 + v * (top + 0.03 - y0), z1 + 0.05 + Math.sin(v * 3.14) * 0.03 + n3(x * 3, v * 3, 7) * 0.03]; }, 40, 8, tarp, [0.5, 0.2]));
  g.add(surface((u, v) => { const x = X(u), q = v * 6.283, tie = Math.min(...TIES.map((k) => Math.abs(x - k))), R = 0.03 + Math.min(1, tie * 6) * 0.03 + n3(x * 5, Math.cos(q), Math.sin(q)) * 0.018; return [x, low(x) + 0.03 - Math.sin(q) * R * 1.15, z1 + 0.055 + Math.cos(q) * R]; }, 60, 14, tarp, [0.5, 0.12]));
  const loose = (a, c, r0, r1) => surface((u, v) => { const q = u * 6.283, R = r0 + (r1 - r0) * v + n3(Math.cos(q) * 2, v * 3, r1 * 50) * 0.012; return [a[0] + (c[0] - a[0]) * v + Math.cos(q) * R, a[1] + (c[1] - a[1]) * v + Math.sin(q) * R * 0.3, a[2] + (c[2] - a[2]) * v - Math.sin(q) * R * 0.6]; }, 14, 10, tarp, [0.12, 0.15]);
  g.add(loose([-0.63, 2.68, z1 + 0.08], [-0.76, 2.38, z1 + 0.09], 0.03, 0.075), loose([0.62, 2.67, z1 + 0.08], [0.79, 2.27, z1 + 0.07], 0.05, 0.03));
  const ring = (x, y, z) => b.tube(Array.from({ length: 13 }, (_, k) => { const q = (k / 12) * 6.283; return [x + Math.cos(q) * 0.022, y + Math.sin(q) * 0.022, z, 0.0065]; }), '#c3c8c6', 5).rod([x, y, z - 0.004], [x, y, z + 0.002], 0.019, 0, '#101414', 8);
  for (const [s, x] of [[-1, -B + 0.08], [1, B - 0.055]]) {
    for (const y of [1.2, 1.62, 2.07, 2.46]) ring(x, y, z1 + 0.055);
    for (const [y0, y1] of [[1.63, 2.06], [2.47, top]]) b.bar([x, y0, z1 + 0.064], [x + s * 0.008, (y0 + y1) / 2, z1 + 0.072], 0.024, 0.005, strap, Math.PI / 2).bar([x + s * 0.008, (y0 + y1) / 2, z1 + 0.072], [x, y1, z1 + 0.064], 0.024, 0.005, strap, Math.PI / 2);
  }
  ring(-0.84, 2.5, z1 + 0.06); ring(0.86, 2.52, z1 + 0.06);
  for (const x of TIES) b.bar([x - 0.02, top + 0.02, z1 + 0.07], [x, 2.7, z1 + 0.115], 0.028, 0.006, strap, Math.PI / 2).bar([x, 2.7, z1 + 0.115], [x + 0.004, 2.6, z1 + 0.1], 0.026, 0.006, strap, Math.PI / 2);

  // tailgate: grooved sheet, latches at its upper corners, a bent handle, hinges below
  g.add(box(B * 2, GATE - 0.9, 0.03, white, 0, 0.9, z1), mesh(new THREE.PlaneGeometry(B * 2, GATE - 0.9), texMat(P.tailgate(), 0.45), 0, (GATE + 0.9) / 2, z1 + 0.017));
  b.box(B * 2, 0.06, 0.05, '#3a3734', 0, 0.84, z1 + 0.01).box(B * 2 - 0.02, 0.012, 0.012, '#d3d4d2', 0, GATE - 0.006, z1 + 0.016);
  for (const s of [-1, 1]) {
    b.box(0.03, 0.47, 0.05, '#c9cbd0', s * (B - 0.01), 0.895, z1 + 0.005).box(0.17, 0.05, 0.02, metal, s * (B - 0.12), 1.27, z1 + 0.03).box(0.03, 0.085, 0.03, '#33353a', s * (B - 0.07), 1.25, z1 + 0.035).bar([s * (B - 0.1), 1.3, z1 + 0.048], [s * (B - 0.28), 1.315, z1 + 0.052], 0.03, 0.014, '#a7abad');
    b.box(0.075, 0.1, 0.05, '#6b4130', s * (B - 0.22), 0.83, z1 + 0.035).rod([s * (B - 0.27), 0.88, z1 + 0.055], [s * (B - 0.17), 0.88, z1 + 0.055], 0.014, 0.014, '#4a2f25', 7);
  }
  b.tube([[0.53, 1.3], [0.53, 1.5], [0.545, 1.535], [0.58, 1.55], [0.73, 1.55], [0.765, 1.535], [0.78, 1.5], [0.78, 1.3]].map(([x, y]) => [x, y, z1 - 0.03, 0.009]), '#5d5651', 7);

  // the bar under it: steel rails, lamps to either side, the plate between
  const Y = 0.41, F = z1 + 0.03;
  b.box(1.75, 0.045, 0.1, '#47474a', 0, Y + 0.155, F - 0.05).box(1.75, 0.03, 0.08, '#3b3b3e', 0, Y, F - 0.05).box(1.74, 0.13, 0.03, '#141517', 0, Y + 0.028, F - 0.075);
  b.box(0.8, 0.012, 0.02, '#8d9092', 0, Y + 0.012, F - 0.004);
  for (const s of [-1, 1]) {
    b.box(0.045, 0.2, 0.1, '#3f3f43', s * 0.865, Y, F - 0.048).box(0.07, 0.34, 0.06, '#26262a', s * 0.42, Y + 0.14, F - 0.14);
    for (const y of [0.06, 0.1, 0.14]) b.rod([s * 0.865, Y + y, F], [s * 0.865, Y + y, F + 0.004], 0.007, 0.005, '#0e0e10', 6);
    const lamp = mesh(new THREE.PlaneGeometry(0.39, 0.115), texMat(P.tailLamp(), 0.22), s * 0.645, Y + 0.092, F + 0.004), uv = lamp.geometry.attributes.uv;
    if (s > 0) for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
    g.add(rbox(0.395, 0.12, 0.04, 0.008, mat('#5a1512', 0.4), s * 0.645, Y + 0.032, F - 0.018), lamp);
    // rubber flap behind the wheel
    g.add(box(0.28, 0.36, 0.014, mat('#2c2e31', 0.8), s * 0.9, 0.09, 5.47, [0.05, 0, 0]));
  }
  g.add(plate(0, Y + 0.094, F + 0.002));
  b.tube([[0.18, 0.4, -0.06], [0.2, 0.34, -0.03], [0.26, 0.31, 0.0], [0.32, 0.33, 0.02], [0.33, 0.36, 0.02]].map(([x, y, z]) => [x, y, F + z, 0.011]), '#57504b', 6).tube([[-0.34, 0.66, -0.1], [-0.3, 0.63, -0.06], [-0.24, 0.645, -0.05], [-0.25, 0.68, -0.07]].map(([x, y, z]) => [x, y, F + z, 0.006]), '#8a6a58', 5);
  g.add(b.build(mat('#ffffff', 0.5)));
  return g;
}
