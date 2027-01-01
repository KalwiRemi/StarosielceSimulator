// Pokój nieużywany, across the hall from the store: a full-size room that is only used to
// put things in. Walls, window and lamp; the west side with the stove and wardrobes is in
// unusedWest.js, the wall unit and the heap in the middle in unusedEast.js.
import * as THREE from 'three';
import * as T from './textures.js';
import * as P from './unusedPaint.js';
import { paintedBoards } from './studyPaint.js';
import { H, decks, enclose, plane } from './shell.js';
import { TO_UNUSED } from './hall.js';
import { buildUnusedWest } from './unusedWest.js';
import { buildUnusedEast } from './unusedEast.js';
import { box, cyl, lathe, cable, mesh, mat, texMat, glassMat, group, at, surface, weld, n3 } from './shapes.js';

export const UNUSED = { x0: 5.12, x1: 9.62, z0: TO_UNUSED.out, z1: 4.43 };
export const UNUSED_WIN = { x0: 6.5, x1: 7.8, y0: 0.9, y1: 2.15 };
export const UNUSED_LAMP = { x: 6.95, y: 2.1, z: 2.2 };
const { x0: A, x1: B, z0: N, z1: S } = UNUSED, OUT = 4.55;

function walls() {
  const { x0, x1, y0, y1 } = UNUSED_WIN, skirt = mat('#4a2c1a', 0.6), line = new THREE.Group(), edge = mat('#a08256', 0.9);
  const run = (p, q, z) => line.add(box(q - p, 0.09, 0.018, skirt, (p + q) / 2, 0, z));
  run(A, TO_UNUSED.gap[0] - 0.08, N + 0.009); run(TO_UNUSED.gap[1] + 0.08, B, N + 0.009); run(A, B, S - 0.009);
  for (const x of [A + 0.009, B - 0.009]) line.add(box(0.018, 0.09, S - N, skirt, x, 0, (N + S) / 2));
  for (const z of [N + 0.012, S - 0.012]) line.add(box(B - A, 0.02, 0.024, edge, (A + B) / 2, H - 0.02, z));
  for (const x of [A + 0.012, B - 0.012]) line.add(box(0.024, 0.02, S - N, edge, x, H - 0.02, (N + S) / 2));
  return group(
    enclose(UNUSED, texMat(P.plaster(), 0.9), { n: [[...TO_UNUSED.gap, 0, TO_UNUSED.top]], s: [[x0, x1, y0, y1]] }),
    decks(UNUSED, texMat(paintedBoards(), 0.55), texMat(T.dampCeiling(), 0.9, { color: '#c8ab84' }), 1.5), weld(line));
}

function window_(view) {
  const g = new THREE.Group(), { x0, x1, y0, y1 } = UNUSED_WIN, w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, z = (S + OUT) / 2, white = mat('#dcd8cc', 0.5), wood = new THREE.Group();
  wood.add(box(w, 0.07, 0.1, white, cx, y0, z), box(w, 0.06, 0.1, white, cx, y1 - 0.06, z), box(0.09, h, 0.08, white, cx, y0, z), box(w, 0.045, 0.06, white, cx, y1 - 0.38, z), box(w + 0.16, 0.035, 0.2, white, cx, y0 - 0.035, S - 0.06));
  for (const s of [-1, 1]) wood.add(box(0.06, h, 0.1, white, cx + s * (w / 2 - 0.03), y0, z));
  g.add(weld(wood));
  for (const [m, d] of [[plane(w + 0.3, h + 0.3, view), OUT + 0.02], [plane(w, h, glassMat('#8693a0', 0.16, 0.06)), z + 0.01]]) { m.userData.noShadow = true; g.add(at(m, cx, (y0 + y1) / 2, d, Math.PI)); }
  const fold = (a, b, low, top, waves, depth, d, seed, material, uv, nu = 110) => surface((u, v) => [a + u * (b - a) * (0.96 + 0.06 * (1 - v)) + n3(v * 2, seed, u * 3) * 0.02, low + v * (top - low), S - d + Math.sin(u * waves + n3(u * 3, v * 1.3, seed) * 1.6) * depth], nu, 10, material, uv);
  // net from wall to wall behind two pairs of thin grey drapes, then the flowered curtains
  const net = P.net(), lace = fold(6.28, 8.1, 0.5, 2.36, 96, 0.014, 0.1, 3, new THREE.MeshStandardMaterial({ map: net, color: '#d2ced2', transparent: true, side: THREE.DoubleSide, roughness: 0.95, depthWrite: false }), [5, 5], 150);
  lace.userData.noShadow = true;
  const cloth = texMat(P.daisies(), 0.92, { side: THREE.DoubleSide });
  g.add(lace, fold(6.07, 6.66, 0.5, 2.34, 40, 0.036, 0.17, 5, cloth, [0.75, 1.7]), fold(7.7, 8.36, 0.5, 2.34, 42, 0.038, 0.17, 9, cloth, [0.8, 1.7]));
  g.add(box(2.4, 0.03, 0.05, mat('#a88a5c', 0.6), 7.2, 2.35, S - 0.15), box(2.3, 0.11, 0.008, mat('#d8d4da', 0.95), 7.2, 2.27, S - 0.115));
  return g;
}

// Five arms with dark red cups, a tube of milky glass standing in each.
function chandelier(glow) {
  const { x, y, z } = UNUSED_LAMP, g = new THREE.Group(), lit = new THREE.Group(), chrome = mat('#d4d0c8', 0.18, { metalness: 0.8 }), cup = mat('#8e1038', 0.3), hub = y - 0.14;
  g.add(cyl(0.05, 0.03, 0.05, cup, x, H - 0.05, z, 20), cable([[x, H - 0.04, z], [x, hub + 0.1, z]], 0.007, chrome, 2), lathe([[0, -0.03], [0.02, -0.024], [0.034, 0], [0.03, 0.02], [0.016, 0.045], [0.012, 0.11], [0, 0.11]], chrome, x, hub, z, 20));
  for (let k = 0; k < 5; k++) {
    const a = 0.5 + (k / 5) * 6.283, c = Math.cos(a), s = Math.sin(a), r = 0.19, on = (q, h) => [x + c * q, hub + h, z + s * q];
    g.add(cable([on(0.02, 0), on(0.08, -0.05), on(0.15, -0.045), on(r, 0.0), on(r, 0.03)], 0.006, chrome, 18), cyl(0.027, 0.018, 0.055, cup, ...on(r, 0.02), 18));
    lit.add(cyl(0.017, 0.019, 0.13, glow, ...on(r, 0.075), 14), mesh(new THREE.SphereGeometry(0.017, 14, 8), glow, ...on(r, 0.205)));
  }
  const all = group(weld(g), weld(lit));
  all.traverse((o) => { o.userData.noShadow = true; });
  return all;
}

export function buildUnused() {
  const glow = new THREE.MeshBasicMaterial({ color: '#ffffff' }), daylight = new THREE.MeshBasicMaterial({ map: T.outdoors() });
  const root = group(walls(), window_(daylight), chandelier(glow), buildUnusedWest(), buildUnusedEast());
  root.userData = { glow, daylight };
  return root;
}
