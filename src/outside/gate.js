// The gate to the street: two leaves for cars and a small gate beside them, as measured from
// the recording of it. Bars stand 12.2 cm apart, going by the 20 by 10 cm pavers behind them.
import * as THREE from 'three';
import * as T from '../room/textures.js';
import { box, mat, texMat, mesh } from '../room/shapes.js';
import { Batch } from './kit.js';
import * as P from './paint.js';

export const GATE = 14.1;
const GREEN = '#0c795a', BAR = '#076a4b', RUST = '#5b3a2c', Z = GATE;
// The thin rods are 8 mm in truth: at 240 lines that is too little to be seen of them.
const ROD = 0.0056;
// Heights above the ground.
const H = { sheet: 0.055, foot: 0.436, rail: 1.541, tip: 1.734, ring: 1.336, low: 1.075, high: 1.133 };
// The posts, from the small gate's far one to the one by the neighbours' fence: middle, width, height.
export const POSTS = [{ x: 12.55, w: 0.12, h: 1.89 }, { x: 13.64, w: 0.14, h: 1.535 }, { x: 17.07, w: 0.14, h: 1.535 }];
// The neighbours' board fence runs up to the last post: this is where its boards are.
export const FENCE = POSTS[2].x + 0.12;
const GAP = 0.036; // between a leaf and the post it hangs on
const edge = (i, side) => POSTS[i].x + (side * POSTS[i].w) / 2;

// The bent rod between two bars, the first at 0 and the next at 1: curled beside the one,
// over to the other, straight back down to the first, under, and curled up again.
const CURL = [[0.2, 0.812], [0.11, 0.832], [0.085, 0.862], [0.17, 0.897], [0.5, 0.913], [0.83, 0.897], [0.915, 0.862], [0.86, 0.815], [0.5, 0.737], [0.14, 0.66], [0.085, 0.618], [0.17, 0.587], [0.5, 0.574], [0.83, 0.587], [0.915, 0.618], [0.89, 0.64], [0.8, 0.655]];
const SCROLL = new THREE.CatmullRomCurve3(CURL.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'catmullrom', 0.5).getPoints(30);

// Flat arrowhead on top of a bar.
function tip(b, x, z) {
  const V = (q, y, s) => new THREE.Vector3(x + q, y, z + s * 0.0025), y = H.tip;
  b.tint.set(GREEN);
  for (const s of [1, -1]) { const n = new THREE.Vector3(0, 0, s), f = (...c) => b.face(...(s > 0 ? c : c.reverse()), n, 0, 0); f(V(-0.006, y - 0.05, s), V(0.006, y - 0.05, s), V(0.014, y - 0.02, s), V(-0.014, y - 0.02, s)); f(V(-0.014, y - 0.02, s), V(0.014, y - 0.02, s), V(0, y, s), V(0, y, s)); }
}

const spike = (b, rods, x, y0, z = Z) => { rods.rod([x, y0, z], [x, H.tip - 0.045, z], 0.008, 0.008, BAR, 7); tip(b, x, z); };

// A leaf hung at x = hinge, `to` the one side (1) or the other (-1).
function leaf(b, rods, hinge, to, n, step, width) {
  const X = (d) => hinge + to * d, mid = X(width / 2), bar = (i) => X(0.075 + i * step);
  // frame of angle iron, its flat side to the street, and the sheet across the foot
  b.box(width, 0.043, 0.005, GREEN, mid, H.rail - 0.043, Z + 0.013).box(width, 0.005, 0.038, GREEN, mid, H.rail - 0.005, Z - 0.004);
  b.box(width, 0.005, 0.04, GREEN, mid, H.foot - 0.005, Z - 0.004);
  for (const d of [0.025, width - 0.022]) b.box(0.046, H.rail - H.sheet - 0.005, 0.005, GREEN, X(d), H.sheet, Z + 0.013);
  for (const d of [0.0025, width - 0.0025]) b.box(0.005, H.rail - H.sheet - 0.005, 0.036, GREEN, X(d), H.sheet, Z - 0.004);
  for (let i = 0; i < n; i++) spike(b, rods, bar(i), H.foot);
  for (let i = 0; i < n - 1; i++) {
    const a = bar(i), c = bar(i + 1), m = (a + c) / 2, r = step / 2 - 0.012, low = i % 2 ? H.high : H.low, high = i % 2 ? H.low : H.high;
    b.tube(Array.from({ length: 19 }, (_, k) => { const q = (k / 18) * Math.PI * 2; return [m + Math.cos(q) * r, H.ring + Math.sin(q) * r, Z, ROD]; }), BAR, 5);
    b.rod([a, low, Z], [c, high, Z], ROD, ROD, BAR, 5);
    const from = i % 2 ? c : a, on = i % 2 ? a - c : c - a;
    b.tube(SCROLL.map((p) => [from + p.x * on, p.y, Z, ROD]), BAR, 5);
    for (const [x, y] of [[c, high], [a, H.ring], [c, H.ring], [i % 2 ? a : c, 0.858], [i % 2 ? c : a, 0.622]]) b.box(0.02, 0.016, 0.014, BAR, x, y - 0.008, Z); // welds
  }
}

// Plates of the hinges between a post and the leaf hung on it.
const hinges = (b, x) => { for (const [y, h] of [[1.208, 0.134], [0.226, 0.268]]) { b.box(0.064, h, 0.006, GREEN, x, y, Z - 0.03).rod([x, y + 0.01, Z - 0.038], [x, y + h - 0.01, Z - 0.038], 0.008, 0.008, '#3d5c4d', 7); for (const q of [0.03, h - 0.03]) b.rod([x - 0.012, y + q, Z - 0.034], [x - 0.012, y + q, Z - 0.043], 0.006, 0.006, '#a9aaa0', 6); } };

const cut = (map, roughness) => new THREE.MeshStandardMaterial({ map, alphaTest: 0.3, transparent: false, side: THREE.DoubleSide, roughness });

export function gate() {
  const g = new THREE.Group(), b = new Batch(), rods = new Batch(), r = T.rng(1101), flaking = texMat(P.flaking('#0e614a'), 0.55), sheet = texMat(P.footSheet(GREEN), 0.5);
  for (const { x, w, h } of POSTS) { g.add(box(w, h, 0.065, flaking, x, 0, Z + 0.005)); b.box(w + 0.05, 0.05, 0.16, '#8f8a7f', x, -0.02, Z); }
  for (const x of [POSTS[1].x - 0.06, POSTS[1].x + 0.06, POSTS[2].x]) spike(b, rods, x, 1.5, Z + 0.045);

  const WIDE = (edge(2, -1) - edge(1, 1) - 2 * GAP - 0.008) / 2, SMALL = edge(1, -1) - edge(0, 1) - GAP - 0.021, seam = (edge(1, 1) + edge(2, -1)) / 2;
  leaf(b, rods, edge(1, 1) + GAP, 1, 13, 0.122, WIDE); leaf(b, rods, edge(2, -1) - GAP, -1, 13, 0.122, WIDE); leaf(b, rods, edge(0, 1) + GAP, 1, 8, 0.109, SMALL);
  hinges(b, edge(1, 1) + GAP / 2); hinges(b, edge(2, -1) - GAP / 2); hinges(b, edge(0, 1) + GAP / 2);
  for (const [x, w] of [[edge(1, 1) + GAP + WIDE / 2, WIDE], [edge(2, -1) - GAP - WIDE / 2, WIDE], [edge(0, 1) + GAP + SMALL / 2, SMALL]]) g.add(box(w - 0.004, H.foot - 0.005 - H.sheet, 0.004, sheet, x, H.sheet, Z + 0.008));

  // where the two leaves meet: a plate on each, the bolt across them, hasp and padlock
  const plate = (x0, x1, y0, y1, color) => { const c = 0.022, V = (x, y) => new THREE.Vector3(x, y, Z - 0.026), n = new THREE.Vector3(0, 0, -1); b.tint.set(color); b.face(V(x1, y0), V(x0, y0), V(x0, y1 - c), V(x1, y1 - c), n, 0, 0); b.face(V(x1, y1 - c), V(x0, y1 - c), V(x0 + c, y1), V(x1 - c, y1), n, 0, 0); b.box(x1 - x0, y1 - y0 - c, 0.003, RUST, (x0 + x1) / 2, y0, Z - 0.023); };
  plate(seam + 0.012, seam + 0.188, 0.854, 1.06, GREEN); plate(seam - 0.17, seam - 0.008, 0.872, 1.076, GREEN);
  b.rod([seam + 0.115, 1.03, Z - 0.04], [seam - 0.172, 1.04, Z - 0.04], 0.0085, 0.0085, '#4f6a58', 8).rod([seam + 0.12, 1.03, Z - 0.04], [seam + 0.035, 1.033, Z - 0.04], 0.016, 0.016, GREEN, 9).rod([seam - 0.03, 1.035, Z - 0.04], [seam - 0.05, 1.036, Z - 0.04], 0.013, 0.013, RUST, 8).rod([seam - 0.148, 1.039, Z - 0.04], [seam - 0.172, 1.04, Z - 0.04], 0.012, 0.012, RUST, 8);
  b.box(0.022, 0.13, 0.006, '#2f6b55', seam - 0.075, 0.9, Z - 0.032).box(0.008, 0.16, 0.004, RUST, seam - 0.164, 0.876, Z - 0.03);
  b.box(0.07, 0.045, 0.018, '#6b5a50', seam - 0.084, 0.86, Z - 0.046).box(0.046, 0.011, 0.004, '#d9d6cb', seam - 0.078, 0.861, Z - 0.057).tube([[-0.105, 0.9], [-0.105, 0.922], [-0.09, 0.934], [-0.075, 0.922], [-0.075, 0.9]].map(([x, y]) => [seam + x, y, Z - 0.046, 0.0035]), '#9c9a90', 6);
  // drop bolt into the ground, and a little white plate on the street side
  b.rod([seam - 0.016, 0.01, Z - 0.03], [seam - 0.016, 0.39, Z - 0.03], 0.007, 0.007, RUST, 7).tube([[-0.016, 0.352], [-0.05, 0.345], [-0.09, 0.36], [-0.128, 0.372]].map(([x, y]) => [seam + x, y, Z - 0.034, 0.0065]), RUST, 7);
  g.add(box(0.128, 0.2, 0.003, texMat(P.plateLines(), 0.5), seam - 0.06 - 5.5 * 0.122, 1.17, Z + 0.022));

  // the small gate: brown plate under its rail, lock and handle, seams in the sheet
  const free = edge(1, -1) - 0.021, lid = free - SMALL / 2;
  b.box(0.33, 0.4, 0.003, '#4c3630', free - 0.055 - 0.165, 1.09, Z - 0.024);
  b.box(0.075, 0.23, 0.042, GREEN, free - 0.042, 0.87, Z - 0.002).box(0.03, 0.16, 0.003, '#8d8b80', free - 0.034, 0.91, Z - 0.0245);
  for (const s of [-1, 1]) b.rod([free - 0.034, 1.04, Z - 0.002 + s * 0.02], [free - 0.034, 1.04, Z - 0.002 + s * 0.058], 0.008, 0.008, '#b4b0a4', 7).rod([free - 0.03, 1.04, Z - 0.002 + s * 0.055], [free - 0.15, 1.034, Z - 0.002 + s * 0.055], 0.008, 0.0065, '#b4b0a4', 7);
  b.box(SMALL - 0.06, 0.003, 0.002, '#0d4a39', lid, 0.392, Z + 0.005).box(SMALL - 0.03, 0.005, 0.003, RUST, lid, 0.118, Z + 0.005).box(SMALL - 0.03, 0.003, 0.003, '#7b5a3d', lid, 0.1, Z + 0.005);

  // a course of bricks under the leaves, red pavers outside up to the kerb, old concrete within
  for (let x = edge(1, 1) + 0.01; x < edge(2, -1) - 0.03; x += 0.206) b.box(Math.min(0.2, edge(2, -1) - x), 0.035, 0.1, ['#9c5f50', '#a86b5a', '#8f5547', '#a4705f'][(r() * 4) | 0], x + Math.min(0.2, edge(2, -1) - x) / 2, -0.005 + r() * 0.004, Z - 0.05);
  const flat = (w, d, x, y, z, m, ru = 1, rv = 1) => { const o = mesh(new THREE.PlaneGeometry(w, d), m, x, y, z, [-Math.PI / 2, 0, 0]), uv = o.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * ru, uv.getY(i) * rv); o.userData.noShadow = true; g.add(o); };
  flat(5.5, 1.42, 15.0, 0.014, Z + 0.71, texMat(P.pavers(), 0.85), 5.5 / 1.6, 1.42 / 0.8);
  b.box(5.5, 0.03, 0.11, '#a9a59b', 15.0, -0.008, Z + 1.475);
  flat(4.62, 1.0, 14.82, 0.012, Z - 0.52, cut(P.oldConcrete(), 0.9));

  // the corner with the board fence: netting wired to an angle iron taller than the gate's post
  const net = mesh(new THREE.PlaneGeometry(0.62, 1.72), cut(P.wire('#969b99', 2.8), 0.6), FENCE - 0.028, 1.06, Z - 0.32, [0, -Math.PI / 2, 0]), uv = net.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.24, uv.getY(i) * 3.44);
  net.userData.noShadow = true; g.add(net);
  const iron = FENCE - 0.027, outer = edge(2, 1);
  b.box(0.045, 1.96, 0.005, '#0e614a', iron, 0, Z - 0.006).box(0.005, 1.96, 0.045, '#0e614a', iron + 0.02, 0, Z - 0.026);
  for (const y of [0.34, 0.78, 1.2, 1.5, 1.78]) b.box(0.056, 0.004, 0.06, '#4a524c', iron, y, Z - 0.026);
  for (const y of [1.335, 1.5]) b.rod([outer - 0.022, y, Z - 0.026], [outer - 0.022, y, Z - 0.038], 0.011, 0.011, '#8f958c', 7);
  b.box(0.24, 0.25, 0.62, '#8d897c', FENCE - 0.01, 0, Z - 0.28);

  g.add(b.build(mat('#ffffff', 0.45)), rods.build(texMat(P.ribbed(), 0.5)));
  return g;
}
