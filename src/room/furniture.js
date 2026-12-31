// Large pieces: couch, table, chairs, wall unit, wardrobe, TV corner, armchair.
import * as THREE from 'three';
import * as T from './textures.js';
import { box, rbox, cyl, cable, mesh, mat, texMat, group, at, surface, heap, pillow, garment, lathe, glassMat, n3 } from './shapes.js';
import { W, D, X0 } from './shell.js';

export const TABLE = { x0: 2.5, x1: 3.3, z0: 1.5, z1: 2.9, y: 0.73 };
export const COUCH = { x0: 3.78, x1: W, z0: 1.3, z1: 3.35 };

function couch() {
  const g = new THREE.Group();
  const tex = T.tiger(); tex.repeat.set(1, 1);
  const blanket = texMat(tex, 0.95, { side: THREE.DoubleSide });
  const depth = COUCH.x1 - COUCH.x0, len = COUCH.z1 - COUCH.z0;
  // blanket profile measured from the front edge towards the wall
  const profile = new THREE.CatmullRomCurve3([[0.02, 0.1], [0, 0.3], [0.03, 0.43], [0.12, 0.47], [0.4, 0.455], [0.62, 0.46], [0.69, 0.56], [0.73, 0.78], [0.79, 0.88], [0.87, 0.89], [0.95, 0.84]].map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal');
  g.add(surface((u, v) => {
    const p = profile.getPoint(v), z = u * len;
    const f = n3(z * 2.6, v * 3.4, 4) * 0.028 + (1 - Math.abs(n3(z * 3.6 + v * 2, v * 6, 9))) * 0.018;
    return [Math.min(COUCH.x0 + p.x + (v < 0.25 ? -f * 1.6 : f * 0.4), W - 0.01), p.y + (v > 0.2 ? f : 0), COUCH.z0 + z];
  }, 90, 70, blanket, [2.1, 1.3]));
  const base = mat('#3f2a1c', 0.9);
  g.add(box(depth - 0.08, 0.4, len - 0.05, base, COUCH.x0 + depth / 2 + 0.03, 0.03, COUCH.z0 + len / 2));
  g.add(box(0.14, 0.72, len - 0.05, base, W - 0.09, 0.03, COUCH.z0 + len / 2));
  g.add(rbox(depth - 0.05, 0.6, 0.16, 0.06, texMat(tex, 0.95), COUCH.x0 + depth / 2 + 0.02, 0.03, COUCH.z1 + 0.04));
  return g;
}

function table() {
  const g = new THREE.Group();
  const { x0, x1, z0, z1, y } = TABLE, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const cloth = texMat(T.oilcloth(), 0.36, { side: THREE.DoubleSide });
  const wood = mat('#6b4830', 0.6);
  g.add(box(w - 0.02, 0.03, d - 0.02, wood, cx, y - 0.034, cz));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(0.055, y - 0.03, 0.055, wood, cx + sx * (w / 2 - 0.06), 0, cz + sz * (d / 2 - 0.06)));
  g.add(surface((u, v) => {
    const px = u * w, pz = v * d;
    return [x0 + px, y - 0.001 + Math.max(0, n3(px * 5, pz * 4, 2)) * 0.0035, z1 - pz];
  }, 40, 60, cloth, [0.8, 1.4]));
  // overhanging skirt
  const per = 2 * (w + d);
  g.add(surface((u, v) => {
    let s = u * per, x, z, nx = 0, nz = 0;
    if (s < w) { x = x0 + s; z = z1; nz = 1; } else if (s < w + d) { x = x1; z = z1 - (s - w); nx = 1; } else if (s < 2 * w + d) { x = x1 - (s - w - d); z = z0; nz = -1; } else { x = x0; z = z0 + (s - 2 * w - d); nx = -1; }
    const o = 0.003 + v * (0.012 + 0.014 * Math.sin(u * 150 + n3(u * 20, 0, 0) * 3));
    return [x + nx * o, y - v * (0.17 + n3(u * 9, 1, 1) * 0.02), z + nz * o];
  }, 260, 6, cloth, [4.4, 0.17]));
  return g;
}

export function chair(frame, seat, { back = 0.92 } = {}) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    g.add(box(0.035, 0.44, 0.035, frame, s * 0.18, 0, 0.18));
    g.add(box(0.035, back, 0.035, frame, s * 0.18, 0, -0.19, [0, 0, 0]));
    g.add(box(0.02, 0.025, 0.34, frame, s * 0.18, 0.2, 0));
  }
  g.add(rbox(0.42, 0.045, 0.42, 0.018, seat, 0, 0.435, 0));
  g.add(rbox(0.38, 0.2, 0.025, 0.01, frame, 0, back - 0.2, -0.19), rbox(0.36, 0.05, 0.02, 0.008, frame, 0, back - 0.33, -0.19));
  return g;
}

function wallUnit() {
  // Fibreboard cabinet in the corner between the poster wall and the kitchen wall.
  const g = new THREE.Group();
  const board = texMat(T.wood('#c39e6e', '#86592c', 211), 0.55), edge = mat('#8a6239', 0.6), shade = mat('#6d4d2f', 0.8);
  const w = 0.94, d = 0.42, split = 0.5, right = (split + w) / 2;
  g.add(box(0.02, 2.16, d, board, 0.01, 0, d / 2), box(0.02, 2.16, d, board, w, 0, d / 2), box(w, 0.02, d, board, w / 2, 2.15, d / 2), box(w, 2.15, 0.012, shade, w / 2, 0, 0.01));
  for (const y of [0.08, 0.72, 1.32, 1.62]) g.add(box(w, 0.02, d, board, w / 2, y, d / 2));
  g.add(box(0.02, 1.52, d - 0.02, board, split, 0.64, d / 2));
  // tall door on the left, upper doors, base doors; open shelf and TV niche on the right
  g.add(rbox(0.48, 1.4, 0.018, 0.004, board, 0.255, 0.74, d + 0.008), rbox(0.42, 0.5, 0.018, 0.004, board, right, 1.65, d + 0.008));
  for (const x of [0.25, 0.71]) g.add(rbox(0.45, 0.61, 0.018, 0.004, board, x, 0.1, d + 0.008));
  g.add(box(0.012, 2.1, 0.004, edge, w - 0.004, 0.03, d + 0.002));
  for (const [x, y] of [[0.46, 1.1], [0.55, 1.7], [0.44, 0.62], [0.52, 0.62]]) g.add(box(0.012, 0.07, 0.016, mat('#5c4022', 0.4), x, y, d + 0.018));
  // plus boxes and tins on the open shelf
  const red = mat('#c42a38', 0.5);
  g.add(box(0.2, 0.17, 0.14, mat('#dcdad5', 0.5), 0.63, 1.34, 0.28), box(0.19, 0.06, 0.143, red, 0.63, 1.44, 0.28), cyl(0.035, 0.035, 0.12, mat('#22252b', 0.3), 0.77, 1.34, 0.32), cyl(0.033, 0.033, 0.1, mat('#394a5c', 0.3), 0.84, 1.34, 0.3), box(0.05, 0.2, 0.14, red, 0.9, 1.34, 0.26));
  // small screen in the niche
  const screen = new THREE.MeshStandardMaterial({ color: '#0a0c10', roughness: 0.2, emissive: '#ffffff', emissiveMap: T.monitorPicture(), emissiveIntensity: 0.55 });
  g.add(rbox(0.4, 0.29, 0.04, 0.008, mat('#111214', 0.4), right, 0.82, 0.33), mesh(new THREE.PlaneGeometry(0.37, 0.245), screen, right, 0.97, 0.352), box(0.16, 0.07, 0.12, mat('#111214', 0.4), right, 0.74, 0.3));
  // odds and ends on top
  g.add(box(0.4, 0.17, 0.3, texMat(T.cardboard(), 0.9), 0.71, 2.17, 0.22, [0, 0.12, 0]), box(0.34, 0.1, 0.26, mat('#cfc3a9', 0.8), 0.25, 2.17, 0.24, [0, -0.1, 0]), at(heap(0.13, 0.05, 0.1, mat('#8d7f6b', 0.9), 31), 0.28, 2.3, 0.24));
  // jacket in a dry-cleaning bag
  const j = garment(0.5, 0.78, 0.17, mat('#26333a', 0.75), 12);
  j.position.set(0.31, 1.93, d + 0.13);
  const film = garment(0.62, 0.93, 0.25, glassMat('#dfe9ec', 0.07, 0.1), 19, { sleeves: false, flare: 1.05 });
  film.position.copy(j.position).add(new THREE.Vector3(0, 0.03, 0.01));
  film.traverse((o) => { o.userData.noShadow = true; });
  g.add(j, film, cable([[0.31, 1.93, d + 0.12], [0.31, 2.0, d + 0.11], [0.33, 2.05, d + 0.08], [0.3, 2.07, d + 0.05]], 0.003, mat('#777', 0.3, { metalness: 0.8 }), 16));
  return at(g, X0 + 0.005, 0, 0.005);
}

function wardrobe() {
  const g = new THREE.Group();
  const board = texMat(T.wood('#d2b385', '#94683a', 223), 0.5), gap = mat('#4a321c', 0.8);
  const d = 0.55, w = 0.94, h = 2.3;
  g.add(box(d - 0.02, h, w, gap, d / 2 - 0.01, 0, 0), box(d, h, 0.02, board, d / 2, 0, -w / 2), box(d, h, 0.02, board, d / 2, 0, w / 2), box(d, 0.02, w, board, d / 2, h, 0));
  for (const z of [-w / 4, w / 4]) g.add(rbox(0.018, 1.58, w / 2 - 0.012, 0.004, board, d, 0.06, z), rbox(0.018, 0.63, w / 2 - 0.012, 0.004, board, d, 1.66, z));
  for (const s of [-1, 1]) g.add(box(0.016, 0.1, 0.012, gap, d + 0.012, 0.95, s * 0.04), box(0.016, 0.07, 0.012, gap, d + 0.012, 1.72, s * 0.04));
  g.add(mesh(new THREE.PlaneGeometry(0.22, 0.2), texMat(T.plusSticker(), 0.4), d + 0.012, 1.55, -0.13, [0, Math.PI / 2, 0]));
  g.add(box(0.4, 0.22, 0.5, texMat(T.cardboard(), 0.9), 0.26, h + 0.02, 0.1, [0, 0.1, 0]));
  return at(g, X0 + 0.005, 0, D - 0.5);
}

function tvCorner() {
  const g = new THREE.Group();
  const black = mat('#17161a', 0.45), silver = mat('#8f9194', 0.35, { metalness: 0.4 });
  g.add(rbox(0.74, 0.74, 0.46, 0.012, black, 0, 0, 0), box(0.68, 0.3, 0.01, mat('#0c0c10', 0.12), 0, 0.08, 0.232), box(0.68, 0.2, 0.01, mat('#0c0c10', 0.12), 0, 0.45, 0.232));
  g.add(rbox(0.6, 0.47, 0.07, 0.015, silver, -0.02, 0.78, -0.02), box(0.5, 0.36, 0.01, mat('#07080a', 0.12), -0.02, 0.85, 0.013), rbox(0.42, 0.34, 0.24, 0.04, mat('#6d6f73', 0.6), -0.02, 0.83, -0.15), box(0.24, 0.05, 0.2, silver, -0.02, 0.74, 0));
  // doily with yellow fruit
  g.add(cyl(0.19, 0.2, 0.006, mat('#e7e3d6', 0.9), 0.06, 0.742, 0.14), lathe([[0, 0], [0.05, 0], [0.13, 0.045], [0.135, 0.05], [0.05, 0.012], [0, 0.012]], mat('#dcd7ca', 0.3), 0.06, 0.748, 0.14));
  const r = T.rng(5), yellow = mat('#d9c02d', 0.5);
  for (let i = 0; i < 11; i++) g.add(mesh(new THREE.SphereGeometry(0.034, 14, 10), yellow, 0.06 + (r() - 0.5) * 0.17, 0.8 + r() * 0.06, 0.14 + (r() - 0.5) * 0.15));
  at(g, 4.28, 0, 3.98, Math.PI + 0.42);
  // floor-standing speaker next to the couch arm
  const tower = group(box(0.2, 0.98, 0.24, mat('#2b1d18', 0.45)), box(0.17, 0.9, 0.01, mat('#121113', 0.95), 0, 0.05, 0.125));
  at(tower, 4.6, 0, 3.58, -Math.PI / 2);
  return group(g, tower);
}

function armchair() {
  const g = new THREE.Group();
  const cover = mat('#2f2723', 0.92), coat = mat('#17161a', 0.85), piping = mat('#d8d3c9', 0.7);
  g.add(rbox(0.72, 0.36, 0.66, 0.07, cover, 0, 0.06, 0), rbox(0.72, 0.62, 0.18, 0.07, cover, 0, 0.34, -0.28), rbox(0.15, 0.52, 0.66, 0.06, cover, -0.36, 0.06, 0), rbox(0.15, 0.52, 0.66, 0.06, cover, 0.36, 0.06, 0));
  g.add(at(heap(0.33, 0.2, 0.27, coat, 41), 0.06, 0.54, 0.02), at(heap(0.27, 0.26, 0.13, coat, 42), -0.1, 0.95, -0.27));
  g.add(cable([[-0.24, 0.55, 0.26], [-0.2, 0.7, 0.16], [0, 0.75, 0.1], [0.22, 0.7, 0.14], [0.33, 0.55, 0.22]], 0.008, piping));
  g.add(at(heap(0.21, 0.1, 0.17, mat('#8f8773', 0.9), 44), -0.12, 0.76, 0.06), at(heap(0.13, 0.05, 0.1, mat('#5e6a48', 0.9), 45), -0.08, 0.86, 0.06));
  return at(g, 2.6, 0, 3.75, Math.PI + 0.12);
}

export function buildFurniture() {
  const root = new THREE.Group();
  root.add(couch(), table(), wallUnit(), wardrobe(), tvCorner(), armchair());
  const brown = texMat(T.wood('#6e4a30', '#2f1b0f', 231), 0.5);
  // chair at the head of the table, back to the coats
  root.add(at(chair(brown, brown), 2.98, 0, 1.12, 0.06));
  const cushion = pillow(0.4, 0.38, 0.09, mat('#2d3a4d', 0.95), 3); cushion.rotation.x = Math.PI / 2; cushion.position.set(2.98, 0.52, 1.13); root.add(cushion);
  return root;
}
