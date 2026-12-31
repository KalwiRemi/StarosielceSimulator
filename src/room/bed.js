// Second bed, along the poster wall between the wall unit and the wardrobe.
import * as THREE from 'three';
import * as T from './textures.js';
import { X0 } from './shell.js';
import { box, rbox, cable, cyl, mesh, mat, texMat, group, at, surface, heap, pillow, n3 } from './shapes.js';

// Footprint, with x measured from the poster wall; the headboard stands at the z0 end, next to the wall unit.
export const BED = { x0: 0.03, x1: 0.98, z0: 0.74, z1: 3.36, y: 0.475, board: 1.13 };

const curve = (pts) => new THREE.CatmullRomCurve3(pts.map(([z, y]) => new THREE.Vector3(0, y, z)), false, 'centripetal');
const { smoothstep, lerp } = THREE.MathUtils;

// Foam mattress whose head end curls up beside the headboard on the wall side.
function mattress() {
  const w = 0.9, t = 0.11, mid = BED.y - t / 2;
  const flat = [[3.32, mid], [2.4, mid], [1.35, mid]];
  const high = curve([...flat, [1.02, mid + 0.05], [0.87, 0.66], [0.83, 1.11]]);
  const low = curve([...flat, [1.08, mid + 0.01], [0.93, mid + 0.06], [0.86, 0.6]]);
  const at2 = (s, k) => high.getPoint(s).lerp(low.getPoint(s), k);
  return surface((u, v) => {
    const s = v < 0.5 ? v * 2 : (1 - v) * 2, side = v < 0.5 ? 1 : -1;
    const k = smoothstep(u, 0.2, 0.55), p = at2(s, k), a = at2(Math.max(0, s - 0.01), k), b = at2(Math.min(1, s + 0.01), k);
    const dz = b.z - a.z, dy = b.y - a.y, l = Math.hypot(dz, dy) || 1;
    const edge = Math.sqrt(Math.max(0, 1 - Math.abs(2 * s - 1) ** 18)) * Math.sqrt(Math.max(0, 1 - Math.abs(2 * u - 1) ** 14));
    const h = side * (t / 2) * edge + n3(u * 3, s * 9, 3) * 0.006;
    return [BED.x0 + 0.01 + u * w, p.y - (dz / l) * h, p.z + (dy / l) * h];
  }, 34, 150, mat('#d9cdb8', 0.92, { side: THREE.DoubleSide }));
}

// Green blanket, flat along the wall (below the poster) and hanging over the open side.
function blanket() {
  const profile = new THREE.CatmullRomCurve3([[0.015, 0.478], [0.05, 0.486], [0.16, 0.49], [0.5, 0.488], [0.84, 0.49], [0.95, 0.462], [0.985, 0.37], [0.995, 0.25]].map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal');
  return surface((u, v) => {
    const p = profile.getPoint(v), top = 1 - smoothstep(v, 0.72, 0.86);
    const z = lerp(1.27 + 0.14 * Math.sin(v * 5 + 0.6) - 0.1 * v, BED.z1, u);
    const lump = 0.17 * Math.exp(-(((z - 1.46) / 0.2) ** 2)) * smoothstep(p.x, 0.36, 0.7); // pushed up over the spare pillow
    const fold = (1 - Math.abs(n3(z * 2.3 + v * 1.4, v * 2.6, 5))) * 0.04 + n3(z * 4.4, v * 4 + z, 8) * 0.014;
    const out = (1 - top) * (0.02 + 0.03 * Math.sin(z * 13 + n3(z * 3, 0, 1) * 4));
    const hem = v * v * v * n3(z * 1.7, 2, 2) * 0.09;
    return [Math.max(0.012, p.x + out), p.y + top * fold * 0.9 + lump * (0.35 + 0.65 * top) + hem, z];
  }, 150, 70, mat('#53706a', 0.96, { side: THREE.DoubleSide }), [3, 1.4]);
}

// Walking stick hooked over the headboard, shaft behind and crook in front.
function cane(x, angle, color) {
  const r = 0.06, zb = BED.z0 + 0.035, dx = Math.sin(angle), dz = Math.cos(angle), y = BED.board - 0.012;
  const sx = x - dx * r, sz = zb - dz * r, pts = [[sx, 0.1, sz - 0.02], [sx, 0.55, sz - 0.008], [sx, y - 0.06, sz]];
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * (1 - i / 8);
    pts.push([x + Math.cos(a) * r * dx, y + Math.sin(a) * r, zb + Math.cos(a) * r * dz]);
  }
  pts.push([x + dx * r * 1.05, y - 0.055, zb + dz * r * 1.05]);
  return cable(pts, 0.0145, mat(color, 0.3), 90);
}

// Balled-up garment; its print is bent along with the folds.
function crumpled(rx, ry, rz, material, seed) {
  const m = surface((u, v) => {
    const a = u * Math.PI * 2, b = v * Math.PI, x = Math.sin(b) * Math.cos(a), y = -Math.cos(b), z = Math.sin(b) * Math.sin(a);
    const k = 0.92 + n3(x * 1.6 + seed, y * 1.6, z * 1.6) * 0.24 + (0.5 - Math.abs(n3(x * 2.9, y * 2.9 + seed, z * 2.9))) * 0.4;
    return [x * rx * k, y * ry * k, z * rz * k];
  }, 72, 48, material);
  const p = m.geometry.attributes.position, uv = m.geometry.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / rx, y = p.getY(i) / ry, z = p.getZ(i) / rz;
    uv.setXY(i, x * 0.35 + z * 0.2 + n3(x * 1.3, y * 1.3 + seed, z * 1.3) * 0.32, y * 0.4 + z * 0.3);
  }
  material.side = THREE.DoubleSide;
  return m;
}

export function buildBed() {
  const g = new THREE.Group();
  const maroon = mat('#74343a', 0.9), len = BED.z1 - BED.z0;
  // upholstered base on short legs
  g.add(rbox(0.93, 0.28, len - 0.1, 0.05, maroon, 0.5, 0.085, (BED.z0 + BED.z1) / 2 + 0.05));
  for (const x of [0.12, 0.88]) for (const z of [0.95, 3.2]) g.add(cyl(0.022, 0.018, 0.09, mat('#2a1d15', 0.6), x, 0, z));
  g.add(mattress(), blanket());
  // laminate headboard, dark on the back, standing clear of the wall
  const front = texMat(T.wood('#c9875a', '#97582f', 261), 0.42), edge = mat('#b06a3c', 0.5), back = mat('#392417', 0.6);
  g.add(box(0.81, BED.board, 0.03, [edge, edge, edge, edge, front, back], 0.6, 0, BED.z0 + 0.035));
  g.add(cane(0.31, -1.0, '#a5622f'), cane(0.52, -0.9, '#9c5a2b'), cane(0.65, -0.15, '#553219'));

  // paisley pillow against the headboard, maroon one half under the blanket
  const paisley = pillow(0.7, 0.43, 0.2, texMat(T.paisley(), 0.9), 21);
  paisley.position.set(0.67, 0.68, 0.95); paisley.rotation.set(-0.42, 0.06, -0.07);
  const spare = pillow(0.52, 0.4, 0.17, mat('#7c2437', 0.92), 22);
  spare.position.set(0.7, 0.575, 1.3); spare.rotation.set(-1.25, 0, 0.12);
  g.add(paisley, spare);
  // crumpled striped shirt and a flowered cloth sliding off the edge
  g.add(at(crumpled(0.15, 0.085, 0.12, texMat(T.shirtStripes(), 0.9), 23), 0.62, 0.72, 1.14, 0.6));
  const path = new THREE.CatmullRomCurve3([[0.74, 0.7, 1.13], [0.86, 0.68, 1.15], [0.985, 0.57, 1.17], [1.035, 0.38, 1.2], [1.045, 0.21, 1.22]].map((p) => new THREE.Vector3(...p)));
  g.add(surface((u, v) => {
    const p = path.getPoint(v), k = (u - 0.5) * (0.13 + 0.17 * v), f = Math.sin(u * 13 + v * 2) * 0.012 + n3(u * 3, v * 3, 7) * 0.02;
    return [p.x + f, p.y + f * 0.6, p.z + k];
  }, 24, 34, texMat(T.flowerCloth(), 0.9, { side: THREE.DoubleSide }), [0.5, 1]));
  g.add(at(heap(0.12, 0.1, 0.13, mat('#a4b1ae', 0.8), 131), 1.0, 0.08, 0.98));

  // cartons parked at the foot end and a rolled-up poster in the corner
  const ribbed = mat('#18181b', 0.5);
  g.add(box(0.27, 0.23, 0.24, ribbed, 0.18, 0.52, 3.2, [0, 0.08, 0]));
  for (let i = 0; i < 6; i++) g.add(box(0.274, 0.006, 0.244, mat('#2b2b30', 0.4), 0.18, 0.56 + i * 0.03, 3.2, [0, 0.08, 0]));
  g.add(box(0.19, 0.1, 0.17, mat('#b9b8b0', 0.45), 0.17, 0.75, 3.18, [0, -0.15, 0]), box(0.192, 0.03, 0.172, mat('#8f9b3c', 0.5), 0.17, 0.757, 3.18, [0, -0.15, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.25, 20), mat('#dad7cf', 0.6), 0.09, 1.1, 3.375, [0.03, 0, 0.05]));
  g.position.x = X0;
  return g;
}
