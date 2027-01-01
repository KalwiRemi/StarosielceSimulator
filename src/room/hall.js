// Przedpokój: the hall behind the kitchen's back door, and the little passage from it to
// the porch, and the one to the bathroom. What stands in it is in hallThings.js.
import * as THREE from 'three';
import * as T from './textures.js';
import { BACK_DOOR } from './kitchenEast.js';
import { H, K, decks, enclose } from './shell.js';
import * as P from './hallPaint.js';
import { lobbyPaint } from './bathPaint.js';
import { SwingDoor, doorLeaf, doorway } from './doors.js';
import { casing, face, leaf } from './joinery.js';
import { buildHallThings } from './hallThings.js';
import { box, cyl, mesh, mat, texMat, group, at, surface, weld, n3 } from './shapes.js';

export const HALL = { x0: 5.12, x1: 10.5, z0: -1.9, z1: 0.13 };
export const PASSAGE = { x0: 8.06, x1: 9.78, z0: -2.96, z1: -2.0 };
export const ANTE = { x0: 6.9, x1: 7.97, z0: -4.35, z1: PASSAGE.z1 }; // passage to the bathroom
export const HALL_LAMP = { x: 7.45, y: 2.08, z: -0.88 };
// Openings along x: hall to passage, passage to porch; then the unused room's, through a
// wall as far as `out`.
export const TO_PASSAGE = { gap: [8.325, 9.235], top: 2.11 };
export const TO_PORCH = { gap: [8.285, 9.195], top: 2.17, sill: 0.07 };
export const TO_ANTE = { gap: [7.04, 7.88], top: 2.04 };
export const TO_BATH = { gap: [6.985, 7.895], top: 2.11 };
export const TO_UNUSED = { gap: [5.565, 6.475], top: 2.08, out: 0.25 };

// The stained doors on this side of the house: two panels, the upper one tall.
export const redDoor = (seed) => doorLeaf(texMat(T.wood('#7d3a24', '#33120c', seed), 0.36), [[0.2, 0.78], [0.94, 1.9]], '#2a0f0a', '#a8634a', { metal: '#b7ab95', plate: true, grime: 0.5 });

// This room's side of the kitchen's back door.
export const hallSide = () => doorLeaf(texMat(T.wood('#7c4a24', '#40200e', 647), 0.38), [[0.11, 0.33], [0.42, 1.64]], '#2c150a', '#a06a3c', { metal: '#cfd0ce', plate: true, grime: 0.5, faces: [1] });

// The painted doors, rows from the floor up. Cream for the unused room, the way out and the
// far end; oxblood for the store and the passage to the bathroom.
const CREAM = { rows: [[0.17, 0.513], [0.6, 0.943], [1.03, 1.373], [1.463, 1.962, 3]], stile: 0.09, slot: 1.418, bolt: true, lock: true, lever: 0.93, grime: 0.28, metal: mat('#b9b6a8', 0.28, { metalness: 0.75 }) };
const WAY_OUT = [[0.15, 0.52], [0.6, 0.97], [1.06, 1.41], [1.52, 1.96, 3, 0.02]];
const STORE = [[0.14, 0.8], [0.98, 1.9]];
const GLAZED = [[0.14, 0.62], [0.74, 1.28], [1.46, 1.88, 1, 0.07]];

const cleanCream = () => texMat(P.gloss('#dcc99a', '#c4ae78', '#a8925c', 1460, 0.12), 0.3);
const creamPaint = () => texMat(P.gloss('#dccb9c', '#a58c58', '#8a7448', 1452, 0.3), 0.34);
const oxblood = () => texMat(P.gloss('#841d12', '#3c0a06', '#d98a72', 1451), 0.3);
const red = { lit: '#c9543c', shade: '#2a0806', grime: 0.4, w: 0.8, h: 2.02 };

function hall() {
  const g = new THREE.Group(), { x0, x1, z0, z1 } = HALL, [u0, u1] = TO_UNUSED.gap;
  g.add(enclose(HALL, texMat(P.marble(), 0.2), { w: [[...BACK_DOOR.gap, 0, BACK_DOOR.top]], n: [[...TO_PASSAGE.gap, 0, TO_PASSAGE.top], [...TO_ANTE.gap, 0, TO_ANTE.top]], s: [[u0, u1, 0, TO_UNUSED.top]] }));
  g.add(decks(HALL, texMat(P.goldLino(), 0.42), texMat(P.greyCeiling(), 0.75), 1.3));
  const brown = texMat(T.wood('#6a3a24', '#2c150c', 633), 0.5), pale = mat('#b9a88c', 0.6), maroon = texMat(P.gloss('#5a130e', '#260504', '#e6ddd0', 1453, 0.6), 0.35), paint = creamPaint(), skirt = mat('#4a3d2c', 0.8), bead = mat('#d9dad8', 0.4);
  g.add(doorway('z', BACK_DOOR.gap, [K.x1, x0], BACK_DOOR.top, brown, { faces: [0, 1], sillWood: pale }));
  g.add(doorway('x', TO_PASSAGE.gap, [PASSAGE.z1, z0], TO_PASSAGE.top, maroon, { faces: [1, 1], trim: 0.07 }));
  g.add(doorway('x', TO_ANTE.gap, [ANTE.z1, z0], TO_ANTE.top, maroon, { faces: [1, 0], sill: 0.012, sillWood: mat('#4a3b28', 0.8) }));
  const lines = new THREE.Group();
  // one frame round the store and the passage beside it, its paint broken along the top
  const a = 6.02, b = 7.94, top = TO_ANTE.top, chip = mat('#dccfc4', 0.7), r = T.rng(1455);
  for (const [p, q] of [[a, 6.1], [6.9, 7.05], [7.87, b]]) lines.add(box(q - p, top + 0.02, 0.024, maroon, (p + q) / 2, 0, z0 + 0.012));
  lines.add(box(b - a, 0.07, 0.026, maroon, (a + b) / 2, top - 0.01, z0 + 0.013));
  for (let i = 0; i < 24; i++) lines.add(box(0.02 + r() * 0.07, 0.003 + r() * 0.006, 0.004, chip, a + 0.05 + r() * (b - a - 0.1), top + 0.05 + r() * 0.008, z0 + 0.0265));
  // red gloss slopped over the edge of the boards beside both frames
  const slop = mat('#7c1a12', 0.35, { side: THREE.DoubleSide });
  for (const [x, s, y1] of [[a, -1, top + 0.06], [b, 1, top + 0.06], [TO_PASSAGE.gap[0] - 0.065, -1, TO_PASSAGE.top + 0.06], [TO_PASSAGE.gap[1] + 0.065, 1, TO_PASSAGE.top + 0.06]]) lines.add(surface((u, v) => [x + s * u * (0.006 + Math.abs(n3(v * 110, x, 1)) * 0.014 + Math.max(0, n3(v * 9, x, 4)) * 0.024), v * y1, z0 + 0.003], 1, 320, slop));
  // thin dirty line along the foot of the boards, beads in the corners
  const run = (p, q, z) => lines.add(box(q - p, 0.022, 0.01, skirt, (p + q) / 2, 0, z));
  run(x0, u0 - 0.1, z1 - 0.005); run(u1 + 0.1, x1, z1 - 0.005); run(x0, a, z0 + 0.005); run(b, 8.25, z0 + 0.005); run(9.31, x1, z0 + 0.005);
  lines.add(box(0.01, 0.022, z1 - z0, skirt, x1 - 0.005, 0, (z0 + z1) / 2), box(0.01, 0.022, z1 + 0.86, skirt, x0 + 0.005, 0, (z1 - 0.86) / 2));
  for (const [x, z] of [[x1 - 0.008, z0 + 0.008], [x1 - 0.008, z1 - 0.008], [x0 + 0.008, z0 + 0.008], [x0 + 0.008, z1 - 0.008]]) lines.add(box(0.018, H, 0.018, bead, x, 0, z));
  for (const z of [z0 + 0.01, z1 - 0.01]) lines.add(box(x1 - x0, 0.03, 0.02, bead, (x0 + x1) / 2, H - 0.03, z));
  g.add(weld(lines));
  // the store's door, shut for good, and the one at the far end
  g.add(at(weld(face(STORE, { ...red, w: 0.82, paint: oxblood() })), 6.5, 0, z0));
  g.add(at(weld(group(face([[0.14, 0.72], [0.82, 1.2], [1.3, 1.9]], { paint, w: 0.8, h: 2.0, bolt: true }), casing(0.8, 2.0, [[0.05, 0.05], [0.04, 0.03]], paint))), x1, 0, -0.95, -Math.PI / 2));
  // round the unused room's door: lining, then mouldings on both sides
  const board = texMat(P.gloss('#dbc998', '#bfa872', '#a08a58', 1458, 0.15), 0.32), cx = (u0 + u1) / 2, w = u1 - u0;
  g.add(doorway('x', [u0, u1], [z1, TO_UNUSED.out], TO_UNUSED.top, board, { faces: [0, 0], sill: 0.022, sillWood: texMat(T.wood('#6a4526', '#2d190c', 1457, true), 0.6) }));
  g.add(at(weld(casing(w - 0.02, TO_UNUSED.top - 0.01, [[0.035, 0.022], [0.03, 0.04], [0.04, 0.03]], board)), cx, 0, z1, Math.PI));
  g.add(at(weld(casing(w - 0.02, TO_UNUSED.top - 0.01, [[0.04, 0.022], [0.05, 0.034]], board)), cx, 0, TO_UNUSED.out));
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

// Painted over the same green as the bathroom beyond; nothing in the footage shows it lit.
function ante() {
  const g = new THREE.Group();
  g.add(enclose(ANTE, texMat(lobbyPaint(), 0.4), { n: [[...TO_BATH.gap, 0, TO_BATH.top]], s: [[...TO_ANTE.gap, 0, TO_ANTE.top]] }));
  g.add(decks(ANTE, texMat(T.wornLino('#6b6a52', '#8f8d6e', '#33311f', 645), 0.5), texMat(T.oldPaint('#9d9074'), 0.9), 1.3));
  return g;
}

export function buildHall() {
  const { x, y, z } = HALL_LAMP, glow = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  // flat round lamp in a chrome ring, close under the ceiling
  const chrome = mat('#d5d8d8', 0.15, { metalness: 0.85 }), ring = mesh(new THREE.TorusGeometry(0.168, 0.011, 10, 48), chrome, x, H - 0.055, z, [Math.PI / 2, 0, 0]);
  const lamp = group(cyl(0.168, 0.168, 0.03, chrome, x, H - 0.03, z, 40), ring, cyl(0.16, 0.168, 0.035, glow, x, H - 0.065, z, 40));
  lamp.traverse((o) => { o.userData.noShadow = true; });
  const worn = texMat(P.wornEdge('#d3c59a', 1459), 0.5), paint = creamPaint();
  // the way out, hung on its far side and opening into the hall
  const door = new SwingDoor(leaf(WAY_OUT, { paint, edge: worn, stile: 0.13, bar: 0.05, lever: 0.96 }), { x: 9.212, z: HALL.z0 - 0.03, yaw: Math.PI, swing: 1.5, lights: ['hallBulb', 'porchBulb', 'porchWindow', 'yard'] });
  // door to the bathroom passage
  // by day the pane is blue with light from the bathroom, down to a torn edge; gloss paint
  // on the beads beside it catches that
  const pane = new THREE.MeshBasicMaterial({ map: T.tornPane(), transparent: true, depthWrite: false }), glint = new THREE.MeshBasicMaterial({ color: '#ffffff' }), side = new THREE.Group(), q = 0.8;
  side.add(mesh(new THREE.PlaneGeometry(0.4, 0.4), pane, 0, 1.67, 0.0255));
  for (const [gx, y0, y1] of [[0.207, 1.47, 1.87], [0.284, 0.76, 1.26], [0.284, 0.16, 0.6], [-0.394, 0.3, 1.9]]) side.add(box(0.005, y1 - y0, 0.004, glint, gx, y0, gx < 0 ? 0.044 : 0.03));
  side.traverse((o) => { o.userData.noShadow = true; });
  const glazed = new SwingDoor(group(leaf(GLAZED, { ...red, paint: oxblood() }), at(side, q / 2, 0, 0, Math.PI)), { x: 7.86, z: HALL.z0 - 0.045, yaw: Math.PI, swing: -1.55, near: 1.35, leave: 1.6, lights: ['hallBulb', 'bathBulb', 'bathWindow'] });
  // the unused room's, three dark panes over three panels, opening into the hall as well
  const spare = new SwingDoor(leaf(CREAM.rows, { ...CREAM, paint: cleanCream() }, { lock: false }), { x: 5.595, z: HALL.z1 + 0.03, yaw: 0, swing: 1.53, near: 1.15, leave: 1.5, lights: ['hallBulb', 'unusedBulb', 'unusedLamp'] });
  const root = group(hall(), passage(), ante(), buildHallThings(), door.pivot, glazed.pivot, spare.pivot, lamp);
  root.userData = { glow, pane, glint, doors: [door, glazed], toUnused: spare };
  root.userData.hang = (d) => root.add(d.farPivot);
  return root;
}
