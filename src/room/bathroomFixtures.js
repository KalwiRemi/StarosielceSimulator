// What stands along the bathroom's west wall, from the window to the door: bath, washer
// with a wringer, the boarded-over sink and the lavatory.
import * as THREE from 'three';
import * as T from './textures.js';
import { bucket } from './kitchenCorner.js';
import { box, rbox, cyl, lathe, cable, mesh, mat, texMat, glassMat, group, at, surface, crumple, n3 } from './shapes.js';

export const FAUCET_Z = -5.56; // taps, and the middle of the sink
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
function bath(A, N) {
  const g = new THREE.Group(), L = 1.56, W = 0.69, cx = A + 0.01 + L / 2, cz = N + 0.01 + W / 2, f = superellipse(L / 2, W / 2, 0.14), inner = superellipse(L / 2 - 0.05, W / 2 - 0.05, 0.3), foot = superellipse(0.56, 0.17, 0.42, -0.08);
  const inside = texMat(T.bathEnamel(), 0.28, { side: THREE.DoubleSide });
  const tub = loft([[f, 0.985, 0.572], [f, 0.998, 0.58], [f, 1, 0.6], [f, 0.995, 0.616], [f, 0.98, 0.62], [inner, 1.03, 0.62], [inner, 1, 0.61], [inner, 0.975, 0.56], [inner, 0.93, 0.42], [foot, 1.16, 0.26], [foot, 1, 0.225], [foot, 0.5, 0.215], [foot, 0, 0.213]], inside, 96);
  const p = tub.geometry.attributes.position, uv = tub.geometry.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / L + 0.5, p.getZ(i) / W + 0.5);
  g.add(at2(tub, cx, 0, cz), box(L - 0.03, 0.575, 0.02, mat('#17110e', 0.75), cx, 0, N + W - 0.012), box(0.02, 0.575, W - 0.03, mat('#17110e', 0.75), A + L - 0.01, 0, cz));
  // overflow, waste and the rust that has eaten in between them
  const rust = mat('#5c3c1e', 0.8), hx = A + 0.115;
  g.add(mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.012, 24), chrome, hx, 0.47, cz + 0.02, [0, 0, Math.PI / 2 - 0.3]), mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.014, 18), rust, hx + 0.003, 0.47, cz + 0.02, [0, 0, Math.PI / 2 - 0.3]));
  g.add(cyl(0.034, 0.034, 0.006, rust, A + 0.36, 0.222, cz, 22), cyl(0.022, 0.022, 0.008, black, A + 0.36, 0.222, cz, 18));
  for (const [x, z, s] of [[0.52, -0.03, 0.022], [0.62, 0.07, 0.014], [0.45, 0.1, 0.01]]) { const m = cyl(s, s, 0.004, rust, A + x, 0.224, cz + z, 14); m.scale.z = 0.6; g.add(m); }
  // pink basin and two milky bowls stood in it
  const pink = mat('#d4626a', 0.42, { side: THREE.DoubleSide }), milky = mat('#d3c6a6', 0.35, { side: THREE.DoubleSide });
  const bowl = (r, h, m) => lathe([[0, 0], [r * 0.72, 0], [r * 0.76, 0.012], [r * 0.97, h - 0.012], [r * 1.05, h - 0.008], [r * 1.05, h], [r * 0.95, h], [r * 0.73, 0.018], [0, 0.012]], m, 0, 0, 0, 44);
  g.add(at2(bowl(0.215, 0.17, pink), A + 1.2, 0.4, cz + 0.02), at2(bowl(0.13, 0.12, milky), A + 0.86, 0.235, cz + 0.03), at2(bowl(0.12, 0.1, milky), A + 0.875, 0.275, cz + 0.02), at2(bowl(0.16, 0.16, milky), A + 1.18, 0.245, cz));
  // mixer with its shower hose looped back on itself
  const fz = cz + 0.06, fy = 0.93, x = A + 0.085;
  g.add(mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.17, 16), chrome, x, fy, fz, [Math.PI / 2, 0, 0]), cyl(0.019, 0.019, 0.075, chrome, x, fy - 0.02, fz, 16), cable([[x, fy, fz], [x + 0.06, fy + 0.005, fz], [x + 0.12, fy, fz], [x + 0.135, fy - 0.03, fz]], 0.0125, chrome, 24));
  for (const s of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.013, 0.02, 0.07, 14), chrome, x - 0.04, fy, fz + s * 0.07, [0, 0, Math.PI / 2]), mesh(new THREE.CylinderGeometry(0.023, 0.018, 0.034, 6), chrome, x, fy, fz + s * 0.105, [Math.PI / 2, 0, 0]));
  g.add(rbox(0.045, 0.022, 0.07, 0.008, mat('#d8d4c6', 0.35), x + 0.02, fy + 0.075, fz - 0.01, [0, 0.3, 0.35]));
  const hose = [[x, fy + 0.05, fz], [x + 0.01, fy + 0.09, fz + 0.03], [x + 0.02, fy + 0.07, fz + 0.075], [x + 0.03, fy - 0.05, fz + 0.09], [x + 0.045, fy - 0.2, fz + 0.075], [x + 0.055, fy - 0.27, fz + 0.045], [x + 0.055, fy - 0.24, fz + 0.015], [x + 0.03, fy - 0.12, fz + 0.005], [x, fy - 0.02, fz]];
  g.add(cable(hose, 0.0085, chrome, 80));
  const curve = new THREE.CatmullRomCurve3(hose.map((q) => new THREE.Vector3(...q))), ribs = new THREE.InstancedMesh(new THREE.TorusGeometry(0.0088, 0.0017, 5, 10), mat('#4e4b45', 0.4, { metalness: 0.5 }), 90), o = new THREE.Object3D();
  for (let i = 0; i < 90; i++) { const t = (i + 0.5) / 90; o.position.copy(curve.getPointAt(t)); o.lookAt(o.position.clone().add(curve.getTangentAt(t))); o.updateMatrix(); ribs.setMatrixAt(i, o.matrix); }
  g.add(ribs);
  // plunger on the corner of the rim, broomstick against the pipe
  g.add(lathe([[0.055, 0], [0.058, 0.012], [0.045, 0.045], [0.02, 0.062], [0.014, 0.085], [0, 0.085]], black, A + 0.1, 0.62, N + W - 0.075, 26), mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.28, 12), mat('#7d5232', 0.6), A + 0.095, 0.835, N + W - 0.07, [0.05, 0, 0.03]));
  g.add(cable([[A + 0.085, 1.38, -6.165], [A + 0.17, 0.7, -6.19], [A + 0.25, 0.01, -6.215]], 0.0145, mat('#7a4c34', 0.55), 6), mesh(new THREE.SphereGeometry(0.0145, 12, 8), mat('#7a4c34', 0.55), A + 0.085, 1.38, -6.165));
  g.add(chips(70, 661, ['#e6e1d3', '#6d5433', '#a78d61'], (r) => { const s = r() < 0.7; return s ? [A + 0.05 + r() * 1.4, 0.623, N + W - 0.03 - r() * 0.02] : [A + 0.03 + r() * 0.03, 0.623, N + 0.05 + r() * 0.6]; }, 0.007));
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
  const plank = texMat(T.wood('#77543c', '#3b261a', 665, true), 0.7), by = top + 0.012;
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
  const mug = mat('#17505a', 0.22, { side: THREE.DoubleSide }), mx = A + 0.165, mz = z - 0.215;
  g.add(lathe([[0, 0], [0.05, 0], [0.056, 0.006], [0.059, 0.108], [0.064, 0.114], [0.0615, 0.117], [0.056, 0.11], [0.053, 0.008], [0, 0.005]], mug, mx, y, mz, 44), cable([[mx + 0.035, y + 0.082, mz - 0.046], [mx + 0.055, y + 0.086, mz - 0.074], [mx + 0.062, y + 0.06, mz - 0.083], [mx + 0.052, y + 0.036, mz - 0.069], [mx + 0.034, y + 0.032, mz - 0.044]], 0.0055, mug, 24));
  g.add(cyl(0.056, 0.058, 0.03, mat('#a5b9b4', 0.8), A + 0.12, y, z + 0.185, 30), cyl(0.05, 0.056, 0.028, mat('#c98d7c', 0.85), A + 0.12, y + 0.029, z + 0.185, 30), at(crumple(0.07, 0.026, 0.06, mat('#dfe6e2', 0.15, { transparent: true, opacity: 0.35 }), 668, { rough: 0.03, detail: 3 }), A + 0.21, y + 0.016, z + 0.075), at(crumple(0.03, 0.014, 0.026, mat('#2f9488', 0.4), 669, small), A + 0.215, y + 0.012, z + 0.065));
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
  // lid: thick square-shouldered board, seat ring still stuck to it
  const w = 0.37, h = 0.43, q = 0.045, s = new THREE.Shape();
  s.moveTo(-w / 2 + 0.012, 0); s.lineTo(w / 2 - 0.012, 0); s.quadraticCurveTo(w / 2, 0, w / 2, 0.02); s.lineTo(w / 2 - 0.012, h - q); s.quadraticCurveTo(w / 2 - 0.016, h, w / 2 - q - 0.01, h); s.lineTo(-w / 2 + q + 0.01, h); s.quadraticCurveTo(-w / 2 + 0.016, h, -w / 2 + 0.012, h - q); s.lineTo(-w / 2, 0.02); s.quadraticCurveTo(-w / 2, 0, -w / 2 + 0.012, 0);
  const face = texMat(T.grimyLid(), 0.42); face.map.repeat.set(1 / w, 1 / h); face.map.offset.set(0.5, 0);
  const lid = group(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2, curveSegments: 8 }), face));
  const seat = mesh(new THREE.TorusGeometry(0.142, 0.009, 8, 48), mat('#b9a684', 0.5), 0, 0.24, 0.024); seat.scale.set(1, 1.05, 0.7); lid.add(seat);
  const brass = mat('#a78d66', 0.5, { metalness: 0.4 }), rusty = mat('#7a4d25', 0.85);
  lid.add(rbox(0.29, 0.035, 0.02, 0.004, brass, 0, 0.004, 0.034));
  for (const k of [-0.11, 0.085]) lid.add(rbox(0.05, 0.045, 0.024, 0.006, rusty, k, -0.004, 0.034), mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.075, 8), brass, k + 0.01, -0.02, 0.045, [0.7, 0, 0.1]), mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.065, 8), brass, k - 0.012, -0.018, 0.045, [0.8, 0, -0.1]));
  lid.position.set(-0.215, y + 0.035, -0.02); lid.rotation.set(0, Math.PI / 2 + 0.16, 0); lid.rotateZ(-0.13); lid.rotateX(-0.27);
  g.add(lid);
  return at(g, x, 0, z);
}

export function buildFixtures({ x0: A, z0: N, z1: S }) {
  const red = mat('#a01f1f', 0.45), basket = new THREE.Group(), orange = mat('#c8742a', 0.5, { side: THREE.DoubleSide });
  // orange laundry basket: two hoops, a base and slats between
  basket.add(cyl(0.115, 0.115, 0.012, orange, 0, 0, 0, 30));
  for (const [r, y] of [[0.12, 0.05], [0.133, 0.16], [0.138, 0.2]]) basket.add(mesh(new THREE.TorusGeometry(r, 0.009, 8, 36), orange, 0, y, 0, [Math.PI / 2, 0, 0]));
  for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283; basket.add(mesh(new THREE.BoxGeometry(0.004, 0.2, 0.02), orange, Math.cos(a) * 0.127, 0.1, Math.sin(a) * 0.127, [0, -a, 0])); }
  return group(bath(A, N), washer(A + 0.37, -5.95), sink(A), lavatory(A + 0.4, S - 0.285), at(basket, A + 0.95, 0, -6.08), at2(bucket(0.13, 0.22, red), A + 0.99, 0, S - 0.62));
}
