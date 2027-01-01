// High along the bathroom's west wall: the long water heater with its valves, the cistern
// over the lavatory and the socket between the two.
import * as THREE from 'three';
import * as P from './bathPaint.js';
import { box, rbox, cyl, lathe, cable, mesh, mat, texMat, group, at, surface, heap, garment, weld, n3 } from './shapes.js';

const white = mat('#dedbd0', 0.4), cream = mat('#d6d2bf', 0.38), green = mat('#1f5f48', 0.38), dark = mat('#17201c', 0.45), chrome = mat('#c9c8c4', 0.2, { metalness: 0.85 }), iron = mat('#2a2622', 0.6), rust = mat('#5a3a22', 0.85);

// Hand wheel of a valve, its spindle along `axis`.
function wheel(x, y, z, axis, m = dark) {
  const g = group(mesh(new THREE.TorusGeometry(0.024, 0.0075, 8, 20), m), mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.03, 10), chrome, 0, 0, 0.012, [Math.PI / 2, 0, 0]));
  for (let i = 0; i < 6; i++) { const a = i * 1.047; g.add(mesh(new THREE.SphereGeometry(0.009, 8, 6), m, Math.cos(a) * 0.029, Math.sin(a) * 0.029, 0)); }
  for (const a of [0, 1.57]) g.add(mesh(new THREE.BoxGeometry(0.044, 0.007, 0.006), m, 0, 0, 0, [0, 0, a]));
  g.position.set(x, y, z); if (axis === 'x') g.rotation.y = Math.PI / 2;
  return g;
}

// r across from its middle, lying from z0 to z1 with the domes beyond them.
export const boilerOf = ({ x0, z0 }) => ({ x: x0 + 0.33, y: 1.875, r: 0.27, z0: z0 + 0.13, z1: z0 + 1.13, dome: 0.1 });

function boiler(room, tiles) {
  const b = boilerOf(room), { x, y, r, z0, z1, dome } = b, A = room.x0, N = room.z0, g = new THREE.Group(), len = z1 - z0;
  g.add(mesh(new THREE.CylinderGeometry(r, r, len, 72, 1, true), texMat(P.boilerSide(), 0.26), x, y, (z0 + z1) / 2, [Math.PI / 2, 0, 0]));
  const end = texMat(P.boilerEnd(), 0.34), plain = mat('#d6d2c2', 0.28), curve = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 1.5708; return [r * Math.cos(a), dome * Math.sin(a)]; });
  for (const [m, z, s] of [[end, z1, 1], [plain, z0, -1]]) {
    const d = lathe(curve, m, x, y, z, 64), p = d.geometry.attributes.position, uv = d.geometry.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / r / 2 + 0.5, 0.5 - (s * p.getZ(i)) / r / 2);
    d.rotation.x = (s * Math.PI) / 2; g.add(d);
  }
  const seam = mat('#8f8a78', 0.5);
  for (const z of [z0 + 0.015, z0 + 0.1, z1 - 0.1, z1 - 0.015]) g.add(mesh(new THREE.TorusGeometry(r + 0.001, 0.0045, 6, 72), seam, x, y, z));
  // it rests on two irons over a painted batten along the top of the tiles
  g.add(box(0.028, 0.095, room.z1 - N - 0.62, mat('#c6bdb6', 0.6), A + 0.014, tiles + 0.005, N + (room.z1 - N - 0.62) / 2), box(0.034, 0.012, room.z1 - N - 0.62, mat('#9a918a', 0.7), A + 0.017, tiles + 0.06, N + (room.z1 - N - 0.62) / 2));
  for (const z of [z0 + 0.5, z1 - 0.1]) g.add(box(0.42, 0.024, 0.026, iron, A + 0.21, y - r - 0.02, z), box(0.022, 0.25, 0.026, iron, A + 0.042, y - r - 0.25, z), cable([[A + 0.05, y - r - 0.22, z], [A + 0.27, y - r - 0.018, z]], 0.008, iron, 2), at(heap(0.02, 0.05, 0.018, rust, 1821, { detail: 2 }), A + 0.046, y - r - 0.22, z + 0.01));
  // drain with a tap by the window, a branch off it to the wall
  const px = x - 0.03, pz = N + 0.2, by = 1.5;
  g.add(cyl(0.018, 0.018, 0.26, white, px, 1.38, pz, 16), cyl(0.024, 0.024, 0.028, white, px, 1.56, pz, 12), cyl(0.023, 0.023, 0.03, white, px, by - 0.015, pz, 12), mesh(new THREE.CylinderGeometry(0.014, 0.014, px - A, 14), white, (A + px) / 2, by, pz, [0, 0, Math.PI / 2]), wheel(A + 0.1, by, pz + 0.045, 'z'), cyl(0.011, 0.011, 0.045, white, A + 0.1, by, pz + 0.01, 10));
  g.add(cyl(0.016, 0.02, 0.06, chrome, px, 1.33, pz, 14), cable([[px, 1.35, pz], [px + 0.02, 1.335, pz + 0.012], [px + 0.026, 1.3, pz + 0.014]], 0.011, chrome, 10), wheel(px - 0.05, 1.375, pz + 0.008, 'x', green));
  // feed into the near end, a valve on it, and the pipe it comes down by
  g.add(cable([[x - 0.02, y - 0.17, z1 + 0.05], [x - 0.03, y - 0.19, z1 + 0.1], [x - 0.09, y - 0.215, z1 + 0.11], [A + 0.09, y - 0.215, z1 + 0.105], [A + 0.06, y - 0.19, z1 + 0.1], [A + 0.06, y - 0.1, z1 + 0.1]], 0.021, white, 40), cyl(0.027, 0.027, 0.03, white, A + 0.06, y - 0.15, z1 + 0.1, 14), cyl(0.02, 0.02, 0.07, chrome, A + 0.06, y - 0.1, z1 + 0.1, 14), wheel(A + 0.085, y - 0.06, z1 + 0.13, 'z'), cyl(0.014, 0.014, room.h - y + 0.04, white, A + 0.06, y - 0.04, z1 + 0.1, 14), cyl(0.014, 0.014, room.h - y + 0.1, white, A + 0.03, y - 0.1, z1 + 0.19, 14));
  // old clothes pushed in on top, some of them hanging down towards the window
  const cloth = mat('#17181f', 0.92, { side: THREE.DoubleSide });
  g.add(at(heap(0.2, 0.075, 0.36, cloth, 651, { detail: 4 }), x - 0.04, y + r + 0.01, z0 + 0.34), at(heap(0.13, 0.06, 0.13, mat('#2b3140', 0.9), 652, { detail: 3 }), x - 0.05, y + r + 0.015, z0 + 0.8));
  g.add(surface((u, v) => { const a = 0.35 + v * 0.95 + n3(u * 4, v * 2, 6) * 0.12; return [x + Math.sin(a) * (r + 0.01), y + Math.cos(a) * (r + 0.01), z0 + 0.12 + u * 0.3 + n3(v * 3, u, 2) * 0.03]; }, 18, 18, cloth), at(garment(0.2, 0.46, 0.09, mat('#1c2130', 0.95), 655, { sleeves: false }), A + 0.31, room.h - 0.06, N + 0.07));
  return g;
}

// Cistern on its iron shelf, high over the lavatory at `z`, and the pipe down from it.
function cistern(room, z, bowl) {
  const g = new THREE.Group(), A = room.x0, y = 1.56, w = 0.54, h = 0.4, x = A + 0.115, aged = mat('#cfc8ac', 0.42), line = mat('#bab394', 0.5);
  g.add(rbox(0.2, h, w, 0.035, aged, x, y, z), rbox(0.215, 0.035, w + 0.016, 0.014, white, x, y + h - 0.01, z), rbox(0.18, 0.03, w - 0.05, 0.012, cream, x, y - 0.012, z));
  g.add(rbox(0.02, h - 0.075, w - 0.085, 0.03, aged, x + 0.0945, y + 0.03, z));
  for (const dz of [-0.11, 0.1]) g.add(box(0.002, h - 0.16, 0.004, line, x + 0.1045, y + 0.07, z + dz));
  for (const s of [-1, 1]) g.add(box(0.24, 0.022, 0.022, iron, A + 0.12, y - 0.035, z + s * 0.23), cable([[A + 0.02, y - 0.26, z + s * 0.23], [A + 0.22, y - 0.03, z + s * 0.23]], 0.009, green, 2), box(0.018, 0.27, 0.022, iron, A + 0.01, y - 0.28, z + s * 0.23));
  g.add(box(0.022, 0.022, w, iron, A + 0.225, y - 0.035, z));
  const px = A + 0.055;
  g.add(cyl(0.034, 0.034, 0.045, white, px + 0.02, y - 0.055, z, 18), cable([[px + 0.02, y - 0.05, z], [px + 0.016, y - 0.12, z], [px, y - 0.2, z], [px, 1.0, z], [px, 0.5, z], [px + 0.01, 0.36, z], [px + 0.05, 0.31, z], [bowl, 0.31, z]], 0.0215, white, 60), cyl(0.027, 0.027, 0.05, white, px + 0.004, y - 0.19, z, 16));
  return g;
}

// Double socket on the wall, flex in clips coming down to it from the ceiling.
function socket(room, z) {
  const A = room.x0, y = 1.66, g = group(rbox(0.036, 0.135, 0.07, 0.008, cream, A + 0.018, y, z), cable([[A + 0.01, room.h, z + 0.05], [A + 0.01, y + 0.3, z + 0.052], [A + 0.01, y - 0.02, z + 0.05], [A + 0.012, y - 0.03, z + 0.02], [A + 0.012, y + 0.01, z]], 0.0045, mat('#8d8778', 0.6), 40));
  // joint between two boards of the wall, clips nailed along it
  g.add(box(0.003, room.h - 1.52, 0.006, mat('#5a4a38', 0.8), A + 0.002, 1.52, z + 0.085));
  for (const dy of [0.036, 0.1]) { g.add(mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.004, 24), white, A + 0.037, y + dy, z, [0, 0, Math.PI / 2]), mesh(new THREE.TorusGeometry(0.024, 0.0018, 6, 24), iron, A + 0.039, y + dy, z, [0, Math.PI / 2, 0])); for (const s of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.004, 8), iron, A + 0.0385, y + dy, z + s * 0.01, [0, 0, Math.PI / 2])); }
  for (const dy of [0.25, 0.42, 0.57]) g.add(box(0.014, 0.006, 0.014, white, A + 0.01, y + dy, z + 0.052));
  return g;
}

export const buildHigh = (room, { tiles, lavatory, bowl, plug }) => weld(group(boiler(room, tiles), cistern(room, lavatory, bowl), socket(room, plug)));
