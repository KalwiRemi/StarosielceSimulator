// The left-hand side as one leaves the house, laid out from the recording: a strip of rank
// green between the house and the neighbours' wall of concrete slabs, wire mesh before the
// wall, a dead vine heaped over that, fruit trees towards the street, and above the wall a
// timber gable and a tall white house. Everything stands on y = 0.
import * as THREE from 'three';
import * as T from '../room/textures.js';
import { box, cyl, cable, heap, mat, texMat, mesh, group, at, n3 } from '../room/shapes.js';
import { Batch, cards } from './kit.js';
import * as P from './paint.js';
import { bare, brush, grass, tree } from './plants.js';
import { crown, fallen } from './season.js';

// Face of the wall, its ends, one of its posts and the distance between them; the step up.
export const WALL = { x: -3.05, z0: -28.45, z1: 14.0, post: -8.4, bay: 2.06, top: 2.2, step: -10.4 };
const FENCE = { x: WALL.x + 0.27, top: 1.68, post: -7.95, bay: 2.0 };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const leafy = (map) => new THREE.MeshStandardMaterial({ map, color: '#ffffff', roughness: 1, alphaTest: 0.45, side: THREE.DoubleSide });
const pick = (r, list) => list[(r() * list.length) | 0];
const shaded = (r, hues, a = 0.7, b = 0.55) => new THREE.Color(pick(r, hues)).multiplyScalar(a + r() * b);
const lift = (z) => (z < WALL.step ? 0.13 : 0);

// Four slabs between each pair of posts, none of them quite true.
function wall() {
  const { x, z0, z1, post, bay, top } = WALL, r = T.rng(1101), b = new Batch(), posts = new Batch(), back = mat('#6f7072', 0.95), g = new THREE.Group();
  const zs = [z1]; for (let z = post + bay * 10; z > z0 + 0.3; z -= bay) zs.push(z); zs.push(z0);
  for (let i = 1; i < zs.length; i++) {
    const a = zs[i - 1], c = zs[i], mid = (a + c) / 2, up = lift(mid), n = 8, tone = 0.92 + r() * 0.14;
    for (let k = 0; k < 4; k++) {
      const row = k ? 1 + ((r() * 3) | 0) : 0, u0 = r(), flip = r() < 0.5 ? -1 : 1, lean = (r() - 0.5) * 0.02, hi = top + up - k * 0.5, sag = 0.004 + r() * 0.009, ph = r() * 6, i0 = b.pos.length / 3;
      b.tint.setScalar(tone * (0.93 + r() * 0.12) * (k ? 1.65 : 1)); // the mesh in front takes some light from the lower ones
      for (let j = 0; j <= n; j++) {
        const t = j / n, z = a + (c - a) * t, wave = k ? 0 : Math.sin(t * 5 + ph) * sag + n3(z * 1.4, i, 3) * 0.009, u = u0 + flip * t * (Math.abs(c - a) / bay);
        b.vertex(V(x + lean, hi + wave, z), V(1, 0, 0), u, 1 - row / 4 - 0.002); b.vertex(V(x - lean, hi - 0.5, z), V(1, 0, 0), u, 1 - (row + 1) / 4 + 0.002);
      }
      for (let j = 0; j < n; j++) { const q = i0 + j * 2; b.idx.push(q, q + 1, q + 3, q, q + 3, q + 2); }
    }
    g.add(box(0.05, top + up - 0.03, a - c, back, x - 0.035, 0, mid));
    posts.box(0.16, 0.2 + up, a - c, '#55514a', x - 0.03, 0, mid);
    posts.box(0.02, top + up - 0.05, 0.016, '#57534c', x + 0.004, 0.05, a - 0.072);
  }
  const pale = new THREE.Color(1.5, 1.42, 1.29), cap = new THREE.Color(2.3, 2.25, 2.15); // new concrete: lighter than that on the steps
  for (const z of zs) {
    const up = lift(z + 0.2), h = top + up - 0.02 + r() * 0.025;
    posts.box(0.12, h, 0.125, pale, x + 0.01, 0, z).bar([x + 0.01, h + 0.005, z - 0.06 - r() * 0.02], [x + 0.01, h + 0.015, z + 0.06 + r() * 0.015], 0.12, 0.032, cap);
  }
  g.add(b.build(texMat(P.slabs(), 0.95)), posts.build(texMat(T.concrete(), 0.95)));
  return g;
}

// Wire mesh on green posts, its edge wound round every one of them.
function netting() {
  const { x, top, post, bay } = FENCE, { z0, z1 } = WALL, g = new THREE.Group(), b = new Batch(), green = '#2a9a78', dark = '#0e3a30';
  const net = new THREE.MeshStandardMaterial({ map: P.wire('#6d7370', 2.6), alphaTest: 0.3, transparent: false, side: THREE.DoubleSide, roughness: 0.6 }), m = mesh(new THREE.PlaneGeometry(z1 - z0, top), net, x, top / 2, (z0 + z1) / 2, [0, Math.PI / 2, 0]), uv = m.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (z1 - z0) * 2, uv.getY(i) * top * 2);
  m.userData.noShadow = true; g.add(m);
  const line = [];
  for (let z = post + bay * 10; z > z0; z -= bay) {
    b.rod([x + 0.022, 0, z], [x + 0.022, top + 0.02, z], 0.021, 0.021, green, 7);
    for (let y = 0.05; y < top; y += 0.085) b.rod([x + 0.046, y, z - 0.024], [x + 0.046, y + 0.045, z + 0.024], 0.006, 0.006, dark, 3);
    line.push([x, top, z], [x, top - 0.02, z - bay / 2]);
  }
  b.path(line, 0.004, '#9aa09d', 3).path(line.map(([a, y, z]) => [a, y - 0.75, z]), 0.003, '#8b918e', 3);
  // a shoot or two left hanging in it
  const r = T.rng(1111);
  for (const [z, y] of [[-7.45, 1.66], [-7.6, 1.2], [-5.3, 1.5], [-3.2, 1.62]]) { let p = [x + 0.02, y, z]; for (let i = 0; i < 6; i++) { const q = [x + 0.02 + r() * 0.02, p[1] - 0.055, p[2] + (r() - 0.5) * 0.04]; b.rod(p, q, 0.007, 0.005, '#2c2420', 3).rod(q, [q[0] + 0.02, q[1] + 0.02, q[2] + (r() - 0.5) * 0.07], 0.004, 0.002, '#2c2420', 3); p = q; } }
  g.add(b.build(mat('#ffffff', 0.55)));
  return g;
}

// The dead vine: canes arching along the top of the mesh and spilling down, leaves withered
// on them, still green at the near end; beyond that it hangs clear of the ground.
function vine() {
  const g = new THREE.Group(), b = new Batch(), r = T.rng(1121), dry = [], green = [], A = -8.15, GAP = -9.9, B = -13.3, X = FENCE.x + 0.08;
  const ridge = (z) => { const t = (z - A) / (B - A); return 0.5 + 1.4 * Math.min(1, t * 3.4) ** 0.6 - Math.max(0, t - 0.7) * 1.1; }, out = (z) => 0.2 + 0.65 * Math.sin(Math.min(1, Math.max(0, (z - A) / (B - A)) * 1.25 + 0.12) * 3.14) ** 0.7;
  const reds = ['#8a5548', '#70443b', '#9a6a58', '#5c3a33', '#7d5a4c'], tans = ['#b08a66', '#96714f', '#a5805c', '#7c5f48'];
  const run = (p, d, n, step, fall, wild, r0, c) => { let q = p; for (let i = 0; i < n; i++) { d = [d[0] + (r() - 0.5) * wild, d[1] + (r() - 0.5) * wild - fall, d[2] + (r() - 0.5) * wild]; const l = step / Math.hypot(...d), e = [Math.max(X - 0.05, q[0] + d[0] * l), Math.max(0.04, q[1] + d[1] * l), q[2] + d[2] * l]; b.rod(q, e, r0 * (1 - (i / n) * 0.6), r0 * (1 - ((i + 1) / n) * 0.6), c, 3); q = e; } return q; };
  // along the top
  for (let i = 0; i < 230; i++) { const t = r() ** 0.8, z = A + (B - A) * t, s = r() < 0.6 ? 1 : -1; run([X + r() * out(z) * 0.8, ridge(z) - 0.16 + r() * 0.14, z], [0.1, 0.32, s], 6 + r() * 7, 0.13, 0.075, 0.3, 0.004 + r() * 0.006, pick(r, reds)); }
  // and down the front of it
  for (let i = 0; i < 330; i++) { const z = A - 0.15 + (B - A + 0.2) * r() ** 1.25, clear = z < GAP; run([X + out(z) * (0.3 + r() * 0.6), ridge(z) - r() * 0.35, z], [0.5, 0.15, (r() - 0.5) * 1.6], clear ? 4 + r() * 3 : 7 + r() * 8, 0.11, 0.2, 0.55, 0.003 + r() * 0.004, pick(r, i % 3 ? tans : reds)); }
  for (let i = 0; i < 2100; i++) {
    const z = A - 0.05 + (B - A + 0.1) * r() ** 1.5, h = ridge(z), clear = z < GAP, v = r(), y = clear ? h - 0.1 - v * 0.62 : h * (1 - v * 0.9) - 0.03, belly = Math.sin(Math.min(1, v * 1.4 + 0.25) * 2.6);
    dry.push({ p: [X + 0.05 + out(z) * belly * (0.85 + r() * 0.35), y, z], n: [1, 0.25 - v * 0.3, (r() - 0.5) * 1.2], s: 0.17 + r() * 0.16, spin: (r() - 0.5) * 0.7, c: shaded(r, clear ? ['#4b3c2b', '#5e4a33', '#3b3024'] : ['#a5875a', '#8a7049', '#72593a', '#b89a66', '#66553a', '#8a8450'], 0.75, 0.75) });
  }
  for (let i = 0; i < 70; i++) green.push({ p: [X + 0.25 + r() * 0.35, 0.5 + r() * 0.85, A - 0.12 - r() * 0.5], n: [1, 0.3, 0.6 - r()], s: 0.09 + r() * 0.06, c: shaded(r, ['#93a03e', '#7c8a34', '#5f7a30', '#aaa24a'], 0.7, 0.4) });
  // what the eye cannot get through
  const murk = mat('#1b1611', 1);
  g.add(at(heap(0.16, 0.5, 0.6, murk, 1122, { detail: 3, floor: -2 }), X + 0.16, 0.72, -9.3), at(heap(0.24, 0.24, 1.2, murk, 1123, { detail: 3, floor: -2 }), X + 0.28, 1.52, -11.4));
  // the stem of it, rising from the near end and out over the top; sticks crossing in front
  b.tube([[X + 0.42, 0.1, -7.85, 0.03], [X + 0.4, 0.62, -8.0, 0.028], [X + 0.42, 1.12, -8.3, 0.026], [X + 0.5, 1.5, -8.8, 0.026], [X + 0.75, 1.92, -9.5, 0.024], [X + 1.1, 2.45, -10.2, 0.02], [X + 1.5, 3.2, -10.9, 0.014]], '#4a332c', 7);
  b.tube([[X + 0.5, 1.3, -9.8, 0.018], [X + 0.75, 1.02, -10.4, 0.018], [X + 0.9, 1.0, -11.2, 0.017], [X + 0.8, 1.3, -12.2, 0.013]], '#33241e', 6).tube([[X + 0.4, 1.5, -9.9, 0.015], [X + 0.8, 1.12, -10.7, 0.015], [X + 1.1, 1.2, -11.6, 0.013]], '#33241e', 6);
  for (const [a, c, k] of [[[0.15, 1.15, -8.0], [0.3, 0.25, -8.75], 0.011], [[0.2, 0.35, -7.95], [0.25, 1.35, -8.85], 0.008], [[0.3, 0.6, -7.8], [0.35, 0.3, -8.7], 0.01], [[0.1, 1.1, -8.15], [0.25, 1.28, -9.2], 0.009], [[0.15, 1.0, -8.3], [0.3, 1.2, -9.3], 0.007], [[0.05, 1.55, -8.25], [0.12, 1.05, -8.75], 0.006], [[0.35, 0.1, -8.1], [0.3, 0.75, -8.7], 0.009], [[0.1, 1.75, -9.1], [0.2, 1.25, -9.3], 0.01], [[0.3, 2.0, -10.9], [0.4, 1.55, -11.1], 0.012], [[0.25, 1.95, -9.5], [0.3, 1.6, -9.65], 0.007]]) b.rod([X + a[0], a[1], a[2] + 0.6], [X + c[0], c[1], c[2] + 0.6], k, k * 0.55, '#3d302a', 5);
  brush(b, 1124, X + 0.35, -8.0, 0.3, 0.75, 0.45, 60, ['#6b5547', '#8a7260', '#4a3a30']);
  g.add(bare(b, mat('#ffffff', 0.85)), cards(dry, leafy(P.withered()), { fan: 3, tilt: 0.6, seed: 1125, roll: 0.9, kind: 'vine' }), cards(green, leafy(P.vineLeaf()), { fan: 2, seed: 1126, kind: 'vine' }));
  return g;
}

// Slim tree of many stems at the corner, more of the vine in it, and runners of dead leaves
// hanging from the wire between that and the eaves.
function runners() {
  const g = new THREE.Group(), b = new Batch(), tangle = new Batch(), r = T.rng(1131), leaves = [], dead = [], X = -0.5, Z = -10.35, bark = '#857a6a';
  const more = crown(leaves, 1138, 0.32, 0.27, 'fruit'), onTwig = (q) => { more(q); if (r() < 0.1) leaves.push({ p: [q.x, q.y, q.z], n: [r() - 0.5, 0.5, r() - 0.5], s: 0.2 + r() * 0.14, c: shaded(r, ['#4a5a2e', '#39482a', '#6a6a36', '#4b4a30']) }); };
  tree(b, 1132, X, Z, { h: 4.4, girth: 0.062, lean: [0.02, 0.03], limbs: 7, from: 0.35, reach: 0.4, color: bark, onTwig });
  tree(b, 1133, X - 0.07, Z - 0.05, { h: 4.0, girth: 0.045, lean: [-0.32, 0.14], limbs: 6, from: 0.4, reach: 0.4, color: bark, onTwig });
  tree(b, 1134, X + 0.03, Z - 0.1, { h: 3.8, girth: 0.042, lean: [0.1, -0.35], limbs: 6, from: 0.4, reach: 0.4, color: bark, onTwig });
  tree(b, 1135, X - 0.05, Z - 0.12, { h: 3.4, girth: 0.034, lean: [-0.45, -0.3], limbs: 5, from: 0.4, reach: 0.4, color: bark, onTwig });
  for (let i = 0; i < 70; i++) {
    let p = [X - 1.1 * r() - 0.1, 1.9 + r() * 1.5, Z - 1.0 + r() * 1.1];
    const d = [(r() - 0.5) * 0.14, -0.1, (r() - 0.5) * 0.14];
    for (let k = 0; k < 9; k++) { const q = [p[0] + d[0] + (r() - 0.5) * 0.08, p[1] + d[1] * (k - 1.5) * 0.4, p[2] + d[2] + (r() - 0.5) * 0.08]; tangle.rod(p, q, 0.006, 0.005, '#35291f', 3); if (r() < 0.22) dead.push({ p: q, n: [r() - 0.3, 0.1, r() - 0.5], s: 0.1 + r() * 0.07, c: shaded(r, ['#4c4431', '#5d5138', '#45502c'], 0.6, 0.5) }); p = q; }
  }
  // the wire, and what hangs from it
  const wire = new THREE.CatmullRomCurve3([V(-0.05, 3.2, -7.5), V(-1.1, 2.98, -8.3), V(-1.9, 2.95, -9.0), V(-1.4, 3.15, -9.8), V(X, 3.35, Z)]);
  g.add(cable(wire.getPoints(8).map((p) => p.toArray()), 0.006, mat('#4a3b30', 0.9), 40));
  for (const [t, low, n] of [[0.2, 2.02, 13], [0.4, 2.3, 9], [0.43, 2.42, 7], [0.58, 1.74, 17], [0.84, 1.98, 15], [0.88, 2.25, 10], [0.93, 2.4, 9]]) {
    const top = wire.getPoint(t), sway = (y) => [top.x + Math.sin(y * 5 + t * 9) * 0.025, y, top.z + Math.cos(y * 4 + t * 7) * 0.025], pts = []; for (let i = 0; i <= 8; i++) pts.push(sway(top.y + (low - top.y) * (i / 8)));
    tangle.path(pts, 0.0035, '#4a3b30', 3);
    for (let i = 0; i < n; i++) { const y = low + (top.y - low) * (i / n), p = sway(y); dead.push({ p: [p[0] + (r() - 0.5) * 0.05, y - 0.02, p[2] + (r() - 0.5) * 0.05], n: [1, (r() - 0.5) * 0.9, (r() - 0.5) * 2.2], s: 0.07 + r() * 0.06, c: shaded(r, ['#5b4c36', '#453a27', '#6f5b3c', '#3c3628'], 0.6, 0.5) }); }
  }
  for (let i = 0; i < 120; i++) { const p = wire.getPoint(0.25 + r() * 0.75); dead.push({ p: [p.x + (r() - 0.5) * 0.25, p.y + (r() - 0.6) * 0.25, p.z + (r() - 0.5) * 0.25], n: [r() - 0.5, 0.2, r() - 0.5], s: 0.08 + r() * 0.07, c: shaded(r, ['#55472f', '#4a5030', '#6d5c42'], 0.6, 0.5) }); }
  g.add(bare(b, texMat(P.bark(), 0.95)), bare(tangle, mat('#ffffff', 0.9)), cards(leaves, leafy(P.foliage()), { fan: 3, seed: 1136, kind: 'fruit' }), cards(dead, leafy(P.vineLeaf()), { fan: 1, tilt: 0.3, seed: 1137, kind: 'vine' }));
  return g;
}

// Fruit trees down the strip. The nearest forks at head height and hangs its twigs over.
function orchard() {
  const g = new THREE.Group(), b = new Batch(), leaves = [], r = T.rng(1141), black = '#4b4038';
  const more = crown(leaves, 1160, 0.3, 0.26, 'fruit'), dress = (hues, chance, size = 0.24, hang = 0) => (q) => { more(q); if (r() < chance) leaves.push({ p: [q.x + (r() - 0.5) * 0.12, q.y - 0.04 - hang * r(), q.z + (r() - 0.5) * 0.12], n: [r() - 0.5, 0.55, r() - 0.5], s: size * (0.75 + r() * 0.6), c: shaded(r, hues, 1.0, 0.7) }); };
  const olive = ['#3c5228', '#51622f', '#2f4424', '#6a6a34', '#6f5b34'], lush = ['#3a6a30', '#2c5529', '#4c7c36', '#57803a'], gold = ['#8c9a3e', '#a3a648', '#6f8a35', '#5c7a30'];
  b.tube([[-2.08, 0, -4.5, 0.11], [-2.07, 0.12, -4.5, 0.085], [-2.05, 0.9, -4.53, 0.074], [-2.1, 1.6, -4.5, 0.072], [-2.09, 1.98, -4.5, 0.078]], black, 10);
  b.tube([[-2.09, 1.92, -4.5, 0.062], [-2.08, 2.25, -4.3, 0.052], [-2.02, 2.55, -4.22, 0.056], [-1.9, 2.72, -4.42, 0.05], [-1.7, 2.95, -4.85, 0.042], [-1.5, 3.4, -5.1, 0.03]], black, 9);
  b.tube([[-2.09, 1.92, -4.5, 0.055], [-1.98, 2.25, -4.82, 0.045], [-1.8, 2.65, -5.15, 0.038], [-1.72, 3.1, -5.5, 0.03]], '#5d4c3c', 9);
  const near = dress(olive, 0.4, 0.2, 0.14);
  for (const [s, x, y, z, lean, h] of [[1142, -1.5, 3.3, -5.05, [0.3, -0.9], 2.0], [1143, -1.72, 2.95, -5.4, [0.35, -1.3], 1.9], [1144, -1.85, 2.72, -4.5, [0.9, 0.1], 1.9], [1145, -1.95, 2.5, -4.25, [-0.1, 1.2], 2.0], [1146, -1.8, 2.6, -5.1, [-0.2, -1.1], 1.3], [1147, -1.6, 3.2, -5.0, [0.1, 0.1], 1.9]]) tree(b, s, x, z, { y, h, girth: 0.028, lean, limbs: 9, from: 0.1, reach: 0.5, droop: 0.42, levels: 3, color: black, onTwig: near });
  // a pair of thin trunks behind, then the rest towards the street
  tree(b, 1151, -2.25, 0.35, { h: 4.9, girth: 0.07, lean: [0.05, -0.22], limbs: 13, from: 0.42, reach: 0.42, color: black, onTwig: dress(lush, 0.5) });
  tree(b, 1152, -2.1, -0.15, { h: 4.6, girth: 0.062, lean: [-0.06, 0.1], limbs: 12, from: 0.42, reach: 0.42, color: black, onTwig: dress(lush, 0.5) });
  tree(b, 1153, -1.75, 4.9, { h: 4.3, girth: 0.07, lean: [0.1, 0.1], limbs: 11, from: 0.35, reach: 0.45, color: black, onTwig: dress(lush, 0.45) });
  tree(b, 1154, -2.3, 8.8, { h: 3.9, girth: 0.06, lean: [-0.08, 0], limbs: 11, from: 0.25, reach: 0.5, color: black, onTwig: dress(gold, 0.5) });
  tree(b, 1155, -0.2, 11.9, { h: 4.2, girth: 0.065, lean: [-0.12, 0.05], limbs: 11, from: 0.35, reach: 0.45, color: black, onTwig: dress(gold, 0.45) });
  bush(leaves, 1156, -2.45, 0.55, 2.9, [0.4, 0.6, 0.8], 90, lush); bush(leaves, 1157, -2.4, 0.5, 6.9, [0.45, 0.6, 0.7], 80, gold);
  brush(b, 1158, -2.0, 6.0, 0.6, 0.55, 0.6, 90);
  g.add(bare(b, texMat(P.bark(), 0.95)), cards(leaves, leafy(P.foliage()), { fan: 3, seed: 1159, kind: 'fruit' }));
  return g;
}

// Round bush of leaves about (x, y, z), lit from above.
function bush(spots, seed, x, y, z, [rx, ry, rz], n, hues, size = 0.3) {
  const r = T.rng(seed);
  for (let i = 0; i < n; i++) { const a = r() * 6.28, v = r() * 2 - 0.9, c = Math.sqrt(Math.max(0, 1 - Math.min(1, v) ** 2)), k = 0.55 + r() * 0.5 + n3(Math.cos(a) * 2, v * 2, Math.sin(a) * 2 + seed) * 0.25; spots.push({ p: [x + Math.cos(a) * c * rx * k, y + v * ry * k, z + Math.sin(a) * c * rz * k], n: [Math.cos(a) * c, v + 0.5, Math.sin(a) * c], s: size * (0.7 + r() * 0.6), c: shaded(r, hues, 0.65 + (v + 1) * 0.12, 0.45) }); }
}

// Ground elder, bramble and grass; the stump of the old vine and a small one with a shoot.
function undergrowth() {
  const g = new THREE.Group(), herbs = [], turf = [], litter = [], b = new Batch(), r = T.rng(1161), greens = ['#4f8a34', '#3d7030', '#68a040', '#2f5c2c', '#7fa546'];
  const clear = (x, z) => x > WALL.x + 0.2 && !(x > -0.05 && z > -7.2 && z < 4.6);
  const X = -1.72, Z = -8.1; // where the old stump is
  const herb = (x, z, y, s, hues = greens) => { const d = Math.hypot(x - X - 0.15, z - Z); if (clear(x, z) && d > 0.36) herbs.push({ p: [x, Math.min(y, 0.02 + d * 0.16), z], n: [(r() - 0.5) * 0.9, 1, (r() - 0.5) * 0.9], s, c: shaded(r, hues, 0.75, 0.65) }); };
  for (let i = 0; i < 760; i++) { const a = r() * 6.28, q = Math.sqrt(r()); herb(-1.65 + Math.cos(a) * q * 1.15, -8.75 + Math.sin(a) * q * 1.5, 0.05 + (1 - q) * 0.3 * r() + r() * 0.08, 0.17 + r() * 0.16); }
  for (let i = 0; i < 620; i++) herb(-2.8 + r() * 2.75, -7.4 + r() ** 1.3 * 20, 0.04 + r() * 0.07, 0.15 + r() * 0.13);
  for (let i = 0; i < 260; i++) herb(-2.75 + r() * 0.5, -8 + r() * 21, 0.05 + r() * 0.16, 0.16 + r() * 0.14, ['#3d7030', '#2f5c2c', '#55702e']);
  for (let i = 0; i < 260; i++) herb(-2.6 + r() * 5.2, -12.6 + r() * 5, 0.03 + r() * 0.04, 0.13 + r() * 0.1, ['#48692c', '#3b5528', '#6a7234']);
  const sod = (x0, x1, z0, z1, n, size, hues) => { for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0), s = size * (0.55 + r() * 0.8), a = r() * 6.28; if (clear(x, z)) turf.push({ p: [x, s * 0.42, z], n: [Math.cos(a), 0.05, Math.sin(a)], s, spin: 0, c: shaded(r, hues) }); } };
  sod(-2.8, -0.1, -7.2, 13.8, 2300, 0.17, ['#4f8a2c', '#3f7526', '#6aa036', '#7c9a3e']); sod(-2.7, 3.2, -13.2, -8.8, 1500, 0.17, ['#4c6a2c', '#3d5626', '#71783a', '#5b6130']); sod(0, 1.6, 4.7, 13.8, 420, 0.16, ['#5f8a34', '#6c7a38']);
  for (let i = 0; i < 420; i++) { const x = -2.7 + r() * 5, z = -13 + r() * 6.5; if (clear(x, z)) litter.push({ p: [x, 0.03 + r() * 0.1, z], n: [(r() - 0.5) * 1.2, 1, (r() - 0.5) * 1.2], s: 0.05 + r() * 0.06, c: shaded(r, ['#7a6238', '#8f7c48', '#5a4a30', '#9a9a50']) }); }
  // stump of the vine, its old stems drawn up and over
  b.tube([[X, 0, Z, 0.28], [X + 0.01, 0.14, Z, 0.22], [X - 0.02, 0.3, Z + 0.02, 0.15], [X, 0.42, Z, 0.095], [X + 0.02, 0.52, Z + 0.01, 0.085], [X + 0.02, 0.525, Z + 0.01, 0.0]], '#c9ab92', 12);
  for (let i = 0; i < 24; i++) { const a = r() * 6.28, l = 0.5 + r() * 0.75, h = 0.32 + r() * 0.24, k = 0.006 + r() * 0.009, p = (t) => [X + Math.cos(a) * (0.05 + l * t), h + Math.sin(t * 3.0) * 0.22 * l - t * h * 0.9, Z + Math.sin(a) * (0.05 + l * t), k * (1 - t * 0.5)]; b.tube([0, 0.2, 0.4, 0.6, 0.8, 1].map(p), pick(r, ['#a08470', '#7d6655', '#b59a80']), 4); }
  const S = [-1.2, 0, -7.55];
  b.tube([[S[0], 0, S[2], 0.085], [S[0] + 0.01, 0.16, S[2], 0.07], [S[0] - 0.02, 0.27, S[2] + 0.01, 0.085], [S[0], 0.36, S[2], 0.05], [S[0], 0.37, S[2], 0]], '#4a4038', 9).tube([[S[0], 0.24, S[2], 0.035], [S[0] - 0.1, 0.34, S[2] + 0.14, 0.022], [S[0] - 0.12, 0.44, S[2] + 0.24, 0.012]], '#4a4038', 6).tube([[S[0], 0.22, S[2], 0.03], [S[0] + 0.05, 0.3, S[2] - 0.16, 0.018], [S[0] + 0.03, 0.4, S[2] - 0.22, 0.01]], '#4a4038', 6).rod([S[0], 0.34, S[2]], [S[0] - 0.02, 0.58, S[2] - 0.04], 0.006, 0.004, '#7f8a3a', 4);
  for (let i = 0; i < 9; i++) herbs.push({ p: [S[0] - 0.02 + (r() - 0.5) * 0.14, 0.48 + r() * 0.16, S[2] - 0.04 + (r() - 0.5) * 0.14], n: [r() - 0.5, 1, r() - 0.5], s: 0.11 + r() * 0.05, c: shaded(r, ['#b9cf3e', '#9fbf34'], 0.85, 0.3) });
  fallen(litter, 1164, [-2.8, -0.1, -7.2, 13.5], 900, 0.08);
  g.add(bare(b, texMat(P.bark(), 0.95)), cards(herbs, leafy(P.foliage()), { fan: 3, tilt: 0.5, seed: 1162, kind: 'herb' }), cards(litter, leafy(P.vineLeaf()), { fan: 1, tilt: 0.2, seed: 1163, kind: 'litter' }), grass(turf, leafy(P.blades())));
  return g;
}

// Over the wall: gable of varnished boards under red metal tiles, the white house behind it
// with its block chimney, bushes, and a spruce further off.
function neighbours() {
  const g = new THREE.Group(), b = new Batch(), r = T.rng(1171), X = -8.2, M = -0.2, TOP = 6.55, PITCH = 0.62, a = Math.atan(PITCH), EAVE = 2.75, run = (TOP - EAVE) / PITCH, boards = texMat(P.varnished(), 0.55), red = mat('#c23a45', 0.5);
  const s = new THREE.Shape(), half = run - 0.6, under = TOP - half * PITCH - 0.1;
  s.moveTo(-half, 0); s.lineTo(half, 0); s.lineTo(half, under); s.lineTo(0, TOP - 0.1); s.lineTo(-half, under);
  const gable = new THREE.Mesh(new THREE.ShapeGeometry(s), boards), uv = gable.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2.2, uv.getY(i) / 1.1);
  g.add(at(gable, X, 0, M, Math.PI / 2));
  for (const z of [M - half, M + half]) g.add(box(7, under, 0.05, mat('#c08347', 0.6), X - 3.5, 0, z));
  // roof, its red verge, and the boarded underside of the overhang
  const tile = texMat(P.metalTile(), 0.4), full = Math.hypot(run, TOP - EAVE), deep = 7.6;
  for (const k of [-1, 1]) {
    const m = box(deep, 0.07, full, tile), q = m.geometry.attributes.uv;
    for (let i = 0; i < q.count; i++) q.setXY(i, q.getX(i) * deep * 2.4, q.getY(i) * full * 1.4);
    m.position.set(X + 0.5 - deep / 2, (TOP + EAVE) / 2 + 0.05, M + (k * run) / 2); m.rotation.x = k * a; g.add(m);
    b.bar([X + 0.5, TOP - 0.03, M], [X + 0.5, EAVE - 0.03, M + k * run], 0.035, 0.24, '#d0434e').bar([X + 0.24, TOP - 0.09, M], [X + 0.24, EAVE - 0.09, M + k * run], 0.5, 0.03, '#c06a2c').bar([X + 0.5, EAVE - 0.04, M + k * run], [X - 7, EAVE - 0.04, M + k * run], 0.03, 0.2, '#b23a44');
  }
  b.rod([X + 0.45, TOP + 0.07, M], [X - 7, TOP + 0.07, M], 0.08, 0.08, '#b23a44', 8);
  // window high in the gable
  const wy = 4.15, wz = 0.55; b.box(0.05, 1.12, 0.86, '#6f3222', X + 0.02, wy - 0.06, wz);
  g.add(box(0.06, 0.96, 0.7, texMat(P.streetGlass(1172), 0.15), X + 0.025, wy + 0.02, wz)); b.box(0.07, 0.96, 0.05, '#6f3222', X + 0.03, wy + 0.02, wz);
  // white house, its roof steep on the left, and the grey return on the right
  const W = -15.9, w = new THREE.Shape(); w.moveTo(0.8, 0); w.lineTo(0.8, 6.5); w.lineTo(4.6, 11.6); w.lineTo(9.5, 9.2); w.lineTo(9.5, 0);
  const white = new THREE.Mesh(new THREE.ExtrudeGeometry(w, { depth: 7, bevelEnabled: false }), mat('#f3f5f8', 0.85)); g.add(at(white, W - 7, 0, 0, Math.PI / 2));
  b.bar([W + 0.05, 6.42, -0.72], [W + 0.05, 11.62, -4.6], 0.1, 0.06, '#5b5f66').bar([W + 0.25, 6.42, -0.95], [W + 0.25, 6.4, -0.1], 0.16, 0.14, '#3d4046');
  b.box(0.3, 7.7, 1.0, '#777c82', W - 0.55, 0, -10.0).bar([W - 0.3, 7.78, -9.45], [W - 0.3, 7.6, -10.65], 0.3, 0.14, '#4c5056').rod([W - 0.3, 0, -10.52], [W - 0.3, 7.6, -10.52], 0.07, 0.07, '#33363a', 7);
  for (let y = 3; y < 7.8; y += 0.26) for (let i = 0; i < 2; i++) { const long = ((y / 0.26) | 0) % 2 === i; b.box(0.6, 0.235, long ? 0.45 : 0.28, pick(r, ['#e6ddca', '#dcd2bd', '#efe7d6']), W + 0.5, y, -4.1 + (i ? 1 : -1) * (long ? 0.15 : 0.235)); }
  b.box(0.52, 4.8, 0.66, '#a89f8e', W + 0.5, 3, -4.1).rod([W + 0.5, 7.7, -4.1], [W + 0.5, 9.4, -4.1], 0.1, 0.1, '#9aa0a6', 8);
  b.rod([-14.5, 5.3, -4.9], [-14.5, 6.9, -4.9], 0.02, 0.02, '#6b6f74', 4);
  g.add(b.build(mat('#ffffff', 0.55)));
  // bushes and trees against the far side of the wall
  const twigs = new Batch(), leaves = [], needles = [], more = crown(leaves, 1180, 0.3, 0.3, 'fruit'), onTwig = (hues, k) => (q) => { more(q); if (r() < k) leaves.push({ p: [q.x, q.y, q.z], n: [r() - 0.5, 0.7, r() - 0.5], s: 0.2 + r() * 0.14, c: shaded(r, hues, 0.9, 0.5) }); };
  const gold = ['#a9ab55', '#8d9a48', '#c0b866', '#7d8a44'], dull = ['#6c7a48', '#5a6840', '#84874e'];
  tree(twigs, 1173, -6.1, -8.1, { h: 2.75, girth: 0.04, limbs: 8, from: 0.3, reach: 0.25, onTwig: onTwig(gold, 0.22) }); tree(twigs, 1174, -6.3, -9.7, { h: 3.15, girth: 0.04, limbs: 9, from: 0.3, reach: 0.28, onTwig: onTwig(dull, 0.24) }); tree(twigs, 1175, -7.0, -12.2, { h: 2.6, girth: 0.04, limbs: 9, from: 0.3, reach: 0.3, onTwig: onTwig(gold, 0.3) });
  bush(leaves, 1176, -8.6, 2.9, -15.2, [2.1, 2.0, 1.9], 620, ['#8fa044', '#a3ae50', '#7a8c3c', '#b5b55e'], 0.5); tree(twigs, 1177, -8.6, -15.2, { h: 4, girth: 0.11, limbs: 8, levels: 2, onTwig: crown(leaves, 1181, 0.5, 0.5, 'fruit') });
  for (let i = 0; i < 380; i++) { const t = r() ** 0.7, a2 = r() * 6.28, k = (1 - t) * 1.5 * (0.6 + r() * 0.5); needles.push({ p: [-17 + Math.cos(a2) * k, 1 + t * 5.4, -18.2 + Math.sin(a2) * k], n: [Math.cos(a2), 0.4, Math.sin(a2)], s: 0.4 + r() * 0.35, c: shaded(r, ['#2f4436', '#24372c', '#3a5240']) }); }
  g.add(bare(twigs, texMat(P.bark(), 0.95)), cards(leaves, leafy(P.foliage()), { fan: 3, seed: 1178, kind: 'fruit' }), cards(needles, leafy(P.sprig()), { fan: 3, seed: 1179 }));
  return g;
}

// Dark green car at the kerb, seen down the strip between the trees.
function car() {
  const g = new THREE.Group(), paint = mat('#2c5257', 0.3, { metalness: 0.4 }), glass = mat('#1d262b', 0.1), black = mat('#17181a', 0.8), chrome = mat('#b9bec2', 0.3, { metalness: 0.4 }), shape = (pts) => { const s = new THREE.Shape(); for (const [x, y] of pts) s.lineTo(x, y); return s; };
  const solid = (pts, d, m, bevel = 0.05) => { const o = new THREE.Mesh(new THREE.ExtrudeGeometry(shape(pts), { depth: d - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 8 }), m); o.position.z = -d / 2 + bevel; g.add(o); };
  solid([[-2.0, 0.34], [-2.06, 0.66], [-1.98, 0.86], [-1.2, 0.95], [1.05, 0.95], [1.86, 0.82], [2.02, 0.62], [2.0, 0.34]], 1.62, paint);
  solid([[-1.55, 0.95], [-0.95, 1.36], [0.35, 1.38], [1.12, 0.95]], 1.4, glass, 0.06);
  solid([[-1.0, 1.35], [-0.85, 1.4], [0.3, 1.41], [0.42, 1.36]], 1.42, paint);
  for (const z of [-0.72, 0.72]) { for (const [p, q] of [[[-1.55, 0.97], [-0.98, 1.37]], [[-0.3, 0.97], [-0.3, 1.38]], [[1.12, 0.97], [0.4, 1.38]]]) { const m = new Batch().bar([...p, z], [...q, z * 0.97], 0.05, 0.07, '#ffffff'); g.add(m.build(mat('#2c5257', 0.3))); } }
  for (const x of [-1.28, 1.25]) for (const z of [-0.78, 0.78]) { const w = cyl(0.3, 0.3, 0.2, black, 0, 0, 0, 24), h = cyl(0.17, 0.17, 0.21, chrome, 0, 0, 0, 16); for (const o of [w, h]) { o.rotation.x = Math.PI / 2; o.position.set(x, 0.3, z); g.add(o); } }
  for (const z of [-0.6, 0.6]) g.add(box(0.05, 0.14, 0.34, chrome, 2.05, 0.6, z), box(0.05, 0.16, 0.28, mat('#8e1c1a', 0.4), -2.1, 0.64, z));
  g.add(box(0.08, 0.14, 1.6, black, 2.06, 0.36, 0), box(0.08, 0.14, 1.6, black, -2.08, 0.36, 0));
  return group(at(g, -1.75, 0.01, 16.75, Math.PI - 0.03));
}

export const WEST = [wall, netting, vine, runners, orchard, undergrowth, neighbours, car];
