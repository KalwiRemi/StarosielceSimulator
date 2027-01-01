// West side of the unused room: the glazed-brick stove wall with a loose stovepipe, two
// wardrobes with what is piled on them, black crates, and the stores dumped by the door.
import * as THREE from 'three';
import * as T from './textures.js';
import * as P from './unusedPaint.js';
import { veneer } from './studyPaint.js';
import { H } from './shell.js';
import { box, rbox, cyl, cable, mesh, mat, texMat, glassMat, group, at, surface, heap, crumple, pillow, framed, weld, n3 } from './shapes.js';

const A = 5.12, S = 4.43;
export const STOVE = { x: 5.5, z0: 0.98, z1: 2.36, h: 1.68 };
export const BROWN = { x: 5.74, z0: 2.46, z1: 3.5, h: 1.72 };
export const CORNER = { x0: 5.14, x1: 6.04, z: 3.87, h: 1.94 };
const set = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); return o; };
const black = mat('#141317', 0.5), cardIn = mat('#a98456', 0.85), white = mat('#dedad0', 0.6), chrome = mat('#cfd0ce', 0.2, { metalness: 0.8 }), dark = mat('#1c100a', 0.8);

// Wall of glazed bricks w by h facing +z, each a little out of true; the picture on them
// runs across the whole.
function bricks(w, h, seed) {
  const r = T.rng(seed + 1), pos = [], nor = [], uv = [], idx = [], v = new THREE.Vector3(), g = new THREE.BufferGeometry(), J = 0.0035, C = 0.007, D = 0.008;
  const quad = (pts, n) => { const b = pos.length / 3; for (const p of pts) { pos.push(...p); nor.push(n.x, n.y, n.z); uv.push(p[0] / w, p[1] / h); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  for (const [x, y, bw, bh] of P.bond(w, h)) {
    const a = x + J, b = x + bw - J, c = y + J, d = y + bh - J, tx = (r() - 0.5) * 0.05, ty = (r() - 0.5) * 0.05, n = (p, q) => v.set(p, q, 1).normalize().clone();
    quad([[a + C, c + C, D], [b - C, c + C, D], [b - C, d - C, D], [a + C, d - C, D]], n(tx, ty));
    quad([[a, c, 0], [b, c, 0], [b - C, c + C, D], [a + C, c + C, D]], n(0, -1)); quad([[a + C, d - C, D], [b - C, d - C, D], [b, d, 0], [a, d, 0]], n(0, 1));
    quad([[a, c, 0], [a + C, c + C, D], [a + C, d - C, D], [a, d, 0]], n(-1, 0)); quad([[b - C, c + C, D], [b, c, 0], [b, d, 0], [b - C, d - C, D]], n(1, 0));
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return new THREE.Mesh(g, texMat(P.glazedBrick(w, h, seed), 0.16));
}

function stove() {
  const g = new THREE.Group(), { x, z0, z1, h } = STOVE, d = x - A, l = z1 - z0, grout = mat('#d8ccb8', 0.9), cap = mat('#c88f5c', 0.22), pipe = mat('#cdb690', 0.28), rust = mat('#5b3520', 0.7), m = (z0 + z1) / 2;
  g.add(box(d, h, l, grout, A + d / 2, 0, m), at(bricks(l, h, 1531), x, 0, z1, Math.PI / 2), at(bricks(d, h, 1533), x, 0, z0, Math.PI));
  g.add(rbox(d + 0.05, 0.045, l + 0.05, 0.016, cap, A + d / 2 + 0.012, h, m));
  // pipe along the edge, on hooks that have rusted down the glaze
  g.add(cable([[x + 0.03, h + 0.1, z0 - 0.1], [x + 0.03, h + 0.1, m], [x + 0.03, h + 0.1, z1]], 0.032, pipe, 10));
  for (const z of [z0 + 0.12, z0 + 0.46, z0 + 0.86, z0 + 1.2]) g.add(cable([[x - 0.02, h + 0.04, z], [x + 0.03, h + 0.06, z], [x + 0.068, h + 0.1, z], [x + 0.03, h + 0.138, z]], 0.006, rust, 12), box(0.004, 0.05, 0.07, rust, x + 0.011, h - 0.1, z + 0.02), cable([[x + 0.01, h - 0.06, z], [x + 0.05, h - 0.09, z], [x + 0.06, h - 0.06, z]], 0.005, rust, 10));
  // length of black stovepipe propped in the corner by the door
  const a = [5.22, 2.34, 0.44], b = [5.66, 0.86, 1.02], steel = mat('#15151a', 0.2, { metalness: 0.3 });
  g.add(cable([a, b], 0.066, steel, 1));
  for (const t of [0.02, 0.36, 0.7, 0.98]) { const p = a.map((q, i) => q + (b[i] - q) * t), ring = mesh(new THREE.TorusGeometry(0.066, 0.005, 8, 28), steel, ...p); ring.lookAt(...b); g.add(ring); }
  return weld(g);
}

// Carton with flaps folded back from the top edge, radians past upright: east, north, west, south.
export function carton(w, h, d, m, flaps, inner = cardIn) {
  const g = new THREE.Group(), t = 0.006;
  for (const s of [-1, 1]) g.add(box(w, h, t, m, 0, 0, (s * d) / 2), box(t, h, d, m, (s * w) / 2, 0, 0));
  g.add(box(w - 0.01, h * 0.55, d - 0.01, inner));
  flaps.forEach((f, i) => { if (f === null) return; const ew = i % 2 === 0, s = i === 0 || i === 3 ? 1 : -1, p = group(box(ew ? t : w - 0.01, (ew ? w : d) * 0.5, ew ? d - 0.01 : t, m)); p.position.set(ew ? (s * w) / 2 : 0, h, ew ? 0 : (s * d) / 2); p.rotation[ew ? 'z' : 'x'] = (ew ? -s : s) * f; g.add(p); });
  return g;
}

// The brown lacquered one, its end towards the door, and a hoard of boxes on top of it.
function brownWardrobe() {
  const g = new THREE.Group(), { x, z0, z1, h } = BROWN, w = x - A - 0.02, m = (z0 + z1) / 2, side = texMat(veneer('#3a2010', '#1a0c06', '#53301a', 1541), 0.5);
  g.add(box(w, h, z1 - z0, side, A + 0.02 + w / 2, 0, m), box(0.006, h - 0.02, 0.01, dark, x, 0, z0 + 0.01));
  const front = mesh(new THREE.PlaneGeometry(z1 - z0, h), texMat(P.lacquer(), 0.13), x + 0.002, h / 2, m, [0, Math.PI / 2, 0]); g.add(front);
  const card = texMat(T.cardboard(), 0.85), orange = mat('#e2502a', 0.5), pink = texMat(P.boxPrint('#e0417e', '#f6dfe8', 'blossom', 1543), 0.45), red = texMat(P.boxPrint('#c8202e', '#f0c8c4', '', 1545), 0.45), kraft = texMat(P.boxPrint('#a98a62', '#3a2c1c', 'Nr 41', 1547), 0.8);
  const y = h;
  // from the window end: open orange box, a little radio, pink boxes, the big one tipped over
  g.add(set(carton(0.24, 0.13, 0.2, orange, [0.9, 1.2, 0.7, 1.1], dark), 5.58, y + 0.075, 3.3, 0, 0.2), set(box(0.15, 0.07, 0.1, mat('#c8c4b8', 0.4)), 5.6, y, 3.33, 0, 0.3), box(0.07, 0.035, 0.004, black, 5.675, y + 0.02, 3.3, [0, 1.87, 0]));
  g.add(set(box(0.2, 0.1, 0.27, pink), 5.6, y + 0.05, 3.03, 0, -0.12), set(box(0.26, 0.012, 0.3, white), 5.62, y + 0.01, 3.0, 0.03, 0.2, -0.1), set(box(0.16, 0.05, 0.2, card), 5.56, y, 3.08, 0, 0.3));
  g.add(set(box(0.24, 0.13, 0.36, red), 5.42, y + 0.05, 2.78, 0, 0.06), set(box(0.26, 0.19, 0.38, pink), 5.4, y + 0.19, 2.8, 0.05, 0.14, -0.14), set(box(0.262, 0.004, 0.382, kraft), 5.375, y + 0.376, 2.8, 0.05, 0.14, -0.14));
  g.add(set(box(0.003, 0.17, 0.37, kraft), 5.545, y + 0.17, 2.79, 0.05, 0.14, -0.14), set(rbox(0.13, 0.085, 0.42, 0.004, mat('#cfcabd', 0.5)), 5.64, y + 0.02, 2.72, 0, 0.1), set(box(0.1, 0.004, 0.14, white), 5.7, y - 0.02, 2.52, 0.2, 0.4, -0.5));
  // basket at the near end, ribbon wound round its handle
  const weave = texMat(P.wicker('#b08a50', '#4a3216', 1549), 0.8, { side: THREE.DoubleSide }), bx = 5.36, bz = 2.56, by = y + 0.01;
  g.add(surface((u, v) => { const a = u * 6.283, q = 0.085 + 0.045 * v; return [bx + Math.cos(a) * q, by + v * 0.13, bz + Math.sin(a) * q]; }, 40, 6, weave, [5, 1]));
  g.add(cable(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [bx + Math.cos(a) * 0.13, by + 0.12 + Math.sin(a) * 0.22, bz]; }), 0.008, mat('#9a7238', 0.8), 30), at(crumple(0.08, 0.04, 0.08, mat('#d8cdb8', 0.9), 1551, { detail: 2 }), bx, by + 0.12, bz));
  for (const [o, c] of [[0, '#8c1f2c'], [0.025, '#b0504c']]) g.add(cable([[bx + 0.125, by + 0.16, bz], [bx + 0.15 + o, by + 0.08, bz - 0.03], [bx + 0.13, by - 0.02, bz - 0.05 - o], [bx + 0.16, by - 0.1, bz - 0.06]], 0.01, mat(c, 0.6), 16));
  // two pictures over it and a dry twig between them
  const frame = texMat(T.wood('#5a3018', '#22100a', 1553), 0.45);
  g.add(at(framed(0.34, 0.42, texMat(T.oldPhoto(1555, 26), 0.35), frame, 0.045, 0.03), A + 0.004, 2.2, 2.92, Math.PI / 2), at(framed(0.2, 0.26, texMat(T.oldPhoto(1557, 20), 0.35, { color: '#d8b878' }), frame, 0.03, 0.025), A + 0.004, 2.12, 3.62, Math.PI / 2));
  const twig = mat('#4e3a20', 0.9), r = T.rng(1559); for (let i = 0; i < 6; i++) g.add(cable([[5.3, y, 3.42], [5.3 + r() * 0.06, y + 0.2, 3.42 + (r() - 0.5) * 0.14], [5.3 + r() * 0.14, y + 0.3 + r() * 0.16, 3.42 + (r() - 0.5) * 0.34]], 0.003, twig, 8));
  g.add(at(crumple(0.1, 0.08, 0.08, mat('#c9a43a', 0.6), 1561, { detail: 2 }), 5.42, y + 0.12, 3.14));
  return weld(g);
}

// Cherry-stained wardrobe in the corner by the window, cupboards over its doors.
function cornerWardrobe() {
  const g = new THREE.Group(), { x0, x1, z, h } = CORNER, w = x1 - x0, cx = (x0 + x1) / 2, body = texMat(veneer('#521a14', '#240807', '#6c281e', 1563), 0.32), bead = mat('#44140f', 0.34), groove = mat('#180504', 0.7), f = z - 0.001;
  g.add(box(w, h, S - z - 0.01, body, cx, 0, (S + z) / 2), rbox(w + 0.03, 0.03, S - z + 0.01, 0.008, body, cx, h, (S + z) / 2));
  for (const s of [-1, 1]) for (const [y0, y1] of [[0.1, 1.36], [1.43, h - 0.03]]) {
    const c = cx + s * (w / 4), pw = w / 2 - 0.012, q = pw / 2 - 0.06, a = y0 + 0.06, b = y1 - 0.06, cut = 0.05;
    for (const e of [-1, 1]) g.add(box(0.005, y1 - y0, 0.003, groove, c + e * pw / 2, y0, f));
    g.add(box(pw, 0.005, 0.003, groove, c, y0, f), box(pw, 0.005, 0.003, groove, c, y1, f));
    // raised bead with its corners cut off
    const pts = [[-q + cut, b], [q - cut, b], [q, b - cut], [q, a + (y0 > 1 ? 0 : cut)], [q - (y0 > 1 ? 0 : cut), a], [-q + (y0 > 1 ? 0 : cut), a], [-q, a + (y0 > 1 ? 0 : cut)], [-q, b - cut]];
    for (const [k, m, t] of [[1, bead, 0.007], [0.9, groove, 0.004]]) pts.forEach(([px, py], i) => { const [nx, ny] = pts[(i + 1) % pts.length], my = (a + b) / 2, sy = 1 - ((1 - k) * q) / ((b - a) / 2); if (Math.hypot(nx - px, ny - py) > 0.002) g.add(cable([[c + px * k, my + (py - my) * sy, f - 0.002], [c + nx * k, my + (ny - my) * sy, f - 0.002]], t, m, 1)); });
    const hy = y0 > 1 ? 1.5 : 1.12; g.add(cable([[cx + s * 0.028, hy, f], [cx + s * 0.028, hy, f - 0.025], [cx + s * 0.028, hy + 0.15, f - 0.025], [cx + s * 0.028, hy + 0.15, f]], 0.005, chrome, 20));
  }
  const y = h + 0.03;
  g.add(rbox(0.24, 0.11, 0.18, 0.012, glassMat('#dfe6e8', 0.45, 0.15), 5.86, y, z + 0.16), at(crumple(0.14, 0.08, 0.1, mat('#e4dfe0', 0.45), 1565, { detail: 3 }), 5.56, y + 0.06, z + 0.16), at(crumple(0.05, 0.05, 0.05, mat('#d8437c', 0.45), 1567, { detail: 2 }), 5.5, y + 0.1, z + 0.1));
  g.add(surface((u, v) => [x1 - 0.1 + u * 0.16 + v * 0.02, y + 0.03 - Math.max(0, v - 0.3) * 0.24 - Math.max(0, u - 0.6) * 0.3, z + 0.18 - v * 0.22 + n3(u * 3, v * 3, 4) * 0.02], 14, 14, mat('#c9c4b8', 0.9, { side: THREE.DoubleSide })));
  // a cross and a crucifix above it
  const wood = mat('#2a160c', 0.5), pale = mat('#9a5c34', 0.5);
  g.add(box(0.022, 0.3, 0.014, wood, 5.72, 2.1, S - 0.01), box(0.15, 0.022, 0.014, wood, 5.72, 2.28, S - 0.01), box(0.014, 0.24, 0.012, pale, 5.5, 2.08, S - 0.01), box(0.12, 0.014, 0.012, pale, 5.5, 2.23, S - 0.01), box(0.1, 0.008, 0.01, mat('#c8a070', 0.5), 5.5, 2.238, S - 0.02), box(0.016, 0.13, 0.01, mat('#c8a070', 0.5), 5.5, 2.11, S - 0.02));
  return weld(g);
}

// Black storage crates under the window, lids white and knocked askew.
function crates() {
  const g = new THREE.Group(), lid = mat('#d9d8d4', 0.45), clip = mat('#c4c2ba', 0.5);
  const crate = (x, z, w, h, d, ry, tilt) => { const c = group(rbox(w, h, d, 0.02, black), box(w + 0.03, 0.05, 0.02, black, 0, h - 0.07, -d / 2), box(0.03, 0.07, 0.004, mat('#a9a79e', 0.6), w * 0.1, h - 0.28, -d / 2 - 0.002), box(0.02, 0.014, 0.005, black, w * 0.1, h - 0.25, -d / 2 - 0.003)); for (let i = 0; i < 5; i++) c.add(box(0.008, h - 0.14, 0.012, mat('#1e1d22', 0.5), -w / 2 + 0.06 + (i * (w - 0.12)) / 4, 0.02, -d / 2 - 0.003)); const t = group(rbox(w + 0.03, 0.028, d + 0.03, 0.008, lid), box(w + 0.04, 0.014, d + 0.04, black, 0, -0.008, 0)); for (const e of [-1, 1]) t.add(box(0.05, 0.03, 0.05, clip, e * (w / 2 - 0.1), 0.0, -d / 2 - 0.01)); set(t, 0, h + tilt[2], tilt[3] ?? 0, tilt[0], 0, tilt[1]); c.add(t); g.add(at(c, x, 0, z, ry)); };
  crate(6.1, 3.56, 0.52, 0.7, 0.4, 0.03, [0, 0.01, 0.004]); crate(6.72, 3.95, 0.56, 0.86, 0.42, -0.06, [-0.24, 0.04, 0.06, 0.03]); crate(7.3, 3.98, 0.5, 0.82, 0.42, 0.12, [-0.1, -0.1, 0.04]);
  g.add(at(heap(0.34, 0.26, 0.24, mat('#1d2c24', 0.6), 1571, { detail: 4 }), 6.72, 0.16, 3.48), at(heap(0.2, 0.2, 0.2, mat('#1a2030', 0.7), 1572, { detail: 3 }), 7.08, 0.2, 3.55), at(crumple(0.14, 0.1, 0.12, mat('#24503a', 0.4), 1573, { detail: 3 }), 6.66, 0.4, 3.52));
  return weld(g);
}

// Just inside the door on the right: a taped carton with bales of paper on it, kitchen
// rolls, an open carton, and the rags and boxes that fill the gaps.
function stores() {
  const g = new THREE.Group(), card = texMat(T.cardboard(), 0.85), wrap = texMat(P.rollWrap(), 0.35), end = texMat(P.rollEnd(), 0.85), purple = texMat(P.purplePack(), 0.16), film = glassMat('#dfe6e6', 0.5, 0.16), tape = mat('#5c5f62', 0.35), navy = mat('#1e2436', 0.9), rag = mat('#33353a', 0.9);
  g.add(box(0.56, 0.66, 0.72, dark, 5.45, 0, 0.84), box(0.56, 0.5, 1.06, dark, 5.82, 0, 1.78));
  // rags and cloths right over those
  for (const [x, y, z, a, b, c, m, s] of [[5.74, 0.62, 1.5, 0.24, 0.15, 0.3, rag, 1], [5.98, 0.58, 1.78, 0.2, 0.17, 0.26, navy, 2], [5.72, 0.64, 1.86, 0.22, 0.14, 0.22, mat('#54585a', 0.9), 3], [6.04, 0.52, 2.16, 0.18, 0.16, 0.2, rag, 4], [5.94, 0.6, 1.34, 0.18, 0.1, 0.16, mat('#8d8f90', 0.9), 5]]) g.add(at(heap(a, b, c, m, 1591 + s, { detail: 4, wrinkle: 0.32, freq: 2 }), x, y, z, s));
  const taped = group(box(0.34, 0.32, 0.56, card), box(0.345, 0.325, 0.07, tape, 0, -0.001, 0.05), box(0.004, 0.05, 0.05, mat('#cf2a26', 0.4), 0.172, 0.2, 0.22), box(0.005, 0.02, 0.02, white, 0.173, 0.215, 0.22)); g.add(set(taped, 5.5, 0.69, 0.84, 0.16, 0.34, 0.05));
  g.add(at(crumple(0.1, 0.14, 0.1, film, 1581, { detail: 4, faces: 14, rough: 0.04 }), 5.78, 0.84, 1.14), at(crumple(0.09, 0.07, 0.08, mat('#8a7a68', 0.5), 1582, { detail: 3 }), 5.74, 0.98, 1.1));
  g.add(set(pillow(0.54, 0.36, 0.22, purple, 4), 5.52, 1.2, 0.84, -1.0, 1.24, 0.12), set(pillow(0.46, 0.32, 0.18, purple, 9), 5.66, 1.06, 0.66, -0.5, 1.3, -0.5));
  // kitchen roll and a pair of small ones lying with their ends to the door
  const roll = (r, l, x, y, z, ry, tilt) => { const q = new THREE.Group(), side = cyl(r, r, l, wrap, 0, -l / 2, 0, 30, true); q.add(side, mesh(new THREE.CircleGeometry(r, 30), end, 0, l / 2, 0, [-Math.PI / 2, 0, 0])); q.rotation.set(-Math.PI / 2 + tilt, 0, 0); const o = group(q); g.add(at(o, x, y, z, ry)); };
  roll(0.085, 0.3, 5.98, 0.94, 1.5, -0.12, 0.28); roll(0.06, 0.24, 5.88, 0.82, 1.28, -0.2, 0.2); roll(0.06, 0.24, 6.0, 0.81, 1.27, -0.2, 0.2);
  g.add(at(crumple(0.13, 0.07, 0.1, mat('#e4e2de', 0.6), 1583, { detail: 4, faces: 12, rough: 0.05 }), 5.86, 0.99, 1.64), at(crumple(0.16, 0.05, 0.1, black, 1584, { detail: 3 }), 5.98, 1.06, 1.84));
  for (let i = 0; i < 5; i++) g.add(set(box(0.018, 0.004, 0.2, white), 5.9 + i * 0.04, 1.1 + Math.sin(i) * 0.006, 1.82, 0.1, 0.3, 0.1));
  g.add(set(carton(0.42, 0.3, 0.34, card, [1.5, 0.35, 0.8, 0.6]), 5.82, 0.74, 2.16, 0, 0.5), at(crumple(0.1, 0.06, 0.09, mat('#e9e6e0', 0.5), 1585, { detail: 3 }), 5.84, 1.02, 2.16));
  // in front of and under all that
  g.add(at(heap(0.26, 0.24, 0.32, rag, 1586, { detail: 4 }), 6.04, 0.34, 1.42), at(heap(0.2, 0.26, 0.3, navy, 1587, { detail: 4 }), 6.1, 0.3, 1.95), at(heap(0.13, 0.07, 0.11, mat('#c21f22', 0.85), 1588, { detail: 3 }), 6.04, 0.64, 1.12), at(heap(0.13, 0.06, 0.1, mat('#3f7c7c', 0.85), 1589, { detail: 3 }), 6.16, 0.56, 1.22), set(box(0.24, 0.05, 0.19, white), 5.96, 0.7, 1.2, 0.1, 0.4, 0.1), at(heap(0.14, 0.1, 0.14, black, 1590, { detail: 3 }), 6.06, 0.62, 1.3));
  const low = group(box(0.3, 0.24, 0.26, card), box(0.305, 0.01, 0.06, mat('#b88a50', 0.5), 0, 0.24, 0)); g.add(set(low, 5.86, 0.44, 0.94, 0.1, 0.5, -0.1), cable([[5.9, 0.7, 0.9], [5.96, 0.72, 0.86], [5.94, 0.69, 0.82], [6.0, 0.67, 0.84]], 0.004, white, 14), box(0.3, 0.44, 0.34, dark, 5.8, 0, 0.98));
  return weld(g);
}

export const buildUnusedWest = () => group(stove(), brownWardrobe(), cornerWardrobe(), crates(), stores());
