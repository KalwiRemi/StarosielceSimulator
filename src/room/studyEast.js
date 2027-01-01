// The gabinet's north wall and door side: table and printer by the window, the heap of
// coats in the corner, the long cabinet loaded with papers, and the cupboard of plastic
// tubs beside the door to the kitchen.
import * as THREE from 'three';
import * as T from './textures.js';
import * as P from './studyPaint.js';
import { plane } from './shell.js';
import { chair } from './furniture.js';
import { bucket } from './kitchenCorner.js';
import { box, rbox, cyl, lathe, cable, mesh, mat, texMat, glassMat, group, at, surface, heap, crumple, paper, many } from './shapes.js';

const B = 5.0, N = -6.95, FACE = 4.38, TOP = 1.13; // east and north walls; front and top of the long cabinet
const small = { detail: 3 }, UNIT = new THREE.BoxGeometry(1, 1, 1);
const black = mat('#17161a', 0.5), white = mat('#dedcd4', 0.6), film = glassMat('#e2e9e8', 0.36, 0.14), bag = mat('#e6e4de', 0.42, { side: THREE.DoubleSide }), steel = mat('#b9babc', 0.3, { metalness: 0.7 }), flex = mat('#e0ded6', 0.5);
const set = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); return o; };
// Loose sheets dropped about a spot, each lying on the last.
const sheets = (n, seed, [x, y, z], spread, size, colors, lift = 0.004, turn = 0.9) => {
  const r = T.rng(seed);
  return many(UNIT, mat('#ffffff', 0.85), Array.from({ length: n }, (_, i) => [[x + (r() - 0.5) * spread, y + i * lift, z + (r() - 0.5) * spread], [(r() - 0.5) * 0.12, (r() - 0.5) * 2 * turn, (r() - 0.5) * 0.12], [size[0] * (0.7 + r() * 0.5), 0.0025, size[1] * (0.7 + r() * 0.5)], colors[(r() * colors.length) | 0]]));
};
const PAPERS = ['#e4e2da', '#d6d3c8', '#c9bfa6', '#e9e8e4', '#bfcad6'], OLD = ['#c9b48c', '#b79c70', '#d8caa8', '#dcd8cc', '#6d8a72', '#a98a66'];

function printer() {
  const g = new THREE.Group(), shell = mat('#c9c7c0', 0.45), grey = mat('#4c5058', 0.45), dark = mat('#17181b', 0.5), w = 0.41, d = 0.35;
  g.add(rbox(w, 0.165, d, 0.012, shell, 0, 0, 0), box(w - 0.006, 0.066, d - 0.05, grey, 0, 0.16, -0.01), rbox(w + 0.004, 0.03, d + 0.01, 0.01, mat('#cfcdc6', 0.6), 0, 0.226, -0.005, [0.02, 0, 0]));
  g.add(mesh(new THREE.PlaneGeometry(w - 0.012, 0.068), texMat(P.printerPanel(), 0.9), 0, 0.197, d / 2 - 0.012, [-0.36, 0, 0]), box(w - 0.09, 0.024, 0.01, dark, 0, 0.145, d / 2 + 0.0));
  g.add(rbox(w - 0.14, 0.012, 0.014, 0.004, shell, 0, 0.1, d / 2 + 0.006), box(w - 0.15, 0.006, 0.004, dark, 0, 0.093, d / 2 + 0.002), box(0.3, 0.07, 0.004, mat('#bcbab2', 0.5), 0, 0.0, d / 2 + 0.002), box(0.11, 0.022, 0.006, dark, 0.0, 0, d / 2 + 0.003));
  for (const s of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.016, 14), shell, s * 0.135, 0.105, d / 2 + 0.008, [Math.PI / 2, 0, 0]));
  return g;
}

export function buildDesk() {
  const g = new THREE.Group(), light = texMat(T.wood('#8d6038', '#4b2c16', 1301, true), 0.55), dark = texMat(T.wood('#3a2015', '#170b06', 1303, true), 0.45), brass = mat('#8f774a', 0.4, { metalness: 0.5 });
  // low table under the window, chest of drawers beside it
  g.add(box(0.94, 0.03, 0.52, light, 2.1, 0.69, N + 0.28), box(0.88, 0.1, 0.46, light, 2.1, 0.59, N + 0.28)); for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(box(0.045, 0.6, 0.045, light, 2.1 + a * 0.42, 0, N + 0.28 + b * 0.21));
  const cx = 3.08, front = N + 0.53;
  g.add(box(0.96, 0.69, 0.5, dark, cx, 0.02, N + 0.27), rbox(1.0, 0.03, 0.54, 0.008, dark, cx, 0.71, N + 0.28), box(0.98, 0.012, 0.01, mat('#6d3a20', 0.4), cx, 0.725, front + 0.022));
  for (let i = 0; i < 3; i++) { const y = 0.06 + i * 0.215; g.add(rbox(0.88, 0.195, 0.014, 0.004, dark, cx, y, front - 0.006)); for (const s of [-0.24, 0.24]) g.add(rbox(0.085, 0.045, 0.006, 0.002, brass, cx + s, y + 0.1, front + 0.004), cable([[cx + s - 0.034, y + 0.122, front + 0.012], [cx + s - 0.026, y + 0.088, front + 0.02], [cx + s + 0.026, y + 0.088, front + 0.02], [cx + s + 0.034, y + 0.122, front + 0.012]], 0.0035, brass, 14)); }
  g.add(at(printer(), 3.14, 0.742, N + 0.27, 0.08));
  // papers on the table, high by the window, with pens, glue and torch batteries in front
  g.add(sheets(40, 1304, [1.84, 0.725, N + 0.24], 0.14, [0.22, 0.3], PAPERS, 0.005), sheets(52, 1305, [2.16, 0.725, N + 0.22], 0.15, [0.24, 0.3], [...PAPERS, '#5c9ad0'], 0.0056), sheets(26, 1307, [2.42, 0.725, N + 0.26], 0.2, [0.17, 0.24], [...PAPERS, '#3f86c4', '#8a8c90'], 0.0056, 1.5), sheets(18, 1309, [2.34, 0.723, N + 0.42], 0.3, [0.1, 0.14], [...PAPERS, '#4a93cc'], 0.003, 3));
  g.add(set(box(0.27, 0.006, 0.32, white), 2.14, 1.025, N + 0.24, 0.1, 0.4, 0.06), at(crumple(0.1, 0.05, 0.07, white, 1310, small), 2.3, 0.77, N + 0.42));
  const r = T.rng(1311), pens = [];
  for (let i = 0; i < 16; i++) pens.push([[2.1 + r() * 0.62, 0.738, N + 0.38 + r() * 0.13], [0, r() * 6.3, Math.PI / 2], [0.005, 0.13, 0.005], ['#2a5cae', '#24262c', '#b9bcc0', '#c23a2c', '#3f86c4'][(r() * 5) | 0]]);
  g.add(many(new THREE.CylinderGeometry(1, 1, 1, 8), mat('#ffffff', 0.4), pens), set(rbox(0.16, 0.03, 0.045, 0.012, mat('#3a9ad0', 0.35)), 2.24, 0.725, N + 0.49, 0, 0.4));
  for (const [x, z, rz] of [[2.42, N + 0.49, 0], [2.5, N + 0.5, 1.5]]) g.add(set(group(cyl(0.017, 0.017, 0.04, white), cyl(0.0173, 0.0173, 0.014, mat('#c03028', 0.4), 0, 0.04, 0), cyl(0.0173, 0.0173, 0.008, mat('#b8873a', 0.3, { metalness: 0.5 }), 0, -0.008, 0)), x, rz ? 0.743 : 0.73, z, 0, 0.5, rz));
  // desk lamp with a bent neck, its shade bound with yellow twine
  const iron = mat('#2a2523', 0.45), twine = mat('#b89a3e', 0.9);
  g.add(cyl(0.07, 0.08, 0.025, iron, 2.74, 0.742, N + 0.14), cable([[2.74, 0.76, N + 0.14], [2.74, 0.95, N + 0.14], [2.69, 1.07, N + 0.16], [2.57, 1.13, N + 0.19]], 0.013, iron, 30), set(lathe([[0, 0.1], [0.03, 0.095], [0.038, 0.05], [0.062, 0.0], [0.066, -0.05], [0.06, -0.05], [0, 0.0]], iron), 2.53, 1.09, N + 0.2, 0, 0, 0.5));
  for (let i = 0; i < 7; i++) g.add(mesh(new THREE.TorusGeometry(0.04 + i * 0.002, 0.004, 6, 22), twine, 2.517 + i * 0.0035, 1.16 - i * 0.008, N + 0.2, [Math.PI / 2 + 0.1 * (i % 2), 0.5, 0]));
  // shelf on the wall, calendars, pictures, twin socket
  g.add(box(0.72, 0.035, 0.2, texMat(T.wood('#9a5a36', '#57301b', 1313, true), 0.6), 3.0, 1.72, N + 0.11), sheets(18, 1315, [3.0, 1.757, N + 0.13], 0.16, [0.3, 0.2], OLD, 0.004, 0.25));
  const ply = { side: THREE.DoubleSide }, stick = (w, h, map, x, y, s, rz = 0, curl = 0.03) => { const p = paper(w, h, texMat(map, 0.8, ply), s, curl); p.position.set(x, y, N + 0.004); p.rotation.z = rz; g.add(p); };
  const cal = P.wallCalendar(1317);
  stick(0.34, 0.54, cal, 3.82, 1.44, 1, -0.05, 0.05); stick(0.26, 0.36, P.cuttings(1319, '#d3c2a4', '#8a3a30', 0.2), 4.14, 1.86, 2, 0.04); stick(0.22, 0.3, P.bluePoster(), 4.42, 1.95, 3, -0.03); stick(0.24, 0.2, T.oldPhoto(1321, 24), 4.38, 1.66, 4); stick(0.3, 0.24, P.cuttings(1323, '#d8d0ba', '#4a4038', 0), 3.62, 2.08, 5, 0.03);
  g.add(rbox(0.15, 0.075, 0.03, 0.008, mat('#d8cfb4', 0.5), 3.55, 0.97, N + 0.016)); for (const s of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.012, 20), black, 3.55 + s * 0.034, 1.007, N + 0.034, [Math.PI / 2, 0, 0]));
  g.add(cable([[3.24, 1.68, N + 0.008], [3.3, 1.5, N + 0.006], [3.35, 1.28, N + 0.008], [3.45, 1.1, N + 0.008], [3.53, 1.02, N + 0.02]], 0.004, mat('#4a2a18', 0.7), 24), cable([[3.52, 1.0, N + 0.05], [3.5, 0.9, N + 0.08], [3.42, 0.84, N + 0.06], [3.32, 0.82, N + 0.08]], 0.005, black, 20));
  return group(g, cornerHeap());
}

// Coats, bags and boxes between the desk and the cabinet.
function cornerHeap() {
  const g = new THREE.Group(), canvas = mat('#66503a', 0.92), red = mat('#a3182c', 0.8), orange = mat('#cf4a16', 0.75);
  g.add(box(0.75, 0.5, 0.8, mat('#231a15', 0.95), 3.95, 0, -6.45));
  for (const [x, y, z, a, b, c, m, s] of [[3.98, 0.4, -6.0, 0.42, 0.42, 0.4, canvas, 1], [3.72, 0.56, -6.15, 0.24, 0.24, 0.3, mat('#40301f', 0.92), 2], [3.72, 0.74, -6.46, 0.22, 0.13, 0.17, mat('#1d1c20', 0.8), 3], [4.15, 0.6, -5.72, 0.22, 0.28, 0.2, canvas, 4], [3.68, 0.28, -5.84, 0.18, 0.3, 0.2, mat('#3a2b1e', 0.92), 5], [3.74, 0.86, -6.74, 0.22, 0.13, 0.13, orange, 6], [4.1, 0.86, -6.68, 0.24, 0.16, 0.16, red, 7], [3.55, 0.5, -6.62, 0.14, 0.3, 0.2, mat('#2a2420', 0.9), 8]]) g.add(at(heap(a, b, c, m, 1330 + s, { detail: 5, wrinkle: 0.26 }), x, y, z));
  // belt and sleeve of the big coat, catalogue, loops of white cable
  g.add(cable([[3.7, 0.72, -5.86], [3.9, 0.84, -5.7], [4.14, 0.84, -5.62], [4.28, 0.7, -5.58]], 0.045, canvas, 24), set(mesh(new THREE.PlaneGeometry(0.22, 0.3), texMat(P.magazine(), 0.4, { side: THREE.DoubleSide })), 3.58, 0.82, -6.44, -0.55, -0.2, -0.45));
  for (const o of [0, 0.06]) g.add(cable([[3.36 + o, 0.12, -6.2], [3.34 + o, 0.5, -6.28], [3.4 + o, 0.76, -6.34], [3.48 + o, 0.6, -6.3], [3.56 + o, 0.42, -6.2], [3.64, 0.36, -6.02]], 0.0085, flex, 50));
  g.add(cable([[3.78, 0.9, -6.3], [3.95, 0.93, -6.22], [4.15, 0.9, -6.24], [4.2, 0.98, -6.4]], 0.008, flex, 30), at(cyl(0.11, 0.115, 0.022, flex), 4.12, 1.03, -6.5), cyl(0.022, 0.026, 0.022, black, 4.12, 1.052, -6.5), at(crumple(0.06, 0.035, 0.05, mat('#d9b02c', 0.6), 1341, small), 3.96, 1.0, -6.6));
  // leather case with a tan panel, clear box, black cap lying upside down on it
  const pouch = group(rbox(0.4, 0.13, 0.21, 0.063, mat('#15130f', 0.3), 0, 0, 0), rbox(0.34, 0.034, 0.1, 0.0165, mat('#7d4a28', 0.45), -0.01, 0.108, -0.01), cable([[0.17, 0.1, 0.05], [0.24, 0.16, 0.08], [0.2, 0.2, 0.1], [0.14, 0.12, 0.09]], 0.006, black, 18), box(0.13, 0.045, 0.004, mat('#a08a4c', 0.4, { metalness: 0.4 }), 0.03, 0.035, 0.099));
  pouch.scale.setScalar(0.84);
  g.add(set(pouch, 3.84, 0.84, -6.06, 0.42, 0.9, 0.16));
  const y = 0.8;
  g.add(rbox(0.4, 0.17, 0.29, 0.02, film, 4.14, y, -6.3, [0, 0.16, 0]), rbox(0.43, 0.014, 0.32, 0.006, mat('#b9c2c0', 0.3, { transparent: true, opacity: 0.6 }), 4.14, y + 0.165, -6.3, [0, 0.16, 0]), box(0.24, 0.1, 0.18, mat('#8d8f88', 0.7), 4.14, y + 0.01, -6.3, [0, 0.3, 0]), sheets(5, 1343, [4.06, y + 0.18, -6.28], 0.06, [0.17, 0.2], ['#d9822c', '#c9a040', '#e0b070'], 0.003));
  const cap = surface((u, v) => { const a = u * 6.283, f = Math.max(0, -Math.cos(a)), q = Math.sin(v * 1.57); return [-Math.cos(a) * q * 0.095 * -1 - f * v ** 6 * 0.05, (1 - Math.cos(v * 1.57)) * 0.12 + f * v ** 5 * 0.035, Math.sin(a) * q * 0.085]; }, 40, 18, mat('#141416', 0.7, { side: THREE.DoubleSide }));
  cap.scale.setScalar(1.3); g.add(set(cap, 4.1, y + 0.19, -6.25, 0, 1.3));
  const label = surface((u, v) => { const a = Math.PI + (u - 0.5) * 1.5, q = 0.084 + v * 0.016; return [Math.cos(a) * q - 0.007, 0.04 + v * 0.068, -Math.sin(a) * q * 0.9]; }, 14, 2, texMat(P.swat(), 0.6, { side: THREE.DoubleSide }));
  label.scale.setScalar(1.3); g.add(set(label, 4.1, y + 0.19, -6.25, 0, 1.3), at(heap(0.1, 0.1, 0.09, red, 1345, small), 4.3, y + 0.27, -6.36), at(crumple(0.08, 0.05, 0.07, mat('#6e4a30', 0.9), 1346, small), 4.24, 0.82, -5.7), at(heap(0.09, 0.05, 0.07, mat('#8d8c86', 0.9), 1347, small), 4.12, 0.84, -5.62));
  // stool before the desk: paper, bags and a green patterned one on top, tinsel garland below
  const wood = texMat(T.wood('#7a4a28', '#3c2011', 1349), 0.6), pine = mat('#1f4a2a', 0.8), r = T.rng(1351), needles = [];
  g.add(box(0.36, 0.03, 0.32, wood, 3.28, 0.42, -5.98)); for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(box(0.035, 0.42, 0.035, wood, 3.28 + a * 0.15, 0, -5.98 + b * 0.13));
  g.add(sheets(20, 1353, [3.28, 0.455, -5.98], 0.1, [0.24, 0.28], PAPERS, 0.006), at(crumple(0.17, 0.09, 0.14, bag, 1354, { detail: 4, faces: 34, rough: 0.14 }), 3.27, 0.62, -5.97), at(crumple(0.1, 0.07, 0.09, film, 1355, { detail: 4 }), 3.34, 0.7, -5.92), set(rbox(0.3, 0.012, 0.26, 0.005, texMat(P.cubes(), 0.35)), 3.2, 0.7, -6.05, 0.14, 0.6, 0.1));
  for (let i = 0; i < 420; i++) { const t = r(), a = r() * 6.3; needles.push([[3.14 + t * 0.26 + Math.cos(a) * 0.02, 0.2 + Math.sin(t * 7) * 0.09 + Math.sin(a) * 0.02, -5.84 + t * 0.05], [r() * 6, r() * 6, r() * 6], [0.004, 0.055, 0.002], ['#2c6a3a', '#1c4a28', '#4a8a4e'][(r() * 3) | 0]]); }
  g.add(many(UNIT, mat('#ffffff', 0.7), needles), at(crumple(0.05, 0.05, 0.05, pine, 1357, small), 3.2, 0.03, -5.86));
  return g;
}

// Long cabinet along the east wall: open to the north, sliding doors at the near end.
function cabinet() {
  const g = new THREE.Group(), z0 = N + 0.02, z1 = -4.45, mid = -5.25, d = B - FACE, cx = (B + FACE) / 2;
  const front = texMat(P.veneer('#8f5028', '#522810', '#b0703c', 1361), 0.45), sideM = texMat(P.veneer('#c08c46', '#6d451c', '#ecc07a', 1363), 0.5), edge = mat('#4a2814', 0.5), dark = mat('#1c100a', 0.8);
  g.add(box(d, 0.03, z1 - z0, front, cx, TOP - 0.03, (z0 + z1) / 2), box(0.012, 0.034, z1 - z0, edge, FACE - 0.004, TOP - 0.032, (z0 + z1) / 2), box(d - 0.02, TOP - 0.03, z1 - mid, dark, cx + 0.01, 0, (z1 + mid) / 2));
  const veneered = (w, h, m) => plane(w, h, m, w / 0.5, h / 1.1);
  g.add(at(veneered(d, TOP - 0.03, sideM), cx, (TOP - 0.03) / 2, z1 + 0.001), at(veneered(d, TOP - 0.03, front), cx, (TOP - 0.03) / 2, mid - 0.001, Math.PI));
  g.add(at(veneered(z1 - mid - 0.04, 1.005, front), FACE - 0.002, 0.59, (z1 + mid) / 2, -Math.PI / 2), box(0.012, TOP - 0.03, 0.02, edge, FACE, 0, z1 - 0.01), box(0.012, TOP - 0.03, 0.02, edge, FACE, 0, mid + 0.01), box(0.014, 0.045, z1 - mid, edge, FACE, 0.03, (z1 + mid) / 2), box(0.006, 0.006, z1 - mid, mat('#9a8a70', 0.4), FACE - 0.008, 0.08, (z1 + mid) / 2));
  g.add(rbox(0.006, 0.12, 0.014, 0.002, mat('#2a150b', 0.6), FACE - 0.003, 0.66, z1 - 0.1), mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.02, 16), steel, FACE - 0.008, 0.52, z1 - 0.075, [0, 0, Math.PI / 2]), rbox(0.03, 0.022, 0.008, 0.003, black, FACE - 0.03, 0.51, z1 - 0.075), cable([[FACE - 0.035, 0.515, z1 - 0.075], [FACE - 0.04, 0.48, z1 - 0.07], [FACE - 0.034, 0.44, z1 - 0.075]], 0.004, black, 10), mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.006, 14), mat('#c9c2b0', 0.4), FACE + 0.06, TOP - 0.08, z1 + 0.003, [Math.PI / 2, 0, 0]));
  // the open part, full to the front with darkness, books and bottles
  g.add(box(0.012, TOP - 0.03, mid - z0, mat('#6b3c1e', 0.7), B - 0.03, 0, (mid + z0) / 2), box(d - 0.06, 0.02, mid - z0, front, cx + 0.03, 0.7, (mid + z0) / 2), box(0.03, TOP - 0.03, 0.03, edge, FACE + 0.02, 0, z0 + 0.03), box(d - 0.1, 0.66, mid - z0 - 0.1, dark, cx + 0.05, 0, (mid + z0) / 2));
  const books = [], r = T.rng(1365); let z = mid - 0.28;
  while (z > z0 + 0.2) { const w = 0.018 + r() * 0.035, h = 0.18 + r() * 0.12; books.push([[FACE + 0.3 + r() * 0.05, 0.72 + h / 2, z], [0, 0, (r() - 0.5) * 0.1], [0.2, h, w], ['#4a2a1e', '#2c3a4a', '#6a5a3c', '#7c2a24', '#3a4a34', '#8a7a5c'][(r() * 6) | 0]]); z -= w + 0.004 + (r() < 0.1 ? 0.05 : 0); }
  g.add(many(UNIT, mat('#ffffff', 0.8), books), group(rbox(0.06, 0.13, 0.05, 0.015, white), cyl(0.015, 0.018, 0.04, white, 0, 0.13, 0)).translateX(FACE + 0.1).translateY(0.72).translateZ(mid - 0.08), group(rbox(0.065, 0.13, 0.06, 0.014, mat('#2f6aa8', 0.35)), cyl(0.028, 0.028, 0.03, mat('#24282e', 0.4), 0, 0.13, 0)).translateX(FACE + 0.13).translateY(0.72).translateZ(mid - 0.19), at(crumple(0.14, 0.09, 0.16, mat('#2a2422', 0.9), 1366, small), FACE + 0.14, 0.8, -5.75));
  return g;
}

function cabinetTop() {
  const g = new THREE.Group(), y = TOP, silver = mat('#9da0a4', 0.35, { metalness: 0.45 }), hard = mat('#1a1a1d', 0.38);
  // plastic bucket, black pot and bowls stacked in it
  g.add(at(bucket(0.132, 0.255, silver), 4.84, y, -4.61), cyl(0.137, 0.136, 0.035, silver, 4.84, y + 0.215, -4.61, 44, true), at(bucket(0.13, 0.115, mat('#131316', 0.2), { lugs: false }), 4.84, y + 0.26, -4.62), cyl(0.134, 0.134, 0.01, mat('#131316', 0.2), 4.84, y + 0.366, -4.62, 44, true), at(heap(0.085, 0.06, 0.08, mat('#2464cc', 0.35), 1371, { detail: 4, wrinkle: 0.12 }), 4.85, y + 0.4, -4.62), set(rbox(0.1, 0.02, 0.07, 0.008, mat('#63a83c', 0.4)), 4.76, y + 0.385, -4.67, 0.2, 0.4, 0.3), box(0.004, 0.22, 0.17, glassMat('#cfd6d4', 0.28), 4.69, y, -4.6, [0.05, 0.9, 0]));
  // black and silver grinder with a slotted drum, its lead wound round it
  const tool = new THREE.Group();
  const drum = mesh(new THREE.LatheGeometry([[0, -0.13], [0.07, -0.13], [0.11, -0.1], [0.128, -0.04], [0.13, 0.03], [0.122, 0.075], [0.1, 0.095], [0, 0.1]].map(([a, b]) => new THREE.Vector2(a, b)), 44), hard, 0, 0, 0, [Math.PI / 2, 0, 0]);
  tool.add(drum, surface((u, v) => { const a = -0.45 + u * 1.25 + (v - 0.5) * 0.5, z = -0.1 + v * 0.13, q = (z < -0.04 ? 0.128 - (-0.04 - z) * 0.3 : 0.1295) + 0.002; return [Math.cos(a) * q, Math.sin(a) * q, z]; }, 20, 8, mat('#d4d6d8', 0.4, { metalness: 0.2, side: THREE.DoubleSide })));
  for (const q of [0.145, 0.16]) tool.add(mesh(new THREE.TorusGeometry(q - 0.02, 0.009, 8, 40, 3.9), hard, 0, 0, 0.08 - (q - 0.145) * 2.4, [0, 0, 1.2]));
  for (let i = 0; i < 9; i++) { const a = 0.6 + i * 0.3; tool.add(box(0.012, 0.03, 0.012, mat('#050506', 0.9), Math.cos(a) * 0.1255, Math.sin(a) * 0.1255 - 0.015, 0.05, [0, 0, a])); }
  tool.add(cable([[0.03, 0.08, -0.08], [0.06, 0.12, -0.13], [0.07, 0.18, -0.19], [0.06, 0.21, -0.25]], 0.031, hard, 24), cable([[0.02, 0.135, 0.0], [0.1, 0.095, 0.02], [0.14, 0.0, 0.0], [0.11, -0.08, -0.03]], 0.0042, black, 30), cable([[0.0, 0.14, -0.02], [0.08, 0.11, -0.05], [0.132, 0.02, -0.07], [0.11, -0.08, -0.06]], 0.0042, black, 30), cable([[0.03, 0.135, -0.06], [0.1, 0.08, -0.11], [0.115, -0.02, -0.13], [0.08, -0.1, -0.13]], 0.0042, black, 30));
  g.add(set(tool, 4.58, y + 0.13, -4.83, 0, -1.78, -0.1), mesh(new THREE.SphereGeometry(0.032, 20, 14), white, 4.53, y + 0.29, -4.84), set(cyl(0.02, 0.024, 0.07, mat('#20242c', 0.4)), 4.58, y + 0.25, -4.84, 0, 0, -0.5), box(0.12, 0.07, 0.14, mat('#24483a', 0.4), 4.76, y, -4.78));
  // along the front edge: pens, a clip, a red lid, a clear case
  const pen = (x, z, ry, l, rr, c) => g.add(set(mesh(new THREE.CapsuleGeometry(rr, l, 4, 10), mat(c, 0.35)), x, y + rr, z, 0, ry, Math.PI / 2));
  pen(4.45, -4.66, 1.35, 0.17, 0.0105, '#4aa8dc'); pen(4.42, -4.86, 1.1, 0.1, 0.008, '#e4e4e2'); pen(4.44, -4.74, 1.5, 0.05, 0.009, '#23407e'); pen(4.43, -4.58, 1.9, 0.07, 0.008, '#d8c024'); pen(4.46, -4.95, 0.8, 0.12, 0.006, '#e8e8e6'); pen(4.47, -4.8, 2.1, 0.08, 0.006, '#1f2126');
  g.add(at(crumple(0.03, 0.014, 0.022, black, 1373, small), 4.43, y + 0.014, -4.68), set(cyl(0.045, 0.045, 0.018, mat('#a82420', 0.3)), 4.52, y + 0.005, -4.52, -0.9, -0.3, 0), at(rbox(0.1, 0.035, 0.16, 0.006, film), 4.47, y, -5.04, 0.2), set(rbox(0.06, 0.018, 0.035, 0.008, mat('#5f8a72', 0.4)), 4.66, y, -4.5, 0, 0.3));
  // old papers in leaning piles, a pale box and plastic plates on them
  const r = T.rng(1375), leaves = [];
  for (const [x, z, w, d, h, warm, ry] of [[4.6, -5.2, 0.3, 0.22, 0.2, 0.5, 0.1], [4.62, -5.46, 0.31, 0.24, 0.29, 0.8, -0.14], [4.6, -5.75, 0.3, 0.24, 0.25, 0.45, 0.16], [4.66, -6.04, 0.33, 0.25, 0.18, 0.7, -0.08], [4.86, -5.06, 0.24, 0.26, 0.24, 0.6, 0.2], [4.86, -5.35, 0.23, 0.3, 0.33, 0.6, 0.05], [4.86, -5.75, 0.23, 0.34, 0.36, 0.7, 0]])
    for (let up = 0; up < h;) { const t = 0.004 + r() * (r() < 0.25 ? 0.026 : 0.009), c = r() < warm ? ['#bfa679', '#a98c60', '#c9b88f', '#b89c6c'][(r() * 4) | 0] : ['#cfcabb', '#b8b4a8', '#3f6f50', '#39506e', '#8f7454', '#d8d4c6'][(r() * 6) | 0]; leaves.push([[x + (r() - 0.5) * 0.06, y + up + t / 2, z + (r() - 0.5) * 0.04], [(r() - 0.5) * 0.09, ry + (r() - 0.5) * 0.35, (r() - 0.5) * 0.12], [w * (0.72 + r() * 0.38), t, d * (0.8 + r() * 0.3)], c]); up += t; }
  g.add(many(UNIT, mat('#ffffff', 0.88), leaves));
  g.add(sheets(26, 1391, [4.5, y + 0.005, -5.3], 0.22, [0.16, 0.2], [...OLD, '#3f7a52', '#a8b8c4'], 0.0045, 1.4), set(box(0.045, 0.17, 0.34, mat('#d8d3bd', 0.7)), 4.7, y + 0.27, -5.27, 0, -0.2, 0.22), set(lathe([[0, 0], [0.06, 0], [0.1, 0.018], [0.098, 0.022], [0.058, 0.006], [0, 0.006]], mat('#1f7a3c', 0.3, { side: THREE.DoubleSide })), 4.74, y + 0.3, -5.0, 0.25, 0, 0.2), at(bucket(0.075, 0.1, mat('#b3182a', 0.35), { lugs: false }), 4.87, y + 0.28, -4.98));
  g.add(at(heap(0.14, 0.06, 0.11, mat('#4a3c48', 0.9), 1393, small), 4.6, y + 0.36, -5.62), at(crumple(0.08, 0.04, 0.07, bag, 1394, small), 4.5, y + 0.32, -5.72), set(rbox(0.03, 0.03, 0.22, 0.012, mat('#3a3468', 0.5)), 4.5, y + 0.3, -5.45, 0.1, 0.2), set(rbox(0.16, 0.02, 0.2, 0.008, mat('#c8671e', 0.45)), 4.52, y + 0.25, -5.3, 0.1, 0.3, 0.3));
  // radio at the far end, little drawer in front of it
  g.add(at(group(rbox(0.42, 0.2, 0.13, 0.012, mat('#857e70', 0.5)), at(plane(0.41, 0.19, texMat(P.radio(), 0.5)), 0, 0.1, 0.0662)), 4.72, y, -6.62, -0.6), box(0.19, 0.085, 0.24, mat('#a8946c', 0.7), 4.52, y, -6.36, [0, 0.12, 0]), sheets(8, 1395, [4.52, y + 0.088, -6.36], 0.05, [0.15, 0.2], OLD, 0.004, 0.3));
  return g;
}

// Moulded rubber mask: one skin over a handful of bulges (millimetres, across and up).
function mask() {
  const bulges = [[0, 108, 50, 27], [-80, 78, 38, 22], [80, 78, 38, 22], [-58, 32, 52, 28], [58, 32, 52, 28], [0, 26, 64, 28], [-92, -42, 64, 33], [92, -42, 64, 33], [0, -40, 52, 25], [0, -84, 50, 21]];
  const reach = (a) => Math.max(...bulges.map(([x, y, q]) => { const c = Math.cos(a), s = Math.sin(a), along = x * c + y * s, off = x * s - y * c; return Math.abs(off) < q ? along + Math.sqrt(q * q - off * off) : 0; }));
  const edge = (a) => { let t = 0; for (let k = -3; k <= 3; k++) t += reach(a + k * 0.035); return t / 7; };
  const o = surface((u, v) => {
    const a = u * 6.2832, d = edge(a) * Math.min(1, v * 1.04), x = Math.cos(a) * d, y = Math.sin(a) * d;
    let z = 0; for (const [bx, by, q, high] of bulges) { const k = 1 - ((x - bx) ** 2 + (y - by) ** 2) / (q * q); if (k > 0) z += (high * Math.sqrt(k)) ** 5; }
    z = z ** 0.2; if (Math.abs(x) < 32 && y < 8 && y > -96) z += 5 * Math.cos((y / 30) * 6.283) * (1 - (x / 32) ** 2);
    return [x / 1000, y / 1000, v > 0.97 ? -0.012 : z / 1000];
  }, 110, 44, texMat(P.rubber(), 0.42, { side: THREE.DoubleSide, emissive: '#3a2024' }));
  const p = o.geometry.attributes.position, uv = o.geometry.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) * 2.97, 0.5 + p.getY(i) * 2.97);
  return o;
}

// Red chair against the cabinet with the kettle's box, leaflets, bags, and a rubber mask.
function loadedChair() {
  const g = new THREE.Group(), red = mat('#7c2418', 0.45);
  g.add(at(chair(red, mat('#8d2c1c', 0.45), { back: 0.82 }), 4.1, 0, -4.86, -Math.PI / 2));
  const kettle = mat('#1f3350', 0.45), face = texMat(P.kettleBox(), 0.4), side = mat('#b88a2e', 0.45);
  g.add(set(group(box(0.1, 0.22, 0.24, kettle), box(0.1, 0.221, 0.005, side, 0, 0, 0.121), at(plane(0.24, 0.22, face), -0.0505, 0.11, 0, -Math.PI / 2)), 3.97, 0.46, -4.74, 0, 0.15, -0.12), sheets(18, 1401, [4.06, 0.47, -5.02], 0.1, [0.2, 0.26], PAPERS, 0.007));
  for (const [x, y, z, ry, rz, s] of [[3.9, 0.68, -5.02, 1.9, 0.3, 1403], [3.93, 0.71, -5.06, 1.6, -0.15, 1405], [3.96, 0.7, -4.98, 2.2, 0.5, 1407]]) g.add(set(mesh(new THREE.PlaneGeometry(0.13, 0.19), texMat(P.leaflet(s, ['#3f6a4a', '#7a5ca0', '#2f6a9c'][s % 3]), 0.6, { side: THREE.DoubleSide })), x, y, z, -0.9, ry - Math.PI, rz));
  g.add(at(crumple(0.19, 0.12, 0.16, bag, 1409, { detail: 5, faces: 38, rough: 0.15 }), 4.0, 0.69, -4.82), at(crumple(0.15, 0.1, 0.13, film, 1410, { detail: 4 }), 4.08, 0.74, -4.96), set(rbox(0.2, 0.07, 0.15, 0.015, film), 4.0, 0.74, -4.95, 0.2, 0.5, 0.1), at(crumple(0.1, 0.09, 0.14, black, 1411, { detail: 4 }), 4.24, 0.76, -4.68), at(crumple(0.05, 0.05, 0.06, mat('#4a2a6a', 0.6), 1412, small), 4.13, 0.74, -4.7), at(crumple(0.07, 0.04, 0.08, mat('#3c7fc4', 0.35, { transparent: true, opacity: 0.85 }), 1413, small), 3.9, 0.56, -4.92));
  g.add(set(mask(), 4.07, 0.87, -4.83, -0.72, -0.22, 0.04));
  // cardboard tube and a little box on the floor before it
  g.add(set(group(cyl(0.05, 0.05, 0.88, mat('#a8703f', 0.8)), cyl(0.0505, 0.0505, 0.3, mat('#d8d2c4', 0.8), 0, 0.28, 0)), 3.5, 0, -5.72, -0.06, 0, 0.05), box(0.17, 0.13, 0.26, mat('#a06c42', 0.8), 3.5, 0, -5.52, [0, 0.2, 0]), at(crumple(0.1, 0.04, 0.12, bag, 1415, small), 4.1, 0.03, -4.84));
  return g;
}

// Old cupboard by the door, under a landslide of plastic tubs.
function tubs() {
  const g = new THREE.Group(), x0 = 4.44, z0 = -4.43, z1 = -2.92, y = 0.78, mz = (z0 + z1) / 2, cx = (x0 + B) / 2, paint = texMat(T.wood('#b0682c', '#6a3614', 1421), 0.5), groove = mat('#5a2c10', 0.7), cream = mat('#ded4b2', 0.5), teal = mat('#3fbfa6', 0.35), plastic = glassMat('#e8eeec', 0.1, 0.08);
  g.add(box(B - x0, y - 0.03, z1 - z0, paint, cx, 0, mz), rbox(B - x0 + 0.03, 0.03, z1 - z0 + 0.03, 0.006, mat('#6d4020', 0.55), cx - 0.01, y - 0.03, mz));
  for (const c of [-3.3, -4.05]) { for (const [a, b, h, yy] of [[0, 0.5, 0.012, 0.12], [0, 0.5, 0.012, 0.62], [-0.25, 0.012, 0.51, 0.12], [0.25, 0.012, 0.51, 0.12]]) g.add(box(0.005, h, b, groove, x0 - 0.002, yy, c + a)); g.add(mesh(new THREE.SphereGeometry(0.014, 12, 8), black, x0 - 0.014, 0.42, c + 0.3)); }
  for (const [a, w, h, yy] of [[0, 0.36, 0.012, 0.12], [0, 0.36, 0.012, 0.62], [-0.18, 0.012, 0.51, 0.12], [0.18, 0.012, 0.51, 0.12]]) g.add(box(w, h, 0.005, groove, cx + a, yy, z1 + 0.002));
  // ice-cream tub with a flowered lid and a round tin, clear jar of pens, big clear boxes
  const tub = group(rbox(0.17, 0.12, 0.23, 0.03, cream), rbox(0.19, 0.016, 0.25, 0.007, mat('#e9e4d2', 0.45), 0, 0.118, 0), mesh(new THREE.PlaneGeometry(0.17, 0.23), texMat(P.tubLid(), 0.5), 0, 0.1352, 0, [-Math.PI / 2, 0, 0]), cyl(0.06, 0.06, 0.055, mat('#b4bc98', 0.5), 0.0, 0.136, -0.02, 34), cyl(0.063, 0.063, 0.026, mat('#a8a58c', 0.5), 0.0, 0.188, -0.02, 34));
  g.add(at(crumple(0.1, 0.05, 0.12, mat('#3a3230', 0.8), 1423, small), 4.55, y + 0.03, -4.25), set(tub, 4.55, y + 0.05, -4.26, 0.05, 0.9, 0.03));
  const jar = group(cyl(0.085, 0.075, 0.14, plastic, 0, 0, 0, 30, true), cyl(0.09, 0.09, 0.014, plastic, 0, 0.135, 0, 30));
  for (const [a, b, l, c] of [[-0.02, 0.01, 0.1, '#c76ab8'], [0.02, -0.02, 0.11, '#4a8f9c'], [0.0, 0.03, 0.09, '#d0d6dc'], [-0.03, -0.03, 0.1, '#6a5aa8'], [0.035, 0.02, 0.08, '#3a9a6a']]) jar.add(set(mesh(new THREE.CapsuleGeometry(0.01, l, 4, 8), mat(c, 0.4)), a, 0.07, b, 0.2, 0, 0.15));
  jar.add(box(0.07, 0.1, 0.006, mat('#a82c22', 0.45), 0.01, 0.01, 0.062), mesh(new THREE.CircleGeometry(0.022, 20), mat('#e0902c', 0.5), 0.01, 0.06, 0.0665));
  g.add(set(jar, 4.6, y + 0.1, -4.03, 1.0, 1.0, 0.2));
  const crate = (w, h, d) => group(box(w, 0.004, d, plastic), box(w, h, 0.004, plastic, 0, 0, -d / 2), box(w, h, 0.004, plastic, 0, 0, d / 2), box(0.004, h, d, plastic, -w / 2, 0, 0), box(0.004, h, d, plastic, w / 2, 0, 0), ...[-1, 1].flatMap((s) => [box(w + 0.02, 0.01, 0.012, glassMat('#f2f6f4', 0.6), 0, h, (s * d) / 2), box(0.012, 0.01, d + 0.02, glassMat('#f2f6f4', 0.6), (s * w) / 2, h, 0)]));
  g.add(set(crate(0.26, 0.11, 0.36), 4.88, y + 0.24, -4.24, 0.1, 0.1, 1.05), set(lathe([[0, 0], [0.03, 0.002], [0.05, 0.022], [0.058, 0.058], [0.055, 0.058], [0.046, 0.024], [0, 0.006]], teal), 4.79, y + 0.15, -4.25, 0.5, 0, -0.5));
  const coil = mat('#1f4fa8', 0.35); for (let i = 0; i < 6; i++) g.add(mesh(new THREE.TorusGeometry(0.075 - (i % 3) * 0.007, 0.0075, 8, 34), coil, 4.75 + (i % 2) * 0.008, y + 0.1 + i * 0.009, -4.27 - (i % 3) * 0.006, [Math.PI / 2 + (i % 3) * 0.08, (i % 2) * 0.1, 0]));
  const tall = group(cyl(0.092, 0.084, 0.2, plastic, 0, 0, 0, 34, true), cyl(0.099, 0.099, 0.022, mat('#c42a20', 0.35), 0, 0.2, 0, 34), mesh(new THREE.CircleGeometry(0.05, 24), mat('#d8b890', 0.5), 0, 0.2225, 0, [-Math.PI / 2, 0, 0]));
  g.add(set(tall, 4.84, y + 0.14, -3.86, -0.5, 0.4, 0.55), at(crumple(0.16, 0.08, 0.2, bag, 1425, { detail: 4, faces: 40, rough: 0.14 }), 4.82, y + 0.06, -4.0), at(crumple(0.13, 0.09, 0.14, film, 1426, { detail: 4 }), 4.86, y + 0.08, -3.64));
  // plates, leaflets, a brush and a scraper sliding off the front
  g.add(set(cyl(0.15, 0.15, 0.006, white, 0, 0, 0, 44), 4.62, y + 0.1, -3.64, 0.12, 0, 0.16), sheets(22, 1427, [4.62, y + 0.01, -3.58], 0.26, [0.15, 0.21], PAPERS, 0.005, 2));
  for (const [x, yy, z, ry, s] of [[4.56, 0.125, -3.5, 0.6, 1429], [4.68, 0.13, -3.42, -0.5, 1431], [4.78, 0.14, -3.62, 1.5, 1433]]) g.add(set(mesh(new THREE.PlaneGeometry(0.15, 0.21), texMat(P.leaflet(s, '#c8c6c0'), 0.6, { side: THREE.DoubleSide })), x, y + yy, z, -1.4, ry, 0.1));
  g.add(set(rbox(0.2, 0.02, 0.035, 0.008, mat('#d85a1c', 0.4)), 4.46, y + 0.02, -4.32, 0, 0.5, 0.1), set(rbox(0.14, 0.03, 0.05, 0.01, mat('#3a2a20', 0.7)), 4.5, y + 0.0, -3.96, 0, 0.3), set(rbox(0.22, 0.05, 0.13, 0.02, mat('#232326', 0.6)), 4.56, y, -3.83, 0.05, 0.5));
  g.add(at(crumple(0.14, 0.12, 0.13, bag, 1435, { detail: 4, faces: 36, rough: 0.13 }), 4.66, y + 0.08, -3.14), at(crumple(0.1, 0.07, 0.11, mat('#2f6ac0', 0.35), 1436, small), 4.56, y + 0.05, -3.32), cyl(0.06, 0.06, 0.12, white, 4.87, y, -3.06), cyl(0.066, 0.066, 0.05, mat('#4a2a58', 0.35), 4.87, y + 0.12, -3.06, 30), cyl(0.05, 0.045, 0.11, mat('#d8d0bc', 0.5), 4.85, y, -3.3));
  // on the floor: black bin, a plank and a dark box leant against the cupboard
  g.add(at(bucket(0.15, 0.4, mat('#101013', 0.2), { lugs: false }), 4.26, 0, -3.92), at(heap(0.13, 0.06, 0.13, mat('#0f0f12', 0.25), 1437, small), 4.26, 0.39, -3.92), set(box(0.06, 0.66, 0.025, mat('#b08c60', 0.7)), 4.3, 0, -3.34, 0, 0.4, -0.2), set(box(0.2, 0.3, 0.05, mat('#3a2e22', 0.85)), 4.38, 0, -3.1, 0, -1.4, 0), at(box(0.24, 0.16, 0.2, texMat(T.cardboard(), 0.85)), 4.27, 0, -3.62, 0.3));
  // a low box of odds and ends opposite, scraps of cardboard under it
  const card = texMat(T.cardboard(), 0.85);
  g.add(box(0.34, 0.24, 0.42, card, 3.36, 0, -3.3, [0, 0.12, 0]), at(crumple(0.12, 0.06, 0.15, mat('#8a8a80', 0.8), 1439, small), 3.35, 0.26, -3.34), at(crumple(0.07, 0.05, 0.08, bag, 1440, small), 3.4, 0.27, -3.2), set(rbox(0.05, 0.05, 0.2, 0.01, mat('#2a5aa0', 0.4)), 3.3, 0.24, -3.24, 0.1, 0.5), box(0.4, 0.008, 0.3, card, 3.5, 0.002, -2.98, [0, 0.5, 0]));
  return g;
}

export const buildCabinet = () => group(cabinet(), cabinetTop(), loadedChair(), tubs());
