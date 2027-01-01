// The yard north and east of the house, laid out from the recording: pallets and timber in
// the sun, washing on the lines, the outbuilding with its lean-to full of rubbish, the
// truck behind its row of posts. Everything stands on y = 0.
import * as THREE from 'three';
import * as T from '../room/textures.js';
import { bucket } from '../room/kitchenCorner.js';
import { box, cyl, cable, crumple, heap, mat, texMat, mesh, group, at, surface, n3 } from '../room/shapes.js';
import { Batch, cards } from './kit.js';
import { FENCE, GATE } from './gate.js';
import { buildTruck } from './truck.js';
import * as P from './paint.js';
import { bare, brush, grass, ivy, saplings, tree, tufts, yew } from './plants.js';
import { crown, fallen, sward } from './season.js';

export const SHED = { x0: 12.5, x1: 16.3, z0: -21, z1: -13.2 };
const small = { detail: 3 };
const both = (color, rough = 0.85) => mat(color, rough, { side: THREE.DoubleSide });
const timber = () => texMat(T.wood('#ffffff', '#8f857a', 851), 0.8);
const leaf = (map, color = '#ffffff') => new THREE.MeshStandardMaterial({ map, color, roughness: 1, alphaTest: 0.45, side: THREE.DoubleSide });

function pallet(b, color, seed) {
  const r = T.rng(seed), c = new THREE.Color(), tone = () => c.set(color).multiplyScalar(0.72 + r() * 0.45).getStyle();
  for (let i = 0; i < 5; i++) { const z = -0.345 + i * 0.1725; if (r() > 0.06) b.bar([-0.6, 0.133, z], [0.6, 0.133, z], i % 2 ? 0.1 : 0.14, 0.022, tone()); }
  for (const x of [-0.53, 0, 0.53]) { b.bar([x, 0.111, -0.4], [x, 0.111, 0.4], 0.145, 0.022, tone()); for (const z of [-0.35, 0, 0.35]) b.box(0.145, 0.078, 0.1, tone(), x, 0.022, z); }
  for (const z of [-0.35, 0, 0.35]) b.bar([-0.6, 0.011, z], [0.6, 0.011, z], 0.1, 0.022, tone());
}

// Planks and battens thrown in a heap.
function lumber(b, seed, x, z, rx, h, rz, n, along, spread, colors = ['#b99d7c', '#8c7560', '#cdb796', '#6d5a49', '#a58a70'], east = Infinity) {
  const r = T.rng(seed);
  for (let i = 0; i < n; i++) {
    const q = Math.sqrt(r()), a = r() * 6.28, mid = x + Math.cos(a) * q * rx, pz = z + Math.sin(a) * q * rz, py = 0.03 + r() * h * (1 - q * q * 0.8), t = along + (r() - 0.5) * spread, l = 0.5 + r() * 0.95, s = (r() - 0.5) * 0.3, px = Math.min(mid, east - Math.abs(Math.cos(t)) * l);
    b.bar([px - Math.cos(t) * l, Math.max(0.02, py - s * l), pz - Math.sin(t) * l], [px + Math.cos(t) * l, Math.max(0.02, py + s * l), pz + Math.sin(t) * l], 0.05 + r() * 0.13, 0.02 + r() * 0.03, colors[(r() * colors.length) | 0], (r() - 0.5) * 0.8);
  }
}

function ground() {
  const [x0, x1, z0, z1] = P.LAND, w = x1 - x0, d = z1 - z0, detail = P.grit(), g = new THREE.PlaneGeometry(w, d);
  detail.repeat.set(w / 2.6, d / 2.6);
  const m = texMat(P.groundTint(), 0.95, { bumpMap: detail, bumpScale: 2.5 });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= texture2D(bumpMap, vBumpMapUv).rgb * 2.0;'); };
  const near = at(mesh(g, m), (x0 + x1) / 2, 0, (z0 + z1) / 2), far = mesh(new THREE.RingGeometry(1, 110, 48), mat('#7f7860', 1), 9, -0.03, -4);
  near.userData.dress = (season) => { m.map.userData.paint(season); far.material.color.set(sward(season)('#7f7860')); };
  for (const o of [near, far]) o.rotation.x = -Math.PI / 2;
  const lid = cyl(0.46, 0.46, 0.03, mat('#5b5450', 0.8), 10.9, 0, -13.6, 40), rim = mesh(new THREE.TorusGeometry(0.5, 0.025, 8, 40), mat('#4a4541', 0.9), 10.9, 0.01, -13.6, [Math.PI / 2, 0, 0]);
  return group(near, far, lid, rim);
}

// Pallets, timber and brushwood in the sun beyond the path.
function timberYard() {
  const b = new Batch(), sticks = new Batch(), blue = '#2f7fc4', plain = '#c9a066';
  lumber(b, 861, 8.5, -13.1, 0.9, 0.7, 0.8, 60, 0.3, 1.2);
  b.place([8.3, 0.68, -13.0], [0.05, 0.15, 0.03], () => pallet(b, '#d9c7a4', 862)).place([8.35, 0.84, -13.1], [0.02, 0.32, -0.04], () => pallet(b, '#cbb48d', 863));
  // blue ones propped against that, a plain one leaning beside them
  b.place([8.05, 0.42, -12.3], [0.95, 0.1, 0.02], () => pallet(b, blue, 864)).place([8.9, 0.4, -12.2], [1.0, 0.35, 0.05], () => pallet(b, '#2a74ba', 865)).place([8.25, 0.3, -12.05], [1.15, 0.0, -0.05], () => pallet(b, '#3a8bd0', 866));
  b.place([9.72, 0.44, -12.45], [0.95, 0.95, 0.06], () => pallet(b, plain, 867)).place([9.95, 0.4, -12.5], [1.05, 1.05, 0.0], () => pallet(b, '#a9804c', 868));
  b.bar([10.25, 0.05, -12.0], [9.6, 0.06, -11.3], 0.1, 0.05, '#6b543d').bar([10.4, 0.05, -12.5], [9.7, 0.09, -11.4], 0.06, 0.04, '#8b6d4b').bar([6.6, 0.32, -11.9], [9.0, 0.05, -11.1], 0.16, 0.03, '#e0c794').bar([6.9, 0.1, -12.3], [8.6, 0.05, -11.2], 0.12, 0.03, '#cdb184');
  lumber(b, 869, 8.6, -11.5, 1.2, 0.16, 0.35, 34, 0.25, 0.7);
  // a sheet, long boards and more heaps towards the bottom of the garden
  b.place([7.9, 0.72, -14.6], [0.12, 0.2, 0.05], () => b.box(0.8, 0.02, 1.5, '#e8eae6', 0, 0, 0));
  lumber(b, 870, 6.2, -14.7, 1.7, 0.8, 0.9, 130, 0.1, 0.7, ['#cbb79b', '#a5917a', '#8f7a64', '#e0d2ba', '#75624f']);
  lumber(b, 871, 3.2, -16.6, 1.8, 0.7, 1.0, 110, -0.2, 0.9, ['#b9a68c', '#97846f', '#d5c7af', '#6e5c4a']);
  lumber(b, 872, 7.8, -18.6, 1.6, 0.9, 0.8, 90, 0.4, 0.8, ['#a5917a', '#87725d', '#c5b59b', '#67564a']);
  lumber(b, 873, 0.2, -13.4, 1.4, 0.5, 0.9, 60, 0.6, 1.4);
  brush(sticks, 874, 7.4, -20.6, 2.6, 2.0, 1.3, 520); brush(sticks, 875, 9.7, -17.8, 0.9, 0.9, 1.1, 170); brush(sticks, 876, 4.4, -12.9, 1.2, 0.35, 0.7, 120, ['#6d5b48', '#8d775e', '#4f4234']);
  saplings(sticks, 877, [5, 11.6, -23, -19], 46, 3.2); saplings(sticks, 878, [-3, 6, -22, -12.5], 60, 1.6); saplings(sticks, 879, [9.2, 10.4, -19, -14.6], 26, 1.3, '#6d5b48');
  // posts for the lines
  for (const [x, z, h] of [[8.75, -17.2, 1.95], [7.75, -14.5, 1.75], [2.4, -12.7, 1.75], [10.9, -19.6, 2.3]]) sticks.rod([x, 0, z], [x + 0.04, h, z], 0.035, 0.028, '#8d7a63', 7);
  return group(b.build(timber()), bare(sticks, mat('#ffffff', 0.9)));
}

function washing() {
  const g = new THREE.Group(), line = mat('#e4e6e4', 0.6), sag = (a, b, d, r = 0.005) => cable([a, a.map((v, i) => (v + b[i]) / 2 - (i === 1 ? d : 0)), b], r, line, 20);
  g.add(sag([12.5, 2.5, -14.2], [8.77, 1.93, -17.2], 0.1), sag([12.5, 2.62, -14.0], [8.77, 1.86, -17.2], 0.12), sag([2.4, 1.72, -12.7], [7.77, 1.72, -14.5], 0.1));
  // blanket thrown over the first by its corners, its red hem running down to a point
  const a = [11.35, 2.27, -15.13], c = [9.75, 2.0, -16.42];
  g.add(surface((u, v) => {
    const k = 1 - Math.abs(u * 2 - 1) ** 1.3, drop = v * (0.2 + k * 1.05), fold = Math.sin(u * 15 + v * 3) * 0.05 * (0.3 + v);
    return [a[0] + (c[0] - a[0]) * (u * 0.94 + 0.03 + (0.5 - u) * v * 0.3) - fold * 0.6, a[1] + (c[1] - a[1]) * u - 0.05 * k - drop, a[2] + (c[2] - a[2]) * (u * 0.94 + 0.03 + (0.5 - u) * v * 0.3) + fold * 0.8];
  }, 50, 30, texMat(P.blanket(), 0.95, { side: THREE.DoubleSide }), [1, -1]));
  // shirts by the hem, sleeves dangling; trousers by the waist
  const strip = (m, x0, w0, x1, w1, y0, y1, k) => surface((u, v) => [x0 + (x1 - x0) * v + (u - 0.5) * (w0 + (w1 - w0) * v), y0 + (y1 - y0) * v, Math.sin(u * 9 + k + v * 2) * 0.025 * (0.3 + v) + n3(u * 2, v * 3, k) * 0.03], 14, 14, m);
  const peg = (t, kind, w, h, color, k) => {
    const m = both(color, 0.9), o = kind === 'shirt'
      ? group(strip(m, 0, w, 0, w * 0.96, 0, -h, k), strip(m, -w * 0.46, w * 0.12, -w * 0.72, w * 0.3, -h * 0.35, -h * 0.98, k + 1), strip(m, w * 0.46, w * 0.12, w * 0.7, w * 0.3, -h * 0.35, -h * 0.98, k + 2))
      : group(strip(m, 0, w, 0, w * 1.08, 0, -h * 0.3, k), strip(m, -w * 0.28, w * 0.54, -w * 0.32, w * 0.4, -h * 0.28, -h, k + 1), strip(m, w * 0.28, w * 0.54, w * 0.36, w * 0.4, -h * 0.28, -h * 0.97, k + 2));
    g.add(at(o, 2.4 + 5.37 * t, 1.72 - 0.1 * Math.sin(t * 3.14), -12.7 - 1.8 * t, 0.324));
  };
  peg(0.2, 'shirt', 0.52, 0.72, '#dfe6f6', 1); peg(0.33, 'trousers', 0.36, 0.7, '#7d6a63', 2); peg(0.45, 'shirt', 0.3, 0.4, '#c9281f', 3); peg(0.58, 'shirt', 0.48, 0.6, '#d2241c', 4); peg(0.69, 'trousers', 0.36, 0.72, '#6e2a26', 5); peg(0.81, 'shirt', 0.5, 0.66, '#1f93a0', 6); peg(0.93, 'trousers', 0.4, 0.8, '#1b7c94', 7);
  return g;
}

// Whitewashed outbuilding with a window to the west, its lean-to and what is under it.
function shed() {
  const g = new THREE.Group(), { x0, x1, z0, z1 } = SHED, w = x1 - x0, d = z1 - z0, b = new Batch(), H = 2.9, white = mat('#e9e9e4', 0.6);
  const wall = (len, h, map, x, z, ry) => { const m = mesh(new THREE.PlaneGeometry(len, h), texMat(map, 0.95), x, h / 2, z, [0, ry, 0]), uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (len / 5), uv.getY(i)); return m; };
  const grey = P.plaster('#c6c6c6', '#8d8c8c', 891), ochre = P.plaster('#c7ab7d', '#8d734c', 892);
  g.add(wall(d, H, grey, x0, (z0 + z1) / 2, -Math.PI / 2), wall(w, H, ochre, (x0 + x1) / 2, z1, 0), wall(w, H, grey, (x0 + x1) / 2, z0, Math.PI), wall(d, H, grey, x1, (z0 + z1) / 2, Math.PI / 2));
  const roof = texMat(P.roofing(), 0.9), top = box(w + 0.5, 0.1, d + 0.5, roof, (x0 + x1) / 2, H, (z0 + z1) / 2, [0, 0, 0]);
  top.rotation.z = -0.05; g.add(top, box(0.05, 0.16, d + 0.5, mat('#4a423c', 0.8), x0 - 0.25, H + 0.04, (z0 + z1) / 2));
  const window_ = (x, z, ry, ww, hh, y) => { const o = new THREE.Group(); o.add(box(ww, hh, 0.02, texMat(P.streetGlass(893 + x), 0.1), 0, y, 0.01)); for (const s of [-1, 0, 1]) o.add(box(0.06, hh + 0.1, 0.05, white, s * ww / 2, y - 0.05, 0.03)); for (const k of [0, 0.62, 1]) o.add(box(ww + 0.06, 0.055, 0.05, white, 0, y + k * hh - 0.03, 0.03)); g.add(at(o, x, 0, z, ry)); };
  window_(x0, -17.6, -Math.PI / 2, 0.62, 0.85, 1.35); window_(15.35, z1, 0, 0.95, 1.2, 1.05);
  g.add(box(0.85, 1.95, 0.04, mat('#4c3a2c', 0.8), 13.2, 0, z1 + 0.02), box(FENCE - 15.09, 0.5, 0.16, texMat(P.plaster('#f2f2ee', '#c7c6c2', 894), 0.9), (FENCE + 15.01) / 2, 0.55, z1 + 0.45));
  // lean-to: posts, plates, rafters, sheet iron
  const old = '#6d5c4d';
  for (const x of [12.65, 14.5, 16.4]) b.rod([x, 0, -11.15], [x, 2.35, -11.15], 0.07, 0.06, old, 9);
  b.bar([12.3, 2.4, -11.15], [16.7, 2.4, -11.15], 0.1, 0.12, old).bar([12.4, 1.05, -11.15], [14.6, 1.05, -11.15], 0.09, 0.05, old);
  for (let x = 12.4; x < 16.7; x += 0.78) b.bar([x, 2.46, -10.8], [x, 2.84, z1], 0.06, 0.1, '#54463a');
  const sheet = at(mesh(new THREE.PlaneGeometry(4.7, 2.6), texMat(P.ribs('#8a8178', '#6e665f', '#3f3a36', 895), 0.7, { side: THREE.DoubleSide })), 14.5, 2.72, -11.95), uv = sheet.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 9);
  sheet.rotation.x = -Math.PI / 2 + 0.155; g.add(sheet);
  // bench along the wall with tubs on it, and the west side's chairs, buckets and white sacks
  b.bar([12.7, 0.78, -12.85], [14.9, 0.78, -12.85], 0.42, 0.04, '#7a6853'); for (const x of [12.8, 14.8]) b.box(0.05, 0.76, 0.36, old, x, 0, -12.85);
  b.place([12.15, 0, -16.6], [0, 0.4, 0], () => { for (const [x, z] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) b.bar([x, 0, z], [x, x > 0 ? 0.88 : 0.44, z], 0.035, 0.035, '#5b2f22'); b.box(0.42, 0.04, 0.42, '#7d3a28', 0, 0.44, 0).bar([0.18, 0.8, -0.18], [0.18, 0.8, 0.18], 0.03, 0.14, '#7d3a28'); });
  b.box(0.6, 1.5, 0.9, '#2f231d', 12.15, 0, -18.7).box(0.42, 0.6, 0.5, '#6a3426', 12.2, 0, -17.5);
  g.add(b.build(timber()));
  const film = mat('#e4e8ee', 0.4), pail = (x, y, z, r, h, c) => g.add(at(bucket(r, h, both(c, 0.45)), x, y, z));
  pail(12.1, 0.48, -16.6, 0.12, 0.24, '#8d8f90'); pail(11.85, 0, -16.0, 0.13, 0.25, '#dfe3e2'); pail(12.2, 0, -15.6, 0.14, 0.27, '#9da3a4'); pail(13.0, 0.82, -12.85, 0.17, 0.26, '#e8ebec'); pail(13.42, 0.82, -12.8, 0.12, 0.2, '#e2e5e4'); pail(13.75, 0.82, -12.88, 0.11, 0.2, '#4a69b8'); pail(14.15, 0.82, -12.8, 0.13, 0.22, '#a3271f'); pail(14.6, 0.82, -12.85, 0.14, 0.2, '#3b4e92');
  for (const [x, z, s, k] of [[12.1, -15.05, 0.26, 901], [11.95, -14.6, 0.23, 902], [12.2, -14.35, 0.2, 903], [11.75, -15.0, 0.17, 904]]) g.add(at(crumple(s, s * 0.8, s, film, k, small), x, s * 0.5, z, k));
  return g;
}

// The heap under the lean-to.
function rubbish() {
  const g = new THREE.Group(), r = T.rng(911), put = (o, x, y, z, a = r() * 6) => g.add(at(o, x, y, z, a)), bag = (s, c, k, x, y, z, rough = 0.35) => put(crumple(s, s * 0.75, s * 0.9, mat(c, rough), k, small), x, y, z);
  put(heap(1.05, 0.55, 0.72, mat('#4a4038', 0.95), 912, { detail: 4 }), 13.75, 0.3, -11.85, 0);
  const wicker = texMat(T.wood('#a3894f', '#4f3d1d', 913), 0.8, { side: THREE.DoubleSide });
  put(at(bucket(0.33, 0.36, wicker, { lugs: false }), 0, 0, 0), 13.3, 0, -11.05); put(bucket(0.24, 0.42, both('#5fa65b', 0.4)), 12.98, 0.2, -11.75); put(bucket(0.21, 0.26, both('#6fb6b2', 0.4)), 13.5, 0.72, -12.2); put(bucket(0.2, 0.3, both('#eceff0', 0.4)), 13.75, 0.74, -11.95); put(bucket(0.2, 0.28, both('#3a3fc0', 0.4)), 13.45, 0, -10.85); put(bucket(0.17, 0.3, both('#7c2a22', 0.4)), 14.3, 0.7, -12.35);
  for (const [s, c, k, x, y, z] of [[0.3, '#d8dce2', 914, 14.15, 0.55, -11.35], [0.26, '#c7d3df', 915, 14.5, 0.62, -11.7], [0.24, '#e9ebee', 916, 13.6, 0.62, -11.4], [0.22, '#8fb6c4', 917, 13.2, 0.68, -12.0], [0.26, '#2d2b30', 918, 14.0, 0.72, -12.0], [0.2, '#b3a68f', 919, 13.9, 0.5, -11.05], [0.3, '#8a7a60', 920, 14.65, 0.25, -11.2], [0.2, '#e4e7ee', 921, 12.95, 0.12, -11.2], [0.18, '#3c5fae', 922, 14.05, 0.95, -11.65]]) bag(s, c, k, x, y, z);
  const b = new Batch(), cols = ['#e8e4da', '#c9c4d2', '#33343c', '#d6d2c8', '#8f86a0', '#b78f5d'];
  for (let i = 0; i < 70; i++) { const a = r() * 6.28, q = Math.sqrt(r()), x = 13.75 + Math.cos(a) * q * 0.85, z = -11.6 + Math.sin(a) * q * 0.6, l = 0.08 + r() * 0.2, t = r() * 6.28, y = 0.86 - q * 0.55; b.bar([x - Math.cos(t) * l, y - (r() - 0.5) * 0.12, z - Math.sin(t) * l], [x + Math.cos(t) * l, y + (r() - 0.5) * 0.12, z + Math.sin(t) * l], 0.06 + r() * 0.16, 0.012, cols[(r() * cols.length) | 0], (r() - 0.5) * 1.4); }
  // slatted yellow crate on the rail, a grey one below
  const crate = (c, x, y, z, ry) => b.place([x, y, z], [0, ry, 0], () => { for (let k = 0; k < 4; k++) { const h = 0.02 + k * 0.075; for (const s of [-1, 1]) b.bar([-0.2, h, s * 0.15], [0.2, h, s * 0.15], 0.01, 0.028, c).bar([s * 0.2, h, -0.15], [s * 0.2, h, 0.15], 0.01, 0.028, c); } for (let k = -4; k <= 4; k++) for (const s of [-1, 1]) b.bar([k * 0.05, 0, s * 0.15], [k * 0.05, 0.25, s * 0.15], 0.012, 0.01, c); b.box(0.4, 0.01, 0.3, c, 0, 0, 0); });
  crate('#d3c93c', 14.3, 1.1, -11.15, 0.1); crate('#c9cbc8', 12.9, 0, -11.35, 0.6); crate('#d8c22f', 14.1, 0.75, -12.45, 0.4);
  g.add(b.build(mat('#ffffff', 0.6)));
  // white boards leant on the corner post
  const sheets = new Batch();
  for (const [o, w, h, c] of [[0, 1.05, 1.3, '#f2f4f5'], [0.09, 0.95, 1.12, '#5a4a40'], [0.15, 1.0, 1.15, '#dfe1e0'], [0.24, 0.9, 1.0, '#4e4038'], [0.3, 0.95, 0.95, '#e6e6e2']]) sheets.place([11.75 + o, 0.02, -11.55], [0.0, 0.35, 0], () => sheets.bar([0, 0, 0], [0.42, h, 0], w, 0.018, c));
  g.add(sheets.build(mat('#ffffff', 0.4)));
  return g;
}

// Old trunks, the log on end, posts, bench, truck.
function eastSide() {
  const g = new THREE.Group(), b = new Batch(), posts = new Batch(), bark = '#5d534a', leaves = [], top = crown(leaves, 989, 0.55, 0.5);
  const trunk = (pts) => { b.tube(pts, bark, 16); };
  trunk([[12.78, 0, -10.2, 0.42], [12.75, 0.2, -10.2, 0.34], [12.75, 0.6, -10.2, 0.3], [12.75, 1.5, -10.25, 0.28], [12.78, 2.3, -10.38, 0.27], [12.8, 3.6, -10.6, 0.24], [12.8, 5.0, -10.7, 0.19]]);
  trunk([[12.8, 3.1, -10.5, 0.18], [13.5, 4.5, -10.1, 0.13], [13.9, 6.1, -9.8, 0.08]]); trunk([[12.8, 3.5, -10.6, 0.17], [12.1, 4.9, -11.0, 0.12], [11.7, 6.5, -11.3, 0.07]]);
  // the crooked one: leans out over the bench, knuckled where limbs came off
  trunk([[13.3, 0, -5.3, 0.36], [13.32, 0.3, -5.33, 0.27], [13.36, 0.9, -5.42, 0.24], [13.48, 1.5, -5.62, 0.25], [13.62, 1.95, -5.85, 0.27], [13.72, 2.35, -6.15, 0.24], [13.72, 2.8, -6.55, 0.22], [13.6, 3.5, -6.75, 0.2], [13.62, 4.4, -6.9, 0.17], [13.7, 5.6, -7.1, 0.12]]);
  for (const [x, y, z, s, k] of [[13.42, 1.95, -5.42, 0.21, 931], [13.35, 2.12, -5.4, 0.15, 932], [13.78, 2.3, -5.9, 0.19, 933], [13.5, 2.75, -6.3, 0.2, 934], [13.2, 1.3, -5.45, 0.16, 935]]) g.add(at(heap(s, s, s, mat('#5d4e42', 0.95), k, { detail: 3, floor: -2 }), x, y, z, k));
  tree(b, 936, 12.8, -10.7, { y: 4.6, h: 3.4, girth: 0.16, limbs: 9, from: 0, levels: 2, color: bark, onTwig: top }); tree(b, 937, 13.7, -7.1, { y: 5.4, h: 2.6, girth: 0.11, limbs: 8, from: 0, levels: 2, color: bark, onTwig: top });
  // knot hole looking towards the landing
  const hole = new THREE.Group(); hole.add(mesh(new THREE.CircleGeometry(0.075, 24), mat('#0b0907', 1)), mesh(new THREE.TorusGeometry(0.09, 0.03, 8, 24), mat('#5d4e42', 0.95))); hole.scale.y = 1.6; g.add(at(hole, 12.55, 2.05, -10.15, -1.05));
  b.rod([11.9, 0, -10.0], [11.92, 0.74, -10.0], 0.23, 0.2, '#6f5d4c', 16); g.add(cyl(0.2, 0.2, 0.012, texMat(T.wood('#b49a78', '#7b6345', 938), 0.9), 11.92, 0.74, -10.0, 28));
  // row of posts beside the truck with its rails
  for (const [x, z, h, c] of [[13.95, -9.4, 2.95, '#6f6558'], [14.0, -7.65, 3.1, '#77705f'], [14.05, -5.05, 2.95, '#8a8446'], [13.95, -11.2, 2.6, '#6f6558']]) posts.rod([x, 0, z], [x, h, z], 0.055, 0.048, c, 9);
  posts.rod([13.95, 1.95, -9.6], [14.05, 2.0, -4.7], 0.024, 0.022, '#a89344', 7).rod([14.0, 2.72, -9.6], [14.05, 2.78, -4.8], 0.024, 0.02, '#a89344', 7).bar([13.99, 1.98, -7.95], [13.99, 1.98, -7.45], 0.07, 0.07, '#4a4037').rod([13.9, 0.95, -11.2], [13.95, 1.0, -9.4], 0.012, 0.012, '#77705f', 5).rod([13.9, 1.6, -11.2], [13.95, 1.62, -9.4], 0.012, 0.012, '#77705f', 5);
  // bench of one red plank on crossed legs
  posts.place([12.75, 0, -7.75], [0, -0.95, 0], () => { posts.bar([-1.05, 0.44, 0], [1.05, 0.44, 0], 0.24, 0.035, '#8a4436'); for (const x of [-0.8, 0.8]) posts.bar([x, 0, -0.17], [x - 0.04, 0.42, 0.07], 0.06, 0.03, '#7a3b2e').bar([x, 0, 0.17], [x - 0.04, 0.42, -0.07], 0.06, 0.03, '#7a3b2e'); posts.bar([-0.8, 0.12, 0], [-0.35, 0.42, 0], 0.05, 0.025, '#7a3b2e').bar([0.8, 0.12, 0], [0.35, 0.42, 0], 0.05, 0.025, '#7a3b2e'); });
  posts.box(1.0, 0.03, 0.5, '#8e867a', 13.2, 0.2, -6.7);
  g.add(b.build(texMat(P.bark(), 0.95)), posts.build(mat('#ffffff', 0.75)), cards(leaves, leaf(P.foliage()), { fan: 3, seed: 990 }), at(buildTruck(), 15.68, 0, -10.3));
  return g;
}

// Slatted fence down the east side, close past the truck and up to the gate, with firewood,
// a door and sheets against it.
function eastFence() {
  const g = new THREE.Group(), b = new Batch(), r = T.rng(941), X = FENCE, END = GATE - 0.36;
  for (let z = -13.4; z < 13; z += 2.3) b.box(0.08, 1.95, 0.08, '#3c2c24', X + 0.05, 0, z);
  b.box(0.03, 1.9, 0.1, '#4d3226', X - 0.006, 0, END - 0.04).box(0.08, 1.95, 0.08, '#3c2c24', X + 0.05, 0, END - 0.04);
  for (let z = -13.4; z < 13.6; z += 2.3) for (let y = 0.1; y < 1.86; y += 0.105) b.bar([X, y, z], [X, y + (r() - 0.5) * 0.012, Math.min(z + 2.3, END)], 0.018, 0.088, ['#5f4234', '#6b4b3a', '#553a2e', '#74533f'][(r() * 4) | 0]);
  for (let y = 0.1; y < 2.2; y += 0.105) b.bar([SHED.x1, y, SHED.z1 + 0.05], [X, y + (r() - 0.5) * 0.02, SHED.z1 + 0.05], 0.018, 0.088, ['#5f4234', '#6b4b3a', '#553a2e', '#74533f'][(r() * 4) | 0]);
  lumber(b, 942, X - 0.85, 6.6, 0.75, 1.15, 2.0, 230, 1.45, 1.8, ['#6d5a4a', '#8c7761', '#4f4136', '#a28c72', '#5c4a3d'], X - 0.03); lumber(b, 943, X - 0.95, 9.7, 0.6, 0.22, 0.8, 50, 0.9, 2.4, ['#c9ced6', '#e6e8ea', '#7a7f8a', '#4c4640'], X - 0.03);
  g.add(b.build(timber()));
  const white = mat('#e4e6e8', 0.5), door = new THREE.Group();
  door.add(box(0.85, 2.0, 0.045, white), box(0.2, 0.62, 0.05, mat('#2a3038', 0.15), 0.08, 1.15, 0.002), box(0.28, 0.7, 0.047, mat('#b9bec4', 0.5), 0.08, 1.11), box(0.03, 0.12, 0.07, mat('#2a2a2a', 0.5), -0.35, 0.95, 0));
  door.position.set(X - 0.65, 0, 10.0); door.rotation.set(-0.16, -Math.PI / 2 + 0.25, 0, 'YXZ'); g.add(door);
  const slate = texMat(P.ribs('#7f93a4', '#647889', '#3e4e5c', 944), 0.6);
  for (const [z, x, w] of [[11.4, X - 0.45, 1.15], [12.6, X - 0.35, 1.1]]) { const s = box(w, 1.75, 0.03, slate); s.position.set(x, 0.86, z); s.rotation.set(-0.14, -Math.PI / 2, 0, 'YXZ'); g.add(s); }
  return g;
}

// Trees, evergreens and grass.
function growing() {
  const g = new THREE.Group(), b = new Batch(), leaves = [], hang = [], turf = [], evergreen = mat('#10160c', 1), summer = [], litter = [], onTwig = crown(summer, 983, 0.3, 0.62);
  tree(b, 951, 12.0, -22.4, { h: 7.5, girth: 0.24, limbs: 14, from: 0.25, reach: 0.6, droop: 0.32, color: '#5a5145', onTwig }); tree(b, 952, 4.0, -24.5, { h: 7, girth: 0.17, limbs: 11, onTwig }); tree(b, 953, -4.0, -21, { h: 7.5, girth: 0.18, limbs: 11, onTwig });
  tree(b, 955, 8.6, -25.5, { h: 5.5, girth: 0.12, limbs: 10, droop: 0.1, onTwig }); tree(b, 956, 24, -12, { h: 8, girth: 0.2, limbs: 11, onTwig }); tree(b, 957, 25, 3, { h: 8, girth: 0.2, limbs: 11, onTwig });
  ivy(hang, 958, 12.0, -22.4, 0.1, 4.6, 0.42, 420); ivy(hang, 959, 13.4, -21.8, 0.6, 3.4, 0.7, 260);
  for (const [k, x, z, s, o] of [[961, 12.45, 5.35, [1.2, 5.2, 1.15]], [962, 11.75, 6.85, [0.85, 3.9, 0.85]], [963, 10.05, 9.6, [1.25, 3.4, 1.2]], [964, 8.3, 7.4, [1.1, 4.2, 1.1]], [965, 2.2, -27.4, [0.9, 4.4, 0.9], { density: 60 }]]) g.add(new THREE.Mesh(yew(leaves, k, x, z, s, o), evergreen));
  tufts(turf, 971, [-6, 7.4, -23, -10.8], 2600, 0.26, ['#b3a26c', '#9c8f58', '#7f8a44', '#c4b684']); tufts(turf, 972, [8.6, 11.6, -21, -15.4], 420, 0.2, ['#55772c', '#8f8850', '#6c8536']); tufts(turf, 973, [-6, 10.4, 5.2, 13.4], 1500, 0.17, ['#8b8a4a', '#6c7a38', '#a3965c']); tufts(turf, 974, [13.3, 14.2, -1, 12], 320, 0.07, ['#8b8a4a', '#6c7a38']); tufts(turf, 975, [FENCE - 0.9, FENCE - 0.1, -4, 13], 220, 0.18, ['#8b8a4a', '#a3965c']); tufts(turf, 976, [-6, 28, 21, 26], 900, 0.4, ['#b3a26c', '#9c8f58', '#a99b6a']);
  const twig = P.sprig(), blade = P.blades();
  fallen(litter, 984, [-6, 11, -25, -11], 1500, 0.12); fallen(litter, 985, [10.5, 18, -11, -3], 500, 0.11); fallen(litter, 986, [-6, 21, 12.8, 16], 900, 0.12);
  g.add(bare(b, texMat(P.bark(), 0.95)), cards(leaves, leaf(twig), { seed: 981 }), cards(hang, leaf(twig), { seed: 982 }), grass(turf, leaf(blade)), cards(summer, leaf(P.foliage()), { fan: 3, seed: 987 }), cards(litter, leaf(P.vineLeaf()), { fan: 1, tilt: 0.2, seed: 988, kind: 'litter' }));
  return g;
}

// What closes the view to the north: a pale house, a long brick wall, a green shed.
function beyond() {
  const g = new THREE.Group(), cream = texMat(P.plaster('#efe6cf', '#b9ab88', 991), 0.95), brick = texMat(P.plaster('#a4574a', '#6a3028', 992), 0.95), roof = mat('#8b5a4c', 0.9), grey = mat('#a7a5a2', 0.8), dark = mat('#2b3540', 0.3);
  brick.map.repeat.set(4, 1);
  g.add(box(10, 3.1, 5, cream, -2, 0, -31), box(10.6, 0.25, 5.8, grey, -2, 3.1, -31), box(13, 2.5, 0.3, brick, 8.8, 0, -29.2), box(13, 0.12, 0.6, roof, 8.8, 2.5, -29.2), box(6, 2.6, 4, cream, 13, 0, -33), box(6.4, 0.2, 4.6, grey, 13, 2.6, -33));
  for (const x of [-5.5, -2.4, 1.2, 11.6, 14.4]) g.add(box(0.8, 0.9, 0.05, dark, x, 1.3, x > 5 ? -30.98 : -28.48));
  g.add(box(3.2, 2.3, 2.2, mat('#1f3b30', 0.8), 14.5, 0, -25), box(3.5, 0.1, 2.5, grey, 14.5, 2.3, -25));
  // barrel at the foot of the ivy
  const blue = mat('#1f78d8', 0.35); g.add(cyl(0.27, 0.27, 0.86, blue, 11.1, 0, -20.6, 28)); for (const y of [0.05, 0.3, 0.58, 0.84]) g.add(mesh(new THREE.TorusGeometry(0.27, 0.018, 8, 28), blue, 11.1, y, -20.6, [Math.PI / 2, 0, 0]));
  return g;
}

export const GROUNDS = [ground, timberYard, washing, shed, rubbish, eastSide, eastFence, growing, beyond];
