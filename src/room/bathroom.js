// Łazienka: tiled walls sprayed with green stripes, the pipes, boiler, window and door.
// Laid out from the stills and the recording; what stands along the west wall is in
// bathroomFixtures.js. The east wall is in none of them and is left plain.
import * as THREE from 'three';
import * as T from './textures.js';
import { H, decks, enclose, plane } from './shell.js';
import { SwingDoor, doorLeaf, doorway } from './doors.js';
import { ANTE, TO_BATH } from './hall.js';
import { FAUCET_Z, buildFixtures, chips } from './bathroomFixtures.js';
import { box, rbox, cyl, cable, mesh, mat, texMat, glassMat, group, at, surface, heap, garment, n3 } from './shapes.js';

export const BATH = { x0: 5.75, x1: 7.97, z0: -6.95, z1: -3.65 };
export const BATH_WIN = { x0: 6.28, x1: 7.62, y0: 1.32, y1: 2.2 };
export const BATH_LAMP = { x: 6.95, y: 2.28, z: -5.05 };
const { x0: A, x1: B, z0: N, z1: S } = BATH, OUT = -7.07; // outer face of the north wall

const paint = mat('#1f5143', 0.38), old = mat('#17382e', 0.5), black = mat('#17171a', 0.55), white = mat('#dedbd2', 0.4), iron = mat('#4d4a44', 0.5, { metalness: 0.4 });

// The tiled part of a wall `long` by `high`, seen from inside, less one opening. Runs
// along +x from the wall's left end, like the sides of enclose().
function tiled(material, long, high, [a, b, y0, y1] = [long, long, 0, 0]) {
  const g = new THREE.Group();
  for (const [p, q, c, d] of [[0, a, 0, high], [b, long, 0, high], [a, b, 0, y0], [a, b, y1, high]]) {
    if (q - p < 1e-3 || d - c < 1e-3) continue;
    const m = plane(q - p, d - c, material), uv = m.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (p + uv.getX(i) * (q - p)) / long, (c + uv.getY(i) * (d - c)) / high);
    m.position.set((p + q) / 2, (c + d) / 2, 0.004); g.add(m);
  }
  return g;
}

function walls() {
  // the bulb hangs so close under the ceiling that it glows by itself
  const damp = T.dampCeiling(), ceilingPaint = texMat(damp, 0.9, { emissiveMap: damp, emissive: '#ffdcb0', emissiveIntensity: 0.16 });
  const g = new THREE.Group(), w = B - A, d = S - N, win = BATH_WIN, [d0, d1] = TO_BATH.gap;
  g.add(enclose(BATH, texMat(T.oldPaint('#d8c8ac'), 0.85), { n: [[win.x0, win.x1, win.y0, win.y1]], s: [[d0, d1, 0, TO_BATH.top]] }));
  g.add(decks(BATH, texMat(T.mosaic(), 0.45), ceilingPaint, 1));
  const ceiling = g.children[1].children[1].geometry.attributes.uv;
  for (let i = 0; i < ceiling.count; i++) ceiling.setXY(i, ceiling.getX(i) / w, ceiling.getY(i) / d);
  const cream = ['#d9d3bb', '#c5bfa6', '#e2dcc8', '#b9b79f'], sage = ['#8fc0ab', '#74a893', '#9ac7b3', '#6b9c88'], bands = [0.72, 0.99, 1.26, 1.53, 1.8];
  const high = 2.015, low = 1.66, tile = (o) => texMat(T.bathTiles(o.wide, o.high, o), 0.34);
  g.add(at(tiled(tile({ wide: d, high, seed: 641, base: '#cdc7b0', tints: cream, bands, soot: 0.72, corner: 0.75, chips: 130, smears: [S + 6.225] }), d, high), A, 0, S, Math.PI / 2));
  g.add(at(tiled(tile({ wide: w, high, seed: 642, base: '#cfc19b', tints: ['#d3c49c', '#bfae84', '#dccfac', '#ad9c70'], bands, soot: 0.8 }), w, high, [win.x0 - A, win.x1 - A, win.y0, high]), A, 0, N));
  g.add(at(tiled(tile({ wide: w, high: low, seed: 643, base: '#80b29d', tints: sage, soot: 0.95, corner: -0.55, chips: 60 }), w, low, [B - d1, B - d0, 0, low]), B, 0, S, Math.PI));
  g.add(at(tiled(tile({ wide: d, high: low, seed: 644, base: '#80b29d', tints: sage, soot: 0.8, chips: 60 }), d, low), B, 0, N, -Math.PI / 2));
  // moulding under the ceiling, black muck where the walls meet the floor
  const cove = mat('#d6ccb8', 0.7), muck = mat('#15100b', 0.95);
  for (const [y, h, t, m] of [[H - 0.045, 0.045, 0.035, cove], [0, 0.018, 0.05, muck]]) {
    g.add(box(t, h, d, m, A + t / 2, y, (N + S) / 2), box(t, h, d, m, B - t / 2, y, (N + S) / 2), box(w, h, t, m, (A + B) / 2, y, N + t / 2));
    if (y) g.add(box(w, h, t, m, (A + B) / 2, y, S - t / 2)); else g.add(box(d0 - 0.08 - A, h, t, m, (A + d0 - 0.08) / 2, y, S - t / 2));
  }
  // plaster that has come off the walls, thickest by the lavatory
  g.add(chips(190, 645, ['#e2ddd0', '#cfc8b6'], (r) => [A + 0.03 + r() ** 1.6 * 1.1, 0.021, S - 0.03 - r() ** 2.2 * 0.85], 0.011));
  g.add(chips(90, 646, ['#d8d1be', '#b8a987'], (r) => [A + 0.2 + r() * 1.9, 0.004, N + 0.75 + r() * 2.4], 0.008));
  return g;
}

function pipes() {
  const g = new THREE.Group(), z1 = FAUCET_Z - 0.04, z2 = -6.2, z3 = N + 0.09, x = A + 0.045;
  const up = (z, r, y0, m = paint) => g.add(cyl(r, r, H - y0, m, x, y0, z, 16));
  up(z1, 0.018, 0.93); up(z2, 0.024, 0, old); up(z3, 0.018, 0.66, old);
  // along the wall behind the sink's taps, round an elbow and into the floor
  const y = 0.93, zd = FAUCET_Z + 0.4, k = A + 0.06;
  g.add(cable([[x, y, z2], [x, y, z1], [k, y, zd - 0.1], [k, y, zd - 0.045], [k, y - 0.013, zd - 0.013], [k, y - 0.045, zd], [k, y - 0.12, zd], [k, 0.4, zd], [k, 0, zd]], 0.021, paint, 90));
  g.add(mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.05, 16), paint, k, y, zd - 0.11, [Math.PI / 2, 0, 0]), cyl(0.028, 0.028, 0.05, paint, k, y - 0.15, zd, 16), cyl(0.031, 0.031, 0.07, old, x, y - 0.035, z2, 16));
  g.add(cable([[x, 0.87, z2], [x, 0.87, -6.4], [x, 0.87, z3]], 0.017, old, 8), cyl(0.03, 0.03, H, old, A + 0.05, 0, S - 0.055, 16));
  // dead flex down the wall, a white one slung over from the left
  g.add(cable([[A + 0.012, H, -5.95], [A + 0.012, 1.8, -5.93], [A + 0.014, 1.3, -5.93], [A + 0.03, 1.0, -5.93], [A + 0.12, 0.84, -5.99], [A + 0.36, 0.7, -6.06]], 0.0035, black, 40), cable([[A + 0.012, 1.7, -5.88], [A + 0.014, 1.5, -5.885], [A + 0.018, 1.35, -5.88]], 0.004, black, 8));
  g.add(cable([[A + 0.012, 1.62, -4.88], [A + 0.03, 1.35, -5.2], [A + 0.07, 1.07, FAUCET_Z + 0.03], [A + 0.16, 1.02, FAUCET_Z + 0.02], [A + 0.24, 0.96, FAUCET_Z + 0.1], [A + 0.32, 0.92, FAUCET_Z + 0.2], [A + 0.4, 0.84, FAUCET_Z + 0.23], [A + 0.41, 0.62, FAUCET_Z + 0.24], [A + 0.4, 0.46, FAUCET_Z + 0.22], [A + 0.43, 0.38, FAUCET_Z + 0.17], [A + 0.42, 0.33, FAUCET_Z + 0.23]], 0.0055, white, 90));
  return g;
}

// Water heater on its side over the bath, cloths thrown on top.
function boiler() {
  const g = new THREE.Group(), x = A + 0.24, y = 1.85, z = -6.46, r = 0.2, half = 0.36;
  const shell = mesh(new THREE.LatheGeometry([[0, -half], [0.09, -half + 0.012], [0.16, -half + 0.045], [r, -half + 0.12], [r, half - 0.12], [0.16, half - 0.045], [0.09, half - 0.012], [0, half]].map(([a, b]) => new THREE.Vector2(a, b)), 40), mat('#dcdde0', 0.25), x, y, z, [Math.PI / 2, 0, 0]);
  g.add(shell);
  for (const s of [-0.2, 0.2]) g.add(box(0.05, 0.5, 0.03, iron, A + 0.025, y - 0.25, z + s));
  const dark = mat('#17181f', 0.92, { side: THREE.DoubleSide });
  g.add(at(heap(0.2, 0.11, 0.24, dark, 651, { detail: 4 }), x, y + 0.24, z + 0.08), at(heap(0.15, 0.08, 0.12, mat('#2b3140', 0.9), 652, { detail: 3 }), x, y + 0.23, z - 0.2));
  g.add(surface((u, v) => { const a = 0.5 + v * 1.5 + n3(u * 4, v * 2, 6) * 0.12; return [x + Math.sin(a) * (r + 0.012), y + Math.cos(a) * (r + 0.012), z - 0.1 + u * 0.3 + n3(v * 3, u, 2) * 0.03]; }, 18, 18, dark));
  // taps underneath, white coiled hose hanging off the end by the window
  for (const s of [-0.06, 0.06]) g.add(cyl(0.011, 0.011, 0.18, old, A + 0.12, 1.5, z + s, 10), mesh(new THREE.SphereGeometry(0.022, 12, 8), black, A + 0.145, 1.56, z + s));
  g.add(cable([[A + 0.12, 1.5, z + 0.07], [A + 0.12, 1.495, z - 0.06], [A + 0.09, 1.49, z - 0.25], [A + 0.045, 1.47, N + 0.09]], 0.013, old, 20));
  const n = 220, turns = 26;
  g.add(cable(Array.from({ length: n }, (_, i) => { const a = (i / n) * turns * 6.283; return [x + 0.09 + Math.cos(a) * 0.012, y - 0.16 - (i / n) * 0.52, z - half + 0.08 + Math.sin(a) * 0.012]; }), 0.0055, white, n * 2));
  return g;
}

function window_(view) {
  const g = new THREE.Group(), { x0, x1, y0, y1 } = BATH_WIN, w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, z = (N + OUT) / 2;
  const wood = texMat(T.wood('#3a241c', '#140b08', 653), 0.6), plaster = mat('#cdbd9d', 0.9);
  g.add(box(w, 0.075, 0.1, wood, cx, y0, z + 0.01), box(w, 0.07, 0.1, wood, cx, y1 - 0.07, z + 0.01), box(0.13, h, 0.085, wood, cx, y0, z + 0.015));
  for (const s of [-1, 1]) g.add(box(0.07, h, 0.1, wood, cx + s * (w / 2 - 0.035), y0, z + 0.01), box(0.03, h - 0.14, 0.05, wood, cx + s * 0.085, y0 + 0.07, z));
  // crumbling sill, the fallen leaves of years along the glass
  g.add(surface((u, v) => [x0 - 0.05 + u * (w + 0.1), y0 - 0.004 - v * 0.075 * (1 + n3(u * 9, 1, 3) * 0.5) - 0.01 * v, N + 0.008 + Math.sin(v * 3.1) * 0.018 + n3(u * 14, v * 3, 4) * 0.004], 60, 6, plaster));
  g.add(chips(130, 654, ['#5d3a1f', '#7d4a26', '#2b1a10', '#94683c'], (r) => [x0 + 0.08 + r() * (w - 0.16), y0 + 0.08 + r() * 0.014, z - 0.015 + r() * 0.05], 0.009));
  g.add(surface((u, v) => { const a = v * 3.1416, q = Math.max(0.004, 0.012 + n3(u * 11, 2, 5) * 0.016 + n3(u * 40, 3, 5) * 0.007); return [x0 + 0.07 + u * (w - 0.14), y0 + 0.074 + Math.sin(a) * q * 1.3, z + 0.012 + Math.cos(a) * 0.03]; }, 160, 6, mat('#4b2d19', 0.95, { side: THREE.DoubleSide })));
  const glass = plane(w, h, glassMat('#9fb2c4', 0.1, 0.6)); glass.userData.noShadow = true;
  const out = plane(w + 0.3, h + 0.24, view); out.userData.noShadow = true;
  g.add(at(glass, cx, (y0 + y1) / 2, z - 0.01), at(out, cx, (y0 + y1) / 2, OUT - 0.02));
  // coat on the frame, a pale box in the corner under it
  g.add(at(garment(0.3, 0.86, 0.13, mat('#1c2130', 0.95), 655, { sleeves: false }), x0 - 0.03, y1 + 0.02, N + 0.13), rbox(0.17, 0.21, 0.06, 0.006, mat('#a9a6ac', 0.7), A + 0.24, 1.15, N + 0.035));
  return g;
}

// Beside the door: rack with bits of flex on its hooks, an airer up by the ceiling.
function doorWall() {
  const g = new THREE.Group(), green = mat('#1d4a2c', 0.36), z = S - 0.012;
  g.add(doorway('x', TO_BATH.gap, [S, ANTE.z0], TO_BATH.top, green, { sill: 0.03, sillWood: mat('#241711', 0.8) }));
  g.add(box(1.02, 0.1, 0.02, texMat(T.wood('#7a3d1f', '#3a1a0c', 656, true), 0.5), A + 0.56, 2.0, z));
  for (const x of [0.16, 0.42, 0.68, 0.95]) g.add(mesh(new THREE.CylinderGeometry(0.011, 0.009, 0.05, 10), black, A + x, 2.05, z - 0.03, [Math.PI / 2 - 0.3, 0, 0]));
  g.add(cable([[A + 0.68, 2.05, z - 0.045], [A + 0.678, 1.85, z - 0.02], [A + 0.682, 1.68, z - 0.02], [A + 0.68, 1.5, z - 0.02]], 0.004, black, 16), cyl(0.009, 0.005, 0.09, black, A + 0.68, 1.62, z - 0.02, 8), rbox(0.04, 0.055, 0.022, 0.005, mat('#4a4c4b', 0.5), A + 0.68, 1.45, z - 0.02));
  g.add(cable([[A + 0.95, 2.05, z - 0.045], [A + 0.955, 1.9, z - 0.02], [A + 0.93, 1.76, z - 0.02], [A + 0.95, 1.6, z - 0.02], [A + 0.94, 1.5, z - 0.02]], 0.0045, mat('#4d3423', 0.8), 20), mesh(new THREE.SphereGeometry(0.016, 10, 8), black, A + 0.94, 1.49, z - 0.02));
  for (let i = 0; i < 3; i++) g.add(rbox(0.028, 0.02, 0.62, 0.006, white, A + 0.12 + i * 0.09, 2.34, S - 0.36));
  for (const s of [0.1, 0.62]) g.add(box(0.32, 0.014, 0.02, white, A + 0.16, 2.362, S - s));
  return g;
}

export function buildBathroom() {
  const { x, y, z } = BATH_LAMP, glow = new THREE.MeshBasicMaterial({ color: '#ffffff' }), daylight = new THREE.MeshBasicMaterial({ map: T.bathView() });
  const lamp = group(cyl(0.055, 0.05, 0.05, white, x, H - 0.05, z), cyl(0.02, 0.02, 0.12, white, x, y + 0.03, z, 14), mesh(new THREE.SphereGeometry(0.034, 18, 14), glow, x, y, z), cable([[x, H - 0.012, z], [x + 0.02, H - 0.01, -4.4], [x, H - 0.01, S]], 0.007, white, 12));
  lamp.traverse((o) => { o.userData.noShadow = true; });
  const leaf = doorLeaf(texMat(T.wood('#8b4b28', '#46200f', 657), 0.45), [[0.2, 0.78], [0.94, 1.9]], '#2f140a', '#b87a50', { metal: '#8f7a4e', grime: 0.5 });
  // cloth thrown over the top of it
  const cloth = mat('#f3bf98', 0.95, { side: THREE.DoubleSide });
  leaf.add(surface((u, v) => { const l = (v - 0.45) * 0.8, over = Math.max(-1, Math.min(1, l * 16)); return [0.42 + u * 0.4 + n3(v * 3, u, 3) * 0.015, 2.092 - Math.abs(l) * (1 - 0.12 * u), over * (0.04 + Math.sin(u * 19 + v * 2) * 0.009 + n3(u * 4, v * 3, 8) * 0.008)]; }, 24, 44, cloth));
  const door = new SwingDoor(leaf, { x: 7.87, z: (S + ANTE.z0) / 2, yaw: Math.PI, swing: -1.56, lights: ['bathBulb', 'bathWindow', 'hallBulb'] });
  const root = group(walls(), pipes(), boiler(), window_(daylight), doorWall(), buildFixtures(BATH), door.pivot, lamp);
  root.userData = { glow, daylight, doors: [door] };
  return root;
}
