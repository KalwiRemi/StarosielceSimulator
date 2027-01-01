// What the later recording shows in the kitchen and at the near end of the main room that
// the first pictures did not: the blue rug and what stands along it, more pots on the range,
// the papered partition before the sink, paint tins and a fan in the corner past the window.
import * as THREE from 'three';
import * as T from './textures.js';
import { rng, make, fill, blotches, speckle } from './textures.js';
import { K } from './shell.js';
import { TABLE } from './furniture.js';
import { RANGE } from './kitchenEast.js';
import { bucket } from './kitchenCorner.js';
import { carrier } from './kitchen.js';
import { box, rbox, cyl, lathe, cable, mesh, mat, texMat, glassMat, group, at, surface, heap, crumple, garment, many, weld, n3 } from './shapes.js';

const two = { side: THREE.DoubleSide };
const set = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); return o; };
const white = mat('#e4e2dc', 0.4), black = mat('#18181a', 0.5), steel = mat('#c4c5c3', 0.2, { metalness: 0.8, ...two }), plastic = mat('#e6e6e4', 0.4, two);

// Rug of big triangles, navy, blue and pale grey, trodden dull.
const triangles = () => make(1024, 640, (g, w, h) => {
  const r = rng(1701), C = ['#1f3f80', '#16294f', '#a9b0b6', '#c3c8ca', '#27509a'], a = w / 6, b = h / 5;
  fill(g, '#b2b8bc', w, h);
  for (let j = 0; j < 5; j++) for (let i = -1; i < 7; i++) for (const s of [0, 1]) {
    const x = i * a + (j % 2) * a * 0.5, y = j * b; g.fillStyle = C[(i * 2 + j * 3 + s * 2 + 10) % 5];
    g.beginPath(); if (s) { g.moveTo(x, y); g.lineTo(x + a, y); g.lineTo(x + a / 2, y + b); } else { g.moveTo(x + a, y); g.lineTo(x + a * 1.5, y + b); g.lineTo(x + a / 2, y + b); } g.fill();
  }
  blotches(g, w, h, r, 26, '#55524a', [30, 130], 0.22); speckle(g, w, h, r, 1600, ['#2a2a2c', '#d8d8d4'], [1, 3], 0.25);
});
// Printed paper of dark red bricks, set upright.
const bricks = () => make(512, 512, (g, w, h) => {
  const r = rng(1703), a = w / 8, b = h / 4;
  fill(g, '#9a8d86', w, h);
  for (let i = 0; i < 8; i++) for (let j = -1; j < 4; j++) { g.fillStyle = ['#5a2a26', '#6b302a', '#4a2422', '#7a3a30', '#51302e'][(r() * 5) | 0]; g.fillRect(i * a + 4, (j + (i % 2) / 2) * b + 4, a - 7, b - 7); }
  blotches(g, w, h, r, 20, '#2c1614', [20, 90], 0.3); speckle(g, w, h, r, 700, ['#a8968c', '#3a1c1a'], [1, 4], 0.3);
}, { repeat: true });
const roses = () => make(512, 256, (g, w, h) => {
  const r = rng(1705);
  fill(g, '#e9e4dc', w, h);
  for (let i = 0; i < 8; i++) {
    const x = ((i % 4) + 0.25 + (((i / 4) | 0) % 2) * 0.5) * (w / 4) + (r() - 0.5) * 24, y = (((i / 4) | 0) + 0.5) * (h / 2) + (r() - 0.5) * 22, s = 22 + r() * 13;
    g.fillStyle = '#7c7a4c'; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + Math.cos(k * 1.7 + i) * s * 1.3, y + Math.sin(k * 1.7 + i) * s * 1.1, s * 0.55, s * 0.25, k * 1.7 + i, 0, 7); g.fill(); }
    for (let k = 0; k < 7; k++) { g.fillStyle = ['#b23a34', '#8e2422', '#cf6a5c'][k % 3]; g.beginPath(); g.arc(x + Math.cos(k * 0.9) * s * 0.45, y + Math.sin(k * 0.9) * s * 0.4, s * 0.42, 0, 7); g.fill(); }
    g.fillStyle = '#6e1a1c'; g.beginPath(); g.arc(x, y, s * 0.24, 0, 7); g.fill();
  }
  blotches(g, w, h, r, 8, '#9a8a6c', [30, 90], 0.18);
}, { repeat: true });
const runner = () => make(256, 256, (g, w, h) => { const r = rng(1707); fill(g, '#b08a5c', w, h); for (let x = 0; x < w;) { const t = 6 + r() * 22; g.fillStyle = ['#8a6440', '#c0a47c', '#a07a50', '#745236', '#b08c62'][(r() * 5) | 0]; g.fillRect(x, 0, t, h); x += t; } speckle(g, w, h, r, 900, ['#4a3220', '#e6d4b4'], [1, 3], 0.3); });
const pictures = () => make(512, 64, (g, w, h) => { const r = rng(1709); fill(g, '#3a5a9c', w, h); for (let i = 0; i < 12; i++) { const x = i * (w / 12); g.fillStyle = ['#e0b03a', '#d8d0b0', '#e08a3a'][i % 3]; g.fillRect(x + 3, 12, w / 12 - 6, 46); g.fillStyle = ['#b8342a', '#3c7a44', '#34549c', '#8a3a6c'][(r() * 4) | 0]; g.beginPath(); g.ellipse(x + w / 24, 36, 11, 15, 0, 0, 7); g.fill(); } });
const boxLid = () => make(512, 340, (g, w, h) => { fill(g, '#e9eaea', w, h); g.textAlign = 'center'; g.fillStyle = '#c0242c'; g.fillRect(190, 70, 52, 16); g.fillRect(190, 70, 16, 62); g.fillRect(226, 70, 16, 62); g.fillStyle = '#1c1d24'; g.fillRect(250, 70, 52, 16); g.fillRect(286, 70, 16, 62); g.fillRect(250, 70, 16, 62); g.font = '700 30px Georgia, serif'; g.fillText('K & R', 246, 168); g.fillStyle = '#c0242c'; g.font = '900 64px Arial, sans-serif'; g.fillText('LIDO', 250, 236); g.fillStyle = '#3a3c44'; g.font = '700 26px Arial, sans-serif'; g.fillText('PROSTOKĄTNY 60 L', 250, 284); });
const tinLabel = (band) => make(256, 128, (g, w, h) => { fill(g, '#d6d9da', w, h); g.fillStyle = band; g.fillRect(0, 66, w, 30); g.fillStyle = '#2c3038'; g.font = '700 30px Arial, sans-serif'; g.fillText('Biała', 84, 54); });

// Along the rug, from the hall end: sheet of tinplate, pails, crate with a black bucket and
// firewood, brown paper in another, a striped tin, the yellow vacuum cleaner and its lead.
function floor() {
  const g = new THREE.Group(), r = rng(1711), rug = (w, d, m, x, z, a) => g.add(at(surface((u, v) => [(u - 0.5) * w, 0.012 + n3(u * 4, v * 3, 2) * 0.005, (0.5 - v) * d], 30, 20, m), x, 0, z, a));
  rug(1.62, 0.92, texMat(triangles(), 0.95), 2.68, -1.3, 0.03);
  const tin = mat('#c2ccd2', 0.18, { metalness: 0.6 }); g.add(box(0.86, 0.004, 0.2, tin, 4.5, 0.004, -1.16, [0, -0.05, 0]));
  for (let i = 0; i < 26; i++) g.add(box(0.008 + r() * 0.02, 0.003, 0.008 + r() * 0.014, mat('#3a3c3c', 0.9), 4.2 + r() * 0.3, 0.0075, -1.22 + r() * 0.12, [0, r() * 3, 0]));
  g.add(at(bucket(0.105, 0.2, black), 4.5, 0, -0.96, 0.4));
  // crate, slotted all round
  const grey = mat('#7c8478', 0.6), slot = mat('#23261f', 0.9), c = new THREE.Group(), W = 0.48, D = 0.34, Y = 0.26;
  c.add(box(W, 0.012, D, grey)); for (const s of [-1, 1]) c.add(box(W, Y, 0.012, grey, 0, 0, s * D / 2), box(0.012, Y, D, grey, s * W / 2, 0, 0), box(W + 0.03, 0.022, 0.03, grey, 0, Y - 0.012, s * D / 2), box(0.03, 0.022, D + 0.03, grey, s * W / 2, Y - 0.012, 0), box(0.004, 0.03, 0.11, slot, s * (W / 2 + 0.008), Y - 0.06, 0));
  const holes = []; for (let j = 0; j < 4; j++) { for (let i = 0; i < 13; i++) for (const s of [-1, 1]) holes.push([[-0.204 + i * 0.034, 0.05 + j * 0.04, s * (D / 2 + 0.0065)], [0, 0, 0], [0.016, 0.026, 0.003], '#1e211b']); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) if (j < 3) holes.push([[s * (W / 2 + 0.0065), 0.05 + j * 0.04, -0.12 + i * 0.034], [0, Math.PI / 2, 0], [0.016, 0.026, 0.003], '#1e211b']); }
  c.add(many(new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', 0.9), holes));
  c.add(at(bucket(0.115, 0.27, black), 0.09, 0.02, -0.02, 0.3), at(heap(0.1, 0.03, 0.1, mat('#2e2a24', 0.9), 1713, { detail: 3 }), 0.09, 0.24, -0.02));
  for (let i = 0; i < 5; i++) c.add(box(0.15, 0.03, 0.04, mat(['#b48a58', '#8e6238', '#c49c68'][i % 3], 0.85), -0.13 + (i % 2) * 0.02, 0.05 + i * 0.033, -0.06 + (i % 3) * 0.05, [0.1, 0.4 * (i - 2), 0.12]));
  g.add(at(c, 3.12, 0, -1.7, 0.16));
  // black bucket stuffed with brown paper, striped tin with a black bag in it
  const brown = mat('#7c5238', 0.85, two), bx = 3.31, bz = -2.03;
  g.add(at(bucket(0.1, 0.25, black, { lugs: false }), bx, 0, bz)); for (let i = 0; i < 4; i++) g.add(at(surface((u, v) => [(u - 0.5) * 0.13 * (1 - v * 0.5) + n3(u * 4, v * 3, i) * 0.03, v * (0.26 - i * 0.03) + n3(u * 3, v * 4, i + 5) * 0.02, Math.sin(v * 2.6) * 0.045 + n3(u * 5, v * 2, i + 9) * 0.03], 10, 12, brown), bx, 0.2, bz, i * 1.5));
  const can = make(256, 64, (k, w, h) => { for (let x = 0; x < w; x += 16) { k.fillStyle = x % 32 ? '#c8a44c' : '#1f5c3a'; k.fillRect(x, 0, 16, h); } k.fillStyle = '#e4dfcc'; k.fillRect(70, 14, 60, 34); });
  g.add(cyl(0.072, 0.072, 0.17, texMat(can, 0.4), 2.77, 0.01, -1.69, 28), at(crumple(0.06, 0.07, 0.05, black, 1715, { detail: 3 }), 2.77, 0.21, -1.69), at(crumple(0.05, 0.05, 0.04, white, 1716, { detail: 3 }), 2.81, 0.2, -1.66));
  // vacuum cleaner
  const yellow = mat('#e4c21e', 0.35), v = group(lathe([[0, 0.05], [0.15, 0.05], [0.165, 0.07], [0.165, 0.2], [0.16, 0.215]], yellow, 0, 0, 0, 36), lathe([[0.16, 0.21], [0.172, 0.214], [0.172, 0.262], [0.155, 0.27]], black, 0, 0, 0, 36), lathe([[0.155, 0.268], [0.15, 0.33], [0.115, 0.365], [0, 0.375]], yellow, 0, 0, 0, 36), cyl(0.045, 0.05, 0.03, black, 0, 0.37, 0, 20), box(0.07, 0.03, 0.004, black, 0.05, 0.12, 0.163, [0, 0.3, 0]), cable([[-0.1, 0.35, 0], [-0.09, 0.42, 0], [0.09, 0.42, 0], [0.1, 0.35, 0]], 0.012, black, 20));
  for (const a of [0.5, 2.1, 3.7, 5.3]) v.add(mesh(new THREE.SphereGeometry(0.03, 12, 8), black, Math.cos(a) * 0.15, 0.03, Math.sin(a) * 0.15));
  v.add(cable([[0.16, 0.24, 0.02], [0.24, 0.26, 0.05], [0.3, 0.36, 0.02], [0.26, 0.44, -0.08], [0.12, 0.44, -0.16], [0.16, 0.28, -0.2], [0.28, 0.1, -0.12], [0.34, 0.03, 0.02]], 0.021, black, 60));
  g.add(at(v, 2.43, 0.01, -1.57, 0.5));
  // white lead in loose coils
  for (let i = 0; i < 4; i++) g.add(cable(Array.from({ length: 17 }, (_, k) => { const a = (k / 16) * 6.4; return [2.72 + i * 0.045 + Math.cos(a) * (0.13 - i * 0.012), 0.022 + i * 0.006, -1.36 + Math.sin(a) * (0.085 + i * 0.006) + i * 0.012]; }), 0.004, white, 48));
  g.add(cable([[2.48, 0.06, -1.43], [2.52, 0.022, -1.38], [2.6, 0.022, -1.4], [2.72, 0.022, -1.45]], 0.004, white, 20));
  // red canister by the door
  const red = mat('#a01a20', 0.35); g.add(rbox(0.12, 0.25, 0.17, 0.025, red, 4.9, 0, -1.63), cyl(0.02, 0.022, 0.03, black, 4.88, 0.25, -1.6, 14), cable([[4.9, 0.25, -1.66], [4.9, 0.29, -1.66], [4.9, 0.29, -1.61], [4.9, 0.25, -1.6]], 0.009, red, 12));
  return g;
}

// On the left of the cooktop: frying pan, enamel pot with a band of pictures, cream one
// with its lid, small steel one.
function pots() {
  const g = new THREE.Group(), y = RANGE.top + 0.003, enamel = mat('#e6dcc4', 0.25), cream = mat('#d8bd84', 0.28), rim = mat('#22222a', 0.4), iron = mat('#131315', 0.3, two);
  const pot = (x, z, r, h, m, ears, lid, knob) => {
    g.add(lathe([[0, 0], [r * 0.96, 0], [r, 0.012], [r, h], [r + 0.004, h + 0.003], [0, h]], m, x, y, z, 36), mesh(new THREE.TorusGeometry(r + 0.002, 0.003, 6, 36), rim, x, y + h + 0.002, z, [Math.PI / 2, 0, 0]), lathe([[0, 0.022], [r * 0.5, 0.019], [r * 0.92, 0.008], [r + 0.004, 0.002], [0, 0]], lid, x, y + h + 0.003, z, 36));
    g.add(cable([[x - 0.03, y + h + 0.02, z], [x - 0.026, y + h + 0.045, z], [x + 0.026, y + h + 0.045, z], [x + 0.03, y + h + 0.02, z]], 0.006, knob, 14));
    for (const s of [-1, 1]) g.add(cable([[x + s * r, y + h - 0.03, z - 0.035], [x + s * (r + 0.035), y + h - 0.028, z - 0.025], [x + s * (r + 0.035), y + h - 0.028, z + 0.025], [x + s * r, y + h - 0.03, z + 0.035]], 0.007, ears, 16));
  };
  pot(3.44, -0.27, 0.112, 0.165, enamel, enamel, enamel, enamel); g.add(cyl(0.1135, 0.1135, 0.05, texMat(pictures(), 0.35), 3.44, y + 0.04, -0.27, 36, true));
  pot(3.19, -0.29, 0.11, 0.18, cream, enamel, enamel, enamel); pot(3.18, -0.58, 0.085, 0.1, steel, black, steel, black);
  g.add(lathe([[0, 0.004], [0.1, 0.004], [0.125, 0.04], [0.131, 0.041], [0.105, 0], [0, 0]], iron, 3.42, y, -0.57, 40), cable([[3.45, y + 0.036, -0.69], [3.47, y + 0.05, -0.76], [3.5, y + 0.052, -0.88]], 0.011, iron, 16));
  return g;
}

// Low partition before the sink, papered, a pink soap in a dish on its white top.
function partition() {
  const a = RANGE.x2 + 0.01, b = K.x1 - 0.01, h = 0.83, z = -0.79, m = texMat(bricks(), 0.6), g = group(at(surface((u, v) => [(0.5 - u) * (b - a), v * h, 0], 1, 1, m, [1.3, 1.9]), (a + b) / 2, 0, z - 0.0105), box(b - a, h, 0.018, mat('#3a2a26', 0.8), (a + b) / 2, 0, z), box(b - a, 0.012, 0.03, white, (a + b) / 2, h, z));
  g.add(rbox(0.1, 0.014, 0.065, 0.006, steel, b - 0.1, h + 0.012, z), rbox(0.06, 0.024, 0.04, 0.01, mat('#d98a90', 0.4), b - 0.1, h + 0.022, z, [0, 0.2, 0]));
  return g;
}

// In the corner between the window and the open door.
function corner() {
  const g = new THREE.Group(), card = texMat(T.cardboard(), 0.85), teal = mat('#2a6a78', 0.4), h = 0.72, x0 = K.x0;
  g.add(box(0.84, h, 0.27, card, x0 + 0.44, 0, -0.265));
  const label = texMat(tinLabel('#5a8fb8'), 0.4); for (const [y, m] of [[0, label], [0.19, mat('#c9cbca', 0.35, { metalness: 0.3 })]]) g.add(cyl(0.085, 0.085, 0.17, m, x0 + 0.12, h + y, -0.25, 32), mesh(new THREE.TorusGeometry(0.085, 0.006, 8, 32), y ? steel : black, x0 + 0.12, h + y + 0.17, -0.25, [Math.PI / 2, 0, 0]));
  for (const [x, z] of [[0.24, -0.34], [0.31, -0.35]]) g.add(cyl(0.032, 0.032, 0.075, teal, x0 + x, h, z, 20), cyl(0.034, 0.034, 0.01, mat('#15505c', 0.4), x0 + x, h + 0.075, z, 20));
  g.add(at(crumple(0.11, 0.17, 0.08, glassMat('#dfe6ea', 0.5, 0.16), 1721, { detail: 4, faces: 18, rough: 0.05 }), x0 + 0.32, h + 0.14, -0.22));
  // desk fan
  const fx = x0 + 0.52, fy = h + 0.25, fz = -0.24; g.add(rbox(0.13, 0.05, 0.12, 0.015, black, fx, h, fz), cyl(0.014, 0.018, 0.16, black, fx, h + 0.05, fz, 14), mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.08, 20), white, fx, fy, fz + 0.03, [Math.PI / 2, 0, 0]));
  for (let i = 0; i < 4; i++) g.add(mesh(new THREE.TorusGeometry(0.03 + i * 0.026, 0.0025, 6, 36), white, fx, fy, fz - 0.045 + i * 0.008)); for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; g.add(cable([[fx, fy, fz - 0.05], [fx + Math.cos(a) * 0.108, fy + Math.sin(a) * 0.108, fz - 0.022]], 0.0016, white, 1)); }
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.CircleGeometry(0.045, 18), mat('#b8ccd4', 0.4, two), fx + Math.cos(i * 2.09) * 0.045, fy + Math.sin(i * 2.09) * 0.045, fz - 0.025, [0.25, 0, 0]));
  // green and white box on a black one, a basket on top
  g.add(box(0.17, 0.15, 0.17, black, x0 + 0.74, h, -0.24), box(0.18, 0.17, 0.18, white, x0 + 0.74, h + 0.15, -0.24), box(0.182, 0.07, 0.182, mat('#3a8a48', 0.5), x0 + 0.74, h + 0.25, -0.24));
  const weave = mat('#6e3c20', 0.7, two); g.add(surface((u, v) => { const a = u * 6.283, q = (0.07 + 0.035 * v) * (1 + 0.03 * Math.sin(a * 22) * Math.cos(v * 26)); return [x0 + 0.74 + Math.cos(a) * q, h + 0.32 + v * 0.1, -0.24 + Math.sin(a) * q * 0.8]; }, 88, 14, weave), cable(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * Math.PI; return [x0 + 0.74 + Math.cos(a) * 0.105, h + 0.41 + Math.sin(a) * 0.12, -0.24]; }), 0.007, weave, 24));
  // storage box still in its film, lid askew; tool case, work gloves and pliers on it
  const b = group(rbox(0.3, 0.3, 0.26, 0.012, black), rbox(0.32, 0.024, 0.28, 0.008, black, 0.01, 0.305, 0.005, [0, 0.08, 0]), set(mesh(new THREE.PlaneGeometry(0.27, 0.2), texMat(boxLid(), 0.25)), 0.01, 0.331, 0.005, -Math.PI / 2, 0.08)); for (let i = 0; i < 6; i++) b.add(box(0.3, 0.004, 0.262, mat('#3c3c40', 0.3), 0, 0.03 + i * 0.045, -0.001));
  g.add(box(0.3, 0.34, 0.26, card, 1.13, 0, -0.27), at(b, 1.13, 0.34, -0.27, -0.04));
  const kit = group(rbox(0.3, 0.07, 0.2, 0.014, black), box(0.13, 0.002, 0.03, white, 0.02, 0.0705, 0.02), box(0.03, 0.0022, 0.03, mat('#4a9a3c', 0.5), -0.06, 0.0705, 0.02)); for (let i = 0; i < 4; i++) kit.add(box(0.28, 0.004, 0.006, mat('#2c2c2e', 0.5), 0, 0.069, -0.08 + i * 0.05));
  g.add(set(kit, 1.1, 0.02, -0.5, -1.25, 0.1), box(0.34, 0.24, 0.012, mat('#7c1c1e', 0.5), 0.95, 0.0, -0.44, [-0.15, 0.1, 0]));
  const glove = mat('#d8d0bc', 0.9); g.add(at(heap(0.07, 0.025, 0.05, glove, 1723, { detail: 3 }), 1.02, h - 0.02, -0.33), at(heap(0.06, 0.02, 0.05, glove, 1724, { detail: 3 }), 0.9, h + 0.014, -0.34, 1));
  for (let i = 0; i < 4; i++) g.add(cable([[1.05 + i * 0.03, h - 0.02, -0.2], [1.1 + i * 0.03, h + 0.0, -0.24], [1.18 + i * 0.02, h - 0.02, -0.3]], 0.006, i % 2 ? steel : mat('#2f7a82', 0.4), 8));
  return g;
}

export const buildKitchenMore = () => weld(group(floor(), pots(), partition(), corner()));

// Near end of the main room's table as seen from the kitchen: a rose-printed cloth hangs
// over the edge, with a folder, a board and a carrier bag standing under it.
export function buildByTable() {
  const g = new THREE.Group(), { x0, x1, z0, y } = TABLE, w = x1 - x0 + 0.06, cx = (x0 + x1) / 2, cloth = texMat(roses(), 0.7, two);
  g.add(surface((u, v) => { const f = Math.max(0, v - 0.16) / 0.84; return [cx + (0.5 - u) * w, y + 0.005 - f * (0.31 + n3(u * 4, 1, 2) * 0.03), z0 + 0.07 - Math.min(1, v / 0.16) * 0.1 - f * (0.012 + 0.02 * Math.sin(u * 34 + n3(u * 6, 0, 1) * 2))]; }, 90, 14, cloth, [1.5, 0.85]));
  const sheet = glassMat('#c8d2d4', 0.55, 0.2); g.add(box(0.36, 0.3, 0.012, mat('#a88458', 0.85), 2.86, 0.1, z0 + 0.09, [0.12, 0, 0]), box(0.32, 0.36, 0.02, sheet, 2.72, 0, z0 - 0.0, [0.12, 0, 0]), box(0.25, 0.28, 0.006, mat('#cfd6d2', 0.6), 2.72, 0.03, z0 + 0.008, [0.12, 0, 0]), box(0.12, 0.08, 0.004, mat('#d8883a', 0.6), 2.74, 0.17, z0 - 0.003, [0.12, 0, 0]));
  g.add(at(carrier(0.24, 0.33, 0.2, plastic, 1731), 3.1, 0, z0 - 0.02, 0.2), box(0.07, 0.05, 0.003, mat('#4c9a44', 0.5), 3.08, 0.08, z0 - 0.128, [0, 0.2, 0.3]));
  // navy jacket slung over the corner of the table, bags inside the door, striped runner
  const coat = garment(0.3, 0.56, 0.16, mat('#1c2c58', 0.95), 33, { sleeves: false }); g.add(at(coat, x0 - 0.06, y + 0.03, z0 + 0.14, Math.PI / 2));
  g.add(at(carrier(0.24, 0.34, 0.2, plastic, 1733), 3.06, 0, 0.14, 0.4));
  g.add(at(surface((u, v) => [(u - 0.5) * 0.78, 0.01 + n3(u * 4, v * 4, 3) * 0.004, (0.5 - v) * 0.44], 16, 10, texMat(runner(), 0.95)), 2.5, 0, 0.3, 0.02));
  return weld(g);
}
