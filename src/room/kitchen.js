// Kitchen behind the main room, laid out from the panorama: window and table at
// the west end, worktop along the north wall, door folded back beside the doorway.
// The east end, with the tiled range and the sink, is in kitchenEast.js, and the
// corner with the other door and the stacked junk in kitchenCorner.js.
import * as THREE from 'three';
import * as T from './textures.js';
import { chair } from './furniture.js';
import { BACK_DOOR, buildEastEnd } from './kitchenEast.js';
import { NORTH_DOOR, buildCorner } from './kitchenCorner.js';
import { hallSide } from './hall.js';
import { buildKitchenMore } from './kitchenMore.js';
import { SwingDoor, doorLeaf } from './doors.js';
import { DOOR, H, K, KITCHEN_LAMP, plane, strip } from './shell.js';
import { box, rbox, cyl, lathe, cable, mesh, mat, texMat, glassMat, group, at, surface, heap, crumple, framed, n3 } from './shapes.js';

const WX = K.x1 - K.x0, DZ = K.z1 - K.z0, MX = (K.x0 + K.x1) / 2, MZ = (K.z0 + K.z1) / 2;
export const PANE = { z0: -1.22, z1: -0.42, y0: 1.02, y1: 2.2 }; // window opening in the west wall
const [BD0, BD1] = BACK_DOOR.gap.map((z) => z - K.z0); // way through to the hall in the east wall
const TOP = 0.88, BACK = K.z0; // worktop height, wall behind it

const white = mat('#e6e4de', 0.45), black = mat('#1b1a1c', 0.55), steel = mat('#cfd0cf', 0.22, { metalness: 0.75 });
const film = mat('#e6ebea', 0.18, { transparent: true, opacity: 0.5 });
const bagWhite = mat('#eceae6', 0.42, { side: THREE.DoubleSide });
const small = { detail: 3 };

// Carrier bag standing on the floor, crumpled, with its two handles up.
export function carrier(w, h, d, material, seed, handles = true) {
  const g = group(surface((u, v) => {
    const a = -u * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); // wound so that normals face out
    const wide = 0.8 + 0.3 * Math.sin(Math.min(1, v * 1.5) * Math.PI * 0.6) - 0.22 * v, deep = wide * (1 - 0.62 * v ** 2.2);
    const crease = 1 + n3(c * 1.7 + seed, v * 2.6, s * 1.7) * 0.15 + (0.5 - Math.abs(n3(c * 2.6, v * 3.2 + seed, s * 2.6))) * 0.13;
    return [Math.sign(c) * Math.abs(c) ** 0.75 * (w / 2) * wide * crease, v * h * (1 + n3(c * 2, seed, s * 2) * 0.16 * v), Math.sign(s) * Math.abs(s) ** 0.75 * (d / 2) * deep * crease];
  }, 56, 26, material));
  if (handles) for (const s of [-1, 1]) g.add(surface((u, v) => {
    const a = u * Math.PI, r = 0.17 + v * 0.07;
    return [Math.cos(a) * w * r * 1.25, h * 0.93 + Math.sin(a) * h * (0.3 + v * 0.07), s * d * (0.1 + 0.16 * Math.sin(a)) + n3(u * 3, seed, s) * 0.02];
  }, 18, 1, material));
  return g;
}

function shell(daylight) {
  const g = new THREE.Group();
  const paper = texMat(T.kitchenPaper(), 0.9);
  const lino = T.linoleum(); lino.repeat.set(WX / 1.06, 2.2);
  const floor = plane(WX, DZ + 0.12, texMat(lino, 0.45)); floor.rotation.x = -Math.PI / 2; g.add(at2(floor, MX, 0.001, MZ + 0.06));
  const soot = T.sootCeiling(); soot.wrapS = THREE.MirroredRepeatWrapping; soot.repeat.x = WX / 3.6;
  const ceil = plane(WX, DZ, texMat(soot, 0.6)); ceil.rotation.x = Math.PI / 2; g.add(at2(ceil, MX, H, MZ));
  const n0 = NORTH_DOOR.x0 - K.x0, n1 = NORTH_DOOR.x1 - K.x0;
  g.add(at(group(strip(paper, 0, n0, 0, H), strip(paper, n1, WX, 0, H), strip(paper, n0, n1, NORTH_DOOR.sill + NORTH_DOOR.h, H)), K.x0, 0, K.z0), at(group(strip(paper, 0, BD0, 0, H), strip(paper, BD1, DZ, 0, H), strip(paper, BD0, BD1, BACK_DOOR.top, H)), K.x1, 0, K.z0, -Math.PI / 2));
  const l = K.x1 - DOOR.x1, r = K.x1 - DOOR.x0;
  g.add(at(group(strip(paper, 0, l, 0, H), strip(paper, r, WX, 0, H), strip(paper, l, r, DOOR.h, H)), K.x1, 0, K.z1, Math.PI));
  const a = K.z1 - PANE.z1, b = K.z1 - PANE.z0;
  g.add(at(group(strip(paper, 0, a, 0, H), strip(paper, b, DZ, 0, H), strip(paper, a, b, 0, PANE.y0), strip(paper, a, b, PANE.y1, H)), K.x0, 0, K.z1, Math.PI / 2));
  // dark cornice, skirting, and casing on this side of the doorway
  const brown = mat('#3f2d26', 0.7), casing = texMat(T.wood('#7f4d35', '#43261a', 311), 0.55);
  g.add(box(WX, 0.05, 0.04, brown, MX, H - 0.05, K.z0 + 0.02), box(WX, 0.05, 0.04, brown, MX, H - 0.05, K.z1 - 0.02), box(0.04, 0.05, DZ, brown, K.x1 - 0.02, H - 0.05, MZ), box(0.05, 0.07, DZ, brown, K.x0 + 0.025, H - 0.07, MZ));
  g.add(box(0.02, 0.07, DZ, brown, K.x0 + 0.01, 0, MZ), box(0.02, 0.07, BD0, brown, K.x1 - 0.01, 0, K.z0 + BD0 / 2), box(DOOR.x0 - K.x0, 0.07, 0.02, brown, (K.x0 + DOOR.x0) / 2, 0, K.z1 - 0.01), box(K.x1 - DOOR.x1, 0.07, 0.02, brown, (K.x1 + DOOR.x1) / 2, 0, K.z1 - 0.01));
  for (const x of [DOOR.x0 - 0.045, DOOR.x1 + 0.045]) g.add(box(0.095, DOOR.h + 0.09, 0.022, casing, x, 0, K.z1 - 0.012));
  g.add(box(DOOR.x1 - DOOR.x0 + 0.28, 0.095, 0.022, casing, (DOOR.x0 + DOOR.x1) / 2, DOOR.h + 0.005, K.z1 - 0.013));
  // window: two sashes, the northern one with a low glazing bar
  const paint = mat('#cfd0cd', 0.5), zc = (PANE.z0 + PANE.z1) / 2, wz = PANE.z1 - PANE.z0, hy = PANE.y1 - PANE.y0, x = K.x0;
  for (const z of [PANE.z0 + 0.03, zc, PANE.z1 - 0.03]) g.add(box(0.07, hy, z === zc ? 0.1 : 0.06, paint, x - 0.04, PANE.y0, z));
  g.add(box(0.07, 0.07, wz, paint, x - 0.04, PANE.y0, zc), box(0.07, 0.06, wz, paint, x - 0.04, PANE.y1 - 0.06, zc), box(0.05, 0.035, wz / 2, paint, x - 0.04, PANE.y0 + 0.34, zc - wz / 4), box(0.2, 0.04, wz + 0.14, paint, x + 0.03, PANE.y0 - 0.04, zc));
  const outside = mesh(new THREE.PlaneGeometry(wz + 0.7, hy + 0.7), daylight, x - 0.36, PANE.y0 + hy / 2, zc, [0, Math.PI / 2, 0]);
  outside.userData.noShadow = true; g.add(outside);
  // pale blue net gathered to the sides, brown drapes at the edges
  const net = mat('#9fb0dc', 0.95, { transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
  const drape = mat('#59453f', 0.95, { side: THREE.DoubleSide });
  const hang = (z0, z1, y0, m, amp, waves, off, pull = 0) => surface((u, v) => {
    const tie = pull * Math.sin(Math.min(1, (1 - v) * 1.15) * Math.PI * 0.5);
    return [x + off + Math.sin(u * waves + n3(u * 3, v, waves) * 2) * amp * (1.1 - 0.4 * v), y0 + v * (2.4 - y0), z0 + u * (z1 - z0) * (1 - Math.abs(tie)) + (tie > 0 ? tie * (z1 - z0) : 0)];
  }, 90, 12, m);
  const sheer = [hang(-1.27, -0.36, 0.98, net, 0.012, 60, 0.08), hang(-1.29, -0.98, 0.86, net, 0.02, 44, 0.1, -0.35), hang(-0.64, -0.32, 0.86, net, 0.02, 44, 0.1, 0.35)];
  sheer.forEach((m) => { m.userData.noShadow = true; });
  g.add(...sheer, hang(-1.4, -1.24, 0.72, drape, 0.018, 24, 0.09), hang(-0.36, -0.18, 0.72, drape, 0.018, 24, 0.09), box(0.05, 0.05, DZ - 0.5, mat('#6b4e40', 0.6), x + 0.12, 2.38, MZ + 0.2));
  // little framed picture between window and corner
  g.add(at(framed(0.25, 0.19, texMat(T.oldPhoto(313, 30), 0.45), mat('#4c3022', 0.45), 0.022), x + 0.012, 2.02, -1.93, Math.PI / 2));
  return g;
}
const at2 = (o, x, y, z) => { o.position.set(x, y, z); return o; };

// Oak-veneered doors: one standing open against the wall, hinged on the west jamb of
// the doorway, and two darker ones at the far end, to the hall and to the gabinet, which
// open as you come up to them.
const SWING = (155 * Math.PI) / 180;
function doors() {
  const leaf = doorLeaf(texMat(T.wood('#c88a4b', '#98602c', 315), 0.42), [[0.2, 1.66], [1.74, 1.93]], '#6f4320', '#dba468');
  const back = (faces) => doorLeaf(texMat(T.wood('#9c5a31', '#5a2c17', 545), 0.4), [[0.11, 0.33], [0.42, 1.64]], '#3a1c10', '#b87446', { grime: 0.8, faces });
  const toHall = new SwingDoor(back([-1]), { x: K.x1 + 0.04, z: BACK_DOOR.z1, yaw: Math.PI / 2, swing: -1.75, lights: ['kitchenBulb', 'pane', 'hallBulb'], far: hallSide() });
  // this one swings into the kitchen, as far as the boxes behind it allow
  const toStudy = new SwingDoor(back([-1]), { x: NORTH_DOOR.x1, y: NORTH_DOOR.sill, z: K.z0 + 0.022, yaw: Math.PI, swing: 1.5, near: 1.2, leave: 1.75, lights: ['kitchenBulb', 'pane', 'studyBulb', 'studyLamp'] });
  const g = group(at(leaf, DOOR.x0, 0, K.z1 - 0.03, SWING), toHall.pivot, toStudy.pivot);
  Object.assign(g.userData, { toHall, toStudy });
  return g;
}

// Fitted units: base cupboards, worktop, printed splashback, wall cupboards.
function units() {
  const g = new THREE.Group();
  const front = texMat(T.wood('#d5a575', '#b27f50', 317), 0.5), amber = texMat(T.wood('#e2bd78', '#c79a55', 201), 0.42), rust = texMat(T.wood('#c98d5f', '#a0673c', 319), 0.5);
  const carcass = mat('#3c2719', 0.8), teal = mat('#1f7d6d', 0.35), knob = mat('#6d4526', 0.4);
  const x0 = 1.3, x1 = 2.86, mx = (x0 + x1) / 2, face = BACK + 0.57;
  g.add(box(x1 - x0, 0.74, 0.54, carcass, mx, 0.1, BACK + 0.28), box(x1 - x0, 0.1, 0.5, mat('#bb8c5c', 0.6), mx, 0, BACK + 0.27), box(0.018, 0.75, 0.56, front, x0 - 0.002, 0.09, BACK + 0.29), box(0.018, 0.75, 0.56, front, x1 + 0.002, 0.09, BACK + 0.29));
  g.add(box(x1 - x0 + 0.03, 0.035, 0.6, mat('#a39a8a', 0.4), mx, TOP - 0.035, BACK + 0.3), box(x1 - x0 + 0.03, 0.042, 0.008, steel, mx, TOP - 0.038, BACK + 0.604), box(0.5, 0.002, 0.34, mat('#59493a', 0.6), 2.3, TOP, BACK + 0.4));
  const leaf = (m, k, a, b, y, h, z, knobX, knobY) => {
    g.add(rbox(b - a - 0.008, h - 0.008, 0.018, 0.005, m, (a + b) / 2, y, z));
    if (knobX) g.add(mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.022, 18), k, knobX, knobY, z + 0.02, [Math.PI / 2, 0, 0]));
  };
  leaf(front, teal, 1.3, 1.73, 0.1, 0.73, face, 1.685, 0.735); leaf(front, teal, 1.73, 2.16, 0.1, 0.73, face, 1.775, 0.735);
  leaf(front, knob, 2.175, 2.51, 0.1, 0.73, face, 2.47, 0.775); leaf(front, knob, 2.51, 2.86, 0.1, 0.73, face, 2.55, 0.775);
  // wall cupboards: one rust-coloured door, then amber pairs
  const u0 = 0.75, u1 = 3.12, uy = 1.52, uh = 0.66, uz = BACK + 0.32;
  g.add(box(u1 - u0, uh, 0.3, carcass, (u0 + u1) / 2, uy, BACK + 0.155), box(0.018, uh, 0.31, rust, u0, uy, BACK + 0.16), box(0.018, uh, 0.31, amber, u1, uy, BACK + 0.16), box(u1 - u0, 0.012, 0.31, mat('#8f7350', 0.7), (u0 + u1) / 2, uy - 0.008, BACK + 0.16));
  leaf(rust, knob, 0.75, 1.25, uy, uh, uz);
  for (const [a, b, k] of [[1.25, 1.72, 1.67], [1.72, 2.19, 1.77], [2.19, 2.66, 2.61], [2.66, 3.12, 2.71]]) leaf(amber, knob, a, b, uy, uh, uz, k, uy + 0.055);
  // splashback in printed sheets, with a socket
  const tiles = T.splashPanel(), sw = 3.15 - 0.95; tiles.repeat.set(sw / 0.5, 0.66 / 0.5);
  const splash = plane(sw, 0.66, texMat(tiles, 0.35)); g.add(at2(splash, 0.95 + sw / 2, 1.19, BACK + 0.006));
  for (const x of [1.56, 2.14, 2.72]) g.add(box(0.004, 0.66, 0.006, mat('#55808a', 0.5), x, 0.86, BACK + 0.006));
  g.add(rbox(0.08, 0.15, 0.03, 0.01, mat('#ded6bf', 0.45), 2.2, 1.03, BACK + 0.02), cyl(0.02, 0.02, 0.045, black, 2.2, 1.055, BACK + 0.055), cyl(0.02, 0.02, 0.045, black, 2.2, 1.12, BACK + 0.055));
  return g;
}

function worktopClutter() {
  const g = new THREE.Group(), z = BACK + 0.3, back = BACK + 0.14, front = BACK + 0.46;
  const red = mat('#8d2228', 0.5), glass = glassMat('#dfe7e6', 0.4), yellow = mat('#e2bb3a', 0.5);
  // packet and tubs at the window end
  const snack = crumple(0.11, 0.17, 0.06, texMat(T.packet('#efc437', ['#3d2a22', '#d8432f', '#2f7fb5', '#f4efe2'], 321), 0.35), 322, small);
  withUv(snack); g.add(at(snack, 1.37, TOP + 0.1, back));
  g.add(rbox(0.2, 0.1, 0.14, 0.015, glass, 1.55, TOP, back + 0.03), at(crumple(0.07, 0.04, 0.05, yellow, 323, small), 1.55, TOP + 0.05, back + 0.03));
  g.add(cyl(0.065, 0.055, 0.15, white, 1.73, TOP, back + 0.02), cyl(0.0665, 0.061, 0.06, yellow, 1.73, TOP + 0.05, back + 0.02), cyl(0.069, 0.069, 0.012, white, 1.73, TOP + 0.15, back + 0.02));
  // crumpled carrier hanging over the front edge
  g.add(at(crumple(0.17, 0.08, 0.13, bagWhite, 324), 1.47, TOP + 0.05, front), at(crumple(0.09, 0.05, 0.08, bagWhite, 325, { detail: 3 }), 1.6, TOP + 0.02, front + 0.07));
  // dirty plates, a cloth and glasses
  g.add(cyl(0.12, 0.07, 0.02, white, 1.72, TOP, z + 0.02), cyl(0.1, 0.06, 0.02, mat('#b9b19f', 0.5), 1.73, TOP + 0.018, z + 0.02), at(heap(0.12, 0.018, 0.08, mat('#b7a784', 0.8), 326, small), 1.75, TOP + 0.01, front + 0.03));
  for (const [x, dz, r, h] of [[1.63, 0.08, 0.03, 0.09], [1.86, 0.04, 0.032, 0.11], [1.92, 0.11, 0.028, 0.08], [2.02, -0.03, 0.03, 0.15]]) g.add(cyl(r, r * 0.82, h, glass, x, TOP, z + dz));
  // spice jar, sauce bottle, tall jar with a green lid
  g.add(cyl(0.034, 0.034, 0.08, mat('#3f8c5a', 0.4), 1.88, TOP, back), cyl(0.034, 0.034, 0.05, mat('#e8dfd0', 0.4), 1.88, TOP + 0.08, back), cyl(0.036, 0.036, 0.035, red, 1.88, TOP + 0.13, back));
  g.add(lathe([[0, 0], [0.04, 0], [0.042, 0.13], [0.03, 0.17], [0.024, 0.18], [0, 0.18]], mat('#d9823a', 0.35), 1.97, TOP, back), cyl(0.026, 0.028, 0.075, mat('#c0332c', 0.4), 1.97, TOP + 0.17, back), cyl(0.0425, 0.0425, 0.05, mat('#efe5cf', 0.5), 1.97, TOP + 0.05, back));
  g.add(cyl(0.045, 0.045, 0.25, mat('#8a7a3e', 0.25), 2.09, TOP, back - 0.01), cyl(0.0455, 0.0455, 0.1, mat('#3c3a2a', 0.3), 2.09, TOP + 0.13, back - 0.01), cyl(0.047, 0.047, 0.05, mat('#4f9a3d', 0.4), 2.09, TOP + 0.25, back - 0.01));
  // white mug with red lettering, blue bag, leads from the socket
  g.add(cyl(0.042, 0.038, 0.105, white, 1.95, TOP, front), cyl(0.0425, 0.0402, 0.035, mat('#b8494a', 0.5), 1.95, TOP + 0.045, front, 24, true), mesh(new THREE.TorusGeometry(0.028, 0.007, 8, 16), white, 1.995, TOP + 0.052, front));
  g.add(at(crumple(0.12, 0.1, 0.07, mat('#a9cfe4', 0.3, { transparent: true, opacity: 0.85 }), 327, { detail: 3 }), 2.2, TOP + 0.06, back + 0.07));
  for (const pts of [[[2.2, 1.08, back - 0.03], [2.15, 1.12, back + 0.05], [2.08, 1.08, z], [2.12, TOP + 0.02, z + 0.06], [2.22, TOP + 0.02, z + 0.07]], [[2.2, 1.14, back - 0.03], [2.28, 1.15, back + 0.06], [2.34, 1.02, z - 0.08], [2.44, TOP + 0.03, z - 0.05]]]) g.add(cable(pts, 0.005, black));
  // sandwich toaster on its feet
  const shell2 = mat('#f0efea', 0.25);
  g.add(rbox(0.27, 0.05, 0.24, 0.022, shell2, 2.3, TOP + 0.015, front - 0.05), rbox(0.26, 0.05, 0.23, 0.024, shell2, 2.3, TOP + 0.066, front - 0.05), rbox(0.07, 0.035, 0.05, 0.012, shell2, 2.3, TOP + 0.045, front + 0.085));
  for (const s of [-1, 1]) for (const t of [-1, 1]) g.add(cyl(0.012, 0.012, 0.016, black, 2.3 + s * 0.1, TOP, front - 0.05 + t * 0.08));
  // steel kettle, brown bottle and red boxes at the far end
  g.add(lathe([[0, 0], [0.085, 0], [0.09, 0.02], [0.07, 0.19], [0.045, 0.225], [0, 0.23]], steel, 2.54, TOP, z - 0.03), cyl(0.018, 0.018, 0.04, black, 2.54, TOP + 0.23, z - 0.03), mesh(new THREE.TorusGeometry(0.035, 0.009, 8, 18), black, 2.54, TOP + 0.29, z - 0.03));
  g.add(cable([[2.61, TOP + 0.18, z - 0.03], [2.66, TOP + 0.16, z - 0.03], [2.65, TOP + 0.05, z - 0.03], [2.61, TOP + 0.04, z - 0.03]], 0.009, black), lathe([[0, 0], [0.035, 0], [0.037, 0.14], [0.014, 0.19], [0.014, 0.24], [0, 0.24]], mat('#3b1614', 0.2), 2.42, TOP, back));
  g.add(box(0.2, 0.09, 0.1, red, 2.74, TOP, z - 0.08), box(0.05, 0.13, 0.05, red, 2.72, TOP, z + 0.04), box(0.05, 0.13, 0.05, mat('#a93a35', 0.5), 2.79, TOP, z + 0.07));
  return g;
}

// Spherical UVs for a heap that carries a printed texture.
function withUv(m) {
  const p = m.geometry.attributes.position, uv = [];
  m.geometry.computeBoundingBox();
  const { min, max } = m.geometry.boundingBox;
  for (let i = 0; i < p.count; i++) uv.push((p.getX(i) - min.x) / (max.x - min.x), (p.getY(i) - min.y) / (max.y - min.y));
  m.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return m;
}

function windowTable() {
  const g = new THREE.Group();
  const wood = texMat(T.wood('#7a4628', '#3f2012', 323), 0.5), x0 = K.x0 + 0.03, x1 = 0.85, z0 = -1.5, z1 = -0.46, y = 0.76;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  g.add(box(x1 - x0 - 0.02, 0.03, z1 - z0 - 0.02, wood, cx, y - 0.035, cz), box(x1 - x0 - 0.08, 0.09, z1 - z0 - 0.08, wood, cx, y - 0.12, cz));
  for (const x of [x0 + 0.06, x1 - 0.06]) for (const z of [z0 + 0.06, z1 - 0.06]) g.add(box(0.055, y - 0.03, 0.055, wood, x, 0, z));
  // flowered cloth draped over the edges, white oilcloth on top of it
  const ct = T.greenCloth(), cloth = texMat(ct, 0.7, { side: THREE.DoubleSide });
  const rim = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], len = [x1 - x0, z1 - z0, x1 - x0], sum = len[0] + len[1] + len[2];
  g.add(surface((u, v) => {
    let s = u * sum, k = 0; while (k < 2 && s > len[k]) s -= len[k++];
    const f = s / len[k], [ax, az] = rim[k], [bx, bz] = rim[k + 1], nx = k === 1 ? 1 : 0, nz = k === 0 ? 1 : k === 2 ? -1 : 0;
    const o = 0.004 + v * (0.018 + 0.016 * Math.sin(u * 70 + n3(u * 14, 0, 3) * 3));
    return [ax + (bx - ax) * f + nx * o, y - v * (0.2 + n3(u * 7, 1, 5) * 0.03), az + (bz - az) * f + nz * o];
  }, 220, 8, cloth, [5, 0.45]));
  g.add(rbox(x1 - x0, 0.008, z1 - z0, 0.003, mat('#dcd9cd', 0.4), cx, y - 0.004, cz), box(0.36, 0.003, 0.36, texMat(T.flowerCloth(), 0.45, { color: '#c3c2dc' }), x1 - 0.2, y + 0.004, z0 + 0.2, [0, 0.05, 0]));
  // things on the table, from the door side to the window corner
  const t = y + 0.006;
  g.add(cyl(0.035, 0.03, 0.1, mat('#b9c3cf', 0.4), 0.36, t, -0.56), cable([[0.36, t + 0.05, -0.56], [0.35, t + 0.2, -0.55]], 0.004, white, 6), cable([[0.36, t + 0.05, -0.56], [0.385, t + 0.19, -0.58]], 0.004, mat('#4a7fc0', 0.4), 6));
  g.add(at(crumple(0.14, 0.1, 0.12, mat('#cf8d60', 0.4), 331, small), 0.68, t + 0.05, -0.6), at(crumple(0.17, 0.12, 0.14, film, 332), 0.68, t + 0.06, -0.6));
  g.add(lathe([[0, 0], [0.032, 0], [0.034, 0.13], [0.018, 0.17], [0.018, 0.2], [0, 0.2]], mat('#d99a35', 0.3), 0.48, t, -0.72), cyl(0.05, 0.045, 0.04, white, 0.38, t, -0.82));
  // artificial rose in a small vase
  g.add(cyl(0.025, 0.02, 0.09, mat('#7c8d86', 0.3), 0.33, t, -0.92), cable([[0.33, t + 0.05, -0.92], [0.34, t + 0.15, -0.92], [0.35, t + 0.23, -0.93]], 0.004, mat('#3f6b34', 0.6), 10), at(heap(0.035, 0.032, 0.035, mat('#cf3048', 0.6), 333, small), 0.35, t + 0.24, -0.93), at(heap(0.05, 0.03, 0.03, mat('#4d7c3f', 0.7), 334, small), 0.34, t + 0.13, -0.9));
  g.add(at(crumple(0.16, 0.13, 0.13, mat('#dfe8ee', 0.3, { transparent: true, opacity: 0.82 }), 335), 0.5, t + 0.08, -1.0), at(crumple(0.1, 0.07, 0.09, mat('#7fb1d6', 0.35), 336, small), 0.6, t + 0.05, -0.84), at(crumple(0.14, 0.07, 0.1, bagWhite, 337, { detail: 4 }), 0.68, t + 0.04, -0.98));
  // enamel bowls and a dark case by the window
  const bowl = (x, z, r, h, yy = t) => { const m = lathe([[0, 0], [r * 0.6, 0], [r * 0.92, h * 0.6], [r, h], [r * 0.97, h], [r * 0.88, h * 0.55], [r * 0.56, 0.006], [0, 0.006]], mat('#ebe7da', 0.3, { side: THREE.DoubleSide }), x, yy, z); g.add(m, mesh(new THREE.TorusGeometry(r, 0.0025, 6, 36), mat('#4b4438', 0.4), x, yy + h, z, [Math.PI / 2, 0, 0])); };
  bowl(0.72, -1.2, 0.09, 0.06); bowl(0.72, -1.2, 0.095, 0.065, t + 0.016);
  g.add(rbox(0.13, 0.045, 0.2, 0.01, mat('#352b30', 0.5), 0.42, t, -1.28), box(0.1, 0.012, 0.15, mat('#b98a8d', 0.5), 0.43, t + 0.045, -1.28), at(crumple(0.09, 0.05, 0.07, bagWhite, 338, small), 0.3, t + 0.03, -1.12));
  // stool pulled out from under it, with bags, cans and packets underneath
  g.add(rbox(0.34, 0.035, 0.32, 0.01, wood, 0.93, 0.43, -1.08), rbox(0.3, 0.07, 0.28, 0.01, wood, 0.93, 0.355, -1.08));
  for (const s of [-1, 1]) for (const q of [-1, 1]) g.add(box(0.04, 0.4, 0.04, wood, 0.93 + s * 0.13, 0, -1.08 + q * 0.12));
  g.add(at(crumple(0.13, 0.05, 0.1, mat('#b9a79d', 0.5), 339, small), 0.92, 0.49, -1.08));
  for (const [x, z, c] of [[1.12, -0.86, '#c9ccd6'], [1.03, -0.74, '#d5d2cf']]) g.add(cyl(0.05, 0.05, 0.13, mat(c, 0.35, { metalness: 0.3 }), x, 0, z), cyl(0.0505, 0.0505, 0.06, mat('#3a62a8', 0.4), x, 0.035, z));
  const pile = [[0.72, -1.34, 0.15, 0.17, '#b3392e'], [0.66, -1.14, 0.16, 0.14, '#5d8f3c'], [0.5, -0.9, 0.2, 0.2, '#3b352f'], [0.74, -0.7, 0.13, 0.13, '#c98534'], [0.45, -1.3, 0.18, 0.2, '#6a6761'], [0.88, -1.42, 0.1, 0.1, '#d6d2ca']];
  pile.forEach(([x, z, r, h, c], i) => g.add(at(crumple(r, h, r * 0.85, mat(c, 0.4), 340 + i, { detail: 3 }), x, h * 0.55, z)));
  return g;
}

// Old chair with a padded seat and a bowed top rail.
function oldChair(frame, seat, back = 0.88) {
  const c = chair(frame, seat, { back }), s = new THREE.Shape();
  s.moveTo(-0.19, 0); s.quadraticCurveTo(0, 0.13, 0.19, 0); s.lineTo(-0.19, 0);
  c.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: false, curveSegments: 16 }), frame, 0, back - 0.005, -0.201));
  return c;
}

function chairs() {
  const g = new THREE.Group();
  const dark = texMat(T.wood('#5b3423', '#2a150d', 351), 0.45), pad = mat('#5a4038', 0.8);
  // in front of the door: stockpot full of wrapped food
  const a = oldChair(dark, pad), pot = new THREE.Group(), r = 0.165, h = 0.23;
  pot.add(lathe([[0, 0], [r * 0.96, 0], [r, 0.02], [r, h], [r + 0.008, h + 0.004], [r - 0.004, h], [r - 0.004, 0.02], [0, 0.012]], mat('#c9c7c2', 0.2, { metalness: 0.85, side: THREE.DoubleSide })));
  for (const s of [-1, 1]) pot.add(mesh(new THREE.TorusGeometry(0.035, 0.006, 8, 16, Math.PI), steel, s * r, h - 0.05, 0, [Math.PI / 2, 0, -s * Math.PI / 2]));
  pot.add(at(crumple(0.11, 0.09, 0.09, mat('#d99a5c', 0.45), 352, small), -0.02, h + 0.07, -0.05), at(crumple(0.11, 0.06, 0.08, mat('#7b2f3a', 0.4), 353, small), -0.06, h + 0.02, 0.06), at(crumple(0.08, 0.05, 0.07, mat('#3f5f9a', 0.4), 354, small), 0.08, h + 0.03, 0.05), at(crumple(0.17, 0.11, 0.15, film, 355), 0, h + 0.05, 0));
  a.add(at(pot, 0, 0.48, 0.02));
  g.add(at(a, 1.71, 0, -0.58, SWING));
  // beside it, seen through the doorway: boxes, a tray of bags, black gloves
  const b = oldChair(dark, pad, 0.78), slab = (w, hh, d, m, y, ry = 0) => box(w, hh, d, m, 0, y, 0.02, [0, ry, 0]);
  b.add(slab(0.36, 0.08, 0.28, mat('#d6a627', 0.45), 0.48), slab(0.34, 0.23, 0.29, mat('#dcd8d0', 0.6), 0.56, 0.04));
  b.add(slab(0.42, 0.07, 0.34, mat('#dedad6', 0.6), 0.79), slab(0.43, 0.012, 0.35, mat('#e0b93a', 0.5), 0.86));
  const tray = mat('#a87c50', 0.8);
  for (const s of [-1, 1]) b.add(box(0.43, 0.09, 0.012, tray, 0, 0.87, 0.02 + s * 0.17), box(0.012, 0.09, 0.35, tray, s * 0.21, 0.87, 0.02));
  b.add(mesh(new THREE.PlaneGeometry(0.43, 0.09), texMat(T.siadowo(), 0.6), 0, 0.915, -0.158, [0, Math.PI, 0]));
  b.add(at(crumple(0.23, 0.115, 0.185, bagWhite, 356), 0, 0.95, 0.02), at(heap(0.13, 0.05, 0.1, black, 357, { ...small, wrinkle: 0.3 }), -0.03, 1.06, 0.0), at(heap(0.05, 0.03, 0.09, black, 358, small), 0.13, 1.04, 0.05));
  g.add(at(b, 2.0, 0, -1.04, Math.PI - 0.1));
  // grey-blue vinyl chair in the far corner, turned to the room
  g.add(at(oldChair(dark, mat('#54697a', 0.5)), 0.98, 0, -1.84, 0.35));
  return g;
}

// Bags, bottles and boards heaped in the corner past the table.
function cornerHeap() {
  const g = new THREE.Group(), z = BACK;
  g.add(box(0.8, 0.55, 0.36, mat('#2b2422', 0.9), 0.72, 0, z + 0.2));
  const lumps = [
    [0.4, 0.3, -1.78, 0.2, 0.3, film], [0.36, 0.66, -1.86, 0.2, 0.24, film], [0.56, 0.72, -1.98, 0.2, 0.22, film], [0.38, 0.92, -2.08, 0.18, 0.16, film], [0.62, 0.94, -2.1, 0.17, 0.12, bagWhite],
    [0.62, 0.46, -1.76, 0.12, 0.13, bagWhite], [0.7, 0.26, -1.68, 0.14, 0.18, mat('#c04a2c', 0.35)], [0.72, 0.62, -1.96, 0.11, 0.24, mat('#c42a22', 0.3)], [0.5, 0.14, -1.64, 0.14, 0.12, mat('#d9632a', 0.4)], [0.42, 0.44, -1.66, 0.11, 0.1, mat('#6b2a34', 0.4)],
    [0.95, 0.72, -2.2, 0.26, 0.22, black], [1.08, 0.88, -2.2, 0.17, 0.12, mat('#232226', 0.4)], [0.82, 0.88, -2.12, 0.14, 0.12, black],
  ];
  lumps.forEach(([x, y, zz, r, h, m], i) => g.add(at(crumple(r, h, r * 0.85, m, 361 + i, m === film ? {} : small), x, y, zz)));
  // empty bottles poking out of the clear bags
  const pet = glassMat('#e6efec', 0.32), r = T.rng(377);
  for (let i = 0; i < 12; i++) { const b = lathe([[0, 0], [0.036, 0], [0.036, 0.15], [0.013, 0.2], [0.013, 0.23], [0, 0.23]], pet, 0.27 + r() * 0.36, 0.42 + r() * 0.5, -2.1 + r() * 0.42, 12); b.rotation.set(r() * 2.6, r() * 6, r() * 2.6); g.add(b); }
  // board lying across the top with a crumpled bag, enamel bowl on the black sacks
  g.add(box(0.66, 0.022, 0.3, texMat(T.cardboard(), 0.85, { color: '#c39a76' }), 0.63, 1.08, -2.18, [0.12, 0.3, 0.1]), at(crumple(0.14, 0.07, 0.1, film, 375), 0.5, 1.13, -2.12));
  const enamel = lathe([[0, 0.085], [0.05, 0.083], [0.062, 0.076], [0.1, 0.035], [0.118, 0.004], [0.126, 0], [0.12, 0], [0.095, 0.03], [0, 0.078]], mat('#ece6d4', 0.3, { side: THREE.DoubleSide }), 1.13, 1.0, -2.1);
  enamel.rotation.set(0.35, 0, -0.2); g.add(enamel);
  // old boiler on the wall beside the cupboards
  const tank = mat('#2a2432', 0.4);
  g.add(lathe([[0, 0], [0.09, 0.012], [0.145, 0.06], [0.15, 0.42], [0.1, 0.475], [0, 0.49]], tank, 0.5, 1.8, z + 0.17), cyl(0.012, 0.012, 0.03, mat('#b9b5b0', 0.4), 0.5, 1.78, z + 0.17), cable([[0.46, 1.81, z + 0.12], [0.46, 1.6, z + 0.06], [0.45, 1.2, z + 0.03]], 0.009, mat('#8d8a80', 0.4, { metalness: 0.6 })));
  g.add(rbox(0.07, 0.07, 0.04, 0.01, white, 0.68, 1.52, z + 0.02));
  return g;
}

function floorClutter() {
  const g = new THREE.Group();
  const orange = texMat(T.packet('#e8791f', ['#2b2326', '#f2ece2', '#f7a93a'], 381), 0.4), sweets = texMat(T.packet('#f1b93a', ['#f4efe4', '#7a4aa0', '#d8433c', '#5a9a48'], 383), 0.35);
  const printed = (rx, ry, rz, m, seed) => withUv(crumple(rx, ry, rz, m, seed, { detail: 4 }));
  // by the doorway
  g.add(at(carrier(0.3, 0.34, 0.24, bagWhite, 391), 1.93, 0, -0.32, 0.5), rbox(0.09, 0.03, 0.004, 0.001, mat('#34448f', 0.5), 1.99, 0.14, -0.452, [0, 0.3, 0.2]));
  // orange carriers and wrappers under and in front of the chairs
  g.add(at(printed(0.17, 0.12, 0.14, orange, 392), 1.95, 0.08, -0.72, 0.6), at(printed(0.14, 0.16, 0.1, orange, 393), 2.32, 0.1, -1.12, -0.4), at(crumple(0.12, 0.09, 0.1, mat('#b9312b', 0.4), 394, small), 2.12, 0.06, -1.05), at(crumple(0.13, 0.08, 0.11, mat('#33447c', 0.4), 395, small), 1.9, 0.05, -1.06), at(crumple(0.13, 0.09, 0.1, bagWhite, 396, small), 1.68, 0.06, -0.66));
  // white carriers across the floor towards the worktop
  g.add(at(carrier(0.32, 0.36, 0.26, bagWhite, 397, false), 1.68, 0, -1.26, 0.9), at(crumple(0.05, 0.05, 0.02, mat('#4f9a5b', 0.5), 398, small), 1.62, 0.2, -1.4));
  g.add(at(carrier(0.3, 0.22, 0.24, bagWhite, 399), 1.42, 0, -1.6, -0.5), at(carrier(0.2, 0.26, 0.18, mat('#c9ccc9', 0.35, { side: THREE.DoubleSide }), 400), 1.5, 0, -1.72, 0.3), box(0.36, 0.34, 0.28, texMat(T.cardboard(), 0.9), 2.0, 0, -1.6), at(carrier(0.46, 0.44, 0.34, bagWhite, 401), 2.0, 0.33, -1.6, 0.15));
  const packetOnBag = printed(0.17, 0.05, 0.12, sweets, 402); packetOnBag.rotation.set(0.75, 0, 0.1); g.add(at2(packetOnBag, 2.05, 0.68, -1.44));
  // black sack and boots by the corner chair
  g.add(at(crumple(0.11, 0.17, 0.1, black, 403, small), 1.2, 0.1, -1.52), at(crumple(0.07, 0.05, 0.13, black, 404, small), 1.27, 0.04, -1.36));
  // stacked paint buckets at the end of the worktop
  const pail = mat('#d3cec4', 0.45), px = 3.05, pz = BACK + 0.3;
  for (const y of [0, 0.32]) g.add(cyl(0.15, 0.125, 0.3, pail, px, y, pz), mesh(new THREE.TorusGeometry(0.15, 0.008, 8, 28), pail, px, y + 0.29, pz, [Math.PI / 2, 0, 0]));
  g.add(at(crumple(0.13, 0.08, 0.13, mat('#2b2a2c', 0.6), 6), px, 0.66, pz), cyl(0.17, 0.17, 0.02, mat('#2d2a27', 0.4), px, 0.78, pz));
  return g;
}

export function buildKitchen() {
  const daylight = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const glow = new THREE.MeshBasicMaterial({ color: '#ffffff' }), { x, z } = KITCHEN_LAMP;
  const lamp = group(cyl(0.07, 0.07, 0.03, white, x, H - 0.03, z), mesh(new THREE.SphereGeometry(0.075, 20, 14), glow, x, H - 0.09, z));
  lamp.traverse((o) => { o.userData.noShadow = true; });
  const hung = doors();
  const root = group(shell(daylight), hung, units(), worktopClutter(), windowTable(), chairs(), cornerHeap(), floorClutter(), buildEastEnd(), buildCorner(), buildKitchenMore(), lamp);
  root.userData = { glow, daylight, doors: [hung.userData.toHall, hung.userData.toStudy] };
  return root;
}
