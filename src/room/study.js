// Gabinet, the "cold room" behind the kitchen, laid out from the recording: walls, window,
// the side of the door that faces it. The wardrobe end is in studyWest.js, the desk under
// the window and the long cabinet by the door in studyEast.js.
import * as THREE from 'three';
import * as T from './textures.js';
import * as P from './studyPaint.js';
import { H, K, plane, strip } from './shell.js';
import { NORTH_DOOR } from './kitchenCorner.js';
import { doorLeaf, doorway } from './doors.js';
import { buildWestEnd } from './studyWest.js';
import { buildDesk, buildCabinet } from './studyEast.js';
import { box, cyl, cable, mesh, mat, texMat, glassMat, group, at, surface, n3 } from './shapes.js';

// One small oblong room, as on the plan: the kitchen door in its corner, the wardrobe beside
// it. The kitchen here is shallower than the real one, so the window wall stands well inside
// the house's own north wall; neither side shows it, the window having a painted view.
export const STUDY = { x0: 0.45, x1: 5.0, z0: -5.52, z1: -2.52 };
export const STUDY_WIN = { x0: 1.35, x1: 2.68, y0: 0.92, y1: 2.1 };
export const STUDY_LAMP = { x: 3.4, y: 2.06, z: -3.7 };
const { x0: A, x1: B, z0: N, z1: S } = STUDY, OUT = N - 0.12;
const DOOR_TOP = NORTH_DOOR.sill + NORTH_DOOR.h;

function walls() {
  const g = new THREE.Group(), { x0: a, x1: b, y0, y1 } = STUDY_WIN, { x0: d0, x1: d1 } = NORTH_DOOR;
  const rust = texMat(P.flowerWall('#a0663a', '#dcb890', '#5a2c16', 1151), 0.9), tan = texMat(P.flowerWall('#b99570', '#efe2cc', '#77522f', 1153, 0.66), 0.9), lime = texMat(T.oldPaint('#cfc6b4'), 0.95);
  const side = (x, z, ry, ...parts) => g.add(at(group(parts.map(([m, p, q, c = 0, d = H]) => strip(m, p, q, c, d))), x, 0, z, ry));
  side(A, N, 0, [rust, 0, a - A], [rust, b - A, B - A], [rust, a - A, b - A, 0, y0], [rust, a - A, b - A, y1, H]);
  side(A, S, Math.PI / 2, [rust, 0, S - N]);
  side(B, N, -Math.PI / 2, [tan, 0, S - N]);
  // whitewash about the door, as far as the wardrobe
  side(B, S, Math.PI, [tan, 0, B - d1], [lime, B - d0, B - 2.6], [rust, B - 2.6, B - A], [lime, B - d1, B - d0, DOOR_TOP, H]);
  const boards = texMat(P.paintedBoards(), 0.6), ceiling = texMat(T.oldPaint('#b5a68a'), 0.9), mx = (A + B) / 2, mz = (N + S) / 2;
  for (const [m, y, s] of [[boards, 0, -1], [ceiling, H, 1]]) {
    const p = plane(B - A, S - N, m), uv = p.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (A + uv.getX(i) * (B - A)) / 1.2, (N + uv.getY(i) * (S - N)) / 1.2);
    p.rotation.x = (s * Math.PI) / 2; p.position.set(mx, y, mz); g.add(p);
  }
  const brown = mat('#3c2014', 0.7), left = d0 - 0.1, right = d1 + 0.1;
  for (const [y, h] of [[0, 0.08], [H - 0.045, 0.045]]) g.add(box(B - A, h, 0.02, brown, mx, y, N + 0.01), box(0.02, h, S - N, brown, A + 0.01, y, mz), box(0.02, h, S - N, brown, B - 0.01, y, mz));
  g.add(box(B - A, 0.045, 0.02, brown, mx, H - 0.045, S - 0.01), box(left - A, 0.08, 0.02, brown, (A + left) / 2, 0, S - 0.01), box(B - right, 0.08, 0.02, brown, (B + right) / 2, 0, S - 0.01));
  // green frame of the door to the kitchen, over the high threshold
  g.add(doorway('x', [d0, d1], [S, K.z0 - 0.002], DOOR_TOP, mat('#4a5a48', 0.55), { sill: NORTH_DOOR.sill, sillWood: texMat(T.wood('#8a5a34', '#432413', 1155, true), 0.7), faces: [1, 0], trim: 0.1 }));
  return g;
}

function window_(view) {
  const g = new THREE.Group(), { x0, x1, y0, y1 } = STUDY_WIN, w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, z = (N + OUT) / 2;
  const wood = texMat(T.wood('#c9ad8c', '#80644a', 1157), 0.6);
  g.add(box(w, 0.07, 0.1, wood, cx, y0, z), box(w, 0.06, 0.1, wood, cx, y1 - 0.06, z), box(0.075, h, 0.08, wood, cx - w / 6, y0, z + 0.01), box(0.075, h, 0.08, wood, cx + w / 6, y0, z + 0.01), box(w + 0.16, 0.035, 0.17, wood, cx, y0 - 0.035, N + 0.05));
  for (const s of [-1, 1]) g.add(box(0.06, h, 0.1, wood, cx + s * (w / 2 - 0.03), y0, z), box(w / 3 - 0.06, 0.03, 0.05, wood, cx + (s * w) / 3, y1 - 0.36, z));
  const out = plane(w + 0.3, h + 0.3, view), glass = plane(w, h, glassMat('#8fb4d8', 0.14, 0.3));
  for (const [m, d] of [[out, OUT - 0.02], [glass, z - 0.01]]) { m.userData.noShadow = true; g.add(at(m, cx, (y0 + y1) / 2, d)); }
  // flowered curtains pulled to the sides, on a sagging wire
  const cloth = texMat(P.bigFlowers(), 0.95, { side: THREE.DoubleSide });
  const hang = (a, b, low, waves, seed, tie) => surface((u, v) => {
    const pull = tie * Math.sin(Math.min(1, (1 - v) * 1.1) * 1.57), lift = low + 0.1 * u * (tie ? 1 : 0);
    return [a + u * (b - a) + pull * (1 - u) * 0.5 + n3(v * 2, seed, u) * 0.012, lift + v * (2.24 - lift), N + 0.115 + Math.sin(u * waves + n3(u * 3, v * 1.4, seed) * 2) * 0.034];
  }, 70, 22, cloth, [1.1, 2.6]);
  g.add(hang(1.02, 1.5, 0.3, 34, 3, 0), hang(2.42, 2.9, 0.84, 36, 7, 0.16), cable([[0.95, 2.26, N + 0.11], [cx, 2.235, N + 0.11], [2.95, 2.26, N + 0.11]], 0.004, mat('#6d675c', 0.4, { metalness: 0.6 })));
  return g;
}

export function buildStudy() {
  const { x, y, z } = STUDY_LAMP, glow = new THREE.MeshBasicMaterial({ color: '#ffffff' }), daylight = new THREE.MeshBasicMaterial({ map: P.studyView() });
  const white = mat('#d9d3c4', 0.5), lamp = group(cyl(0.05, 0.05, 0.03, white, x, H - 0.03, z), cable([[x, H - 0.03, z], [x + 0.005, H - 0.12, z], [x, y + 0.1, z]], 0.005, mat('#2a2622', 0.6), 8), cyl(0.022, 0.022, 0.07, mat('#2a2622', 0.5), x, y + 0.035, z, 14), mesh(new THREE.SphereGeometry(0.036, 18, 14), glow, x, y, z));
  lamp.traverse((o) => { o.userData.noShadow = true; });
  const leaf = doorLeaf(texMat(T.wood('#b9632c', '#74370f', 1159), 0.42), [[0.11, 0.33], [0.42, 1.64]], '#2e1409', '#d69a66', { grime: 0.8, faces: [1] });
  const root = group(walls(), window_(daylight), buildWestEnd(), buildDesk(), buildCabinet(), lamp);
  root.userData = { glow, daylight, hang: (door) => { root.add(door.back(leaf)); door.turn(); } };
  return root;
}
