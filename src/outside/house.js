// The house from outside: boarded walls, roof, the landing with its steps under a green
// awning, and everything leant against the sunny side. Heights here are above the floor
// indoors; the ground lies at GROUND.
import * as THREE from 'three';
import * as T from '../room/textures.js';
import { WIN, plane } from '../room/shell.js';
import { EAST, FRONT, LANDING, NORTH } from '../room/porch.js';
import { BATH_WIN } from '../room/bathroom.js';
import { STUDY_WIN } from '../room/study.js';
import { UNUSED_WIN } from '../room/unused.js';
import { bucket } from '../room/kitchenCorner.js';
import { box, cyl, cable, crumple, mat, texMat, group, at, surface, n3 } from '../room/shapes.js';
import { Batch } from './kit.js';
import * as P from './paint.js';

export const GROUND = -0.68;
export const HOUSE = { x0: 0, x1: 11.07, z0: FRONT.out, z1: 4.55 };
const { x0, x1, z0, z1 } = HOUSE, EAVE = 2.74, MID = (z0 + z1) / 2, RISE = 3.5, OVER = 0.42, SILL = 0.86, TURN = 5.7;
const small = { detail: 3 };

// Rectangles of one wall, left to right along it, with `holes` [a, b, y0, y1] left out.
function panels(a, b, y0, y1, holes, put) {
  const cuts = [a, b, ...holes.flatMap((q) => [q[0], q[1]])].filter((q) => q >= a && q <= b).sort((p, q) => p - q);
  for (let i = 1; i < cuts.length; i++) {
    const [p, q] = [cuts[i - 1], cuts[i]];
    if (q - p < 1e-4) continue;
    let y = y0;
    for (const [, , c, d] of holes.filter((k) => k[0] <= p + 1e-4 && k[1] >= q - 1e-4).sort((m, n) => m[2] - n[2])) { if (c > y) put(p, q, y, Math.min(c, y1)); y = Math.max(y, d); }
    if (y < y1) put(p, q, y, y1);
  }
}

function walls() {
  const g = new THREE.Group(), boards = texMat(T.siding(), 0.6), lap = texMat(P.lapBoards(), 0.62), iron = texMat(P.ribs('#b25a4e', '#8d3a33', '#4b1714', 831), 0.5), stone = texMat(P.plaster('#a9a49b', '#6e6a62', 832), 0.95), rust = mat('#6d332b', 0.6), metal = mat('#9c9d9b', 0.45, { metalness: 0.4 }), white = texMat(T.oldPaint('#e6e6dd'), 0.5);
  // a flat piece of wall; `f` turns a distance along the wall and one outwards into x, z
  const sides = {
    n: [Math.PI, (a, o) => [a, z0 - o], -1], s: [0, (a, o) => [a, z1 + o], 1],
    e: [Math.PI / 2, (a, o) => [x1 + o, a], -1], w: [-Math.PI / 2, (a, o) => [x0 - o, a], 1],
  };
  const clad = (side, material, a, b, y0, y1, holes, out, tw, th) => panels(a, b, y0, y1, holes, (p, q, c, d) => {
    const [ry, f, s] = sides[side], w = q - p, m = plane(w, d - c, material), uv = m.geometry.attributes.uv, [x, z] = f((p + q) / 2, out);
    for (let i = 0; i < uv.count; i++) { const l = uv.getX(i) * w; uv.setXY(i, (s > 0 ? p + l : -q + l) / tw, (c + uv.getY(i) * (d - c)) / th); }
    g.add(at(m, x, (c + d) / 2, z, ry));
  });
  const trim = (side, m, a, b, y, h, d, out) => { const [x, z] = sides[side][1]((a + b) / 2, out + d / 2); g.add(side === 'n' || side === 's' ? box(b - a, h, d, m, x, y, z) : box(d, h, b - a, m, x, y, z)); };
  const door = [...FRONT.gap, 0, FRONT.top], hole = (w, k = 'x') => [w[`${k}0`], w[`${k}1`], w.y0, w.y1];
  const openings = {
    n: [door, hole(NORTH), hole(BATH_WIN), hole(STUDY_WIN)],
    s: [hole(WIN), hole(UNUSED_WIN)],
    e: [hole(EAST, 'z')],
    w: [[-1.75, -0.65, 0.95, 2.15]],
  };
  for (const side of 'nsew') {
    const [a, b] = side === 'n' || side === 's' ? [x0, x1] : [z0, z1], holes = openings[side];
    // upright boards about the porch, level ones over sheet iron everywhere else
    for (const [p, q, plain] of side === 'n' ? [[a, TURN, true], [TURN, b, false]] : [[a, b, true]]) {
      clad(side, plain ? lap : boards, p, q, SILL, EAVE + 0.06, holes, 0.02, plain ? 2.4 : 1, plain ? 1 : 2.4);
      clad(side, plain ? iron : boards, p, q, 0, SILL, holes, 0.035, plain ? 0.5 : 1, 2.4);
    }
    if (side === 'n') trim(side, rust, TURN - 0.05, TURN + 0.05, 0, EAVE, 0.04, 0.02);
    clad(side, stone, a, b, GROUND, 0, [], 0.05, 3, 1.4);
    for (const [p, q] of side === 'n' ? [[a, door[0] - 0.09], [door[1] + 0.09, b]] : [[a, b]]) {
      trim(side, rust, p - 0.05, q + 0.05, SILL - 0.05, 0.06, 0.09, 0); trim(side, metal, p - 0.06, q + 0.06, SILL + 0.01, 0.012, 0.12, 0); trim(side, metal, p - 0.05, q + 0.05, -0.02, 0.04, 0.09, 0);
    }
    // casings, and panes for the windows of rooms that are not there
    for (const w of holes) {
      if (w === door) continue;
      for (const [p, q] of [[w[0] - 0.07, w[0]], [w[1], w[1] + 0.07]]) trim(side, white, p, q, w[2] - 0.07, w[3] - w[2] + 0.14, 0.05, 0.01);
      trim(side, white, w[0], w[1], w[2] - 0.07, 0.07, 0.05, 0.01); trim(side, white, w[0], w[1], w[3], 0.07, 0.05, 0.01);
      if (side === 'n' && w[0] !== STUDY_WIN.x0) continue;
      const n = side === 'e' ? 4 : side === 'n' ? 3 : 2, len = w[1] - w[0], low = w[2] + (w[3] - w[2]) * 0.36;
      for (let i = 1; i < n; i++) { const c = w[0] + (len * i) / n, full = i === n / 2 || n === 3, t = full ? 0.05 : 0.022; trim(side, white, c - t, c + t, w[2], (full ? w[3] : low) - w[2], 0.035, -0.01); }
      trim(side, white, w[0], w[1], low, 0.04, 0.035, -0.01);
      // a pane set back in the wall, wider than its opening so that none of the edge shows
      if (side !== 'e') { const [x, z] = sides[side][1]((w[0] + w[1]) / 2, -0.03); g.add(at(plane(len + 0.16, w[3] - w[2] + 0.16, texMat(P.streetGlass(840 + w[0] * 10), 0.12)), x, (w[2] + w[3]) / 2, z, sides[side][0])); }
    }
  }
  const frame = texMat(T.wood('#712a24', '#34100e', 655), 0.5), [d0, d1] = FRONT.gap, dz = z0 - 0.036;
  for (const x of [d0 - 0.03, d1 + 0.03]) g.add(box(0.08, FRONT.top + 0.07, 0.03, frame, x, 0, dz));
  g.add(box(d1 - d0 - 0.02, 0.08, 0.03, frame, (d0 + d1) / 2, FRONT.top - 0.01, dz));
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) g.add(box(0.11, EAVE - SILL, 0.11, rust, x, SILL, z));
  g.add(box(0.5, 0.34, 0.02, mat('#4b3a2c', 0.8), 10.35, GROUND + 0.16, z0 - 0.06), box(0.4, 0.24, 0.02, mat('#171310', 0.9), 10.35, GROUND + 0.21, z0 - 0.068)); // cellar hatch
  // gables, roof and chimneys
  for (const [x, ry] of [[x1 + 0.02, Math.PI / 2], [x0 - 0.02, -Math.PI / 2]]) {
    const s = new THREE.Shape(), k = (z1 - z0) / 2;
    s.moveTo(-k, 0); s.lineTo(k, 0); s.lineTo(0, RISE);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), lap), uv = m.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2.4, uv.getY(i));
    g.add(at(m, x, EAVE + 0.06, MID, ry), at(box(0.9, 1.1, 0.04, white), x, EAVE + 0.7, MID, ry), at(box(0.76, 0.96, 0.05, mat('#39434d', 0.15)), x, EAVE + 0.77, MID, ry));
  }
  const slates = texMat(P.roofing(), 0.9), half = (z1 - z0) / 2, slope = Math.hypot(half, RISE), a = Math.atan2(RISE, half), full = slope + OVER / Math.cos(a), wide = x1 - x0 + 0.7;
  for (const s of [-1, 1]) {
    const m = box(wide, 0.09, full, slates), uv = m.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * wide, uv.getY(i) * full);
    m.position.set((x0 + x1) / 2, EAVE + 0.12 + RISE - (Math.sin(a) * full) / 2, MID + (s * Math.cos(a) * full) / 2); m.rotation.x = s * a;
    g.add(m, box(wide, 0.16, 0.03, rust, (x0 + x1) / 2, EAVE - 0.17, MID + s * (half + OVER)));
  }
  const brick = mat('#7d4a3a', 0.9);
  g.add(box(0.5, 1.7, 0.5, brick, 4.4, EAVE + RISE - 0.8, MID + 0.6), box(0.5, 1.6, 0.5, brick, 6.0, EAVE + RISE - 0.9, MID - 0.9));
  return g;
}

// Landing, steps and railings, under the awning.
function landing() {
  const g = new THREE.Group(), stone = texMat(T.concrete(), 0.9), rust = '#6d332b', { x0: a, x1: b, z0: f, z1: k } = LANDING, mx = (a + b) / 2, out = FRONT.out;
  const slab = (w, h, d, x, y, z) => { const m = box(w, h, d, stone, x, y, z), uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * Math.max(d, h)); return m; };
  g.add(slab(b - a, 0.66, k - f, mx, GROUND, (f + k) / 2));
  for (let i = 1; i < 4; i++) g.add(slab(1.7, 0.66 - i * 0.165, 0.33, mx, GROUND, f - 0.33 * (i - 0.5)));
  g.add(at(box(1.02, 0.012, 0.8, texMat(T.ribbedMat('#5f6a6a', '#4b5555', 8), 0.8)), 8.86, -0.02, out - 0.5));
  const rails = new Batch();
  for (const x of [a + 0.04, b - 0.04]) {
    for (const z of [out - 0.12, (f + k) / 2, f + 0.05]) rails.rod([x, -0.02, z], [x, 0.96, z], 0.018, 0.018, rust, 8);
    rails.bar([x, 0.96, f + 0.04], [x, 0.96, k - 0.04], 0.036, 0.022, rust).bar([x, 0.13, f + 0.04], [x, 0.13, k - 0.04], 0.02, 0.014, rust);
    for (let i = 1; i < 10; i++) rails.rod([x, 0.12, k - 0.1 - i * 0.122], [x, 0.95, k - 0.1 - i * 0.122], 0.006, 0.006, rust, 4);
    const sx = mx + Math.sign(x - mx) * 0.9;
    rails.rod([sx, GROUND, f - 0.95], [sx, 0.34, f - 0.95], 0.018, 0.018, rust, 8);
    g.add(cable([[x, 0.96, f + 0.05], [sx, 0.8, f - 0.25], [sx, 0.34, f - 0.95], [sx, 0.1, f - 1.1]], 0.018, mat(rust, 0.55), 24));
  }
  // washing left on the rail and bags in the corner
  const trousers = mat('#15161b', 0.85, { side: THREE.DoubleSide });
  for (const [dz, s] of [[-0.36, 1], [-0.62, 2]]) g.add(surface((u, v) => { const l = (v - 0.32) * 1.15, over = Math.max(-1, Math.min(1, l * 14)); return [b - 0.04 + over * -0.03 + n3(u * 3, v * 3, s) * 0.02, 0.985 - Math.abs(l) + 0.012 * (1 - Math.abs(over)), out + dz - 0.12 + (u - 0.5) * (0.24 - 0.05 * Math.abs(l)) + n3(v * 4, s, 1) * 0.015]; }, 12, 40, trousers));
  g.add(at(crumple(0.13, 0.17, 0.12, mat('#2f9bb0', 0.35), 701), b - 0.2, 0.1, out - 0.3), at(crumple(0.1, 0.12, 0.1, mat('#d7d9cf', 0.5), 702, small), b - 0.18, 0.07, out - 0.55), at(bucket(0.13, 0.24, mat('#7c2a22', 0.5)), b - 0.2, -0.02, f + 0.2));
  // awning of ribbed green sheet, its gutter and the pipe at the end of that
  const green = texMat(P.ribs('#3f8a68', '#2a6a50', '#123c2c', 833), 0.45, { side: THREE.DoubleSide }), wood = '#3a2a22', ax0 = 7.2, ax1 = 10.35, az = -9.75, top = 2.58, fall = 0.42, height = (z) => top - ((out - z) / (out - az)) * fall;
  g.add(surface((u, v) => [ax0 + u * (ax1 - ax0), top - v * fall + Math.abs(Math.sin(u * 62)) * 0.018, out - 0.02 + v * (az - out)], 180, 4, green, [6, 1]));
  for (const z of [out - 0.7, az + 0.5]) rails.bar([ax0 + 0.05, height(z) - 0.06, z], [ax1 - 0.05, height(z) - 0.06, z], 0.05, 0.09, wood);
  for (const x of [ax0 + 0.1, 8.75, ax1 - 0.1]) rails.bar([x, top - 0.12, out], [x, height(az) - 0.12, az + 0.03], 0.06, 0.1, wood);
  rails.rod([ax1 - 0.12, GROUND, az + 0.12], [ax1 - 0.12, height(az), az + 0.12], 0.028, 0.028, '#241d1b', 10).rod([ax0 + 0.12, GROUND, az + 0.12], [ax0 + 0.12, height(az), az + 0.12], 0.028, 0.028, '#241d1b', 10);
  g.add(rails.build(mat('#ffffff', 0.55)));
  const gutter = cyl(0.065, 0.065, ax1 - ax0 + 0.2, mat('#1f6b45', 0.4)); gutter.rotation.z = Math.PI / 2; gutter.position.set((ax0 + ax1) / 2, height(az) - 0.05, az - 0.05);
  const spout = cyl(0.075, 0.075, 0.24, mat('#35a868', 0.35)); spout.rotation.z = Math.PI / 2; spout.position.set(ax1 + 0.16, height(az) - 0.06, az - 0.05);
  g.add(gutter, spout);
  return g;
}

// White boards, planks, cartons and rubble along the drive side.
function leaning() {
  const g = new THREE.Group(), r = T.rng(841), sheets = new Batch(), planks = new Batch(), X = x1 + 0.08, white = '#efeee8', edge = '#4a3b30';
  // sheet w wide standing `foot` off the wall and leaning to height top
  const sheet = (z, w, foot, top, y = GROUND + 0.02, color = white, t = 0.02) => sheets.bar([X + foot, y, z], [X + 0.03 + (top < 0.4 ? foot * 0.3 : 0), top, z], w, t, color);
  sheet(-3.1, 2.5, 1.05, 0.66); sheet(-4.3, 1.5, 1.2, 0.34, GROUND + 0.02, '#ebe9e0'); sheet(-3.45, 1.35, 1.12, 0.5, GROUND + 0.02, '#e9e7de'); sheet(-4.6, 0.75, 0.92, 0.2, GROUND + 0.02, '#f4f3ee'); sheet(-2.5, 1.1, 1.25, 0.12, GROUND + 0.03, '#f1efe8');
  sheet(0.7, 1.9, 1.15, 0.28); sheet(1.0, 1.5, 1.3, 0.12, GROUND + 0.02, '#f6f5f0'); sheet(0.35, 1.1, 1.0, 0.42, GROUND + 0.02, '#dedad0');
  planks.bar([X + 1.06, GROUND, -2.45], [X + 0.3, 0.5, -2.55], 0.07, 0.03, edge).bar([X + 1.2, GROUND, -3.0], [X + 0.72, -0.05, -3.05], 0.07, 0.03, '#b98a52').bar([X + 1.0, GROUND, -4.15], [X + 0.4, 0.1, -4.2], 0.06, 0.04, edge);
  sheets.bar([X + 0.95, GROUND + 0.03, -6.0], [X + 0.12, 0.05, -6.5], 0.16, 0.02, '#e8ecef');
  // planks and poles standing against the boards
  for (const [z, top, foot, w, c, dz] of [[-1.55, 2.35, 0.9, 0.09, '#a8743f', -0.5], [-1.2, 2.0, 0.75, 0.05, '#6b3c2a', -0.2], [-0.95, 2.62, 0.95, 0.08, '#5a2f22', 0.25], [-0.6, 1.85, 0.7, 0.1, '#b88552', 0.1], [-0.2, 2.2, 0.85, 0.06, '#8a5a36', -0.35], [-1.9, 1.1, 0.5, 0.12, '#c7a274', 0.1]]) planks.bar([X + foot, GROUND, z], [X + 0.03, top, z + dz], w, 0.03, c);
  planks.bar([X + 0.55, GROUND, -0.5], [X + 0.1, 0.4, -0.45], 0.55, 0.03, '#b69468').bar([X + 0.6, GROUND, -0.05], [X + 0.12, 0.25, 0], 0.42, 0.03, '#c5a578').bar([X + 0.45, GROUND, -1.35], [X + 0.08, 0.52, -1.35], 0.34, 0.03, '#a98a60');
  // rubble and offcuts on the ground
  for (let i = 0; i < 90; i++) { const x = X + 0.2 + r() * 1.35, z = -6.7 + r() * 8.8, s = 0.04 + r() * 0.2, a = r() * 6; sheets.bar([x, GROUND + 0.015 + r() * 0.03, z], [x + Math.cos(a) * s, GROUND + 0.02 + r() * 0.05, z + Math.sin(a) * s], 0.03 + r() * 0.12, 0.015, ['#e2dfd5', '#cfc7b6', '#a99a80', '#8f8a80'][i % 4]); }
  g.add(sheets.build(mat('#ffffff', 0.35)), planks.build(texMat(T.wood('#ffffff', '#9a8f84', 842), 0.8)));
  // white sheeting heaped at the corner, a bent chair and boxes beside the landing
  const film = mat('#e9ebe8', 0.4), G = GROUND;
  g.add(at(crumple(0.42, 0.24, 0.34, film, 843, { rough: 0.03 }), X + 0.45, G + 0.13, -7.25, 0.5), at(crumple(0.3, 0.2, 0.26, film, 844, { rough: 0.03 }), 10.7, G + 0.1, -7.75), at(crumple(0.34, 0.12, 0.2, mat('#c3a87c', 0.9), 845), X + 0.9, G + 0.06, -6.7, 1), at(crumple(0.3, 0.16, 0.24, mat('#3f7f9b', 0.4), 846), 10.25, G + 0.1, -8.35));
  const chair = new Batch();
  chair.place([10.75, G, -8.55], [0.1, 0.7, 0.12], (b) => { for (const [x, z] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) b.bar([x, 0, z], [x * 0.92, z > 0 ? 0.85 : 0.44, z * 1.05], 0.035, 0.035, '#6f6350'); b.box(0.42, 0.03, 0.42, '#8a7d64', 0, 0.44, 0).bar([-0.18, 0.78, 0.2], [0.18, 0.78, 0.2], 0.03, 0.16, '#8a7d64'); });
  chair.bar([10.25, G, -7.35], [10.55, 0.9, -7.2], 0.05, 0.03, '#5a4638').bar([10.4, G, -7.5], [10.35, 0.75, -7.2], 0.3, 0.02, '#7d6a50').box(0.4, 0.3, 0.32, '#6a5644', 10.45, G, -7.9);
  g.add(chair.build(mat('#ffffff', 0.8)));
  return g;
}

// North-west corner: the gutter, the green pipe down from it, an old bench along the wall.
function corner() {
  const g = new THREE.Group(), b = new Batch(), green = mat('#1b6a42', 0.55), z = z0 - 0.1, out = z0 - OVER - 0.07, gutter = cyl(0.062, 0.062, 7.45, green);
  gutter.rotation.z = Math.PI / 2; gutter.position.set(3.4, EAVE - 0.16, out);
  const pipe = (pts) => cable(pts, 0.056, green, 30);
  g.add(gutter, pipe([[-0.04, EAVE - 0.18, out], [-0.04, EAVE - 0.3, out + 0.02], [-0.045, EAVE - 0.55, z - 0.06], [-0.045, EAVE - 0.72, z]]), cyl(0.056, 0.056, EAVE - 0.72 - GROUND, green, -0.045, GROUND, z, 20));
  for (const y of [-0.42, 0.55, 1.5]) g.add(cyl(0.064, 0.064, 0.07, green, -0.045, y, z, 20));
  b.bar([0.28, GROUND + 0.37, z0 - 0.27], [2.3, GROUND + 0.37, z0 - 0.3], 0.27, 0.13, '#6e4a39').box(0.14, 0.31, 0.24, '#57402f', 0.6, GROUND, z0 - 0.28).box(0.14, 0.31, 0.24, '#57402f', 2.0, GROUND, z0 - 0.28).bar([1.1, GROUND + 0.46, z0 - 0.2], [2.5, GROUND + 0.47, z0 - 0.26], 0.3, 0.015, '#8b95a0');
  g.add(b.build(texMat(T.wood('#ffffff', '#8f857a', 848), 0.8)));
  return g;
}

export const buildHouse = () => group(walls(), landing(), leaning(), corner());
