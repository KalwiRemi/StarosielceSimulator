// Łazienka: tiled walls sprayed with green stripes, the pipes, window and door. Sizes are
// counted off the tiles in the longer recording, which also shows the cupboard along the
// east wall (bathroomCupboard.js) and the west wall above the tiles (bathroomBoiler.js).
// What stands along that wall is in bathroomFixtures.js.
import * as THREE from 'three';
import * as T from './textures.js';
import * as P from './bathPaint.js';
import * as G from './hallPaint.js';
import { decks, enclose, plane } from './shell.js';
import { SwingDoor, doorway } from './doors.js';
import { leaf } from './joinery.js';
import { ANTE, TO_BATH } from './hall.js';
import { FAUCET_Z, RIM, buildFixtures, chips } from './bathroomFixtures.js';
import { buildHigh } from './bathroomBoiler.js';
import { buildCupboard } from './bathroomCupboard.js';
import { box, rbox, cyl, cable, mesh, mat, texMat, glassMat, group, at, surface, weld, n3 } from './shapes.js';

// `h` is its own ceiling, `bath` the length of the tub.
export const BATH = { x0: 6.37, x1: 7.97, z0: -6.95, z1: -4.65, h: 2.28, bath: 1.27 };
export const BATH_WIN = { x0: 6.74, x1: 7.8, y0: 1.475, y1: 2.12 };
export const BATH_LAMP = { x: 7.12, y: 2.07, z: -5.62 };
const { x0: A, x1: B, z0: N, z1: S, h: H } = BATH, OUT = -7.07; // outer face of the north wall
const TILES = { n: 1.42, w: 1.47, s: 1.47, e: 1.07 }, LAVATORY = S - 0.285;

const paint = mat('#1f5f48', 0.38), old = mat('#1a4436', 0.5), black = mat('#17171a', 0.55), white = mat('#dedbd2', 0.4);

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
  const damp = P.halfPainted(), ceilingPaint = texMat(damp, 0.9, { emissiveMap: damp, emissive: '#ffdcb0', emissiveIntensity: 0.12 });
  const g = new THREE.Group(), w = B - A, d = S - N, win = BATH_WIN, [d0, d1] = TO_BATH.gap;
  g.add(enclose(BATH, texMat(P.bathBoard(), 0.3), { n: [[win.x0, win.x1, win.y0, win.y1]], s: [[d0, d1, 0, TO_BATH.top]] }));
  g.add(decks(BATH, texMat(T.mosaic(), 0.45), ceilingPaint, 1));
  const ceiling = g.children[1].children[1].geometry.attributes.uv;
  for (let i = 0; i < ceiling.count; i++) ceiling.setXY(i, ceiling.getX(i) / w, ceiling.getY(i) / d);
  const cream = ['#e2e0d2', '#d6d4c4', '#eae8dc', '#cdccbb'], sage = ['#8fc9b0', '#76b196', '#9dd0ba', '#6fa78d'], bands = [0.2, 0.52, 0.83, 1.14, 1.43];
  const tile = (o) => texMat(T.bathTiles(o.wide, o.high, o), 0.34);
  g.add(at(tiled(tile({ wide: d, high: TILES.w, seed: 641, base: '#dcdaca', tints: cream, bands, soot: 0.5, corner: 0.6, chips: 50, smears: [S + 6.225] }), d, TILES.w), A, 0, S, Math.PI / 2));
  g.add(at(tiled(tile({ wide: w, high: TILES.n, seed: 642, base: '#e6e4d8', tints: cream, bands, soot: 0.16, chips: 40 }), w, TILES.n), A, 0, N));
  g.add(at(tiled(tile({ wide: w, high: TILES.s, seed: 643, base: '#82bda2', tints: sage, soot: 0.95, corner: -0.55, chips: 60 }), w, TILES.s, [B - d1, B - d0, 0, TILES.s]), B, 0, S, Math.PI));
  g.add(at(tiled(tile({ wide: d, high: TILES.e, seed: 644, base: '#82bda2', tints: sage, soot: 0.8, chips: 60 }), d, TILES.e), B, 0, N, -Math.PI / 2));
  // white slopped over the top row of tiles, one of them gone under the window, a pipe along
  // the ceiling over the cupboard
  const slop = mat('#dcd9d0', 0.75, { side: THREE.DoubleSide }), run = (long, y, seed, deep = 0.04) => surface((u, v) => [u * long, y + 0.02 - v * (0.03 + deep * Math.max(0, 0.45 + n3(u * long * 9, seed, 1) * 0.6 + n3(u * long * 31, seed, 2) * 0.35)), 0.0055], Math.round(long * 60), 1, slop);
  g.add(at(run(w, TILES.n, 1, 0.06), A, 0, N), at(run(d, TILES.w, 2), A, 0, S, Math.PI / 2), at(run(d, TILES.e, 3, 0.05), B, 0, N, -Math.PI / 2), at(run(B - d1, TILES.s, 4), B, 0, S, Math.PI), at(run(d0 - A, TILES.s, 5), d0, 0, S, Math.PI));
  g.add(box(0.15, 0.125, 0.006, mat('#c3b8a8', 0.95), A + 0.54, TILES.n - 0.14, N + 0.004), chips(40, 648, ['#1c1712', '#d8cfbd', '#6d5a48'], (r) => [A + 0.47 + r() * 0.14, TILES.n - 0.03 - r() * 0.03, N + 0.009], 0.009), box(0.17, 0.17, 0.008, mat('#c9c6c2', 0.85), A + 0.27, 1.47, N + 0.004));
  // grey run down the east wall where water has come through, torn paper on the floor
  g.add(surface((u, v) => { const k = 0.055 * (1 - v * 0.7) + n3(v * 4, u * 2, 7) * 0.025; return [B - 0.004, H - 0.09 - v * 0.78, S - 0.52 + v * 0.1 + n3(v * 2.5, 1, 8) * 0.03 + (u - 0.5) * 2 * k]; }, 6, 40, mat('#a3a39e', 0.6, { side: THREE.DoubleSide })));
  for (const [x, z, a] of [[0.98, 0.3, 0.3], [0.9, 0.36, 1.5], [1.05, 0.25, 2.4]]) g.add(at(surface((u, v) => [(u - 0.5) * 0.11 * (1 - v * 0.5), 0.006 + Math.abs(n3(u * 4, v * 3, a * 9)) * 0.03, (v - 0.5) * 0.05 * (1 + n3(u * 5, 1, a))], 8, 6, mat('#cfc8bb', 0.95, { side: THREE.DoubleSide })), A + x, 0, S - z, a));
  g.add(mesh(new THREE.CylinderGeometry(0.019, 0.019, d, 14), white, B - 0.03, H - 0.075, (N + S) / 2, [Math.PI / 2, 0, 0]));
  // moulding under the ceiling, black muck where the walls meet the floor
  const cove = mat('#d6ccb8', 0.7), muck = mat('#15100b', 0.95);
  for (const [y, h, t, m] of [[H - 0.045, 0.045, 0.035, cove], [0, 0.018, 0.05, muck]]) {
    g.add(box(t, h, d, m, A + t / 2, y, (N + S) / 2), box(t, h, d, m, B - t / 2, y, (N + S) / 2), box(w, h, t, m, (A + B) / 2, y, N + t / 2));
    if (y) g.add(box(w, h, t, m, (A + B) / 2, y, S - t / 2)); else g.add(box(d0 - 0.08 - A, h, t, m, (A + d0 - 0.08) / 2, y, S - t / 2));
  }
  // plaster that has come off the walls, thickest by the lavatory
  g.add(chips(190, 645, ['#e2ddd0', '#cfc8b6'], (r) => [A + 0.03 + r() ** 1.6 * 1.1, 0.021, S - 0.03 - r() ** 2.2 * 0.85], 0.011));
  g.add(chips(90, 646, ['#d8d1be', '#b8a987'], (r) => [A + 0.2 + r() * 1.1, 0.004, N + 0.75 + r() * 1.5], 0.008));
  return g;
}

function pipes() {
  const g = new THREE.Group(), z1 = FAUCET_Z - 0.04, z2 = -6.2, z3 = N + 0.06, x = A + 0.045, top = TILES.w + 0.03;
  // green as far as the tiles go, white from there up
  const up = (z, r, y0, m = paint) => g.add(cyl(r, r, top - y0, m, x, y0, z, 16));
  up(z1, 0.018, 0.93); g.add(cyl(0.0175, 0.0175, H - top, white, x, top, z1, 16)); up(z2, 0.024, 0, old); up(z3, 0.017, 0.84);
  // along the wall behind the sink's taps, round an elbow and into the floor
  const y = 0.93, zd = FAUCET_Z + 0.34, k = A + 0.06;
  g.add(cable([[x, y, z2], [x, y, z1], [k, y, zd - 0.1], [k, y, zd - 0.045], [k, y - 0.013, zd - 0.013], [k, y - 0.045, zd], [k, y - 0.12, zd], [k, 0.4, zd], [k, 0, zd]], 0.021, paint, 90));
  g.add(mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.05, 16), paint, k, y, zd - 0.11, [Math.PI / 2, 0, 0]), cyl(0.028, 0.028, 0.05, paint, k, y - 0.15, zd, 16), cyl(0.031, 0.031, 0.07, old, x, y - 0.035, z2, 16));
  g.add(cable([[x, 0.87, z2], [x, 0.87, -6.4], [x, 0.86, z3 + 0.03], [x, 0.875, z3], [x, 0.95, z3]], 0.0165, paint, 30), cyl(0.028, 0.028, TILES.w, old, A + 0.045, 0, S - 0.04, 16));
  // three ends of dead flex down the wall, a white one slung over from the left
  for (const [dz, low] of [[0, 1.18], [0.022, 1.26], [0.075, 1.02]]) g.add(cable([[A + 0.01, H, -5.665 - dz], [A + 0.012, 1.8, -5.66 - dz], [A + 0.012, 1.45, -5.665 - dz - n3(dz * 90, 1, 1) * 0.01], [A + 0.014, low, -5.66 - dz]], 0.0035, black, 24));
  g.add(cable([[A + 0.014, 1.02, -5.735], [A + 0.1, 0.84, -5.87], [A + 0.3, 0.7, -5.98]], 0.0035, black, 14));
  g.add(cable([[A + 0.012, 1.44, -5.2], [A + 0.03, 1.28, -5.3], [A + 0.07, 1.07, FAUCET_Z + 0.03], [A + 0.16, 1.02, FAUCET_Z + 0.02], [A + 0.24, 0.96, FAUCET_Z + 0.1], [A + 0.32, 0.92, FAUCET_Z + 0.2], [A + 0.4, 0.84, FAUCET_Z + 0.23], [A + 0.41, 0.62, FAUCET_Z + 0.24], [A + 0.4, 0.46, FAUCET_Z + 0.22], [A + 0.43, 0.38, FAUCET_Z + 0.17], [A + 0.42, 0.33, FAUCET_Z + 0.23]], 0.0055, white, 90));
  return g;
}

function window_(view) {
  const g = new THREE.Group(), { x0, x1, y0, y1 } = BATH_WIN, w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, z = (N + OUT) / 2;
  const wood = texMat(T.wood('#54261e', '#1f0e0b', 653), 0.5), plaster = mat('#d3cabb', 0.9);
  g.add(box(w, 0.05, 0.1, wood, cx, y0, z + 0.01), box(w, 0.1, 0.1, wood, cx, y1 - 0.1, z + 0.01), box(0.085, h, 0.085, wood, cx, y0, z + 0.015));
  for (const s of [-1, 1]) g.add(box(0.05, h, 0.1, wood, cx + s * (w / 2 - 0.025), y0, z + 0.01), box(0.02, h - 0.1, 0.05, wood, cx + s * 0.05, y0 + 0.05, z));
  // crumbling sill, the fallen leaves of years along the glass
  g.add(surface((u, v) => [x0 - 0.05 + u * (w + 0.1), y0 - 0.002 - v * 0.05 * (1 + n3(u * 9, 1, 3) * 0.5) - 0.01 * v, N + 0.008 + Math.sin(v * 3.1) * 0.018 + n3(u * 14, v * 3, 4) * 0.004], 60, 6, plaster));
  g.add(chips(130, 654, ['#5d3a1f', '#7d4a26', '#2b1a10', '#94683c'], (r) => [x0 + 0.08 + r() * (w - 0.16), y0 + 0.055 + r() * 0.014, z - 0.015 + r() * 0.05], 0.009));
  g.add(surface((u, v) => { const a = v * 3.1416, q = Math.max(0.004, 0.012 + n3(u * 11, 2, 5) * 0.016 + n3(u * 40, 3, 5) * 0.007); return [x0 + 0.07 + u * (w - 0.14), y0 + 0.05 + Math.sin(a) * q * 1.3, z + 0.012 + Math.cos(a) * 0.03]; }, 160, 6, mat('#7a3c1e', 0.9, { side: THREE.DoubleSide })));
  const glass = plane(w, h, glassMat('#9fb2c4', 0.1, 0.6)); glass.userData.noShadow = true;
  const out = plane(w + 0.3, h + 0.24, view); out.userData.noShadow = true;
  g.add(at(glass, cx, (y0 + y1) / 2, z - 0.01), at(out, cx, (y0 + y1) / 2, OUT - 0.02));
  // fly paper hung over the pane beside the middle post, down past the sill
  const fly = P.flyPaper(), strip = surface((s, v) => { const u = 1 - s; const t = Math.sin(v * 7 + 1) * 0.35; return [cx + 0.115 + (u - 0.5) * 0.034 * Math.cos(t) + v * 0.008, y1 - 0.06 - v * (h + 0.19), N + 0.028 + (u - 0.5) * 0.034 * Math.sin(t) - 0.01 * v]; }, 3, 40, texMat(fly, 0.5, { emissive: '#ffffff', emissiveMap: fly, emissiveIntensity: 0.35 }));
  g.add(strip);
  return g;
}

// Beside the door: rack with bits of flex on its hooks, an airer up by the ceiling. The
// floor beyond is a step higher.
function doorWall() {
  const g = new THREE.Group(), green = texMat(G.gloss('#1d5c42', '#0e2f22', '#8fae9f', 659, 0.3), 0.3), z = S - 0.012, [d0, d1] = TO_BATH.gap, mx = (d0 + d1) / 2;
  g.add(doorway('x', TO_BATH.gap, [S, ANTE.z0], TO_BATH.top, green, { sill: 0.012, sillWood: black }));
  const deep = ANTE.z0 - S - 0.06; g.add(box(d1 - d0 - 0.04, 0.1, deep, mat('#3a7a6c', 0.5), mx, 0, ANTE.z0 - deep / 2), box(d1 - d0 - 0.04, 0.018, deep + 0.015, mat('#4a1d17', 0.45), mx, 0.1, ANTE.z0 - deep / 2 - 0.007));
  g.add(box(0.5, 0.09, 0.02, texMat(T.wood('#7a3d1f', '#3a1a0c', 656, true), 0.5), A + 0.262, 2.0, z));
  for (const x of [0.08, 0.27, 0.45]) g.add(mesh(new THREE.CylinderGeometry(0.011, 0.009, 0.05, 10), black, A + x, 2.045, z - 0.03, [Math.PI / 2 - 0.3, 0, 0]));
  g.add(cable([[A + 0.27, 2.04, z - 0.045], [A + 0.268, 1.85, z - 0.02], [A + 0.272, 1.68, z - 0.02], [A + 0.27, 1.5, z - 0.02]], 0.004, black, 16), cyl(0.009, 0.005, 0.09, black, A + 0.27, 1.6, z - 0.02, 8), rbox(0.04, 0.055, 0.022, 0.005, mat('#4a4c4b', 0.5), A + 0.27, 1.43, z - 0.02));
  g.add(cable([[A + 0.45, 2.04, z - 0.045], [A + 0.455, 1.9, z - 0.02], [A + 0.43, 1.76, z - 0.02], [A + 0.45, 1.6, z - 0.02], [A + 0.44, 1.5, z - 0.02]], 0.0045, mat('#4d3423', 0.8), 20), mesh(new THREE.SphereGeometry(0.016, 10, 8), black, A + 0.44, 1.49, z - 0.02));
  for (let i = 0; i < 3; i++) g.add(rbox(0.024, 0.016, 0.56, 0.005, white, A + 0.08 + i * 0.08, H - 0.1, S - 0.33));
  for (const s of [0.1, 0.56]) g.add(box(0.26, 0.012, 0.018, white, A + 0.14, H - 0.083, S - s));
  return g;
}

// The door, green on both sides, and the towels over the top of it: when it is open they are
// what one walks past. It comes to rest against the corner of the cupboard.
function doorLeaf() {
  const look = { paint: texMat(G.gloss('#173f30', '#0a1f17', '#6f8a7c', 658, 0.35), 0.3), lit: '#5c8f78', shade: '#06120d', stile: 0.13, h: 2.07, grime: 0.3, lever: 1.02, metal: mat('#2a2c2a', 0.45, { metalness: 0.5 }) };
  const towel = (x0, x1, drop, back, color, seed) => surface((u, v) => {
    const l = (v - back / (drop + back)) * (drop + back), over = Math.max(-1, Math.min(1, l * 16)), fall = Math.min(1, Math.abs(l) * 2.2), fold = Math.sin(u * 13 + seed + v * 1.5 + n3(u * 2, v * 2, seed) * 1.4);
    return [x0 + u * (x1 - x0) + n3(v * 3, u, seed) * 0.014, 2.096 - Math.abs(l) * (1 - 0.05 * u), -over * (0.052 + (fold * 0.016 + n3(u * 4, v * 3, seed + 5) * 0.01) * fall + 0.012 * fall)];
  }, 40, 60, mat(color, 0.97, { side: THREE.DoubleSide }));
  return group(leaf([[0.16, 0.8], [0.96, 1.92]], look), weld(group(towel(0.475, 0.665, 1.38, 0.28, '#c9b39c', 3), towel(0.1, 0.43, 1.3, 0.34, '#2b4a94', 7))));
}

export function buildBathroom() {
  const { x, y, z } = BATH_LAMP, glow = new THREE.MeshBasicMaterial({ color: '#ffffff' }), daylight = new THREE.MeshBasicMaterial({ map: T.bathView() });
  // bulb under an enamelled plate, its flex clipped along the ceiling to the door
  const plate = mesh(new THREE.LatheGeometry([[0.13, 0], [0.128, 0.006], [0.07, 0.026], [0.03, 0.045], [0, 0.046]].map(([a, b]) => new THREE.Vector2(a, b)), 40), mat('#100d0a', 0.5, { side: THREE.DoubleSide }), x, y + 0.085, z), flex = [[x, H - 0.012, z], [x + 0.02, H - 0.01, -5.2], [x + 0.05, H - 0.01, S]];
  const lamp = group(plate, cyl(0.016, 0.016, H - y - 0.12, white, x, y + 0.12, z, 14), cyl(0.021, 0.018, 0.07, mat('#3a3630', 0.5), x, y + 0.03, z, 16), mesh(new THREE.SphereGeometry(0.034, 18, 14), glow, x, y, z), cable(flex, 0.005, mat('#6b6252', 0.6), 12), ...[-5.4, -5.15, -4.9].map((q) => box(0.022, 0.008, 0.008, black, x + 0.022, H - 0.018, q)));
  lamp.traverse((o) => { o.userData.noShadow = true; });
  const door = new SwingDoor(doorLeaf(), { x: 7.872, z: S + 0.03, yaw: Math.PI, swing: -1.13, lights: ['bathBulb', 'bathWindow', 'hallBulb'] });
  const root = group(walls(), pipes(), buildHigh(BATH, { tiles: TILES.w, lavatory: LAVATORY, bowl: A + 0.19, plug: -5.31 }), window_(daylight), doorWall(), buildFixtures(BATH), buildCupboard(BATH, RIM), door.pivot, lamp);
  root.userData = { glow, daylight, doors: [door] };
  return root;
}
