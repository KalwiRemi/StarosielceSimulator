// The turquoise flatbed with a green tarpaulin, parked with its nose to the far fence.
// Built nose at z = 0, tail towards +z, wheels on y = 0.
import * as THREE from 'three';
import { box, rbox, cyl, mesh, mat, texMat, group, surface, n3 } from '../room/shapes.js';
import { Batch } from './kit.js';
import * as P from './paint.js';

const W = 1.96;

// Side view (z, y) pushed out across the width.
function profile(points, width, material, bevel = 0) {
  const s = new THREE.Shape();
  points.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b)));
  const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 3 });
  g.translate(0, 0, -(width - bevel * 2) / 2);
  const m = new THREE.Mesh(g, material);
  m.rotation.y = -Math.PI / 2;
  return m;
}
const arch = (c, r, y, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI; return [c + Math.cos(a) * r, y + Math.sin(a) * r]; });

function wheel(x, z, side) {
  const g = new THREE.Group(), tyre = mat('#1d1c1b', 0.85), rim = mat('#8d8c88', 0.45, { metalness: 0.4 }), dark = mat('#141414', 0.9);
  const t = mesh(new THREE.TorusGeometry(0.25, 0.092, 12, 32), tyre); t.rotation.y = Math.PI / 2; t.scale.z = 1.15;
  const disc = cyl(0.19, 0.19, 0.1, rim, 0, 0, 0, 28); disc.rotation.z = Math.PI / 2; disc.position.set(side * 0.01, 0, 0);
  const hub = cyl(0.06, 0.07, 0.05, rim, 0, 0, 0, 16); hub.rotation.z = Math.PI / 2; hub.position.set(side * 0.075, 0, 0);
  g.add(t, disc, hub);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283, h = cyl(0.02, 0.02, 0.012, dark, 0, 0, 0, 8); h.rotation.z = Math.PI / 2; h.position.set(side * 0.062, Math.cos(a) * 0.135, Math.sin(a) * 0.135); g.add(h); }
  g.position.set(x, 0.342, z);
  return g;
}

export function buildTruck() {
  const paint = mat('#128a86', 0.34, { metalness: 0.15 }), seam = mat('#06333d', 0.7), glass = mat('#27343c', 0.06, { metalness: 0.5 }), bright = mat('#b9cfda', 0.08, { metalness: 0.7 }), grey = mat('#4a5054', 0.6), black = mat('#141516', 0.7), white = mat('#d8d6cc', 0.5), steel = mat('#2a2826', 0.8);
  const g = new THREE.Group(), left = -W / 2;
  g.add(profile([[0.06, 0.5], [0.03, 0.82], [0.1, 1.0], [0.5, 1.24], [0.62, 1.32], [1.2, 2.12], [1.42, 2.24], [2.3, 2.27], [2.36, 2.2], [2.36, 0.46], ...arch(0.93, 0.43, 0.38), [0.42, 0.5]], W, paint, 0.05));
  // windscreen, side glass and quarter light, door lines, handle, mirror
  const screen = (w, material, off) => { const m = mesh(new THREE.PlaneGeometry(w, 0.94), material, 0, 1.73 + off * 0.6, 0.93 - off * 0.8); m.rotation.set(-0.628, Math.PI, 0, 'YXZ'); return m; };
  g.add(screen(1.66, black, 0.052), screen(1.56, bright, 0.056));
  const pane = (pts, material, off) => { const s = new THREE.Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), material); m.rotation.y = -Math.PI / 2; m.position.x = left - off; return m; };
  g.add(pane([[0.94, 1.3], [1.4, 2.03], [2.02, 2.07], [2.04, 1.3]], black, 0.003), pane([[1.27, 1.34], [1.27, 1.78], [1.44, 1.99], [1.98, 2.03], [2.0, 1.34]], glass, 0.006), pane([[1.0, 1.34], [1.23, 1.7], [1.23, 1.34]], bright, 0.006));
  const line = (y0, y1, z) => box(0.006, y1 - y0, 0.014, seam, left - 0.002, y0, z);
  g.add(line(0.86, 1.3, 0.93), line(0.5, 2.1, 2.09), box(0.006, 0.012, 0.7, seam, left - 0.002, 0.52, 1.74), box(0.006, 0.02, 1.1, seam, left - 0.003, 0.98, 1.52), rbox(0.03, 0.05, 0.16, 0.01, black, left - 0.012, 1.16, 1.92));
  g.add(rbox(0.12, 0.3, 0.17, 0.03, black, left - 0.2, 1.3, 1.0), box(0.16, 0.02, 0.03, black, left - 0.09, 1.34, 1.03), box(0.16, 0.02, 0.03, black, left - 0.09, 1.52, 1.03));
  // lamps, grille, bumper, plate
  g.add(rbox(W + 0.03, 0.24, 0.32, 0.05, grey, 0, 0.36, 0.1), box(0.9, 0.16, 0.03, black, 0, 0.72, 0.03, [-0.1, 0, 0]), box(0.5, 0.1, 0.01, white, 0, 0.42, -0.07));
  for (const s of [-1, 1]) g.add(rbox(0.3, 0.22, 0.12, 0.03, mat('#dfe6ea', 0.08, { metalness: 0.4 }), s * 0.78, 0.68, 0.09, [-0.2, 0, 0]), rbox(0.04, 0.16, 0.12, 0.015, mat('#d98a2b', 0.3), s * (W / 2 - 0.005), 0.72, 0.21));
  // chassis, tank, deck and drop sides
  const z0 = 2.52, z1 = 6.3, len = z1 - z0, mid = (z0 + z1) / 2, B = 1.05;
  g.add(box(0.7, 0.16, 4.2, steel, 0, 0.56, 4.2), box(1.5, 0.3, 1.0, mat('#b9b7ae', 0.6), -0.05, 0.42, 3.1), box(B * 2, 0.1, len, steel, 0, 0.84, mid));
  for (const s of [-1, 1]) {
    g.add(box(0.03, 0.36, len, white, s * B, 0.93, mid));
    for (const z of [z0 + 0.02, mid, z1 - 0.02]) g.add(box(0.045, 0.42, 0.06, mat('#8f8f8a', 0.5, { metalness: 0.3 }), s * (B + 0.005), 0.88, z));
    g.add(box(0.036, 0.015, len, mat('#8a897f', 0.7), s * (B + 0.002), 1.1, mid));
  }
  for (const z of [z0, z1]) g.add(box(B * 2, 0.36, 0.03, white, 0, 0.93, z));
  // tarpaulin over its hoops, laced down along the hem
  const tarp = texMat(P.tarpaulin(), 0.55, { side: THREE.DoubleSide }), top = 2.86;
  for (const s of [-1, 1]) g.add(surface((u, v) => { const hoop = Math.cos(u * 6.283 * 3) * 0.5 + 0.5; return [s * (B + 0.03 - v * 0.03 - (1 - hoop) * 0.03 * Math.sin(v * 3.1) + n3(u * 7, v * 3, s * 4) * 0.022), 1.27 + v * (top - 1.27) - (v > 0.96 ? (1 - hoop) * 0.02 : 0) + (v < 0.04 ? Math.sin(u * 60) * 0.012 : 0), s > 0 ? z1 - u * len : z0 + u * len]; }, 60, 16, tarp, [1, 1]));
  g.add(surface((u, v) => [(u - 0.5) * B * 2 * 0.99, top + Math.sin(u * 3.14) * 0.05 - (0.5 - Math.cos(v * 6.283 * 3) * 0.5) * 0.05, z1 - v * len], 14, 40, tarp, [0.6, 1]));
  for (const [z, s] of [[z0 - 0.02, -1], [z1 + 0.02, 1]]) g.add(surface((u, v) => [s * (u - 0.5) * B * 2, 1.27 + v * (top - 1.24), z + n3(u * 4, v * 3, z) * 0.02 * s], 14, 12, tarp, [0.55, 1]));
  const lace = new Batch();
  for (let i = 0; i < 18; i++) { const z = z0 + 0.1 + (i / 18) * (len - 0.1), d = (len - 0.1) / 18; lace.rod([-B - 0.03, 1.3, z], [-B - 0.03, 1.19, z + d * 0.5], 0.005, 0.005, '#16211f', 4).rod([-B - 0.03, 1.19, z + d * 0.5], [-B - 0.03, 1.3, z + d], 0.005, 0.005, '#16211f', 4); }
  for (const x of [-B, B]) lace.rod([x, 1.28, z0], [x, 1.28, z1], 0.008, 0.008, '#c9c6b8', 4);
  // mudguards
  for (const s of [-1, 1]) { const m = profile([...arch(5.0, 0.46, 0.4), ...arch(5.0, 0.42, 0.4).reverse()], 0.26, black); m.position.x = s * 0.9; g.add(m); }
  g.add(lace.build(mat('#ffffff', 0.8)));
  for (const s of [-1, 1]) g.add(wheel(s * 0.87, 0.93, s), wheel(s * 0.9, 5.0, s));
  g.add(box(1.6, 0.05, 0.05, black, 0, 0.5, z1 + 0.05), ...[-1, 1].map((s) => box(0.3, 0.12, 0.05, mat('#a8261d', 0.3), s * 0.8, 0.62, z1 + 0.05)));
  return group(g);
}
