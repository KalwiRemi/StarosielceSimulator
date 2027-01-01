// What stands along the bathroom's west wall, from the window to the door: bath, washer
// with a wringer half under the boarded-over sink, and close beside that the lavatory.
import * as THREE from 'three';
import * as T from './textures.js';
import * as P from './bathPaint.js';
import { bucket } from './kitchenCorner.js';
import { box, rbox, cyl, lathe, cable, mesh, mat, texMat, glassMat, group, at, surface, crumple, n3 } from './shapes.js';

export const FAUCET_Z = -5.47; // taps, and the middle of the sink
export const RIM = 0.62; // height of the bath
const chrome = mat('#c9c8c4', 0.2, { metalness: 0.85 }), black = mat('#161518', 0.5), wood = mat('#c9a878', 0.7), enamel = mat('#e4e3de', 0.22, { side: THREE.DoubleSide });
const small = { detail: 3 };
const at2 = (o, x, y, z) => { o.position.set(x, y, z); return o; };

// Scattered flakes: n thin crumbs of about `size`, placed by where(rng).
export function chips(n, seed, colors, where, size) {
  const r = T.rng(seed), im = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1), mat('#ffffff', 0.9), n), o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const s = size * (0.35 + r() ** 2 * 1.3);
    o.position.set(...where(r)); o.rotation.set(r() * 0.5, r() * 6.3, r() * 0.5); o.scale.set(s, s * 0.35, s * (0.5 + r() * 0.7)); o.updateMatrix();
    im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.set(colors[(r() * colors.length) | 0]));
  }
  im.frustumCulled = false;
  return im;
}

// Vessel lofted through rings [outline, scale, y, shift along x]. An outline gives
// [x, z] for an angle; the end of one ring blends straight into the next.
function loft(rings, material, sides = 72) {
  return surface((u, v) => {
    const q = v * (rings.length - 1), i = Math.min(rings.length - 2, Math.floor(q)), k = q - i, a = -u * Math.PI * 2;
    const [p, s] = [rings[i], rings[i + 1]].map(([f, scale, y, dx = 0]) => { const [x, z] = f(a); return [x * scale + dx, y, z * scale]; });
    return p.map((n, j) => n + (s[j] - n) * k);
  }, sides, (rings.length - 1) * 2, material);
}
const superellipse = (ax, az, n = 1, shift = 0) => (a) => { const c = Math.cos(a), s = Math.sin(a); return [shift + ax * Math.sign(c) * Math.abs(c) ** n, az * Math.sign(s) * Math.abs(s) ** n]; };

// Tub along the window wall, taps on the wall at its head.
function bath(A, N, L) {
  const g = new THREE.Group(), W = 0.69, cx = A + 0.01 + L / 2, cz = N + 0.01 + W / 2, f = superellipse(L / 2, W / 2, 0.14), inner = superellipse(L / 2 - 0.05, W / 2 - 0.05, 0.3), foot = superellipse(L * 0.36, 0.17, 0.42, -0.05);
  const inside = texMat(P.tubDirt(), 0.3, { side: THREE.DoubleSide });
  const tub = loft([[f, 0.985, 0.572], [f, 0.998, 0.58], [f, 1, 0.6], [f, 0.995, 0.616], [f, 0.98, 0.62], [inner, 1.03, 0.62], [inner, 1, 0.61], [inner, 0.975, 0.56], [inner, 0.93, 0.42], [foot, 1.16, 0.26], [foot, 1, 0.225], [foot, 0.5, 0.215], [foot, 0, 0.213]], inside, 96);
  const p = tub.geometry.attributes.position, uv = tub.geometry.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / L + 0.5, p.getZ(i) / W + 0.5);
  g.add(at2(tub, cx, 0, cz), box(L - 0.03, 0.575, 0.02, mat('#17110e', 0.75), cx, 0, N + W - 0.012), box(0.02, 0.575, W - 0.03, mat('#17110e', 0.75), A + L - 0.01, 0, cz));
  // overflow, waste and the rust that has eaten in between them
  const rust = mat('#5c3c1e', 0.8), hx = A + 0.115;
  g.add(mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.012, 24), chrome, hx, 0.47, cz + 0.02, [0, 0, Math.PI / 2 - 0.3]), mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.014, 18), rust, hx + 0.003, 0.47, cz + 0.02, [0, 0, Math.PI / 2 - 0.3]));
  g.add(cyl(0.034, 0.034, 0.006, rust, A + 0.36, 0.222, cz, 22), cyl(0.022, 0.022, 0.008, black, A + 0.36, 0.222, cz, 18));
  for (const [x, z, s] of [[0.52, -0.03, 0.022], [0.62, 0.07, 0.014], [0.45, 0.1, 0.01]]) { const m = cyl(s, s, 0.004, rust, A + x, 0.224, cz + z, 14); m.scale.z = 0.6; g.add(m); }
  // pink washing-up basin stood in it, a slot for the hand at either side of its rim
  const pink = mat('#d81b78', 0.34, { side: THREE.DoubleSide }), R = 0.195, basin = group(lathe([[0, 0], [R * 0.76, 0], [R * 0.8, 0.012], [R, 0.15], [R * 1.05, 0.154], [R * 1.07, 0.162], [R * 1.05, 0.166], [R * 0.98, 0.164], [R * 0.78, 0.018], [0, 0.012]], pink, 0, 0, 0, 56));
  for (const a of [0.5, 0.5 + Math.PI]) basin.add(at(group(rbox(0.03, 0.01, 0.1, 0.004, pink, R * 1.07, 0.156, 0), box(0.01, 0.002, 0.06, mat('#5c0c34', 0.6), R * 1.085, 0.1655, 0)), 0, 0, 0, a));
  basin.position.set(A + 0.6, 0.222, cz - 0.01); basin.rotation.set(0.03, 0, 0.05); g.add(basin);
  // mixer with its shower hose looped back on itself
  const fz = cz + 0.06, fy = 0.93, x = A + 0.085;
  g.add(mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.17, 16), chrome, x, fy, fz, [Math.PI / 2, 0, 0]), cyl(0.019, 0.019, 0.075, chrome, x, fy - 0.02, fz, 16), cable([[x, fy, fz], [x + 0.06, fy + 0.005, fz], [x + 0.12, fy, fz], [x + 0.135, fy - 0.03, fz]], 0.0125, chrome, 24));
  for (const s of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.013, 0.02, 0.07, 14), chrome, x - 0.04, fy, fz + s * 0.07, [0, 0, Math.PI / 2]), mesh(new THREE.CylinderGeometry(0.023, 0.018, 0.034, 6), chrome, x, fy, fz + s * 0.105, [Math.PI / 2, 0, 0]));
  g.add(rbox(0.045, 0.022, 0.07, 0.008, mat('#d8d4c6', 0.35), x + 0.02, fy + 0.075, fz - 0.01, [0, 0.3, 0.35]));
  const hose = [[x, fy + 0.05, fz], [x + 0.01, fy + 0.09, fz + 0.03], [x + 0.02, fy + 0.07, fz + 0.1], [x + 0.03, fy - 0.01, fz + 0.15], [x + 0.045, fy - 0.11, fz + 0.14], [x + 0.055, fy - 0.17, fz + 0.065], [x + 0.055, fy - 0.16, fz - 0.03], [x + 0.045, fy - 0.08, fz - 0.085], [x + 0.03, fy + 0.02, fz - 0.07], [x + 0.02, fy + 0.07, fz - 0.01]];
  g.add(cable(hose, 0.0085, chrome, 80));
  const curve = new THREE.CatmullRomCurve3(hose.map((q) => new THREE.Vector3(...q))), ribs = new THREE.InstancedMesh(new THREE.TorusGeometry(0.0088, 0.0017, 5, 10), mat('#4e4b45', 0.4, { metalness: 0.5 }), 90), o = new THREE.Object3D();
  for (let i = 0; i < 90; i++) { const t = (i + 0.5) / 90; o.position.copy(curve.getPointAt(t)); o.lookAt(o.position.clone().add(curve.getTangentAt(t))); o.updateMatrix(); ribs.setMatrixAt(i, o.matrix); }
  g.add(ribs);
  // plunger on the corner of the rim, broomstick against the pipe
  g.add(lathe([[0.055, 0], [0.058, 0.012], [0.045, 0.045], [0.02, 0.062], [0.014, 0.085], [0, 0.085]], black, A + 0.1, 0.62, N + W - 0.075, 26), mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.28, 12), mat('#7d5232', 0.6), A + 0.095, 0.835, N + W - 0.07, [0.05, 0, 0.03]));
  g.add(cable([[A + 0.085, 1.38, -6.165], [A + 0.17, 0.7, -6.19], [A + 0.25, 0.01, -6.215]], 0.0145, mat('#7a4c34', 0.55), 6), mesh(new THREE.SphereGeometry(0.0145, 12, 8), mat('#7a4c34', 0.55), A + 0.085, 1.38, -6.165));
  g.add(chips(70, 661, ['#e6e1d3', '#6d5433', '#a78d61'], (r) => { const s = r() < 0.7; return s ? [A + 0.05 + r() * (L - 0.15), 0.623, N + W - 0.03 - r() * 0.02] : [A + 0.03 + r() * 0.03, 0.623, N + 0.05 + r() * 0.6]; }, 0.007));
  return g;
}

// White enamelled drum, half covered, with a hand wringer clamped across it.
function washer(x, z) {
  const g = new THREE.Group(), R = 0.235, h = 0.66, olive = mat('#7d7c5b', 0.4, { side: THREE.DoubleSide }), blue = mat('#86aebd', 0.35);
  g.add(lathe([[0.2, 0.03], [0.222, 0.05], [0.225, 0.3], [0.229, 0.305], [0.225, 0.31], [0.226, 0.5], [0.232, 0.505], [0.226, 0.512], [0.229, h - 0.05], [R, h - 0.045]], mat('#d3d4c6', 0.28), 0, 0, 0, 56));
  g.add(lathe([[R, h - 0.045], [R + 0.004, h - 0.025], [R + 0.002, h - 0.006], [R - 0.008, h], [R - 0.045, h + 0.002], [R - 0.054, h - 0.008], [R - 0.054, h - 0.03]], mat('#e9e9ea', 0.2, { side: THREE.DoubleSide }), 0, 0, 0, 56), mesh(new THREE.TorusGeometry(R - 0.052, 0.006, 8, 56), black, 0, h - 0.004, 0, [Math.PI / 2, 0, 0]));
  g.add(lathe([[R - 0.054, h - 0.03], [R - 0.058, h - 0.3], [R - 0.09, h - 0.34], [0, h - 0.345]], olive, 0, 0, 0, 48), cyl(R - 0.062, R - 0.062, 0.004, mat('#a39d62', 0.12), 0, h - 0.27, 0, 40), mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 16), chrome, -0.16, h - 0.1, -0.075, [0, 0, Math.PI / 2]));
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.5; g.add(box(0.03, 0.05, 0.03, black, Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17)); }
  // speckled lid over the half towards the bath
  const lid = mesh(new THREE.CylinderGeometry(R - 0.022, R - 0.022, 0.012, 40, 1, false, Math.PI / 2, Math.PI), mat('#8f9294', 0.45), 0, h + 0.01, -0.005);
  g.add(lid, chips(60, 662, ['#e8e8e6', '#c9cbca', '#5c5f60'], (r) => { const a = Math.PI + r() * Math.PI, q = Math.sqrt(r()) * 0.19; return [Math.cos(a) * q, h + 0.017, Math.sin(a) * q - 0.012]; }, 0.007));
  // wringer: rollers in a blue trough, cream gear housing, crank towards the room
  const y = h + 0.05, wz = -0.035, cream = mat('#c9ab86', 0.35);
  g.add(mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.42, 24), blue, -0.06, y, wz, [0, 0, Math.PI / 2]), mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.44, 12), mat('#d6cdb8', 0.5), -0.05, y - 0.022, wz + 0.045, [0, 0, Math.PI / 2]), rbox(0.42, 0.02, 0.07, 0.006, blue, -0.06, h + 0.005, wz));
  g.add(at(crumple(0.045, 0.045, 0.05, cream, 663, { rough: 0.02, detail: 3, floor: -1 }), 0.17, y + 0.005, wz), rbox(0.03, 0.09, 0.09, 0.01, cream, 0.18, h, wz + 0.012), mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 20), cream, -0.275, y, wz, [0, 0, Math.PI / 2]));
  g.add(cable([[0.2, y, wz], [0.24, y - 0.005, wz + 0.01], [0.275, y - 0.02, wz + 0.05], [0.29, y - 0.005, wz + 0.12], [0.31, y, wz + 0.135]], 0.007, chrome, 24), mesh(new THREE.CylinderGeometry(0.0135, 0.0135, 0.1, 16), mat('#7fb2c6', 0.35), 0.365, y, wz + 0.135, [0, 0, Math.PI / 2]));
  g.add(mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.04, 14), mat('#cfd2d4', 0.35), -0.2, h + 0.015, 0.09, [Math.PI / 2 - 0.3, 0, 0.4]));
  return at(g, x, 0, z);
}

// Bath sponge pinched in the middle.
function sponge(h, material, x, y, z) {
  const s = new THREE.Shape(Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * 6.283, q = 0.052 + 0.02 * Math.cos(2 * a); return new THREE.Vector2(Math.cos(a) * q * 1.05, Math.sin(a) * q * 1.15); }));
  const m = mesh(new THREE.ExtrudeGeometry(s, { depth: h - 0.01, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 3 }), material, x, y + 0.005, z);
  m.rotation.set(-Math.PI / 2, 0, 1.2); return m;
}

// Basin with a board across it that has become a shelf.
function sink(A) {
  const g = new THREE.Group(), z = FAUCET_Z, top = 0.83, cx = A + 0.17;
  const f = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c > 0 ? 0.325 * c : -0.165 * Math.abs(c) ** 0.3, 0.03 + 0.322 * Math.sign(s) * Math.abs(s) ** (c > 0 ? 1 : 0.35)]; };
  g.add(at2(loft([[f, 0, -0.19], [f, 0.24, -0.185], [f, 0.55, -0.155], [f, 0.84, -0.085], [f, 0.97, -0.035], [f, 1, -0.018], [f, 1, 0], [f, 0.985, 0.008], [f, 0.93, 0.006], [f, 0.905, -0.006], [f, 0.87, -0.035], [f, 0.7, -0.08], [f, 0, -0.09]], enamel), cx, top, z));
  g.add(cyl(0.022, 0.018, 0.07, mat('#cfccc4', 0.4), cx + 0.06, top - 0.25, z, 16), cable([[cx + 0.06, top - 0.24, z], [cx + 0.05, top - 0.36, z], [cx - 0.03, top - 0.42, z + 0.02], [A + 0.02, top - 0.43, z + 0.03]], 0.018, mat('#4d4f4c', 0.6), 20));
  // what has collected under the board, and crumbs along the rim
  const bits = [['#d8cfae', 0.2, -0.17], ['#4f7a5c', 0.235, -0.12], ['#e2ddd2', 0.255, -0.05], ['#c98a3c', 0.24, -0.085], ['#8f8b80', 0.17, -0.21], ['#6f8a7a', 0.26, 0.03], ['#cfc6b0', 0.24, 0.11], ['#b9b3a4', 0.18, 0.19]];
  bits.forEach(([c, x, dz], i) => g.add(at(crumple(0.035, 0.022, 0.032, mat(c, 0.6), 670 + i, small), cx + x, top - 0.012, z + dz, i)));
  g.add(chips(170, 664, ['#e8e4d8', '#8a7655', '#5b4a35', '#cfc8b6'], (r) => { const [x, dz] = f(-1.5 + r() * 3); const k = 0.9 + r() * 0.08; return [cx + x * k, top + 0.008, z + dz * k]; }, 0.0075));
  const plank = texMat(T.wood('#8b6e5e', '#4d382e', 665, true), 0.7), by = top + 0.012;
  const board = group(box(0.34, 0.024, 0.57, plank), chips(60, 666, ['#d9cfb8', '#4a3a2c', '#9c8a6d'], (r) => [r() * 0.3 - 0.15, 0.026, r() * 0.5 - 0.25], 0.006));
  g.add(at(board, A + 0.22, by, z + 0.005, 0.05));
  const y = by + 0.024;
  // a strip of painted wood along the wall, two pale laths laid on the taps
  g.add(box(0.05, 0.07, 0.44, mat('#33594d', 0.7), A + 0.03, y - 0.01, z + 0.03), mesh(new THREE.BoxGeometry(0.03, 0.02, 0.56), wood, A + 0.085, y + 0.125, z + 0.07, [0.03, 0.02, 0]), mesh(new THREE.BoxGeometry(0.03, 0.019, 0.5), mat('#d3b98d', 0.7), A + 0.15, y + 0.1, z - 0.01, [-0.05, -0.16, 0]));
  // mixer with a long swivelling spout
  const fx = A + 0.105, fy = y + 0.072;
  g.add(mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.15, 18), chrome, fx + 0.02, fy, z, [Math.PI / 2, 0.25, 0]), mesh(new THREE.SphereGeometry(0.031, 18, 12), chrome, fx, fy + 0.01, z + 0.1), mesh(new THREE.SphereGeometry(0.026, 18, 12), chrome, fx - 0.02, fy + 0.012, z - 0.075), cyl(0.017, 0.02, 0.05, chrome, fx + 0.02, fy + 0.01, z, 16));
  g.add(cable([[fx + 0.02, fy + 0.05, z], [fx + 0.022, fy + 0.085, z - 0.003], [fx + 0.03, fy + 0.108, z - 0.03], [fx + 0.06, fy + 0.112, z - 0.13], [fx + 0.09, fy + 0.112, z - 0.225], [fx + 0.1, fy + 0.095, z - 0.255], [fx + 0.102, fy + 0.065, z - 0.262]], 0.0125, chrome, 50));
  for (const [dx, dz] of [[0.07, 0.065], [0.055, -0.1]]) for (let i = 0; i < 4; i++) g.add(mesh(new THREE.BoxGeometry(0.02, 0.05, 0.016), black, fx + dx, fy, z + dz, [0.2, 0.3, i * 0.785]));
  // coils of black flex with a blue-handled iron on the end of them
  const r = T.rng(667);
  for (const [px, pz, q] of [[0.15, 0.08, 0.055], [0.25, -0.07, 0.05], [0.2, 0.0, 0.07], [0.3, -0.12, 0.04]]) g.add(cable(Array.from({ length: 11 }, (_, k) => { const a = k * 0.78 + q * 40, s = q * (0.8 + r() * 0.4); return [A + px + Math.cos(a) * s * 0.8, y + 0.006 + r() * 0.02, z + pz + Math.sin(a) * s * 1.3]; }), 0.0042, black, 70));
  g.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.085, 18), mat('#a8bfcd', 0.35), A + 0.325, y + 0.017, z - 0.17, [Math.PI / 2, 0, -0.25]), mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.14, 12), black, A + 0.325, y + 0.017, z - 0.17, [Math.PI / 2, 0, -0.25]));
  // paper roll, torn-up sheets, enamel mug, layered pink sponge, a clear bag
  const tissue = mat('#dcc9ae', 0.95, { side: THREE.DoubleSide });
  g.add(lathe([[0.021, 0.001], [0.054, 0], [0.056, 0.004], [0.056, 0.094], [0.053, 0.098], [0.021, 0.097], [0.021, 0.001]], tissue, A + 0.24, y, z - 0.045, 40), cyl(0.0205, 0.0205, 0.09, mat('#8a7458', 0.95, { side: THREE.DoubleSide }), A + 0.24, y + 0.004, z - 0.045, 24, true));
  g.add(surface((u, v) => [A + 0.24 + Math.cos(-0.3 + u * 1.2) * (0.0575 + 0.012 * v * u), y + 0.004 + v * 0.085, z - 0.045 + Math.sin(-0.3 + u * 1.2) * (0.0575 + 0.014 * v * u)], 16, 8, tissue));
  for (let i = 0; i < 8; i++) g.add(at(rbox(0.095 + r() * 0.012, 0.0016, 0.13 + r() * 0.012, 0.0007, mat(['#e6d3b6', '#dcc8a8', '#efe0c6'][i % 3], 0.95)), A + 0.305 + r() * 0.02, y + i * 0.0022, z + 0.135 + r() * 0.02, 0.35 + (r() - 0.5) * 0.5));
  const mug = mat('#14686c', 0.22, { side: THREE.DoubleSide }), mx = A + 0.165, mz = z - 0.215;
  g.add(lathe([[0, 0], [0.05, 0], [0.056, 0.006], [0.059, 0.108], [0.064, 0.114], [0.0615, 0.117], [0.056, 0.11], [0.053, 0.008], [0, 0.005]], mug, mx, y, mz, 44), cable([[mx + 0.035, y + 0.082, mz - 0.046], [mx + 0.055, y + 0.086, mz - 0.074], [mx + 0.062, y + 0.06, mz - 0.083], [mx + 0.052, y + 0.036, mz - 0.069], [mx + 0.034, y + 0.032, mz - 0.044]], 0.0055, mug, 24));
  g.add(sponge(0.03, mat('#6fa9b2', 0.9), A + 0.125, y, z + 0.2), sponge(0.03, mat('#cf8f98', 0.95), A + 0.125, y + 0.03, z + 0.2), at(crumple(0.07, 0.026, 0.06, mat('#dfe6e2', 0.15, { transparent: true, opacity: 0.35 }), 668, { rough: 0.03, detail: 3 }), A + 0.21, y + 0.016, z + 0.075), at(crumple(0.03, 0.014, 0.026, mat('#2f9488', 0.4), 669, small), A + 0.215, y + 0.012, z + 0.065), at(crumple(0.04, 0.05, 0.03, mat('#b9a488', 0.95), 671, { detail: 3, faces: 9, rough: 0.12 }), A + 0.15, y + 0.03, z + 0.1), at(crumple(0.032, 0.03, 0.045, mat('#a8937a', 0.95), 672, { detail: 3, faces: 8, rough: 0.1 }), A + 0.31, y + 0.018, z + 0.045));
  return g;
}

// Lavatory with its back to the wall, lid hanging off one hinge. Front towards +x.
function lavatory(x, z) {
  const g = new THREE.Group(), china = mat('#dfdfe8', 0.16, { side: THREE.DoubleSide });
  const O = (a) => { const c = Math.cos(a), s = Math.sin(a); return c > 0 ? [0.275 * c, 0.182 * s] : [-0.225 * Math.abs(c) ** 0.42, 0.182 * Math.sign(s) * Math.abs(s) ** 0.62 * (1 + 0.16 * c)]; };
  const I = superellipse(0.185, 0.138, 0.94, 0.05), hole = superellipse(0.185, 0.138), y = 0.4;
  g.add(loft([[O, 0.52, 0, -0.03], [O, 0.5, 0.05, -0.03], [O, 0.5, 0.17, -0.02], [O, 0.68, 0.27]], texMat(T.oldPaint('#a08c70'), 0.5)));
  g.add(loft([[O, 0.68, 0.27], [O, 0.93, y - 0.065], [O, 0.99, y - 0.04], [O, 1, y - 0.02], [O, 0.99, y - 0.005], [O, 0.97, y], [I, 1.05, y], [I, 1, y - 0.008], [hole, 0.965, y - 0.03, 0.05], [hole, 0.955, y - 0.065, 0.05], [hole, 0.9, y - 0.12, 0.05], [hole, 0.74, y - 0.16, 0.05], [hole, 0.4, y - 0.172, 0.05], [hole, 0, y - 0.175, 0.05]], china, 84));
  // tide mark round the bowl, a little water at the front of the shelf
  const ring = Array.from({ length: 40 }, (_, i) => { const [a, b] = hole((i / 39) * Math.PI * 2); return [0.05 + a * 0.957, y - 0.062 + n3(i * 0.4, 1, 1) * 0.0015, b * 0.957]; });
  g.add(cable(ring, 0.0014, mat('#4c4841', 0.8), 120));
  const pool = cyl(0.052, 0.052, 0.002, mat('#f1ecdc', 0.05), 0.12, y - 0.172, 0.02, 26); pool.scale.z = 0.8; g.add(pool);
  // rust where the hinges were
  const stain = (sx, sz, w, d, o) => { const m = mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: T.smudge(), color: '#7d5426', transparent: true, opacity: o, roughness: 0.9, depthWrite: false }), sx, y + 0.002, sz, [-Math.PI / 2, 0, 0]); m.userData.noShadow = true; g.add(m); };
  stain(-0.17, 0.085, 0.13, 0.17, 1); stain(-0.17, -0.09, 0.09, 0.1, 0.8); stain(-0.12, 0, 0.1, 0.3, 0.35);
  g.add(cyl(0.009, 0.01, 0.008, mat('#4a3a2a', 0.8), -0.165, y, -0.085, 12), rbox(0.012, 0.001, 0.005, 0.0004, mat('#40455c', 0.6), -0.09, y + 0.0005, -0.02));
  // lid: a shallow dish, egg-shaped, narrow end at the hinge; dirty inside
  const w = 0.37, h = 0.43, s = new THREE.Shape(Array.from({ length: 64 }, (_, i) => { const a = (i / 64) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), t = (q + 1) / 2; return new THREE.Vector2(c * (w / 2) * (0.8 + 0.2 * Math.min(1, t * 1.7)) * (q < -0.7 ? 1 + (-0.7 - q) * 0.9 : 1), Math.max(0.0, (t ** 0.94 - 0.035) * h * 1.036)); }));
  const face = texMat(P.lidDirt(), 0.4); face.map.repeat.set(1 / w, 1 / h); face.map.offset.set(0.5, 0);
  const lid = group(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.016, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2, curveSegments: 8 }), face));
  const hoop = s.getPoints(8).map((q) => [q.x * 0.985, q.y * 0.985 + 0.003, 0.021]); lid.add(cable([...hoop, hoop[0]], 0.0075, mat('#e0ddd4', 0.3), 180));
  const brass = mat('#a78d66', 0.5, { metalness: 0.4 }), rusty = mat('#7a4d25', 0.85);
  lid.add(rbox(0.25, 0.022, 0.014, 0.004, mat('#4e3523', 0.8), 0, 0.006, 0.026));
  for (const k of [-0.11, 0.085]) lid.add(rbox(0.05, 0.045, 0.024, 0.006, rusty, k, -0.004, 0.034), mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.075, 8), brass, k + 0.01, -0.02, 0.045, [0.7, 0, 0.1]), mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.065, 8), brass, k - 0.012, -0.018, 0.045, [0.8, 0, -0.1]));
  lid.position.set(-0.215, y + 0.035, -0.02); lid.rotation.set(0, Math.PI / 2 + 0.16, 0); lid.rotateZ(-0.13); lid.rotateX(-0.27);
  g.add(lid);
  return at(g, x, 0, z);
}

// What is kept under the sink: a white pail on a scorched board, a slotted orange bin by the
// lavatory, a red bucket at the back.
function underSink(A, z) {
  const g = new THREE.Group(), red = mat('#a01f1f', 0.45), orange = mat('#c8742a', 0.5, { side: THREE.DoubleSide }), dark = mat('#4a2a12', 0.7), bin = new THREE.Group();
  const plank = texMat(T.wood('#8a5426', '#2a140a', 681, true), 0.6); g.add(box(0.34, 0.028, 0.27, plank, A + 0.44, 0.13, z - 0.03, [0, 0.06, 0]), box(0.3, 0.13, 0.03, dark, A + 0.44, 0, z - 0.12), box(0.3, 0.13, 0.03, dark, A + 0.44, 0, z + 0.06));
  g.add(at(group(lathe([[0, 0], [0.095, 0], [0.1, 0.006], [0.12, 0.215], [0.128, 0.217], [0.128, 0.232], [0.119, 0.232], [0.098, 0.014], [0, 0.012]], enamel, 0, 0, 0, 44), cyl(0.106, 0.106, 0.002, mat('#c9cfcd', 0.06), 0, 0.1, 0, 36), cable(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * Math.PI; return [Math.cos(a) * 0.131, 0.222 - Math.sin(a) * 0.05, Math.sin(a) * 0.118]; }), 0.0035, enamel, 30)), A + 0.45, 0.158, z - 0.03, 0.5));
  // the bin: tall back with slots cut in it, low scooped front
  bin.add(rbox(0.19, 0.012, 0.15, 0.005, orange)); for (const s of [-1, 1]) bin.add(box(0.006, 0.11, 0.15, orange, s * 0.095, 0, 0, [0, 0, -s * 0.06])); bin.add(box(0.2, 0.1, 0.006, orange, 0, 0, 0.075, [0.08, 0, 0]), rbox(0.2, 0.25, 0.01, 0.004, orange, 0, 0, -0.078, [-0.1, 0, 0]), cable([[-0.1, 0.11, 0.078], [0.1, 0.11, 0.078]], 0.006, orange, 2));
  for (let i = 0; i < 4; i++) bin.add(box(0.014, 0.085, 0.004, dark, -0.054 + i * 0.036, 0.135, -0.0865 + 0.007, [-0.1, 0, 0.22]));
  bin.add(at(crumple(0.07, 0.06, 0.05, mat('#d9a679', 0.6), 683, small), 0, 0.055, 0));
  g.add(at(bin, A + 0.3, 0, z + 0.2, 1.2), at2(bucket(0.1, 0.19, red), A + 0.16, 0, z - 0.03));
  return g;
}

export const buildFixtures = ({ x0: A, z0: N, z1: S, bath: L }) => group(bath(A, N, L), washer(A + 0.37, -5.93), sink(A), lavatory(A + 0.4, S - 0.285), underSink(A, FAUCET_Z));
