// The gabinet's west end: wardrobe with its posters, the crate of Christmas baubles,
// cartons and sacks, the heap under the maps, and what lies in front of them.
import * as THREE from 'three';
import * as T from './textures.js';
import * as P from './studyPaint.js';
import { plane } from './shell.js';
import { box, rbox, cyl, lathe, cable, mesh, mat, texMat, glassMat, group, at, surface, heap, crumple, pillow, paper, many, n3 } from './shapes.js';

const A = 0.45, N = -5.52, S = -2.52, FRONT = -3.1; // west, north and south walls; face of the wardrobe
const small = { detail: 3 };
const black = mat('#17161a', 0.5), sack = mat('#141418', 0.24), white = mat('#dedcd4', 0.6), film = glassMat('#dfe6e6', 0.4, 0.2), bag = mat('#e2dfd4', 0.45, { side: THREE.DoubleSide }), cord = mat('#cfc4ac', 0.8);
const blueBag = glassMat('#3f9be0', 0.72, 0.22), tape = mat('#4a6f9c', 0.35), dull = mat('#5c5a5a', 0.45);
const set = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); return o; };

function wardrobe() {
  const g = new THREE.Group(), x0 = 1.8, x1 = 3.0, h = 2.12, d = S - FRONT, wood = texMat(P.veneer('#80522a', '#4a2a12', '#a87844', 1201), 0.5), dark = mat('#2c180c', 0.7), edge = mat('#5d3719', 0.5), z = FRONT - 0.001;
  g.add(box(x1 - x0, h, d, wood, (x0 + x1) / 2, 0, (S + FRONT) / 2), box(x1 - x0 + 0.03, 0.03, d + 0.02, edge, (x0 + x1) / 2, h, (S + FRONT) / 2));
  for (const x of [x0 + 0.4, x0 + 0.8]) g.add(box(0.008, h - 0.14, 0.004, dark, x, 0.08, z));
  g.add(box(x1 - x0, 0.07, 0.005, dark, (x0 + x1) / 2, 0, z), box(0.03, h, 0.01, edge, x1 - 0.015, 0, z));
  for (const x of [x0 + 0.36, x0 + 0.84]) g.add(box(0.012, 0.12, 0.02, black, x, 1.0, z - 0.008));
  const stick = (w, hh, map, x, y, seed) => g.add(at(paper(w, hh, texMat(map, 0.55, { side: THREE.DoubleSide }), seed, 0.02), x, y, z, Math.PI));
  stick(0.3, 0.53, P.eagle(), 2.43, 1.1, 2); stick(0.3, 0.46, P.scarves(), 2.43, 1.61, 3); stick(0.25, 0.43, P.bluePoster(), 2.05, 1.54, 5);
  // cases and a roll on top
  g.add(set(rbox(0.62, 0.2, 0.4, 0.03, mat('#3b2a22', 0.6), 0, 0, 0), 2.2, h + 0.03, -2.79, 0, 0.1), set(box(0.4, 0.14, 0.34, texMat(T.cardboard(), 0.85)), 2.72, h + 0.1, -2.79, 0, -0.15));
  return g;
}

// Clear tub, wooden crate on it, and in the crate two trays of glass baubles.
function baubles() {
  const g = new THREE.Group(), L = 0.7, W = 0.42, card = texMat(T.cardboard(), 0.85), inside = mat('#c8a06c', 0.8), plank = texMat(T.wood('#7d4c2e', '#3c2012', 1203, true), 0.8), r = T.rng(1205);
  g.add(rbox(0.68, 0.42, 0.44, 0.03, film, 0.02, 0.01, 0), rbox(0.72, 0.03, 0.48, 0.012, mat('#cfd6d2', 0.3), 0.02, 0.42, 0), box(0.1, 0.05, 0.03, mat('#5d7a68', 0.4), 0.3, 0.39, -0.245));
  g.add(at(crumple(0.26, 0.11, 0.17, mat('#a9b4a8', 0.5), 1206, small), 0, 0.12, 0), at(crumple(0.14, 0.1, 0.13, mat('#6e5948', 0.6), 1207, small), 0.18, 0.12, -0.04), box(0.56, 0.012, 0.4, mat('#3e4247', 0.8), 0.05, 0.452, -0.02, [0, 0.16, 0.03]));
  const y = 0.47, h = 0.3, slats = [];
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) g.add(box(L, 0.092, 0.016, plank, 0, y + i * 0.1, (s * W) / 2), box(0.016, 0.092, W, plank, (s * L) / 2, y + i * 0.1, 0));
  for (const a of [-1, 1]) for (const b of [-1, 1]) slats.push(box(0.03, h, 0.03, plank, a * (L / 2 - 0.02), y, b * (W / 2 - 0.02)));
  g.add(...slats, box(L, 0.012, W, plank, 0, y, 0), box(L - 0.04, 0.2, W - 0.04, inside, 0, y + 0.06, 0));
  // trays: the nearer one divided, the farther one open
  const top = y + h, tray = (x, w, dz, lift) => { for (const s of [-1, 1]) g.add(box(w, 0.085, 0.006, card, x, top + lift, (s * dz) / 2), box(0.006, 0.085, dz, card, x + (s * w) / 2, top + lift, 0)); g.add(box(w, 0.006, dz, inside, x, top + lift, 0)); };
  tray(0.17, 0.33, 0.41, 0.0); tray(-0.18, 0.31, 0.36, 0.05);
  g.add(box(0.33, 0.07, 0.005, inside, 0.17, top + 0.004, 0.065), box(0.33, 0.07, 0.005, inside, 0.17, top + 0.004, -0.075), box(0.005, 0.07, 0.13, inside, 0.14, top + 0.004, 0.135), box(0.005, 0.07, 0.125, inside, 0.19, top + 0.004, -0.14), box(0.09, 0.15, 0.004, white, -0.22, top + 0.06, -0.185, [0.3, 0, 0.06]), box(0.004, 0.13, 0.2, white, -0.05, top + 0.06, -0.09, [0, 0, -0.25]));
  const glass = (c, rough = 0.16, extra = {}) => mat(c, rough, { metalness: 0.25, ...extra }), pearl = glass('#ddd6c8', 0.35), pink = glass('#c0246e', 0.14), red = glass('#a3152c', 0.14), frost = mat('#7f95a6', 0.7), gold = glass('#d9931c', 0.12), blue = glass('#8fa3b8', 0.2);
  const ball = (m, x, yy, z, s = 0.045) => g.add(mesh(new THREE.SphereGeometry(s, 24, 16), m, x, top + yy, z), cyl(s * 0.22, s * 0.26, s * 0.36, mat('#b8a473', 0.35, { metalness: 0.7 }), x + s * 0.2, top + yy + s * 0.85, z));
  ball(pearl, 0.08, 0.05, 0.14); ball(red, 0.2, 0.045, 0.15, 0.036); ball(frost, 0.28, 0.05, 0.14, 0.05); ball(blue, 0.24, 0.05, 0.0, 0.05); ball(pearl, 0.27, 0.055, -0.14, 0.052); ball(gold, 0.1, 0.035, -0.14, 0.034); ball(pearl, 0.1, 0.045, 0.0, 0.04);
  ball(pearl, -0.27, 0.1, 0.11, 0.046); ball(pink, -0.27, 0.095, 0.105, 0.0468); ball(pearl, -0.28, 0.1, 0.0, 0.043); ball(pink, -0.24, 0.11, 0.035, 0.038); ball(pearl, -0.27, 0.11, -0.1, 0.052); ball(pearl, -0.1, 0.1, -0.1, 0.036); ball(mat('#20304a', 0.3), -0.1, 0.09, 0.1, 0.04);
  const drop = (m, x, yy, z, ry, s) => g.add(set(lathe([[0, -0.03], [0.018, -0.026], [0.03, 0], [0.028, 0.022], [0.014, 0.055], [0.007, 0.09], [0.003, 0.14], [0, 0.145]].map(([a, b]) => [a * s, b * s]), m, 0, 0, 0, 20), x, top + yy, z, 1.25, ry, 0));
  drop(red, 0.31, 0.105, -0.03, 2.4, 1.25); drop(pink, -0.14, 0.13, -0.02, 2.2, 1.35);
  g.add(at(crumple(0.075, 0.06, 0.07, mat('#8fb6da', 0.8, { side: THREE.DoubleSide }), 1208, { detail: 4, faces: 44, rough: 0.2 }), 0.2, top + 0.11, 0.0));
  for (let i = 0; i < 7; i++) g.add(at(crumple(0.03 + r() * 0.02, 0.02, 0.03, inside, 1210 + i, { detail: 2 }), 0.03 + r() * 0.3, top + 0.02, (r() - 0.5) * 0.34));
  // string round the crate, with its knots hanging down the end that faces the door
  const x = L / 2 + 0.012, zf = -W / 2 - 0.012;
  g.add(cable([[-0.3, top - 0.03, zf], [-0.05, top - 0.06, zf - 0.004], [0.2, top - 0.02, zf], [x, top - 0.05, zf + 0.01], [x + 0.004, top - 0.08, -0.05], [x, top - 0.04, 0.12], [x, top - 0.02, W / 2]], 0.0045, cord, 60), cable([[x + 0.004, top - 0.06, 0.02], [x + 0.008, top - 0.12, 0.05], [x + 0.006, top - 0.16, 0.03], [x + 0.01, top - 0.22, 0.035]], 0.0045, cord, 24));
  g.add(cable([[0.16, top - 0.03, zf], [0.18, top - 0.13, zf - 0.006], [0.15, top - 0.2, zf - 0.004], [0.2, top - 0.27, zf - 0.006], [0.24, top - 0.4, zf - 0.03], [0.3, top - 0.47, zf - 0.05]], 0.0045, cord, 50), cable([[0.185, top - 0.12, zf - 0.008], [0.21, top - 0.14, zf - 0.02], [0.17, top - 0.15, zf - 0.02], [0.14, top - 0.2, zf - 0.014]], 0.0045, cord, 24));
  return at(g, 2.13, 0, FRONT - 0.27);
}

// Little silver tree, packed away upright.
function tinsel(x, y, z) {
  const r = T.rng(1221), items = [];
  for (let b = 0; b < 30; b++) {
    const a = r() * 6.283, up = r() * 1.2 - 0.1, len = 0.1 + r() * 0.13, y0 = (r() - 0.4) * 0.16, dir = [Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up)];
    for (let i = 0; i < 24; i++) { const t = (i / 24) * len + 0.02; items.push([[x + dir[0] * t, y + y0 + dir[1] * t, z + dir[2] * t], [r() * 6.3, r() * 6.3, r() * 6.3], [0.0035, 0.05 + r() * 0.03, 0.0012], ['#d5dade', '#aab2b8', '#f2f4f4', '#8e979c'][(r() * 4) | 0]]); }
  }
  return many(new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', 0.25, { metalness: 0.3 }), items);
}

// Bed along the west wall, out of sight under bags and coats.
function bedHeap() {
  const g = new THREE.Group(), leather = mat('#7a4022', 0.42), green = mat('#4a573c', 0.85), navy = mat('#2f3850', 0.9);
  g.add(box(0.95, 0.5, 2.62, mat('#2b211c', 0.95), A + 0.48, 0, -3.85));
  for (const [x, y, z, rx, ry, rz, m, s] of [[0.85, 0.58, -2.87, 0.4, 0.24, 0.32, green, 1], [1.35, 0.55, -2.89, 0.3, 0.2, 0.3, mat('#3d3a36', 0.9), 2], [0.8, 0.64, -3.77, 0.34, 0.24, 0.36, navy, 3], [0.8, 0.6, -4.57, 0.36, 0.24, 0.42, mat('#2f2a2a', 0.9), 4], [1.2, 0.52, -3.37, 0.3, 0.2, 0.3, mat('#40302a', 0.9), 5], [0.7, 0.9, -2.79, 0.24, 0.16, 0.2, mat('#4b5540', 0.85), 6], [1.0, 0.88, -3.55, 0.2, 0.12, 0.17, mat('#23232b', 0.9), 7]]) g.add(at(heap(rx, ry, rz, m, 1230 + s, { detail: 4 }), x, y, z));
  // holdall with a red packet on it, rucksack piping, a pinkish cushion
  const hold = group(rbox(0.52, 0.3, 0.34, 0.06, leather, 0, 0, 0), box(0.5, 0.012, 0.345, mat('#3c1a0e', 0.5), 0, 0.2, 0), box(0.05, 0.302, 0.346, mat('#41200f', 0.5), 0.14, 0, 0));
  g.add(set(hold, 1.08, 0.7, -3.2, 0.1, 0.62, -0.34));
  g.add(set(group(box(0.17, 0.2, 0.05, mat('#b4231d', 0.35)), box(0.12, 0.07, 0.052, mat('#3f6b35', 0.6), 0.005, 0.03, 0.001), box(0.11, 0.05, 0.052, mat('#d8d0b8', 0.5), 0, 0.11, 0.001)), 1.18, 0.96, -3.33, -0.35, 1.2, 0.12));
  g.add(cable([[0.62, 0.96, -2.93], [0.78, 1.06, -2.99], [0.95, 1.05, -3.09], [1.05, 0.98, -3.22]], 0.012, mat('#b9a226', 0.6), 20), set(pillow(0.42, 0.3, 0.12, mat('#9a6a66', 0.9), 4), 0.68, 1.0, -3.69, -0.5, 1.45, 0.3));
  g.add(cable([[0.95, 0.85, -2.72], [0.72, 1.18, -2.89], [0.54, 1.62, -3.25]], 0.045, mat('#1b1817', 0.7), 12));
  g.add(tinsel(1.5, 0.84, -3.19), box(0.34, 0.66, 0.3, mat('#3a2a20', 0.9), 1.52, 0, -3.23));
  return g;
}

// Carton with its four flaps folded as given (radians past upright), cardboard inside.
function carton(w, h, d, m, flaps) {
  const g = new THREE.Group(), t = 0.006, inner = mat('#a98456', 0.85);
  for (const s of [-1, 1]) g.add(box(w, h, t, m, 0, 0, (s * d) / 2), box(t, h, d, m, (s * w) / 2, 0, 0));
  g.add(box(w - 0.01, h * 0.6, d - 0.01, inner, 0, 0, 0));
  const flap = (len, wide, turn, x, z, fold, material) => { const p = group(box(wide, len, t, material)); p.rotation.x = fold; const q = group(p); set(q, x, h, z, 0, turn, 0); g.add(q); };
  const [e, n, wst, s] = flaps;
  if (e) flap(d * 0.5, d - 0.01, Math.PI / 2, w / 2, 0, e[0], e[1]); if (n) flap(d * 0.5, w - 0.01, Math.PI, 0, -d / 2, n[0], n[1]);
  if (wst) flap(d * 0.5, d - 0.01, -Math.PI / 2, -w / 2, 0, wst[0], wst[1]); if (s) flap(d * 0.5, w - 0.01, 0, 0, d / 2, s[0], s[1]);
  return g;
}

function cartons() {
  const g = new THREE.Group(), card = texMat(T.cardboard(), 0.85, { color: '#ffe9cc' }), pale = mat('#d9d3c8', 0.7), kraft = mat('#c69a66', 0.85);
  // kraft paper and a dark box under the open carton
  g.add(box(0.5, 0.42, 0.5, mat('#4a3a2c', 0.9), 1.5, 0, -3.87, [0, 0.5, 0]), at(crumple(0.28, 0.24, 0.26, mat('#8a6a48', 0.85), 1241, { detail: 4 }), 1.78, 0.22, -3.77));
  const open = carton(0.42, 0.42, 0.42, card, [[2.5, pale], [1.9, kraft], [0.7, kraft], [1.66, kraft]]);
  const strips = []; // grey tape in strips round the foot of it
  for (let i = 0; i < 7; i++) for (const e of [0, 1]) { const o = -0.18 + i * 0.06, h = 0.07 + ((i * 5 + e * 2) % 4) * 0.025; strips.push([e ? [0.2125, h / 2, o] : [o, h / 2, 0.2125], [0, 0, 0], e ? [0.003, h, 0.05] : [0.05, h, 0.003], i % 2 ? '#5c5a5a' : '#747377']); }
  open.add(many(new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', 0.4), strips));
  open.add(at(crumple(0.18, 0.14, 0.16, bag, 1242, { detail: 4, faces: 22 }), 0.02, 0.44, 0.03), box(0.2, 0.05, 0.14, white, 0.08, 0.42, 0.06, [0.1, 0.3, 0.05]), at(crumple(0.05, 0.02, 0.05, mat('#5d9a4a', 0.5), 1243, { detail: 2 }), 0.14, 0.49, 0.1));
  g.add(set(open, 1.72, 0.47, -3.89, 0.03, 0.88, 0.02));
  // torn flap standing up, then the taped carton with a blue bag on top of everything
  g.add(set(box(0.34, 0.26, 0.007, kraft), 1.64, 0.96, -3.71, -0.75, 1.0, 0.35), set(box(0.16, 0.12, 0.006, mat('#b88a58', 0.9)), 1.72, 0.98, -3.72, -1.0, 1.1, 0.1));
  const w = 0.36, h = 0.37, d = 0.46, full = group(box(w, h, d, card), box(w + 0.01, 0.006, d + 0.01, mat('#6b4a2c', 0.9), 0, h * 0.52, 0), box(0.004, h + 0.002, 0.085, tape, w / 2 + 0.002, 0, 0.0), box(0.005, 0.075, d + 0.004, tape, w / 2 + 0.002, h * 0.36, 0), box(0.1, 0.075, 0.004, tape, w / 2 - 0.05, h * 0.36, d / 2 + 0.002), box(0.12, 0.004, 0.085, tape, w / 2 - 0.06, h + 0.001, 0), box(w + 0.02, 0.008, d * 0.5, kraft, 0.01, h, d * 0.25, [0.03, 0, 0]));
  full.add(at(crumple(0.17, 0.085, 0.15, blueBag, 1244, { detail: 5, faces: 20 }), -0.02, h + 0.075, 0.02), at(crumple(0.1, 0.05, 0.09, mat('#b8c8d4', 0.4), 1245, small), 0.0, h + 0.06, 0.05));
  full.add(cable([[-0.2, h + 0.03, 0.24], [0.0, h + 0.015, 0.26], [0.2, h + 0.03, 0.16], [0.21, h + 0.02, -0.1]], 0.0035, mat('#9a9a98', 0.3, { metalness: 0.8 }), 24));
  g.add(set(full, 1.52, 0.98, -4.07, -0.02, 0.6, 0.02));
  g.add(box(0.44, 0.96, 0.42, mat('#33271e', 0.95), 1.3, 0, -4.13, [0, 0.5, 0]));
  return g;
}

// Black sacks with boxes on them, and the handle of a baby seat full of rags.
function sacks() {
  const g = new THREE.Group(), r = T.rng(1251);
  for (const [x, y, z, a, b, c, s] of [[1.62, 0.34, -4.61, 0.34, 0.5, 0.3, 1], [1.95, 0.3, -4.47, 0.26, 0.42, 0.24, 2], [1.28, 0.42, -4.72, 0.28, 0.46, 0.28, 3], [1.98, 0.24, -4.13, 0.3, 0.3, 0.26, 4]]) g.add(at(crumple(a, b, c, sack, 1252 + s, { detail: 5, faces: 46, rough: 0.12 }), x, y, z));
  const logo = mat('#dfe2e6', 0.5), print = texMat(P.logoBox(), 0.5);
  const low = group(box(0.3, 0.11, 0.36, logo), at(plane(0.34, 0.105, print), 0.151, 0.055, 0, Math.PI / 2));
  const kit = group(box(0.28, 0.07, 0.38, mat('#3a2c22', 0.5)), mesh(new THREE.PlaneGeometry(0.376, 0.276), texMat(P.modelKit(true), 0.4), 0, 0.0712, 0, [-Math.PI / 2, 0, Math.PI / 2]), at(plane(0.37, 0.066, texMat(P.modelKit(false), 0.4)), 0.1412, 0.035, 0, Math.PI / 2));
  g.add(set(low, 1.68, 0.83, -4.47, 0.02, 0.3, -0.06), set(kit, 1.64, 0.96, -4.46, 0.05, 0.12, -0.3));
  g.add(many(new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', 0.8), Array.from({ length: 16 }, (_, i) => [[1.5 + r() * 0.16, 0.92 + i * 0.006, -4.79 + r() * 0.08], [(r() - 0.5) * 0.2, r() * 0.9, (r() - 0.5) * 0.3], [0.21, 0.003, 0.29], ['#dcd9d0', '#cfcac0', '#c8a8a0', '#b9c4cc'][i % 4]])));
  for (const z of [0, 0.03]) g.add(set(cable([[-0.24, 0, 0], [0, 0.01, 0], [0.24, 0, 0]], 0.006, dull, 4), 1.62, 1.12 + z, -4.29 - z, 0.1, 0.5, 0.12));
  // seat
  const seat = new THREE.Group(), pts = Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * 6.283; return [Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.7 * 0.17, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.8 * 0.15, 0.02 * Math.cos(2 * a)]; });
  seat.add(cable(pts, 0.021, mat('#222228', 0.35), 90), at(crumple(0.14, 0.12, 0.07, mat('#dcdccf', 0.7), 1257, { detail: 4, faces: 40, rough: 0.16 }), 0.01, -0.01, -0.05), at(crumple(0.08, 0.05, 0.05, mat('#9cb890', 0.7), 1258, small), 0.03, -0.03, 0.02), at(crumple(0.09, 0.06, 0.05, mat('#b8c8dc', 0.7), 1259, small), 0.07, -0.12, 0.0), at(heap(0.24, 0.2, 0.16, black, 1260, { detail: 4 }), -0.02, -0.06, -0.16));
  g.add(set(seat, 2.1, 0.72, -4.09, -0.5, 1.0, 0.12));
  for (const s of [0, 1]) g.add(set(group(rbox(0.1, 0.07, 0.27, 0.03, black), at(heap(0.05, 0.1, 0.07, black, 1261 + s, small), 0, 0.12, -0.08)), 1.95 + s * 0.13, 0.45, -3.85 - s * 0.03, 0.1, 1.3 + s * 0.2, 0));
  return g;
}

// In front: low bench, slippers in a box, a tyre, and the orange jacket thrown over it all.
function front() {
  const g = new THREE.Group(), wood = texMat(T.wood('#4a2a1a', '#1e0f08', 1271), 0.6), lino = texMat(P.diamonds(), 0.5);
  g.add(box(0.56, 0.035, 0.3, wood, 2.38, 0.34, -3.79), box(0.5, 0.06, 0.24, wood, 2.38, 0.28, -3.79)); for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(box(0.04, 0.3, 0.04, wood, 2.38 + a * 0.24, 0, -3.79 + b * 0.11));
  g.add(rbox(0.42, 0.06, 0.27, 0.025, mat('#8e1a34', 0.85), 2.36, 0.375, -3.8, [0, 0.1, 0]), set(box(0.24, 0.1, 0.17, lino), 2.2, 0.43, -3.77, 0.05, 0.3, 0.08));
  g.add(at(surface((u, v) => { const a = u * 2 - 1, b = v, over = Math.max(0, b - 0.5); return [a * 0.1 * (1 + n3(b * 3, u, 2) * 0.4), 0.455 + Math.abs(n3(a * 3, b * 4, 5)) * 0.03 - over * 0.55, 0.06 - Math.min(b, 0.62) * 0.36 - Math.abs(n3(u * 4, b * 3, 1)) * 0.03]; }, 26, 30, mat('#d8d8d2', 0.5, { side: THREE.DoubleSide })), 2.47, 0, -3.77, -0.5));
  const box2 = carton(0.38, 0.24, 0.3, texMat(T.cardboard(), 0.85), [null, null, null, null]);
  g.add(set(box2, 2.62, 0, -4.22, 0, 0.35), set(rbox(0.1, 0.05, 0.26, 0.024, mat('#20242e', 0.9)), 2.56, 0.17, -4.19, 0.2, 0.9), at(crumple(0.08, 0.05, 0.06, mat('#d8685c', 0.6), 1272, small), 2.72, 0.2, -4.17));
  const tyre = mesh(new THREE.TorusGeometry(0.235, 0.034, 14, 60), mat('#26272a', 0.85));
  g.add(set(tyre, 2.68, 0.37, -4.39, -1.05, 0.5, 0), many(new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', 0.9), Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * 6.283, v = new THREE.Vector3(Math.cos(a) * 0.262, Math.sin(a) * 0.262, 0).applyEuler(new THREE.Euler(-1.05, 0.5, 0, 'YXZ')); return [[2.68 + v.x, 0.37 + v.y, -4.39 + v.z], [-1.05, 0.5, a], [0.016, 0.012, 0.05], '#1b1c1f']; })));
  // quilted jacket, orange with a white band, drawn up over the tyre
  const orange = mat('#dc5420', 0.55, { side: THREE.DoubleSide }), cream = mat('#e4e0d8', 0.6, { side: THREE.DoubleSide }), jacket = new THREE.Group();
  for (const [p, q, m, s] of [[-1, -0.28, orange, 1], [-0.28, 0.2, cream, 2], [0.2, 1, orange, 3]]) jacket.add(surface((u, v) => {
    const a = p + u * (q - p), b = v * 2 - 1, dome = Math.sqrt(Math.max(0, 1 - Math.abs(a) ** 3)) * Math.sqrt(Math.max(0, 1 - b ** 4)), puff = Math.abs(Math.sin(v * 7 * Math.PI)) ** 0.5 * Math.min(1, 9 * Math.min(u, 1 - u) + 0.35);
    return [a * 0.27 + n3(b * 2, a, 3) * 0.03, dome * 0.17 + puff * 0.026 * dome + n3(a * 2.4, b * 2.4, 8) * 0.03, b * 0.36 + n3(a * 2, b, 5) * 0.03];
  }, 26, 84, m));
  g.add(set(jacket, 2.94, 0.3, -4.25, 0.16, -0.75, -0.16), box(0.36, 0.3, 0.4, mat('#2a211c', 0.95), 2.94, 0, -4.31, [0, -0.7, 0]));
  g.add(at(heap(0.2, 0.14, 0.2, mat('#262b44', 0.9), 1274, { detail: 4 }), 3.06, 0.14, -4.52), at(heap(0.16, 0.1, 0.13, mat('#6b2238', 0.9), 1275, { detail: 4 }), 2.9, 0.47, -4.57), at(crumple(0.12, 0.13, 0.1, mat('#b3a92e', 0.45), 1276, { detail: 4 }), 3.13, 0.12, -4.29));
  // blue crate standing behind, and a shirt over the back of a chair
  for (let i = 0; i < 4; i++) g.add(box(0.36, 0.035, 0.012, mat('#2a6aa8', 0.4), 2.3, 0.1 + i * 0.075, -4.17, [0, 0.4, 0]));
  const chairWood = mat('#2c1a12', 0.6), shirt = texMat(P.plaid(), 0.95, { side: THREE.DoubleSide });
  for (const s of [-1, 1]) g.add(box(0.035, 1.24, 0.035, chairWood, 2.24 + s * 0.17, 0, -4.61));
  g.add(box(0.38, 0.05, 0.03, chairWood, 2.24, 1.19, -4.61), box(0.4, 0.04, 0.38, chairWood, 2.24, 0.44, -4.77));
  g.add(surface((u, v) => { const l = (v - 0.3) * 1.0, over = Math.max(-1, Math.min(1, l * 9)), a = (u - 0.5) * 0.5; return [2.24 + a * (1 + 0.15 * Math.abs(l)) + n3(v * 3, u, 7) * 0.03, 1.28 - Math.abs(l) * 1.1 - 4.2 * a * a * 0.3, -4.61 + over * (0.035 + Math.abs(Math.sin(u * 13 + v * 3)) * 0.03) + n3(u * 4, v * 3, 3) * 0.03]; }, 40, 50, shirt, [9, 17]));
  return g;
}

// Maps, small ads and letters stuck up over the heap and round the corner to the window.
function pinned() {
  const g = new THREE.Group(), ply = { side: THREE.DoubleSide };
  const west = (w, h, map, z, y, seed, curl = 0.015) => g.add(at(paper(w, h, texMat(map, 0.85, ply), seed, curl), A + 0.004, y, z, Math.PI / 2));
  const big = P.wallMap(1281), second = P.wallMap(1283);
  west(0.86, 0.62, big, -3.39, 1.62, 1); west(0.72, 0.6, second, -4.25, 1.68, 2); west(0.86, 0.34, second, -3.47, 2.13, 3);
  west(0.3, 0.62, P.cuttings(1285, '#cfc6b0', '#3a3330', 0.75), -2.77, 1.33, 4); west(0.16, 0.6, P.cuttings(1287, '#d2cab8', '#55483a', 0.15), -3.87, 1.6, 5); west(0.32, 0.4, P.cuttings(1289, '#b9b2a0', '#39454c', 0), -2.77, 1.88, 6); west(0.5, 0.3, P.cuttings(1291, '#d8d2c6', '#8a2f28', 0), -4.42, 2.15, 7); west(0.34, 0.3, P.cuttings(1293, '#cfc8b4', '#4a3a30', 0.2), -4.87, 1.72, 8);
  const r = T.rng(1295), sheet = ['#cbbd9f', '#bda883', '#d2c7ae', '#b8a078'].map((c) => mat(c, 0.9, ply));
  for (let i = 0; i < 13; i++) { const w = 0.1 + r() * 0.1, h = 0.14 + r() * 0.16, p = paper(w, h, sheet[i % 4], i, 0.025); p.position.set(A + 0.12 + r() * 0.5, 1.15 + r() * 0.95, N + 0.02 + i * 0.006); p.rotation.z = (r() - 0.5) * 0.36; g.add(p); }
  const plain = T.printedSheet(1297); for (const [x, y, t] of [[0.62, 1.9, 0.06], [0.82, 1.42, -0.1]]) { const p = paper(0.19, 0.27, texMat(plain, 0.85, { ...ply, color: '#d8c9a8' }), 3, 0.04); p.position.set(x, y, N + 0.04); p.rotation.z = t; g.add(p); }
  g.add(cable([[0.5, 2.2, N + 0.02], [0.66, 1.8, N + 0.03], [0.74, 1.6, N + 0.05], [0.7, 1.42, N + 0.03]], 0.003, black, 20));
  return g;
}

export const buildWestEnd = () => group(wardrobe(), baubles(), bedHeap(), cartons(), sacks(), front(), pinned());
