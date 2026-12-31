// Wiatrołap: the entrance porch with its fridge, cupboards and buckets, laid out from the
// recording, and the concrete landing outside the front door.
import * as THREE from 'three';
import * as T from './textures.js';
import { H, decks, enclose, plane } from './shell.js';
import { SwingDoor, doorLeaf, doorway } from './doors.js';
import { PASSAGE, TO_PORCH, redDoor } from './hall.js';
import { bucket } from './kitchenCorner.js';
import { BATH_WIN } from './bathroom.js';
import { box, rbox, cyl, lathe, cable, mesh, mat, texMat, glassMat, group, at, surface, heap, crumple, n3 } from './shapes.js';

export const PORCH = { x0: 8.09, x1: 10.95, z0: -6.95, z1: PASSAGE.z0 - 0.1 };
export const FRONT = { gap: [8.355, 9.265], top: 2.11, out: -7.07 }; // front door, outer face of the wall
export const LANDING = { x0: 7.75, x1: 9.95, z0: -8.4, z1: FRONT.out };
export const PORCH_LAMP = { x: 9.35, y: 2.3, z: -5.1 };
export const EAST = { z0: -5.4, z1: -4.05, y0: 0.98, y1: 2.12 }, NORTH = { x0: 9.62, x1: 10.62, y0: 0.98, y1: 2.0 }; // windows
const { x0: A, x1: B, z0: F, z1: S } = PORCH;

const black = mat('#17171a', 0.55), steel = mat('#c4c5c4', 0.25, { metalness: 0.8 }), white = mat('#e4e2da', 0.4), film = mat('#e6ebea', 0.18, { transparent: true, opacity: 0.5 });
const small = { detail: 3 };
const at2 = (o, x, y, z) => { o.position.set(x, y, z); return o; };

// Two white sashes with a low rail, centred, facing +z; milky film over the lower part.
function sashes(w, h, filmed) {
  const g = new THREE.Group(), paint = texMat(T.oldPaint('#e6e6dd'), 0.45), y = -h / 2, rail = h * 0.42;
  g.add(box(w, 0.06, 0.07, paint, 0, y, 0), box(w, 0.06, 0.07, paint, 0, h / 2 - 0.06, 0), box(w, 0.04, 0.05, paint, 0, y + rail, 0));
  for (const x of [-w / 2 + 0.03, 0, w / 2 - 0.03]) g.add(box(x ? 0.06 : 0.09, h, 0.07, paint, x, y, 0));
  const panes = [plane(w, h, glassMat('#8693a0', 0.14, 0.06))];
  if (filmed) panes.push(at2(plane(w - 0.08, rail - 0.03, mat('#cfd3d4', 0.9, { transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false })), 0, y + 0.03 + rail / 2, 0.01));
  for (const p of panes) { p.userData.noShadow = true; g.add(p); }
  return g;
}

function shell(daylight) {
  const g = new THREE.Group(), wall = texMat(T.mahogany(1), 0.42), brown = texMat(T.wood('#6a3020', '#2a100a', 651), 0.45);
  g.add(enclose(PORCH, wall, { s: [[...TO_PORCH.gap, 0, TO_PORCH.top]], n: [[...FRONT.gap, 0, FRONT.top], [NORTH.x0, NORTH.x1, NORTH.y0, NORTH.y1]], e: [[EAST.z0, EAST.z1, EAST.y0, EAST.y1]] }));
  g.add(decks(PORCH, texMat(T.wornLino('#9a7d49', '#c2a566', '#5a4422', 653), 0.45), texMat(T.oldPaint('#c9bdb0'), 0.85), 1.4));
  g.add(doorway('x', FRONT.gap, [FRONT.out, F], FRONT.top, texMat(T.wood('#712a24', '#34100e', 655), 0.5), { sill: 0.035, faces: [0, 1] }));
  // the lino stops short of the far wall and leaves a pale edge
  g.add(box(TO_PORCH.gap[1] - A + 0.9, 0.006, 0.035, mat('#d6cbb2', 0.8), (A + TO_PORCH.gap[1] + 0.9) / 2, 0, S - 0.03));
  for (const [a, b, z] of [[A, 8.27, F], [9.35, B, F], [10.05, B, S]]) g.add(box(b - a, 0.07, 0.016, brown, (a + b) / 2, 0, z + (z === F ? 0.008 : -0.008)));
  // windows; the north one looks out on the yard, the east one into glare
  const ez = (EAST.z0 + EAST.z1) / 2, ey = (EAST.y0 + EAST.y1) / 2, ew = EAST.z1 - EAST.z0, eh = EAST.y1 - EAST.y0;
  g.add(at(sashes(ew, eh, true), B + 0.05, ey, ez, -Math.PI / 2), at(sashes(NORTH.x1 - NORTH.x0, NORTH.y1 - NORTH.y0), (NORTH.x0 + NORTH.x1) / 2, (NORTH.y0 + NORTH.y1) / 2, (F + FRONT.out) / 2));
  g.add(box(0.16, 0.035, ew + 0.1, white, B - 0.02, EAST.y0 - 0.035, ez), box(NORTH.x1 - NORTH.x0 + 0.1, 0.035, 0.12, white, (NORTH.x0 + NORTH.x1) / 2, NORTH.y0 - 0.035, F + 0.02));
  const glare = at(plane(ew + 1.1, eh + 1.1, daylight), B + 0.45, ey, ez, -Math.PI / 2);
  glare.userData.noShadow = true; g.add(glare); g.userData.glare = glare;
  // rust curtain drawn to the far side
  const print = T.rustCurtain();
  g.userData.cloth = texMat(print, 0.95, { side: THREE.DoubleSide, emissiveMap: print, emissive: '#ffb48c' });
  g.add(surface((u, v) => [B - 0.09 + Math.sin(u * 34 + n3(u * 3, v, 5) * 2) * 0.03 * (1.1 - 0.4 * v), 0.82 + v * 1.5, EAST.z1 - 0.16 + u * 0.5 * (1 - 0.18 * Math.sin(v * 3)) + n3(u * 2, v * 2, 7) * 0.02], 80, 14, g.userData.cloth, [0.9, 2.6]));
  g.add(at2(cyl(0.012, 0.012, ew + 1, brown), 0, 0, 0));
  const rod = g.children.at(-1); rod.rotation.x = Math.PI / 2; rod.position.set(B - 0.09, EAST.y1 + 0.22, ez + 0.1);
  // switch and its trunking by the inner door
  const sx = TO_PORCH.gap[1] + 0.125;
  g.add(rbox(0.075, 0.085, 0.04, 0.008, mat('#d9dcd6', 0.35), sx, 1.42, S - 0.022), box(0.045, 0.05, 0.004, mat('#7f8b88', 0.3), sx, 1.437, S - 0.044), box(0.026, H - 1.62, 0.016, white, sx + 0.012, 1.62, S - 0.01), cable([[sx, 1.505, S - 0.015], [sx - 0.004, 1.55, S - 0.02], [sx + 0.012, 1.63, S - 0.014]], 0.006, white, 10));
  // rubber mats in a line from door to door
  const rubber = texMat(T.ribbedMat('#2b2925', '#1c1a18'), 0.75);
  for (const [w, d, x, z, r] of [[0.55, 0.34, 9.0, -3.42, -0.06], [0.64, 0.42, 9.06, -4.12, -0.32], [0.6, 0.45, 8.98, -4.95, 0.02], [0.6, 0.42, 9.02, -5.72, 0.09], [0.56, 0.38, 8.92, -6.42, -0.05]]) g.add(at(box(w, 0.008, d, rubber), x, 0.004, z, r));
  return g;
}

// Small fridge with a veneered lower door, a black-sided appliance stood on top of it.
function fridge() {
  const g = new THREE.Group(), w = 0.56, d = 0.56, h = 1.24, side = mat('#c9c6c0', 0.4), veneer = texMat(T.wood('#c58d5b', '#8f5c33', 657), 0.45), z = -d / 2;
  g.add(rbox(w, h, d, 0.01, side), rbox(w - 0.01, 0.5, 0.045, 0.012, mat('#efeeea', 0.18), 0, 0.735, z - 0.024), box(w - 0.02, 0.63, 0.04, veneer, 0, 0.075, z - 0.02), box(0.02, 0.63, 0.044, mat('#5b3520', 0.5), -w / 2 + 0.012, 0.075, z - 0.021));
  g.add(rbox(0.026, 0.32, 0.03, 0.006, mat('#8f9294', 0.3), -w / 2 + 0.04, 0.8, z - 0.06), box(w - 0.02, 0.012, 0.05, mat('#d9b48a', 0.5), 0, 0.708, z - 0.024));
  // stickers on the side towards the door
  const r = T.rng(659);
  for (let i = 0; i < 11; i++) g.add(box(0.003, 0.035 + r() * 0.05, 0.03 + r() * 0.05, mat(['#3b4657', '#6c7480', '#26262b', '#8a4a3c', '#9aa3a6'][i % 5], 0.4), -w / 2 - 0.001, 0.86 + ((i / 4) | 0) * 0.115 + r() * 0.02, -0.2 + (i % 4) * 0.125 + r() * 0.02, [r() * 0.5 - 0.25, 0, 0]));
  const top = group(box(0.53, 0.6, 0.5, mat('#1b181c', 0.5)), box(0.535, 0.6, 0.02, mat('#8b8d8f', 0.35, { metalness: 0.4 }), 0, 0, -0.256), rbox(0.5, 0.565, 0.016, 0.004, mat('#eceef0', 0.2), 0, 0.017, -0.264));
  for (const y of [0.055, 0.5]) top.add(rbox(0.115, 0.045, 0.012, 0.004, black, 0, y, -0.272), box(0.085, 0.01, 0.008, steel, 0, y + 0.01, -0.279));
  top.add(cable([[0.1, 0.42, -0.276], [0.02, 0.36, -0.276], [-0.03, 0.26, -0.276], [0.03, 0.17, -0.276], [-0.1, 0.1, -0.276]], 0.0012, mat('#6d7072', 0.6), 24));
  g.add(at(top, 0.01, h, -0.03, 0.1), at(crumple(0.12, 0.05, 0.1, white, 660, small), 0.05, h + 0.64, 0));
  return at(g, 10.36, 0, S - d / 2 - 0.02);
}

function jar(r, h, m, lid, x, y, z) {
  return group(lathe([[0, 0], [r, 0], [r, h * 0.8], [r * 0.75, h * 0.92], [r * 0.75, h], [0, h]], m, x, y, z, 20), cyl(r * 0.82, r * 0.82, h * 0.14, lid, x, y + h * 0.95, z, 20));
}

// Base cupboards under the east window and everything stood on them.
function cupboards() {
  const g = new THREE.Group(), z0 = -5.95, z1 = -3.72, d = 0.58, top = 0.84, x = B - d, n = 4, dw = (z1 - z0) / n;
  const front = texMat(T.wood('#bd7a48', '#7a4524', 661), 0.5), carcass = mat('#5b3826', 0.7), edge = mat('#3a241b', 0.5);
  g.add(box(d - 0.02, top - 0.03, z1 - z0, carcass, B - d / 2 + 0.01, 0, (z0 + z1) / 2), box(d + 0.03, 0.03, z1 - z0 + 0.02, edge, B - d / 2 - 0.015, top - 0.03, (z0 + z1) / 2));
  for (let i = 0; i < n; i++) {
    const z = z0 + (i + 0.5) * dw, k = i % 2 ? -1 : 1;
    g.add(rbox(0.018, 0.68, dw - 0.012, 0.004, front, x - 0.002, 0.08, z), mesh(new THREE.CylinderGeometry(0.02, 0.016, 0.022, 18), black, x - 0.022, 0.68, z + k * (dw / 2 - 0.06), [0, 0, Math.PI / 2]));
  }
  // big dark pot by the fridge with a sieve and a stick across it
  const px = B - 0.33, pz = -3.96;
  g.add(lathe([[0, 0], [0.15, 0], [0.165, 0.02], [0.168, 0.235], [0.178, 0.243], [0.168, 0.243], [0.155, 0.02], [0, 0.015]], mat('#1c2421', 0.3, { side: THREE.DoubleSide }), px, top, pz, 40), lathe([[0, -0.02], [0.13, -0.004], [0.165, 0.008], [0.17, 0.002]], mat('#8d9088', 0.35, { metalness: 0.5, side: THREE.DoubleSide }), px, top + 0.25, pz, 36));
  g.add(mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.5, 10), black, px - 0.1, top + 0.3, pz + 0.05, [1.15, 0, 0.5]));
  // tray of jars, bottles, dishes
  const card = texMat(T.cardboard(), 0.85, { color: '#d6a67a' }), glass = glassMat('#b9cfd4', 0.5);
  g.add(box(0.012, 0.13, 0.5, card, B - 0.46, top, -4.5), box(0.34, 0.13, 0.012, card, B - 0.29, top, -4.25), box(0.34, 0.13, 0.012, card, B - 0.29, top, -4.75), box(0.34, 0.01, 0.5, card, B - 0.29, top, -4.5));
  g.add(jar(0.045, 0.2, white, mat('#d8dad8', 0.4), B - 0.33, top + 0.01, -4.38), jar(0.05, 0.17, mat('#3f6f78', 0.25), black, B - 0.22, top + 0.01, -4.46), jar(0.048, 0.15, glass, mat('#2d4f86', 0.4), B - 0.35, top + 0.01, -4.58), jar(0.04, 0.24, glassMat('#3f5d3a', 0.7), white, B - 0.2, top + 0.01, -4.64));
  g.add(at(crumple(0.09, 0.035, 0.07, steel, 663, small), B - 0.47, top + 0.03, -4.16), jar(0.036, 0.09, glass, steel, B - 0.5, top, -4.32));
  const r = T.rng(664);
  for (let i = 0; i < 16; i++) {
    const jx = B - 0.5 + r() * 0.38, jz = -4.86 - (i / 16) * 0.98 + r() * 0.03;
    g.add(i % 5 === 4 ? at(crumple(0.07, 0.05, 0.06, i % 2 ? film : white, 665 + i, small), jx, top + 0.04, jz) : jar(0.03 + r() * 0.018, 0.09 + r() * 0.15, [white, glass, mat('#7d3b2a', 0.4), mat('#c7b48a', 0.5), mat('#2f3a44', 0.35)][(r() * 5) | 0], [steel, black, white, mat('#a8322a', 0.4)][(r() * 4) | 0], jx, top, jz));
  }
  return g;
}

// Along the west wall: cream base unit, tall cream cupboard, red case, buckets.
function westSide() {
  const g = new THREE.Group(), cream = texMat(T.oldPaint('#e3dbb4'), 0.4), topMat = mat('#4e1f1c', 0.35), seam = mat('#6d6546', 0.8), z0 = -5.28, z1 = -4.02, d = 0.5, x = A + d;
  g.add(box(d - 0.02, 0.83, z1 - z0, cream, A + d / 2, 0.02, (z0 + z1) / 2), box(d + 0.04, 0.032, z1 - z0 + 0.03, topMat, A + d / 2 + 0.01, 0.85, (z0 + z1) / 2));
  for (let i = 0; i < 3; i++) {
    const w = (z1 - z0) / 3, z = z0 + (i + 0.5) * w;
    g.add(rbox(0.018, 0.78, w - 0.01, 0.004, cream, x, 0.05, z), box(0.004, 0.78, 0.006, seam, x - 0.004, 0.05, z + w / 2), cable([[x + 0.01, 0.76, z - 0.07], [x + 0.03, 0.72, z - 0.04], [x + 0.034, 0.65, z + 0.02], [x + 0.01, 0.6, z + 0.07]], 0.004, black, 16));
  }
  // bags and oddments on it, a white rack at the back
  const blue = mat('#79b6da', 0.32, { side: THREE.DoubleSide }), top = 0.882;
  g.add(at(crumple(0.15, 0.1, 0.13, mat('#dfe8ee', 0.35), 671, { rough: 0.02 }), A + 0.33, top + 0.06, -4.2), at(crumple(0.12, 0.09, 0.1, blue, 672, { rough: 0.02, faces: 18 }), A + 0.38, top + 0.13, -4.29), at(crumple(0.08, 0.05, 0.07, mat('#3aa3a8', 0.35), 673, small), A + 0.42, top + 0.05, -4.09), at(crumple(0.13, 0.08, 0.15, black, 674), A + 0.3, top + 0.05, -4.55), at(crumple(0.05, 0.04, 0.06, mat('#c2476a', 0.4), 675, small), A + 0.4, top + 0.03, -4.72));
  g.add(jar(0.04, 0.27, glassMat('#5c7a3d', 0.75), white, A + 0.33, top, -4.88), jar(0.045, 0.16, glassMat('#a9bf8a', 0.6), steel, A + 0.42, top, -4.98), jar(0.042, 0.14, white, black, A + 0.24, top, -5.04));
  for (const z of [-4.36, -4.98]) g.add(box(0.22, 0.02, 0.018, white, A + 0.13, top + 0.62, z), box(0.018, 0.62, 0.018, white, A + 0.23, top, z), box(0.018, 0.62, 0.018, white, A + 0.03, top, z));
  for (const y of [0.3, 0.61]) for (let i = 0; i < 5; i++) g.add(box(0.01, 0.01, 0.62, white, A + 0.04 + i * 0.045, top + y, -4.67));
  // tall cupboard
  g.add(box(0.42, 1.92, 0.5, cream, A + 0.215, 0, -5.56), box(0.004, 1.86, 0.006, seam, A + 0.427, 0.03, -5.56), box(0.43, 0.006, 0.505, seam, A + 0.215, 0.96, -5.56));
  // red case on a crate behind the buckets
  g.add(box(0.36, 0.48, 0.15, mat('#2c201b', 0.85), A + 0.24, 0, -5.9), rbox(0.46, 0.34, 0.11, 0.012, mat('#a8331f', 0.42), A + 0.27, 0.48, -5.9, [0.04, 0.05, -0.02]), cable([[A + 0.19, 0.815, -5.9], [A + 0.22, 0.85, -5.9], [A + 0.32, 0.85, -5.9], [A + 0.35, 0.812, -5.9]], 0.006, black, 20));
  // two buckets, black sack and a stick in the upper one, blue bag beside them
  const pail = mat('#cfd3d6', 0.4), bx = A + 0.31, bz = -6.17, low = bucket(0.132, 0.25, mat('#a9adb0', 0.5));
  low.add(surface((u, v) => { const a = -0.3 + u * 1.3, q = 0.1215 + v * 0.007; return [Math.cos(a) * q, 0.1 + v * 0.085, -Math.sin(a) * q]; }, 16, 1, mat('#5d4b43', 0.6, { side: THREE.DoubleSide })));
  g.add(at(low, bx, 0, bz), at(crumple(0.12, 0.05, 0.12, black, 680, small), bx, 0.235, bz), at2(bucket(0.176, 0.29, pail), bx + 0.01, 0.255, bz), at(crumple(0.13, 0.1, 0.12, mat('#1a1c26', 0.3), 676), bx - 0.01, 0.53, bz), at(crumple(0.045, 0.04, 0.05, mat('#3d74b8', 0.3), 677, small), bx + 0.06, 0.58, bz - 0.05), mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.32, 12), mat('#cdbd9b', 0.6), bx + 0.05, 0.6, bz - 0.1, [-0.45, 0, -0.3]));
  g.add(at(crumple(0.15, 0.2, 0.13, blue, 678, { rough: 0.02, faces: 18 }), A + 0.2, 0.12, -6.48), at(crumple(0.09, 0.06, 0.1, blue, 679, small), A + 0.28, 0.04, -6.62));
  return g;
}

// On the floor in front of the cupboards.
function floorHeap() {
  const g = new THREE.Group(), r = T.rng(681), card = texMat(T.cardboard(), 0.85, { color: '#e6bfa4' }), grey = mat('#7f7d7e', 0.45), clear = mat('#eef2f1', 0.15, { transparent: true, opacity: 0.24 });
  // open wooden tray against the far wall
  const pine = texMat(T.wood('#e0cc9c', '#b0945f', 682), 0.65), tray = new THREE.Group();
  for (const y of [0, 0.105]) tray.add(box(0.36, 0.018, 0.12, pine, 0, y, 0));
  for (const x of [-0.17, 0, 0.17]) tray.add(box(0.018, 0.105, 0.12, pine, x, 0.012, 0));
  tray.add(box(0.36, 0.05, 0.012, pine, 0, 0, -0.06));
  g.add(at(tray, 9.72, 0, S - 0.1, -0.12));
  // clear bag of peelings
  const bag = group(at(crumple(0.15, 0.13, 0.14, clear, 683, { faces: 16, rough: 0.02 }), 0, 0.11, 0));
  for (let i = 0; i < 34; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 0.11; bag.add(mesh(new THREE.SphereGeometry(0.024, 7, 5), mat(['#e08a52', '#e9b59c', '#d9654a', '#efe2cf', '#c98f6a'][i % 5], 0.6), Math.cos(a) * q, 0.05 + r() * 0.13 * (1 - q * 3), Math.sin(a) * q, [r() * 3, r() * 3, 0])); }
  bag.children.slice(1).forEach((m) => m.scale.set(1.4, 0.45, 0.9));
  g.add(at(bag, 9.98, 0, -4.02));
  // dark bottles and a sack by the fridge
  g.add(at(crumple(0.12, 0.17, 0.12, mat('#2d2a2c', 0.45), 684), 10.17, 0.11, -3.88), jar(0.038, 0.29, glassMat('#26331f', 0.85), black, 10.06, 0, -3.78));
  g.add(at(crumple(0.2, 0.15, 0.18, grey, 685), 10.12, 0.09, -4.36), at(crumple(0.15, 0.12, 0.13, clear, 686, { rough: 0.02 }), 9.95, 0.08, -4.4));
  // carton of pinkish lumps
  const c = new THREE.Group();
  for (const s of [-1, 1]) c.add(box(0.46, 0.2, 0.008, card, 0, 0, s * 0.18), box(0.008, 0.2, 0.36, card, s * 0.23, 0, 0));
  c.add(box(0.46, 0.008, 0.36, card), box(0.16, 0.006, 0.36, card, 0.3, 0.17, 0, [0, 0, -0.5]));
  for (let i = 0; i < 6; i++) c.add(at(crumple(0.09, 0.07, 0.08, mat(['#caa596', '#b48c7c', '#d8bcae'][i % 3], 0.8), 690 + i, small), -0.13 + (i % 3) * 0.13, 0.13 + (i % 2) * 0.02, i < 3 ? -0.08 : 0.08));
  g.add(at(c, 9.98, 0, -4.8, 0.22));
  // cream enamel pan with its lid, on a bagged bucket
  const enamel = mat('#e6dcb4', 0.25, { side: THREE.DoubleSide }), px = 10.07, pz = -5.32;
  g.add(at2(bucket(0.17, 0.24, grey, { lugs: false }), px, 0, pz), at(crumple(0.23, 0.12, 0.22, grey, 696), px, 0.08, pz), lathe([[0, 0], [0.18, 0], [0.2, 0.02], [0.21, 0.13], [0.22, 0.135]], enamel, px, 0.23, pz, 44));
  const lid = lathe([[0, 0.05], [0.08, 0.045], [0.16, 0.024], [0.215, 0.006], [0.222, 0], [0.21, 0]], enamel, px, 0.37, pz, 44);
  lid.add(cyl(0.018, 0.02, 0.022, black, 0, 0.048, 0, 16)); lid.rotation.set(0.05, 0, 0.09); g.add(lid);
  for (const s of [-1, 1]) g.add(mesh(new THREE.TorusGeometry(0.032, 0.008, 8, 18, Math.PI), enamel, px, 0.345, pz + s * 0.222, [Math.PI / 2, 0, s > 0 ? 0 : Math.PI]));
  // pale green bin heaped with black flex and rags, a lath leaning on it
  const gx = 10.08, gz = -5.93, green = mat('#8fb09a', 0.4, { side: THREE.DoubleSide });
  g.add(lathe([[0, 0], [0.17, 0], [0.215, 0.5], [0.23, 0.505], [0.228, 0.525], [0.205, 0.52]], green, gx, 0, gz, 44), at(heap(0.2, 0.1, 0.19, mat('#1b1c28', 0.8), 697, { detail: 4 }), gx, 0.53, gz), at(crumple(0.13, 0.07, 0.11, white, 698, small), gx - 0.06, 0.58, gz + 0.12));
  for (let i = 0; i < 4; i++) g.add(cable(Array.from({ length: 9 }, (_, k) => { const a = k * 0.85 + i, q = 0.11 + r() * 0.05; return [gx + Math.cos(a) * q, 0.6 + r() * 0.05, gz + Math.sin(a) * q]; }), 0.0055, black, 60));
  g.add(mesh(new THREE.BoxGeometry(0.035, 0.85, 0.018), pine, gx - 0.33, 0.4, gz + 0.16, [0.22, 0.3, -0.35]), at(crumple(0.13, 0.13, 0.12, mat('#c9b77c', 0.5), 699), 9.82, 0.08, -5.58));
  return g;
}

// Stand-in for the yard: landing, house front and a painted backdrop. The real one is a
// scene of its own that the lamps in here know nothing of, so this is what shades them, and
// what is seen when the indirect light is gathered. See Lighting.standIn.
function outside(backdrop, drive) {
  const g = new THREE.Group(), stone = texMat(T.concrete(), 0.9), rust = mat('#6d332b', 0.55), { x0, x1, z0, z1 } = LANDING, mx = (x0 + x1) / 2, out = FRONT.out, GROUND = -0.68;
  const slab = (w, h, d, x, y, z) => { const m = box(w, h, d, stone, x, y, z), uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * Math.max(d, h)); return m; };
  g.add(slab(x1 - x0, 0.66, z1 - z0, mx, GROUND, (z0 + z1) / 2));
  for (let i = 1; i < 4; i++) g.add(slab(1.7, 0.66 - i * 0.165, 0.33, mx, GROUND, z0 - 0.33 * (i - 0.5)));
  g.add(at(box(1.02, 0.012, 0.8, texMat(T.ribbedMat('#5f6a6a', '#4b5555', 8), 0.8)), 8.86, -0.02, out - 0.5));
  const ground = plane(16, 8, drive); ground.rotation.x = -Math.PI / 2; ground.position.set(mx, GROUND, out - 3.9); ground.userData.noShadow = true; g.add(ground);
  // boarded front with a flashed drip rail below the window
  const boards = texMat(T.siding(), 0.6), metal = mat('#9c9d9b', 0.4, { metalness: 0.5 });
  const front = (a, b, y0, y1, dz = 0) => { const m = plane(b - a, y1 - y0, boards, b - a, (y1 - y0) / 2.4); m.position.set((a + b) / 2, (y0 + y1) / 2, out - 0.022 - dz); m.rotation.y = Math.PI; g.add(m); };
  const [d0, d1] = FRONT.gap;
  const b = BATH_WIN;
  front(1, b.x0, 0, 2.7); front(b.x1, d0, 0, 2.7); front(b.x0, b.x1, 0, b.y0); front(b.x0, b.x1, b.y1, 2.7); front(d1, NORTH.x0, 0, 2.7); front(NORTH.x1, 13.5, 0, 2.7); front(d0, d1, FRONT.top, 2.7); front(NORTH.x0, NORTH.x1, 0, NORTH.y0); front(NORTH.x0, NORTH.x1, NORTH.y1, 2.7);
  front(d1 + 0.1, 11.4, 0.04, 0.82, 0.02);
  for (const [a, b] of [[1, d0 - 0.09], [d1 + 0.09, 13.5]]) g.add(box(b - a, 0.05, 0.07, rust, (a + b) / 2, 0.83, out - 0.05), box(b - a, 0.008, 0.09, metal, (a + b) / 2, 0.88, out - 0.055, [0.12, 0, 0]), box(b - a, 0.7, 0.04, stone, (a + b) / 2, GROUND, out - 0.02), box(b - a, 0.05, 0.05, metal, (a + b) / 2, -0.01, out - 0.04));
  for (const w of [NORTH, b]) {
    for (const x of [w.x0 - 0.03, w.x1 + 0.03]) g.add(box(0.07, w.y1 - w.y0 + 0.12, 0.03, white, x, w.y0 - 0.06, out - 0.035));
    for (const y of [w.y0 - 0.06, w.y1]) g.add(box(w.x1 - w.x0 + 0.13, 0.06, 0.03, white, (w.x0 + w.x1) / 2, y, out - 0.035));
  }
  g.add(box(9, 0.1, 1.0, mat('#3b2620', 0.8), 9, 2.66, out - 0.4));
  // railings, washing over the east one
  const post = (x, z, y = -0.02) => cyl(0.018, 0.018, 0.98, rust, x, y, z, 10);
  for (const x of [x0 + 0.04, x1 - 0.04]) {
    for (const z of [out - 0.12, (z0 + z1) / 2, z0 + 0.05]) g.add(post(x, z));
    g.add(box(0.036, 0.022, z1 - z0 - 0.08, rust, x, 0.95, (z0 + z1) / 2), box(0.02, 0.014, z1 - z0 - 0.08, rust, x, 0.12, (z0 + z1) / 2));
    for (let i = 1; i < 10; i++) g.add(cyl(0.006, 0.006, 0.83, rust, x, 0.12, z1 - 0.1 - i * 0.122, 6));
    const sx = mx + Math.sign(x - mx) * 0.9;
    g.add(post(sx, z0 - 0.95, GROUND + 0.02), cable([[x, 0.96, z0 + 0.05], [sx, 0.8, z0 - 0.25], [sx, 0.34, z0 - 0.95], [sx, 0.1, z0 - 1.1]], 0.018, rust, 24));
  }
  const trousers = mat('#15161b', 0.85, { side: THREE.DoubleSide });
  for (const [dz, s] of [[-0.36, 1], [-0.62, 2]]) g.add(surface((u, v) => { const l = (v - 0.32) * 1.15, over = Math.max(-1, Math.min(1, l * 14)); return [x1 - 0.04 + over * -0.03 + n3(u * 3, v * 3, s) * 0.02, 0.985 - Math.abs(l) + 0.012 * (1 - Math.abs(over)), out + dz - 0.12 + (u - 0.5) * (0.24 - 0.05 * Math.abs(l)) + n3(v * 4, s, 1) * 0.015]; }, 12, 40, trousers));
  g.add(at(crumple(0.13, 0.17, 0.12, mat('#2f9bb0', 0.35), 701), x1 - 0.2, 0.1, out - 0.3), at(crumple(0.1, 0.12, 0.1, mat('#d7d9cf', 0.5), 702, small), x1 - 0.18, 0.07, out - 0.55), at2(bucket(0.13, 0.24, mat('#7c2a22', 0.5)), x1 - 0.2, -0.02, z0 + 0.2));
  // yard
  const R = 7.5, around = surface((u, v) => { const a = -1.9 + u * 3.8; return [mx + Math.sin(a) * R, GROUND - 0.05 + v * 9, out - Math.cos(a) * R]; }, 48, 1, backdrop);
  around.userData.noShadow = true; g.add(around);
  return g;
}

export function buildPorch() {
  const daylight = new THREE.MeshBasicMaterial({ color: '#ffffff' }), glow = new THREE.MeshBasicMaterial({ color: '#ffffff' }), { x, y, z } = PORCH_LAMP;
  const lamp = group(cyl(0.05, 0.05, 0.03, white, x, H - 0.03, z), cyl(0.02, 0.018, 0.1, white, x, y + 0.03, z), mesh(new THREE.SphereGeometry(0.034, 18, 14), glow, x, y, z));
  lamp.traverse((o) => { o.userData.noShadow = true; });
  const inner = new SwingDoor(redDoor(705), { x: 8.31, y: 0.06, z: S + 0.03, yaw: 0, swing: 1.57, lights: ['hallBulb', 'porchBulb', 'porchWindow', 'yard'] });
  const walls = shell(daylight);
  const root = group(walls, fridge(), cupboards(), westSide(), floorHeap(), inner.pivot, lamp);
  root.userData = { daylight, glow, cloth: walls.userData.cloth, glare: walls.userData.glare, doors: [inner] };
  return root;
}

export function buildYard() {
  const backdrop = new THREE.MeshBasicMaterial({ map: T.yard(), side: THREE.DoubleSide });
  const honey = texMat(T.wood('#c07a35', '#7c4417', 703), 0.36);
  const front = new SwingDoor(doorLeaf(honey, [[0.2, 0.74], [0.95, 1.38], [1.5, 1.92]], '#5f3512', '#e0a866', { metal: '#1f1c1b', plate: true }), { x: 8.38, z: FRONT.out + 0.02, yaw: 0, swing: 1.85, lights: ['yard', 'porchWindow', 'porchBulb'] });
  const drive = new THREE.MeshBasicMaterial({ map: T.yardGround() });
  const standIn = outside(backdrop, drive), root = group(standIn, front.pivot);
  root.userData = { unlit: [backdrop, drive], standIn, doors: [front] };
  return root;
}
