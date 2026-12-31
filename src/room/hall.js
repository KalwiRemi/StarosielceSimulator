// Przedpokój: the dark hall behind the kitchen's back door, and the little passage from
// it to the porch, and the one to the bathroom. In the recordings little more than the
// doors, the switch and a chrome trolley come out of the dark.
import * as THREE from 'three';
import * as T from './textures.js';
import { BACK_DOOR } from './kitchenEast.js';
import { H, K, decks, enclose } from './shell.js';
import { SwingDoor, doorLeaf, doorway } from './doors.js';
import { box, rbox, cyl, cable, mesh, mat, texMat, group, at, crumple, garment, heap } from './shapes.js';

export const HALL = { x0: 5.12, x1: 10.5, z0: -1.9, z1: 0.13 };
export const PASSAGE = { x0: 8.06, x1: 9.78, z0: -2.96, z1: -2.0 };
export const ANTE = { x0: 6.9, x1: 7.97, z0: -3.55, z1: PASSAGE.z1 }; // passage to the bathroom
export const HALL_LAMP = { x: 8.75, y: 2.24, z: -0.8 };
// Openings along x: hall to passage, passage to porch.
export const TO_PASSAGE = { gap: [8.325, 9.235], top: 2.11 };
export const TO_PORCH = { gap: [8.285, 9.195], top: 2.17, sill: 0.07 };
export const TO_ANTE = { gap: [7.04, 7.88], top: 2.04 };
export const TO_BATH = { gap: [6.985, 7.895], top: 2.11 };

// The stained doors on this side of the house: two panels, the upper one tall.
export const redDoor = (seed) => doorLeaf(texMat(T.wood('#7d3a24', '#33120c', seed), 0.36), [[0.2, 0.78], [0.94, 1.9]], '#2a0f0a', '#a8634a', { metal: '#b7ab95', plate: true, grime: 0.5 });

// This room's side of the kitchen's back door.
export const hallSide = () => doorLeaf(texMat(T.wood('#6b3822', '#2b130b', 647), 0.42), [[0.11, 0.33], [0.42, 1.64]], '#200d08', '#8a5236', { grime: 0.7, faces: [1] });

// One face of an old white-painted door, towards +z. Panels are [y0, y1]; the ones
// marked glass are panes. The handle sits on the left.
function whiteLeaf(panels) {
  const g = new THREE.Group(), w = 0.8, h = 2.02, st = 0.11;
  const paint = texMat(T.oldPaint(), 0.4), shade = mat('#3b2f1f', 0.8), lit = mat('#fbf3d8', 0.35), pane = mat('#171614', 0.08), brass = mat('#8f7a4e', 0.35, { metalness: 0.6 });
  g.add(box(w, h, 0.02, paint, 0, 0, 0.01));
  for (const s of [-1, 1]) g.add(box(st, h, 0.026, paint, s * (w - st) / 2, 0, 0.03));
  let y = 0;
  const pw = w - st * 2;
  for (const [y0, y1, glass] of [...panels, [h, h]]) {
    if (y0 > y) g.add(box(pw, y0 - y, 0.026, paint, 0, y, 0.03));
    if (y1 > y0) {
      g.add(box(pw, 0.016, 0.004, shade, 0, y1 - 0.016, 0.0225), box(pw, 0.012, 0.018, lit, 0, y0, 0.028));
      for (const s of [-1, 1]) g.add(box(0.007, y1 - y0, 0.004, shade, s * (pw / 2 - 0.004), y0, 0.0225));
      if (glass) g.add(box(pw - 0.01, y1 - y0 - 0.02, 0.004, pane, 0, y0 + 0.012, 0.022));
    }
    y = y1;
  }
  const hx = -w / 2 + 0.05;
  g.add(rbox(0.03, 0.2, 0.008, 0.003, brass, hx, 0.88, 0.046), cable([[hx, 1.02, 0.046], [hx, 1.02, 0.085], [hx + 0.03, 1.018, 0.092], [hx + 0.115, 1.01, 0.09]], 0.008, brass, 20));
  const grime = mesh(new THREE.PlaneGeometry(0.13, 0.5), new THREE.MeshStandardMaterial({ map: T.smudge(), color: '#4b3a22', transparent: true, opacity: 0.5, roughness: 0.9, depthWrite: false }), hx + 0.01, 0.92, 0.0445);
  grime.userData.noShadow = true; g.add(grime);
  return g;
}

// Such a door shut for good in its frame.
function whiteDoor(panels) {
  const g = whiteLeaf(panels), w = 0.8, h = 2.02, board = texMat(T.oldPaint('#c4b68e'), 0.5);
  for (const s of [-1, 1]) g.add(box(0.06, h + 0.06, 0.034, board, s * (w / 2 + 0.03), 0, 0.017));
  g.add(box(w + 0.12, 0.06, 0.034, board, 0, h, 0.017), box(w, 0.012, 0.05, mat('#4a3b28', 0.8), 0, 0, 0.025));
  return g;
}

// The door at the far end, towards +z: three upright panes over one big panel, in a casing
// of several mouldings.
function paneDoor() {
  const g = new THREE.Group(), w = 0.84, h = 2.02, paint = texMat(T.oldPaint('#ddd5bd'), 0.38), board = texMat(T.oldPaint('#d0c8b0'), 0.42), shade = mat('#3b2f1f', 0.8), lit = mat('#fbf6e6', 0.25), pane = mat('#101413', 0.05);
  g.add(box(w, h, 0.02, pane, 0, 0, 0.01));
  for (const s of [-1, 1]) g.add(box(0.13, h, 0.03, paint, s * (w - 0.13) / 2, 0, 0.03));
  for (const [y0, y1] of [[0, 0.2], [0.98, 1.24], [1.88, h]]) g.add(box(w - 0.26, y1 - y0, 0.03, paint, 0, y0, 0.03));
  g.add(box(w - 0.26, 0.78, 0.01, paint, 0, 0.2, 0.022));
  for (const x of [-0.099, 0.099]) g.add(box(0.026, 0.64, 0.022, paint, x, 1.24, 0.032), box(0.005, 0.64, 0.003, lit, x - 0.012, 1.24, 0.044));
  for (const x of [-0.285, 0.285]) g.add(box(0.008, 0.64, 0.004, lit, x, 1.24, 0.045));
  // raised moulding round the panel
  for (const s of [-1, 1]) g.add(box(0.02, 0.76, 0.02, board, s * 0.278, 0.21, 0.034), box(0.005, 0.72, 0.003, shade, s * 0.264, 0.23, 0.029));
  for (const y of [0.21, 0.95]) g.add(box(0.556, 0.02, 0.02, board, 0, y, 0.034), box(0.53, 0.005, 0.003, shade, 0, y < 0.5 ? 0.232 : 0.944, 0.029));
  [[0.07, 0.05], [0.035, 0.066], [0.03, 0.04]].reduce((q, [t, d]) => {
    for (const s of [-1, 1]) g.add(box(t, h + q + t, d, board, s * (w / 2 + q + t / 2), 0, d / 2), box(0.004, h + q, d + 0.002, shade, s * (w / 2 + q + t), 0, d / 2));
    g.add(box(w + 2 * (q + t), t, d, board, 0, h + q, d / 2));
    return q + t;
  }, 0);
  const brass = mat('#a08a58', 0.3, { metalness: 0.6 });
  g.add(rbox(0.032, 0.2, 0.008, 0.003, brass, -0.36, 0.94, 0.05), cable([[-0.36, 1.08, 0.05], [-0.36, 1.08, 0.09], [-0.33, 1.078, 0.097], [-0.245, 1.07, 0.095]], 0.008, brass, 20));
  return g;
}

// Folding luggage trolley leaning on the wall, handle up. Stands at the origin, facing +z.
function trolley() {
  const g = new THREE.Group(), chrome = mat('#dfe3e4', 0.12, { metalness: 0.9 }), black = mat('#141414', 0.6), rod = (a, b, r) => g.add(cable([a, b], r, chrome, 2));
  for (const s of [-1, 1]) {
    rod([s * 0.13, 0.55, 0], [s * 0.13, 1.16, 0], 0.011); rod([s * 0.17, 0.08, 0.012], [s * 0.17, 0.68, 0.012], 0.013);
    g.add(rbox(0.06, 0.045, 0.05, 0.01, black, s * 0.15, 0.63, 0.008), rbox(0.03, 0.03, 0.03, 0.006, chrome, s * 0.15, 0.685, 0.01));
    const w = cyl(0.075, 0.075, 0.03, black, 0, 0, 0, 24); w.rotation.z = Math.PI / 2; w.position.set(s * 0.215, 0.075, -0.03); g.add(w);
  }
  g.add(cable([[-0.13, 1.14, 0], [-0.12, 1.18, 0], [0, 1.19, 0], [0.12, 1.18, 0], [0.13, 1.14, 0]], 0.012, black, 24));
  for (const y of [0.16, 0.3, 0.44]) rod([-0.17, y, 0.012], [0.17, y, 0.012], 0.007);
  g.add(cable([[-0.2, 0.05, 0], [-0.19, 0.05, 0.2], [-0.15, 0.05, 0.24], [0.15, 0.05, 0.24], [0.19, 0.05, 0.2], [0.2, 0.05, 0]], 0.009, chrome, 40));
  return g;
}

// Along the wall opposite the meter: the trolley, dark coats on a rail, bags and shoes.
function coats() {
  const g = new THREE.Group(), z = HALL.z1, navy = mat('#1c2440', 0.95), rail = texMat(T.wood('#5a3524', '#26130b', 661), 0.5), hook = mat('#a08a58', 0.35, { metalness: 0.6 });
  const t = at(trolley(), 7.22, 0, z - 0.2, Math.PI); t.rotation.order = 'YXZ'; t.rotation.x = -0.13; g.add(t);
  g.add(at(heap(0.24, 0.2, 0.17, navy, 662, { detail: 4 }), 6.78, 0.11, z - 0.2, 0.4), at(heap(0.17, 0.13, 0.14, mat('#27315c', 0.95), 663, { detail: 4 }), 6.82, 0.29, z - 0.19, 1));
  g.add(box(1.5, 0.1, 0.02, rail, 8.45, 1.68, z - 0.012));
  for (const x of [7.83, 8.12, 8.45, 8.78, 9.07]) g.add(cable([[x, 1.73, z - 0.02], [x, 1.71, z - 0.07], [x, 1.75, z - 0.085]], 0.006, hook, 12));
  for (const [x, w, h, c, k] of [[7.85, 0.4, 0.98, '#1b2340', 664], [8.13, 0.42, 1.1, '#23252b', 665], [8.46, 0.44, 0.86, '#2c3a68', 666], [8.8, 0.4, 1.05, '#2f2a26', 667]]) g.add(at(garment(w, h, 0.17, mat(c, 0.95), k), x, 1.72, z - 0.13, Math.PI));
  g.add(at(crumple(0.17, 0.2, 0.12, mat('#d9dadb', 0.4), 668, { detail: 3 }), 9.12, 0.12, z - 0.17), at(crumple(0.15, 0.17, 0.12, mat('#2a4f8f', 0.45), 669, { detail: 3 }), 9.42, 0.1, z - 0.17, 1));
  const leather = mat('#1a1513', 0.45), sole = mat('#0f0d0c', 0.8);
  for (const [x, a] of [[7.72, 0.05], [7.83, -0.04], [8.08, 0.1], [8.2, 0.02], [8.52, -0.08], [8.64, 0.12]]) { const s = new THREE.Group(); s.add(rbox(0.09, 0.02, 0.27, 0.009, sole), rbox(0.085, 0.055, 0.25, 0.025, leather, 0, 0.018), rbox(0.08, 0.075, 0.12, 0.028, leather, 0, 0.045, 0.06)); g.add(at(s, x, 0, z - 0.19, a)); }
  return g;
}

function hall() {
  const g = new THREE.Group(), { x0, x1, z0, z1 } = HALL;
  g.add(enclose(HALL, texMat(T.hallWall(), 0.85), { w: [[...BACK_DOOR.gap, 0, BACK_DOOR.top]], n: [[...TO_PASSAGE.gap, 0, TO_PASSAGE.top], [...TO_ANTE.gap, 0, TO_ANTE.top]] }));
  g.add(decks(HALL, texMat(T.wornLino('#6b6a52', '#8f8d6e', '#33311f', 631), 0.5), texMat(T.oldPaint('#9d9074'), 0.9), 1.3));
  const brown = texMat(T.wood('#6a3a24', '#2c150c', 633), 0.5), pale = mat('#b9a88c', 0.6), skirt = mat('#35231a', 0.6);
  g.add(doorway('z', BACK_DOOR.gap, [K.x1, x0], BACK_DOOR.top, brown, { faces: [0, 1], sillWood: pale }));
  g.add(doorway('x', TO_PASSAGE.gap, [PASSAGE.z1, z0], TO_PASSAGE.top, brown, { faces: [1, 1] }));
  g.add(doorway('x', TO_ANTE.gap, [ANTE.z1, z0], TO_ANTE.top, texMat(T.oldPaint('#c4b68e'), 0.5), { faces: [1, 1], trim: 0.06, sill: 0.012, sillWood: mat('#4a3b28', 0.8) }));
  // skirting between the doorways
  const run = (a, b, z) => g.add(box(b - a, 0.08, 0.016, skirt, (a + b) / 2, 0, z));
  run(x0, 5.52, z1 - 0.008); run(6.52, x1, z1 - 0.008); run(x0, 6.03, z0 + 0.008); run(8.0, 8.24, z0 + 0.008); run(9.32, x1, z0 + 0.008);
  for (const [a, b] of [[z0, -1.51], [-0.39, z1]]) g.add(box(0.016, 0.08, b - a, skirt, x1 - 0.008, 0, (a + b) / 2));
  g.add(box(0.016, 0.08, z1 + 0.86, skirt, x0 + 0.008, 0, (z1 - 0.86) / 2));
  // store room beside the way to the bathroom, the unused room opposite
  g.add(at(whiteDoor([[0.16, 0.42], [0.5, 0.84], [0.96, 1.26], [1.34, 1.46], [1.56, 1.92]]), 6.5, 0, z0));
  g.add(at(whiteDoor([[1.46, 1.92, true]]), 6.02, 0, z1, Math.PI), at(paneDoor(), x1, 0, -0.95, -Math.PI / 2), coats());
  // meter box, the big light switch under it and its bundle of flex; a socket box past the doors
  const cream = mat('#e2d6a6', 0.4), flex = mat('#d8cdb0', 0.6), sx = 8.11;
  g.add(rbox(0.2, 0.36, 0.1, 0.008, cream, sx, 1.56, z0 + 0.05), box(0.022, 0.2, 0.004, mat('#2b2417', 0.6), sx - 0.01, 1.64, z0 + 0.101));
  g.add(rbox(0.115, 0.14, 0.055, 0.012, cream, sx, 1.33, z0 + 0.028), box(0.1, 0.004, 0.003, mat('#6f6544', 0.7), sx, 1.41, z0 + 0.056));
  g.add(at(crumple(0.05, 0.06, 0.03, flex, 635, { detail: 3 }), sx, 1.2, z0 + 0.03), at(crumple(0.055, 0.07, 0.035, flex, 636, { detail: 3 }), sx + 0.01, 1.06, z0 + 0.035));
  g.add(cable([[sx + 0.03, 1.92, z0 + 0.03], [sx + 0.03, 2.2, z0 + 0.012], [sx + 0.02, H, z0 + 0.012]], 0.007, flex, 12), cable([[sx - 0.02, 1.34, z0 + 0.03], [sx - 0.05, 1.24, z0 + 0.05], [sx + 0.02, 1.1, z0 + 0.06], [sx - 0.03, 0.98, z0 + 0.04]], 0.005, flex, 24));
  g.add(rbox(0.07, 0.1, 0.05, 0.008, cream, 5.98, 1.5, z0 + 0.025));
  return g;
}

function passage() {
  const g = new THREE.Group(), { x0, x1, z0, z1 } = PASSAGE;
  const wall = texMat(T.mahogany(3), 0.5), brown = texMat(T.wood('#6a3020', '#2a100a', 637), 0.45);
  g.add(enclose(PASSAGE, wall, { n: [[...TO_PORCH.gap, 0, TO_PORCH.top]], s: [[...TO_PASSAGE.gap, 0, TO_PASSAGE.top]] }));
  g.add(decks(PASSAGE, texMat(T.wornLino('#6b6a52', '#8f8d6e', '#33311f', 639), 0.5), texMat(T.oldPaint('#9d9074'), 0.9), 1.3));
  g.add(doorway('x', TO_PORCH.gap, [z0 - 0.1, z0], TO_PORCH.top, brown, { sill: TO_PORCH.sill, sillWood: mat('#2b1b15', 0.7) }));
  // way up to the attic
  const attic = redDoor(641), zc = (z0 + z1) / 2;
  g.add(at(attic, x1 - 0.03, 0, zc + 0.43, Math.PI / 2));
  for (const s of [-1, 1]) g.add(box(0.03, 2.1, 0.05, brown, x1 - 0.015, 0, zc + s * 0.455));
  return g;
}

// Nothing in the footage shows this passage lit.
function ante() {
  const g = new THREE.Group();
  g.add(enclose(ANTE, texMat(T.oldPaint('#a8977a'), 0.8), { n: [[...TO_BATH.gap, 0, TO_BATH.top]], s: [[...TO_ANTE.gap, 0, TO_ANTE.top]] }));
  g.add(decks(ANTE, texMat(T.wornLino('#6b6a52', '#8f8d6e', '#33311f', 645), 0.5), texMat(T.oldPaint('#9d9074'), 0.9), 1.3));
  return g;
}

export function buildHall() {
  const { x, y, z } = HALL_LAMP, glow = new THREE.MeshBasicMaterial({ color: '#ffffff' }), white = mat('#cfc6ae', 0.5);
  const lamp = group(cyl(0.045, 0.045, 0.03, white, x, H - 0.03, z), cyl(0.004, 0.004, H - y - 0.09, white, x, y + 0.08, z), cyl(0.02, 0.017, 0.055, mat('#26221c', 0.5), x, y + 0.03, z), mesh(new THREE.SphereGeometry(0.034, 18, 14), glow, x, y, z));
  lamp.traverse((o) => { o.userData.noShadow = true; });
  const door = new SwingDoor(redDoor(643), { x: 8.35, z: (HALL.z0 + PASSAGE.z1) / 2, yaw: 0, swing: 1.57, lights: ['hallBulb', 'porchBulb', 'porchWindow', 'yard'] });
  // glazed door to the bathroom passage, the same on both faces
  const panels = [[0.2, 0.78], [0.93, 1.34], [1.5, 1.94, true]], back = at(whiteLeaf(panels), 0.4, 0, 0);
  back.scale.x = -1;
  // by day the pane is blue with light from the bathroom, down to a torn edge; gloss paint
  // on the beads beside it catches that
  const pane = new THREE.MeshBasicMaterial({ map: T.tornPane(), transparent: true, depthWrite: false }), glint = new THREE.MeshBasicMaterial({ color: '#ffffff' }), front = at(whiteLeaf(panels), 0.4, 0, 0, Math.PI);
  front.add(mesh(new THREE.PlaneGeometry(0.56, 0.42), pane, 0, 1.72, 0.0255));
  for (const [x, y0, y1] of [[0.287, 1.5, 1.93], [0.284, 0.95, 1.32], [0.284, 0.24, 0.74], [-0.394, 0.3, 1.9]]) front.add(box(0.005, y1 - y0, 0.004, glint, x, y0, x < 0 ? 0.044 : 0.03));
  front.traverse((o) => { if (o.material === pane || o.material === glint) o.userData.noShadow = true; });
  const glazed = new SwingDoor(group(front, back), { x: 7.86, z: HALL.z0 - 0.045, yaw: Math.PI, swing: -1.55, near: 1.35, lights: ['hallBulb', 'bathBulb', 'bathWindow'] });
  const root = group(hall(), passage(), ante(), door.pivot, glazed.pivot, lamp);
  root.userData = { glow, pane, glint, doors: [door, glazed] };
  root.userData.hang = (d) => root.add(d.farPivot);
  return root;
}
