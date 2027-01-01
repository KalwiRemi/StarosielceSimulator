// East side of the unused room: the lacquered wall unit with its glasses and figurines,
// the hat rail, the heap in the middle of the floor with a ladder across it, and the
// clothes piled up beside the door.
import * as THREE from 'three';
import * as T from './textures.js';
import * as P from './unusedPaint.js';
import { veneer, leaflet, magazine } from './studyPaint.js';
import { carton } from './unusedWest.js';
import { box, rbox, cyl, lathe, cable, mesh, mat, texMat, glassMat, group, at, surface, heap, crumple, pillow, garment, framed, paper, many, weld, n3 } from './shapes.js';

const B = 9.62, N = 0.25, S = 4.43;
export const UNIT = { x: 9.2, z0: 1.36, z1: 4.12 };
export const HEAP = { x0: 7.16, x1: 8.9, z0: 1.98, z1: 3.62 };
export const CLOTHES = { x0: 6.72, x1: 8.8, z: 1.06 };
const set = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); return o; };
const two = { side: THREE.DoubleSide };
const white = mat('#e2dfd8', 0.5), black = mat('#151419', 0.85), dark = mat('#17100c', 0.9), navy = mat('#1d2030', 0.9), chrome = mat('#cfd0ce', 0.2, { metalness: 0.8 }), plastic = mat('#dfe0e1', 0.36, two);

// Cloth thrown over something: it comes forward along the top as far as `front`, then
// falls to `low`, its lower edge pushed `slant` sideways. Towards +z.
function drape(x0, x1, top, low, back, front, material, seed, { slant = 0, deep = 0.035, waves = 4, uv = [1, 1] } = {}) {
  return surface((u, v) => {
    const over = Math.min(1, v / 0.3), fall = Math.max(0, (v - 0.3) / 0.7), e = n3(u * 2 + seed, seed, v), wave = Math.sin(u * waves * 6.283 + seed + e * 2 + fall * 1.4), side = Math.sin(u * Math.PI) ** 0.35;
    return [x0 + u * (x1 - x0) + slant * fall + n3(v * 3, seed, 1) * 0.03, top * 1 - fall ** 1.15 * (top - low) * (0.93 + e * 0.16) - (1 - side) * 0.07 + n3(u * 3, v * 3, seed) * 0.035 * (1 - fall),
      back + over * (front - back) + wave * deep * (0.3 + fall) + Math.sin(fall * 3.1) * 0.05 - (1 - side) * 0.05 + n3(u * 4, v * 3, seed + 4) * 0.03];
  }, 44, 34, material, uv);
}

// Carrier bag standing up with something in it: full at the bottom, drawn together at the
// top, where the two handles are.
function carrier(w, h, d, m, seed) {
  const g = group(surface((u, v) => {
    const a = u * 6.283, c = Math.cos(a), s = Math.sin(a), q = Math.min(1, v * 4) ** 0.4, shut = Math.max(0, (v - 0.45) / 0.55) ** 1.4, fold = Math.sin(a * 7 + seed + v * 3 + n3(v * 2, seed, 1) * 2) * 0.05 * (0.25 + shut) + n3(c * 1.6 + seed, v * 2.6, s * 1.6) * 0.13;
    return [Math.sign(c) * Math.abs(c) ** 0.7 * (w / 2) * q * (1 - shut * 0.12 + fold), v * h + Math.abs(c) * shut * h * 0.1, Math.sign(s) * Math.abs(s) ** 0.7 * (d / 2) * q * (1 - shut * 0.72 + fold)];
  }, 56, 26, m));
  for (const z of [-1, 1]) g.add(surface((u, v) => { const a = u * Math.PI, k = 1 - 0.1 * Math.sin(a) + (v - 0.5) * 0.3; return [Math.cos(a) * w * 0.33 * k, h * 0.98 + Math.sin(a) * h * 0.42 * k, z * d * (0.1 + 0.05 * Math.sin(a * 2 + seed)) + (v - 0.5) * 0.014]; }, 20, 2, m));
  return g;
}

// Cups, mugs and figures are copies of a few turned shapes, each with its own colour.
const MUG = new THREE.LatheGeometry([[0, 0], [0.036, 0], [0.04, 0.006], [0.04, 0.095], [0.036, 0.095], [0.035, 0.012], [0, 0.01]].map(([x, y]) => new THREE.Vector2(x, y)), 18);
const EAR = new THREE.TorusGeometry(0.026, 0.006, 6, 14);
const BODY = new THREE.LatheGeometry([[0, 0], [0.03, 0], [0.032, 0.008], [0.024, 0.03], [0.027, 0.055], [0.019, 0.082], [0.009, 0.092], [0, 0.093]].map(([x, y]) => new THREE.Vector2(x, y)), 12);
const BALL = new THREE.SphereGeometry(0.017, 10, 8);

// Local frame: x from left to right as you stand before it, front at z = 0.
function wallUnit() {
  const g = new THREE.Group(), r = T.rng(1601), red = texMat(veneer('#4e1a12', '#220906', '#702a1e', 1603), 0.2), inside = mat('#2c100b', 0.6), gap = mat('#0e0403', 0.8), gold = mat('#a98a4c', 0.35, { metalness: 0.6 }), D = B - UNIT.x - 0.01;
  const W = [0.54, 1.06, 0.74, 0.42], X = W.reduce((a, w) => [...a, a[a.length - 1] + w], [0]), L = X[4], top = 2.38;
  const shelf = (a, b, y, out = 0) => g.add(box(b - a - 0.02, 0.018, D - 0.02 + out, red, (a + b) / 2, y - 0.018, -D / 2 + out / 2));
  const door = (a, b, y0, y1, knob = 0) => { const c = (a + b) / 2, w = b - a; g.add(box(w - 0.006, y1 - y0 - 0.006, 0.018, red, c, y0 + 0.003, 0.004), box(0.005, y1 - y0, 0.004, gap, b, y0, 0.006)); if (knob) g.add(cyl(0.008, 0.008, 0.018, gold, knob > 0 ? b - 0.05 : a + 0.05, (y0 + y1) / 2 - 0.15, 0.02, 10)); };
  g.add(box(L, top, 0.012, inside, L / 2, 0, -D + 0.008), box(L, 0.025, D + 0.012, red, L / 2, top, -D / 2));
  for (const x of X) g.add(box(0.02, top, D, red, x, 0, -D / 2));
  // row of cupboards along the top, doors below; the middle is open between 0.62 and 1.28
  const halves = [[X[0], X[1]], [X[1], X[1] + 0.53], [X[1] + 0.53, X[2]], [X[2], X[2] + 0.37], [X[2] + 0.37, X[3]], [X[3], X[4]]];
  halves.forEach(([a, b], i) => { door(a, b, 2.07, top, i % 2 ? 1 : -1); door(a, b, 0.06, 0.6, i % 2 ? 1 : -1); });
  door(X[0], X[1], 0.62, 1.28, 1); door(X[1], X[1] + 0.53, 1.28, 1.78, 1); door(X[1] + 0.53, X[2], 1.28, 1.78, -1); door(X[2], X[2] + 0.37, 0.62, 1.28, 1); door(X[2] + 0.37, X[3], 0.62, 1.28, -1);
  shelf(X[1], X[2], 1.8); shelf(X[1], X[2], 1.05); shelf(X[1], X[2], 0.82); shelf(X[1], X[2], 0.62, 0.05);
  for (const y of [1.3, 1.56, 1.81]) shelf(X[0], X[1], y); for (const y of [1.3, 1.62]) shelf(X[2], X[3], y); for (const y of [0.86, 1.1, 1.34, 1.58, 1.82]) shelf(X[3], X[4], y);
  g.add(box(L, 0.03, 0.02, red, L / 2, 2.045, 0));

  // behind glass: mugs and tumblers on the right, cups on the left
  const mugs = [], ears = [], bodies = [], balls = [], glass = new THREE.Group(), clear = glassMat('#cfd8dc', 0.34, 0.05), amber = glassMat('#c9a24a', 0.5, 0.08);
  const mug = (x, y, z, c, s = 1, a = 0) => { mugs.push([[x, y, z], [0, a, 0], [s, s, s], c]); ears.push([[x + Math.cos(a) * 0.05 * s, y + 0.05 * s, z - Math.sin(a) * 0.05 * s], [0, a, 0], [s, s, s], c]); };
  const figure = (x, y, z, c, h = c, s = 1, head = 1) => { bodies.push([[x, y, z], [0, r() * 6, 0], [s * (0.8 + r() * 0.3), s * (0.9 + r() * 0.3), s], c]); balls.push([[x + (r() - 0.5) * 0.02 * s, y + 0.102 * s, z + 0.006], [0, 0, 0], [s * head, s * head, s * head], h]); };
  const tumbler = (x, y, z, q, h, ear) => { glass.add(lathe([[0, 0], [q * 0.9, 0], [q, h], [q * 0.92, h], [q * 0.84, 0.012], [0, 0.012]], r() < 0.1 ? amber : clear, x, y, z, 14)); if (ear) glass.add(mesh(new THREE.TorusGeometry(h * 0.27, 0.008, 6, 14), clear, x + q * 1.15, y + h * 0.5, z)); };
  for (const [x, c] of [[0.08, '#e8e4dc'], [0.17, '#e4dfd4'], [0.27, '#dcd4c8']]) mug(X[2] + x, 1.62, -0.1, c, 1.1, 0.3 - r());
  for (let i = 0; i < 4; i++) tumbler(X[2] + 0.37 + i * 0.095, 1.62, -0.12 + (i % 2) * 0.02, 0.036, 0.12, true);
  for (let i = 0; i < 6; i++) tumbler(X[2] + 0.1 + i * 0.11, 1.62, -0.26, 0.03, 0.1 + r() * 0.05);
  tumbler(X[2] + 0.09, 1.3, -0.11, 0.05, 0.1, true); mug(X[2] + 0.21, 1.3, -0.14, '#d9635c', 1.15, 0.2); mug(X[2] + 0.31, 1.3, -0.09, '#e9e7e2', 0.95, 0.5); mug(X[2] + 0.52, 1.3, -0.2, '#d8d2c4', 1.2, 2);
  for (let i = 0; i < 9; i++) tumbler(X[2] + 0.12 + (i % 5) * 0.12 + (i > 4 ? 0.06 : 0), 1.3, -0.13 - (i % 2) * 0.13, 0.026 + r() * 0.01, 0.08 + r() * 0.07);
  mug(X[0] + 0.14, 1.3, -0.1, '#c0343c', 1.2, -0.4); mug(X[0] + 0.3, 1.3, -0.1, '#ece8e0', 1.15, 0.4); mug(X[0] + 0.42, 1.3, -0.2, '#d8ccb8', 1.0, 1);
  for (let i = 0; i < 8; i++) tumbler(X[0] + 0.1 + (i % 4) * 0.11, i < 4 ? 1.56 : 1.81, -0.12, 0.028, 0.09 + r() * 0.05);
  figure(X[0] + 0.22, 1.56, -0.2, '#d8b878', '#e8cfa8', 1.2);

  // open shelves of the middle: a Madonna, dogs and horses, steins, a doily, a clock
  const C = (i) => ['#e6e1d6', '#b6402c', '#3f6a94', '#d9b06a', '#eee9df', '#6a3a1e', '#c8c2b4', '#7e9a5a', '#dfa08a', '#e8e4da', '#2a2624', '#c98a3a'][i % 12];
  for (let i = 0; i < 15; i++) { const s = 0.72 + ((i * 7) % 5) * 0.17; figure(X[1] + 0.07 + i * 0.062, 1.8, -0.09 - (i % 3) * 0.06, C(i), C(i * 5 + 3), s, i % 4 === 1 ? 1.5 : 1); }
  figure(X[1] + 0.1, 1.8, -0.07, '#5a86b8', '#f0dcc4', 1.9, 0.7); g.add(cyl(0.032, 0.036, 0.19, mat('#3a1c10', 0.25), X[2] - 0.08, 1.8, -0.1, 16), cyl(0.014, 0.022, 0.05, mat('#3a1c10', 0.25), X[2] - 0.08, 1.99, -0.1, 12));
  mug(X[1] + 0.09, 1.05, -0.08, '#ece7da', 1.45, 2.8); g.add(box(0.03, 0.05, 0.002, mat('#b0281c', 0.5), X[1] + 0.09, 1.1, -0.021));
  for (let i = 0; i < 10; i++) figure(X[1] + 0.2 + i * 0.074, 1.05, -0.07 - (i % 2) * 0.07, ['#efece4', '#efece4', '#4a2c1a', '#e6e0d2', '#8a5a34', '#f0ede6', '#d8a040', '#e9d8b0', '#5a3a24', '#c8402c'][i], ['#efece4', '#efece4', '#8a6040', '#e6e0d2', '#c89868', '#f0ede6', '#e9c070', '#f2ead8', '#3a2418', '#f0dcc4'][i], 0.85 + (i % 3) * 0.3, 1.3);
  const lacy = mesh(new THREE.PlaneGeometry(0.28, 0.28), new THREE.MeshStandardMaterial({ map: P.doily(), transparent: true, roughness: 0.95, ...two }), X[1] + 0.5, 0.975, 0.012, [-0.06, 0, 0.5]); g.add(lacy);
  g.add(set(framed(0.1, 0.13, texMat(T.oldPhoto(1605, 30), 0.4), gold, 0.014, 0.012), X[1] + 0.72, 0.89, -0.09, -0.15, -0.1), set(framed(0.09, 0.07, texMat(T.oldPhoto(1606, 16), 0.4), dark, 0.01, 0.01), X[1] + 0.24, 0.862, -0.1, -0.15, 0.2));
  for (let i = 0; i < 9; i++) figure(X[1] + 0.06 + i * 0.118, 0.82, -0.08 - (i % 2) * 0.09, C(i * 3 + 1), C(i + 4), 0.6 + r() * 0.35, 1.2);
  // the clock standing on its pot, bottles, the red jug
  const cx = X[1] + 0.46; g.add(lathe([[0, 0], [0.04, 0], [0.055, 0.05], [0.03, 0.09], [0, 0.09]], white, cx, 0.62, -0.05, 18), mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.03, 28), gold, cx, 0.765, -0.05, [Math.PI / 2, 0, 0]), mesh(new THREE.CircleGeometry(0.05, 26), texMat(T.clockFace(), 0.3), cx, 0.765, -0.034));
  for (const [x, c, h] of [[0.6, '#eae7e0', 0.15], [0.68, '#d6d0c2', 0.12], [0.13, '#dcd6ca', 0.1], [0.93, '#e2dccc', 0.11]]) g.add(lathe([[0, 0], [0.026, 0], [0.028, h * 0.66], [0.012, h * 0.8], [0.012, h], [0, h]], mat(c, 0.35), X[1] + x, 0.62, -0.06, 14));
  const jug = mat('#8a1a14', 0.22), jx = X[1] + 0.8; g.add(lathe([[0, 0], [0.045, 0], [0.047, 0.1], [0.036, 0.16], [0.038, 0.17], [0, 0.185]], jug, jx, 0.62, -0.03, 20), cable([[jx + 0.04, 0.77, -0.03], [jx + 0.085, 0.75, -0.03], [jx + 0.08, 0.67, -0.03], [jx + 0.045, 0.65, -0.03]], 0.006, jug, 12), cable([[jx - 0.04, 0.7, -0.03], [jx - 0.07, 0.74, -0.03], [jx - 0.085, 0.79, -0.03]], 0.009, jug, 8), cyl(0.008, 0.012, 0.02, black, jx, 0.8, -0.03, 10));
  for (const [x, h, c] of [[0.24, 0.07, '#3f6f7a'], [0.33, 0.09, '#9a2c22']]) g.add(cyl(0.038, 0.038, h, mat(c, 0.4), X[1] + x, 0.62, -0.07, 18));
  for (let i = 0; i < 8; i++) figure(X[1] + 0.1 + i * 0.11, 0.62, 0.01, C(i * 5), C(i * 2), 0.4 + r() * 0.25, 1.3);
  for (let i = 0; i < 5; i++) g.add(set(box(0.13, 0.016, 0.17, mat(['#8c2a22', '#d9cfb8', '#3c4a5c', '#c8a060', '#e0dcd0'][i], 0.6)), X[2] - 0.1, 0.62 + i * 0.016, -0.06, 0, 0.1 * (i - 2)));
  // magazines pushed into the narrow column at the window end
  [0.86, 1.1, 1.34, 1.58, 1.82].forEach((y, j) => { let h = y; for (let i = 0; i < 7; i++) { const t = 0.008 + r() * 0.014; g.add(set(box(0.27 + r() * 0.08, t, 0.24, mat(['#d8d2c2', '#9fb0bc', '#e6e2d8', '#7a3026', '#c8c0ac', '#3a4c6c'][(i + j) % 6], 0.6)), X[3] + 0.21 + (r() - 0.5) * 0.03, h, -0.13, 0, (r() - 0.5) * 0.2)); h += t; } });
  const panes = glassMat('#8a8078', 0.14, 0.04);
  for (const [a, b] of [[X[0], X[1]], [X[2], X[3]]]) for (const s of [0, 1]) { const p = mesh(new THREE.PlaneGeometry((b - a) / 2, 0.74), panes, a + ((b - a) * (1 + 2 * s)) / 4, 1.675, 0.002 - s * 0.01); p.userData.noShadow = true; glass.add(p); }
  const china = mat('#ffffff', 0.25);
  const out = group(weld(g), weld(glass), many(MUG, china, mugs), many(EAR, china, ears), many(BODY, china, bodies), many(BALL, china, balls));
  return at(out, UNIT.x, 0, UNIT.z0, -Math.PI / 2);
}

// Hooks in the corner past the curtain: a straw hat, coats, a snowflake scarf.
function hatRail() {
  const g = new THREE.Group(), board = texMat(T.wood('#7a5230', '#3a2212', 1611, true), 0.5), straw = texMat(T.ribbedMat('#e4d8b8', '#b8a880', 6), 0.85, two), z = S;
  g.add(box(0.72, 0.1, 0.02, board, 8.82, 1.92, z - 0.012));
  for (let i = 0; i < 5; i++) g.add(cable([[8.54 + i * 0.14, 1.97, z - 0.02], [8.54 + i * 0.14, 1.95, z - 0.07], [8.54 + i * 0.14, 1.99, z - 0.085]], 0.005, chrome, 10));
  const hat = lathe([[0, 0.12], [0.05, 0.118], [0.082, 0.1], [0.094, 0.05], [0.098, 0], [0.13, -0.004], [0.185, 0.012], [0.2, 0.03]], straw, 0, 0, 0, 36); hat.scale.z = 1.15;
  g.add(set(group(hat, mesh(new THREE.TorusGeometry(0.098, 0.008, 6, 30), mat('#5a4630', 0.7), 0, 0.008, 0, [Math.PI / 2, 0, 0])), 8.78, 1.86, z - 0.17, -1.25, 0.15, 0.1));
  const coat = (x, y, w, h, m, seed) => g.add(at(garment(w, h, 0.16, m, seed), x, y, z - 0.12));
  coat(9.03, 1.95, 0.34, 1.0, mat('#14151c', 0.9, two), 11); coat(8.62, 1.93, 0.3, 0.95, mat('#1a1a20', 0.9, two), 14);
  g.add(at(drape(-0.1, 0.12, 0, -0.78, 0.02, 0.1, texMat(P.ornament(), 0.95, two), 3, { waves: 1, uv: [1, 3] }), 8.84, 1.9, z - 0.16, Math.PI), at(drape(-0.06, 0.07, 0, -0.6, 0.02, 0.1, mat('#6e1c28', 0.9, two), 6, { waves: 1 }), 8.56, 1.92, z - 0.19, Math.PI), at(drape(-0.04, 0.05, 0, -0.6, 0.02, 0.08, mat('#dcd6d0', 0.9, two), 8, { waves: 1 }), 8.66, 1.92, z - 0.21, Math.PI));
  g.add(at(heap(0.12, 0.05, 0.1, mat('#101014', 0.8), 1613, { detail: 3 }), 9.06, 2.05, z - 0.13));
  return weld(g);
}

// Folded aluminium stepladder, 1.9 m along x, lying across the heap.
function ladder() {
  const g = new THREE.Group(), alu = mat('#c6c6c0', 0.32, { metalness: 0.5 }), shade = mat('#8c8c86', 0.5), L = 1.9;
  for (const [s, y] of [[-1, 0], [1, 0], [-0.86, 0.07], [0.86, 0.07]]) g.add(box(L - y * 3, 0.022, 0.055, alu, L / 2, y, s * 0.19), box(L - y * 3, 0.004, 0.03, shade, L / 2, y + 0.022, s * 0.19));
  for (let i = 0; i < 6; i++) g.add(box(0.08, 0.02, 0.36, alu, 0.2 + i * 0.27, 0.005, 0), box(0.02, 0.045, 0.33, shade, 0.24 + i * 0.27, -0.01, 0));
  for (const s of [-1, 1]) g.add(box(0.06, 0.09, 0.03, black, 0.02, 0, s * 0.19), box(0.05, 0.1, 0.03, black, L - 0.5, 0.01, s * 0.19));
  g.add(box(0.26, 0.002, 0.045, white, 0.3, 0.0265, 0.19), box(0.06, 0.0022, 0.045, mat('#e0b820', 0.5), 0.2, 0.0266, 0.19));
  return g;
}

// The heap. Everything lies on a core of dark boxes that shows only between things.
function pile() {
  const g = new THREE.Group(), card = texMat(T.cardboard(), 0.85), kraft = mat('#a98456', 0.85), fur = mat('#0e0d10', 0.95), cloth = mat('#1a191f', 0.9);
  g.add(box(1.2, 0.62, 1.0, dark, 8.1, 0, 2.98), box(0.7, 0.42, 1.0, dark, 7.55, 0, 2.85), box(0.5, 0.7, 0.55, dark, 8.55, 0, 2.95));
  // back row against the unit: carton, shoe box with slippers, carrier, wicker hamper, carton
  g.add(at(carton(0.36, 0.2, 0.3, card, [null, 0.1, null, 1.4]), 8.68, 0.68, 2.72, 0.5), at(carton(0.34, 0.13, 0.22, texMat(P.boxPrint('#cfc4b2', '#3a3028', 'OTTIMO', 1621), 0.6), [null, 0.3, null, 1.7], white), 8.72, 0.89, 2.8, 0.7));
  for (const [x, z, c, a] of [[8.62, 2.72, '#b82a30', 0.9], [8.72, 2.68, '#d83a78', 0.6], [8.5, 2.68, '#e0407e', 2.2], [8.8, 2.82, '#a82228', 1.1]]) g.add(at(rbox(0.085, 0.055, 0.2, 0.026, mat(c, 0.7)), x, 1.01, z, a), at(rbox(0.06, 0.02, 0.07, 0.008, mat('#efe6e0', 0.9)), x + Math.sin(a) * 0.07, 1.06, z + Math.cos(a) * 0.07, a));
  g.add(at(carrier(0.44, 0.34, 0.34, plastic, 3), 8.5, 1.0, 3.18, 0.75));
  const weave = texMat(P.wicker('#8a3c20', '#260c06', 1625), 0.45), hamper = group(rbox(0.36, 0.2, 0.26, 0.02, weave), rbox(0.38, 0.022, 0.28, 0.008, mat('#5c2412', 0.5), 0, 0.19, 0), set(surface((u, v) => [(u - 0.5) * 0.37, 0.215 + n3(u * 4, v * 4, 2) * 0.014 - Math.max(0, v - 0.72) * 0.26, (v - 0.5) * 0.28], 24, 20, texMat(P.pinkCheck(), 0.95, two), [3, 2]), 0, 0, 0));
  g.add(set(hamper, 8.27, 1.0, 3.02, 0.14, 0.42, 0.06), at(heap(0.24, 0.1, 0.16, mat('#8a6238', 0.9), 1627, { detail: 3 }), 8.24, 0.98, 2.96));
  const open = carton(0.42, 0.25, 0.32, card, [1.9, 0.6, 2.1, 2.5]); g.add(at(open, 7.86, 0.9, 3.0, 0.44), at(rbox(0.3, 0.03, 0.24, 0.01, white), 7.86, 1.11, 3.02, 0.3), at(box(0.4, 0.02, 0.06, kraft), 7.79, 1.02, 2.85, 0.44));
  g.add(cable([[7.95, 1.09, 3.04], [7.93, 1.28, 3.02], [7.935, 1.38, 3.02], [7.97, 1.415, 3.02], [8.0, 1.39, 3.02]], 0.013, black, 20));
  g.add(at(crumple(0.13, 0.08, 0.1, white, 1629, { detail: 3 }), 8.2, 1.18, 3.38), at(crumple(0.12, 0.1, 0.12, plastic, 1630, { detail: 3 }), 8.4, 1.16, 3.44));
  // ladder across the back, its feet over the crates by the window
  const steps = weld(ladder()); steps.rotation.x = 0.85; g.add(set(group(steps), 7.16, 1.14, 3.42, 0, -0.17, 0.19));
  g.add(at(heap(0.13, 0.08, 0.13, black, 1631, { detail: 3 }), 7.42, 1.34, 3.5), box(0.34, 0.02, 0.26, white, 7.6, 1.34, 3.52, [0.1, 0.3, 0.12]), box(0.3, 0.02, 0.2, mat('#c9cbc8', 0.5), 7.62, 1.365, 3.5, [0.1, 0.1, 0.12]));

  // middle: black jackets, one with its pink and white band, over checked foil
  g.add(at(heap(0.36, 0.13, 0.24, cloth, 1633, { detail: 5, wrinkle: 0.2 }), 8.26, 0.86, 2.68, 0.4), at(heap(0.2, 0.1, 0.16, black, 1634, { detail: 4 }), 8.46, 0.93, 2.84));
  const sleeve = surface((u, v) => { const a = (u - 0.5) * 2; return [a * 0.13, 0.045 * Math.sqrt(Math.max(0, 1 - a * a)) + n3(u * 3, v * 3, 7) * 0.014 - Math.max(0, v - 0.7) * 0.2, (v - 0.5) * 0.32]; }, 18, 16, cloth);
  const band = (c, a, b, lift) => surface((u, v) => { const q = a + u * (b - a), k = (q - 0.5) * 2; return [k * 0.13, 0.045 * Math.sqrt(Math.max(0, 1 - k * k)) + n3(q * 3, v * 3, 7) * 0.014 - Math.max(0, v - 0.7) * 0.2 + lift, (v - 0.5) * 0.318]; }, 6, 16, mat(c, 0.7, two));
  cloth.side = THREE.DoubleSide;
  const striped = group(sleeve, band('#e9e6e6', 0.3, 0.74, 0.004), band('#d82a68', 0.42, 0.62, 0.007)); striped.scale.setScalar(1.2);
  g.add(set(striped, 7.98, 0.97, 2.52, -0.45, 0.5, 0.05));
  g.add(set(rbox(0.5, 0.05, 0.34, 0.02, texMat(P.foilCheck(), 0.22)), 7.86, 0.8, 2.84, 0.1, 0.3, 0.03), set(rbox(0.44, 0.04, 0.3, 0.016, texMat(P.foilCheck(), 0.22)), 7.72, 0.77, 2.88, 0.16, 0.1, -0.06), set(box(0.16, 0.008, 0.1, white), 7.66, 0.86, 2.9, 0.1, 0.4), set(box(0.07, 0.01, 0.03, black), 7.66, 0.866, 2.9, 0.1, 0.4));

  // front: long open carton full of black trims, the carrier with black handles, trousers
  const long = group(box(0.62, 0.2, 0.012, card, 0, 0, 0.19), box(0.012, 0.2, 0.38, card, 0.31, 0, 0), box(0.012, 0.2, 0.38, card, -0.31, 0, 0), box(0.6, 0.1, 0.37, dark)); g.add(set(long, 8.18, 0.58, 2.42, 0.06, 0.36 + Math.PI, 0.1));
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.TorusGeometry(0.13 + i * 0.02, 0.035, 8, 22, 3.6), fur, 8.04 - i * 0.05, 0.72 + i * 0.01, 2.44 + i * 0.03, [-0.8, 0.5, 0.3 + i * 0.3]));
  for (let i = 0; i < 9; i++) { const a = 0.5 + i * 0.3; g.add(at(box(0.016, 0.006, 0.022, white), 8.02 + Math.cos(a) * 0.155, 0.75 + Math.sin(a) * 0.1, 2.36 + Math.sin(a) * 0.07, a)); }
  g.add(set(carrier(0.46, 0.5, 0.3, plastic, 8), 7.9, 0.66, 2.62, 0.9, 0.5 + Math.PI, 0.5), cable([[7.6, 0.78, 2.33], [7.68, 0.8, 2.28], [7.78, 0.76, 2.28], [7.86, 0.68, 2.3]], 0.008, black, 16), set(box(0.11, 0.035, 0.002, black), 7.64, 0.69, 2.3, 0, Math.PI + 0.3, 0.3));
  g.add(at(heap(0.28, 0.14, 0.2, black, 1639, { detail: 4, wrinkle: 0.3 }), 7.86, 0.58, 2.22), at(heap(0.34, 0.3, 0.24, fur, 1640, { detail: 4, wrinkle: 0.26 }), 7.96, 0.28, 2.18), at(heap(0.28, 0.26, 0.24, cloth, 1641, { detail: 4, wrinkle: 0.3 }), 7.58, 0.24, 2.3), at(heap(0.3, 0.26, 0.26, black, 1642, { detail: 4 }), 8.4, 0.3, 2.22));
  const sock = mat('#e4dfd0', 0.95, two); for (const [x, l, s] of [[7.86, 0.26, 1], [7.91, 0.22, 2], [7.95, 0.25, 3]]) g.add(at(drape(-0.03, 0.03, 0, -l, 0, 0.05, sock, s, { waves: 1, deep: 0.012 }), x, 0.66, 2.07, Math.PI));
  g.add(cable([[7.78, 0.66, 2.05], [7.74, 0.6, 2.01], [7.75, 0.5, 2.0], [7.79, 0.42, 2.0]], 0.004, white, 12));
  g.add(at(drape(-0.12, 0.14, 0, -0.34, 0.02, 0.08, mat('#c2401a', 0.55, two), 5, { waves: 1.5, slant: 0.06 }), 7.58, 0.58, 2.14, Math.PI - 0.3));
  // right of it: navy shirts over cartons, binders, the quilt with little prints
  const shirt = texMat(P.darkCheck(), 0.95, two);
  g.add(at(heap(0.2, 0.15, 0.17, shirt, 1645, { detail: 4, wrinkle: 0.34, freq: 2 }), 7.5, 1.02, 3.1), at(heap(0.2, 0.14, 0.18, navy, 1646, { detail: 4, wrinkle: 0.34, freq: 2 }), 7.32, 1.0, 3.24), at(drape(-0.1, 0.1, 0, -0.56, 0, 0.14, shirt, 4, { waves: 2, uv: [1, 3], slant: 0.05 }), 7.46, 1.06, 3.02, Math.PI + 0.2));
  g.add(at(box(0.5, 0.2, 0.44, kraft), 7.42, 0.72, 3.26, 0.3), at(carton(0.2, 0.15, 0.16, texMat(P.boxPrint('#c49a5c', '#2a2018', 'FRESH', 1647), 0.7), [1.2, 0.5, null, null]), 7.2, 0.8, 3.1, 0.5), at(crumple(0.07, 0.07, 0.07, mat('#c9a070', 0.6), 1648, { detail: 2 }), 7.12, 0.94, 3.2));
  for (let i = 0; i < 5; i++) g.add(set(rbox(0.28, 0.024, 0.2, 0.004, i % 2 ? white : mat('#c8c0b2', 0.6)), 7.3 + i * 0.006, 0.68 + i * 0.025, 2.98, 0, 0.5 + i * 0.05), set(rbox(0.22, 0.02, 0.17, 0.004, i % 2 ? mat('#b4bccb', 0.5) : white), 7.06, 0.64 + i * 0.021, 3.24, 0, 0.9 - i * 0.07));
  g.add(at(crumple(0.17, 0.1, 0.13, mat('#a8a49c', 0.4, two), 1649, { detail: 4, faces: 22, rough: 0.14 }), 7.2, 0.62, 2.9));
  g.add(at(drape(-0.27, 0.27, 0, -0.3, 0.0, 0.16, texMat(P.quilt(), 0.95, two), 9, { waves: 2, deep: 0.05, uv: [0.8, 0.7] }), 7.28, 0.58, 2.88, Math.PI + 0.5), at(heap(0.26, 0.2, 0.22, dark, 1651, { detail: 3 }), 7.4, 0.24, 2.86));
  const flyer = texMat(leaflet(1653), 0.6, two); for (const [x, z, a] of [[7.3, 2.4, 0.4], [7.4, 2.56, 1.3], [7.18, 2.66, 2.2]]) g.add(set(paper(0.2, 0.28, flyer, a), x, 0.1, z, -1.35, a, 0));
  g.add(at(heap(0.2, 0.12, 0.18, black, 1655, { detail: 3 }), 7.24, 0.1, 2.58), at(heap(0.24, 0.18, 0.2, navy, 1656, { detail: 3 }), 7.12, 0.2, 3.3));
  // flat on the floor round it: cardboard, clothes trodden down, leaflets
  g.add(set(box(0.5, 0.008, 0.36, card), 6.72, 0.004, 1.7, 0, 0.6), set(box(0.4, 0.008, 0.3, card), 7.5, 0.004, 1.55, 0, -0.4));
  for (const [x, z, a, c, m, s] of [[6.95, 2.02, 0.3, 0.2, cloth, 1], [6.5, 2.35, 0.24, 0.28, navy, 2], [7.0, 1.42, 0.26, 0.16, mat('#4a3a34', 0.95), 3], [6.45, 1.15, 0.14, 0.2, black, 4], [7.9, 1.72, 0.34, 0.2, black, 5], [6.78, 3.1, 0.26, 0.3, mat('#23302c', 0.95), 6], [8.1, 1.3, 0.24, 0.16, mat('#5a5048', 0.95), 7]]) g.add(at(heap(a, 0.06, c, m, 1690 + s, { detail: 3, wrinkle: 0.34, floor: -0.3 }), x, 0.02, z, s));
  for (const [x, z, a] of [[6.6, 1.5, 0.3], [6.9, 2.5, 1.9], [7.3, 1.75, 2.6], [6.35, 0.95, 1.2]]) g.add(set(paper(0.2, 0.28, flyer, a), x, 0.022, z, -Math.PI / 2, a, 0));
  // bamboo stick leaning on the front
  const cane = mat('#a07a44', 0.45), a = [7.02, 0.0, 2.3], b = [7.52, 1.02, 2.9]; g.add(cable([a, b], 0.011, cane, 1)); for (const t of [0.2, 0.42, 0.63, 0.82]) g.add(mesh(new THREE.SphereGeometry(0.0135, 8, 6), mat('#6e4e24', 0.5), ...a.map((q, i) => q + (b[i] - q) * t)));
  return weld(g);
}

// Between the heap and the unit: rucksack, the gold Christmas bag, the long flaps of a box.
function byUnit() {
  const g = new THREE.Group(), card = texMat(T.cardboard(), 0.85), bag = mat('#121216', 0.6);
  g.add(at(rbox(0.32, 0.46, 0.2, 0.07, bag), 8.66, 0, 2.04, 0.5), at(rbox(0.24, 0.2, 0.08, 0.03, bag), 8.58, 0.06, 1.92, 0.5), cable([[8.6, 0.46, 2.02], [8.64, 0.54, 2.02], [8.7, 0.46, 2.02]], 0.01, bag, 10));
  const gold = group(rbox(0.26, 0.3, 0.12, 0.012, texMat(P.goldBag(), 0.28))); g.add(set(gold, 8.72, 0.2, 1.56, 0.1, -2.1, -0.12), cable([[8.68, 0.5, 1.5], [8.66, 0.6, 1.53], [8.7, 0.58, 1.6], [8.72, 0.5, 1.62]], 0.004, mat('#b0261c', 0.6), 12));
  g.add(box(0.5, 0.2, 0.6, dark, 8.84, 0, 1.6), at(heap(0.24, 0.14, 0.2, mat('#4a3020', 0.9), 1661, { detail: 3 }), 8.96, 0.34, 1.9), at(heap(0.16, 0.08, 0.14, mat('#2c241e', 0.9), 1662, { detail: 3 }), 8.98, 0.5, 2.3), set(box(0.46, 0.22, 0.008, card), 8.9, 0.5, 1.5, -0.5, -1.3, 0.2), at(heap(0.2, 0.2, 0.3, black, 1663, { detail: 3 }), 9.0, 0.2, 2.7));
  return weld(g);
}

// Left of the door as you come in: coats and cloth over whatever is under them.
function clothes() {
  const g = new THREE.Group(), card = texMat(T.cardboard(), 0.85), d = (...a) => g.add(drape(...a));
  const M = (c, r = 0.95, m) => m ? texMat(m, r, two) : mat(c, r, two), coat = M('#15151c', 0.85), jean = M('#74857a', 0.95);
  g.add(box(1.9, 0.95, 0.52, dark, 7.72, 0, N + 0.27), box(0.5, 0.3, 0.4, dark, 7.05, 0.95, N + 0.22));
  // back to front: brown paisley, cream knit, coat, pillow, denim, teal velvet, yellow fleece
  d(6.66, 6.96, 1.32, 0.12, N + 0.05, 0.62, M('#9a6a42', 0.9, T.paisley()), 21, { waves: 2, uv: [1, 3] });
  d(6.7, 6.9, 1.4, 0.95, N + 0.05, 0.56, M('#c9b070', 0.9), 23, { waves: 2 });
  d(6.72, 7.14, 1.5, 0.05, N + 0.05, 0.76, coat, 25, { waves: 2, slant: -0.05, deep: 0.05 });
  g.add(at(heap(0.25, 0.13, 0.19, coat, 1671, { detail: 4, wrinkle: 0.34 }), 6.98, 1.5, 0.52));
  g.add(set(pillow(0.34, 0.62, 0.2, mat('#d8b09a', 0.45), 5), 7.2, 0.86, 0.86, -0.12, 0.1, -0.16), at(crumple(0.07, 0.08, 0.06, mat('#c98a5c', 0.7), 1672, { detail: 2 }), 7.13, 1.24, 0.82));
  d(7.18, 7.56, 1.44, 0.44, N + 0.05, 0.82, jean, 27, { slant: 0.34, waves: 2, deep: 0.04 }); d(7.24, 7.4, 1.43, 0.4, N + 0.1, 0.9, jean, 28, { slant: 0.42, waves: 1, deep: 0.02 });
  d(7.46, 7.86, 1.4, 0.24, N + 0.05, 0.8, M('#0c4038', 0.4), 31, { slant: 0.4, waves: 3, deep: 0.04 });
  const sun = M('#dcc848', 0.95); d(7.5, 8.22, 1.38, 0.84, N + 0.05, 0.84, sun, 33, { slant: 0.14, waves: 4, deep: 0.026 }); d(7.8, 8.44, 1.24, 0.72, N + 0.08, 1.06, sun, 35, { slant: 0.08, waves: 3, deep: 0.022 }); g.add(at(heap(0.38, 0.13, 0.22, sun, 1673, { detail: 5, wrinkle: 0.16 }), 7.86, 1.33, 0.6, 0.1), at(heap(0.26, 0.1, 0.16, sun, 1674, { detail: 5, wrinkle: 0.16 }), 8.16, 1.14, 0.92, -0.2), at(heap(0.3, 0.16, 0.14, sun, 1675, { detail: 5, wrinkle: 0.16 }), 7.7, 1.1, 0.92, 0.15));
  d(8.02, 8.5, 1.34, 0.66, N + 0.05, 0.74, M('#ffffff', 0.9, P.lattice()), 37, { waves: 2, uv: [2, 3] }); d(8.1, 8.72, 1.1, 0.1, N + 0.05, 0.84, M('#5c6a80', 0.95), 39, { waves: 3 });
  // at the foot: carrier with green letters, tweed, a rusty scarf, shoes, a flowered box
  g.add(set(carrier(0.4, 0.42, 0.26, plastic, 5), 7.26, 0.22, 0.96, 0.18, 0.2, -0.3)); for (let i = 0; i < 4; i++) g.add(set(box(0.028, 0.07, 0.003, mat('#4c9a34', 0.5)), 7.19 + i * 0.045, 0.44 + i * 0.012, 1.115, -0.1, 0.06, 0.16));
  g.add(at(heap(0.19, 0.12, 0.13, texMat(veneer('#3a332a', '#1c1814', '#5c5446', 1676), 0.95), 1677, { detail: 4, wrinkle: 0.34 }), 7.52, 0.38, 1.04), box(0.02, 0.1, 0.012, mat('#a81c24', 0.7), 7.5, 0.42, 1.17, [-0.5, 0, 0.3]), at(heap(0.15, 0.1, 0.11, mat('#8a3a18', 0.9), 1678, { detail: 4, wrinkle: 0.4, freq: 3 }), 7.58, 0.22, 1.12));
  for (let i = 0; i < 12; i++) g.add(cable([[7.5 + i * 0.016, 0.2, 1.2], [7.49 + i * 0.019, 0.1, 1.24 + (i % 3) * 0.01], [7.48 + i * 0.021, 0.03, 1.25]], 0.003, mat('#a04a20', 0.9), 6));
  for (const [x, z, a] of [[7.84, 1.14, 0.5], [7.94, 1.08, 0.7]]) g.add(at(rbox(0.09, 0.07, 0.26, 0.032, mat('#0d0d10', 0.25)), x, 0.02, z, a));
  g.add(at(box(0.44, 0.3, 0.3, texMat(T.scrollPaper(), 0.8, { color: '#a87a68' })), 8.2, 0.0, 1.04, 0.2), at(heap(0.2, 0.16, 0.14, mat('#4c3a30', 0.9), 1679, { detail: 3 }), 7.02, 0.14, 1.0), at(heap(0.22, 0.14, 0.16, M('#0c4038', 0.4), 1680, { detail: 3 }), 8.0, 0.36, 1.06));
  // big white carton on top at the far end, its brown flap standing open
  const big = group(box(0.62, 0.42, 0.46, white), box(0.6, 0.008, 0.44, dark, 0, 0.42, 0)), flap = box(0.6, 0.5, 0.008, card); set(flap, 0, 0.42, 0.23, 0.62); big.add(flap); const end = box(0.008, 0.26, 0.44, card); set(end, -0.31, 0.42, 0, 0, 0, 0.5); big.add(end);
  g.add(at(big, 8.24, 1.12, N + 0.28, 0.14), box(1.0, 0.16, 0.5, dark, 8.4, 0.95, N + 0.27));
  for (const [x, y, z, a, t] of [[7.96, 1.52, 0.66, 0.5, 0.5], [8.06, 1.5, 0.7, 0.1, 0.35]]) g.add(set(paper(0.3, 0.21, texMat(T.printedSheet(1681), 0.7, two), a), x, y, z, -1.1, a, t));
  return weld(g);
}

export const buildUnusedEast = () => group(wallUnit(), hatRail(), pile(), byUnit(), clothes());
