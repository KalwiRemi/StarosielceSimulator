// Main room: walls, floor, ceiling, doorway, window and tiled stove.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as T from './textures.js';
import { box, rbox, cyl, mesh, mat, texMat, glassMat, group, at, surface, n3 } from './shapes.js';

// Room axes: x runs from the poster wall (X0) to the couch wall (W),
// z runs from the kitchen wall (0) to the window wall (D).
export const W = 4.75, D = 4.4, H = 2.5;
export const X0 = 1.0; // everything on the poster-wall side is placed relative to this
export const DOOR = { x0: 2.05, x1: 2.95, h: 2.12 };
export const LAMP = { x: 2.85, y: 2.2, z: 2.15 };
export const WIN = { x0: 2.12, x1: 3.42, y0: 0.86, y1: 2.26 };
// Kitchen behind the z = 0 wall; it runs on past the poster wall to its own window
// and, at the other end, past the tiled range to a sink and a back door.
export const K = { x0: 0.15, x1: 5.0, z0: -2.4, z1: -0.12 };
export const KITCHEN_LAMP = { x: 1.75, y: 2.36, z: -1.3 };

export const plane = (w, h, material, su = 1, sv = 1, ou = 0) => {
  const g = new THREE.PlaneGeometry(w, h);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su + ou, uv.getY(i) * sv);
  return new THREE.Mesh(g, material);
};

// Wall strip facing +Z with panel UVs measured in metres.
export function strip(material, x0, x1, y0, y1) {
  const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0);
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, 0);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2.4, p.getY(i) / H);
  return new THREE.Mesh(g, material);
}

// Four walls facing into a rectangle. Openings per side (n, s, w, e) are
// [from, to, y0, y1] along that wall in room axes.
export function enclose({ x0, x1, z0, z1, h = H }, material, open = {}) {
  const side = (len, x, z, ry, local, holes = []) => {
    const g = new THREE.Group();
    let s = 0;
    for (const [p, q, y0, y1] of [...holes].sort((m, n) => local(m[0]) - local(n[0]))) {
      const a = Math.min(local(p), local(q)), b = Math.max(local(p), local(q));
      if (a > s) g.add(strip(material, s, a, 0, h));
      if (y0 > 0) g.add(strip(material, a, b, 0, y0));
      if (y1 < h) g.add(strip(material, a, b, y1, h));
      s = b;
    }
    if (len > s) g.add(strip(material, s, len, 0, h));
    return at(g, x, 0, z, ry);
  };
  return group(
    side(x1 - x0, x0, z0, 0, (x) => x - x0, open.n), side(x1 - x0, x1, z1, Math.PI, (x) => x1 - x, open.s),
    side(z1 - z0, x0, z1, Math.PI / 2, (z) => z1 - z, open.w), side(z1 - z0, x1, z0, -Math.PI / 2, (z) => z - z0, open.e),
  );
}

// Floor and ceiling of a rectangle, textures repeating every `tile` metres.
export function decks({ x0, x1, z0, z1, h = H }, floor, ceiling, tile = 1.2) {
  const w = x1 - x0, d = z1 - z0, f = plane(w, d, floor, w / tile, d / tile), c = plane(w, d, ceiling, w / tile, d / tile);
  f.rotation.x = -Math.PI / 2; f.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
  c.rotation.x = Math.PI / 2; c.position.set((x0 + x1) / 2, h, (z0 + z1) / 2);
  return group(f, c);
}

// Glazed tile material whose stains run across tiles instead of repeating on each.
function glazedTiles(roughness) {
  const m = new THREE.MeshStandardMaterial({ map: T.tileGlaze(), roughness });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      #if defined(USE_MAP) && defined(USE_INSTANCING)
        vMapUv = (instanceMatrix * vec4(position, 1.0)).xy * 0.9 + instanceMatrix[3].z;
      #endif`);
  };
  return m;
}

function tiledFace(w, h, tw, th, colors, material, seed, bond = true) {
  const r = T.rng(seed);
  const rows = Math.round(h / th), cols = Math.round(w / tw);
  const a = w / cols, b = h / rows, cells = [];
  for (let j = 0; j < rows; j++) {
    const shift = bond && j % 2 ? a / 2 : 0;
    for (let i = shift ? -1 : 0; i < cols; i++) {
      const l = Math.max(0, i * a + shift), rr = Math.min(w, (i + 1) * a + shift);
      if (rr - l > 0.02) cells.push([(l + rr) / 2, (j + 0.5) * b, rr - l]);
    }
  }
  const im = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, 0.06), material, cells.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
  cells.forEach(([x, y, cw], i) => {
    e.set((r() - 0.5) * 0.02, (r() - 0.5) * 0.02, 0);
    m.compose(new THREE.Vector3(x - w / 2, y, 0), q.setFromEuler(e), new THREE.Vector3(cw - 0.007, b - 0.007, 0.03));
    im.setMatrixAt(i, m);
    im.setColorAt(i, c.set(colors[(r() * colors.length) | 0]).multiplyScalar(0.86 + r() * 0.24));
  });
  return im;
}

function stove() {
  const glaze = glazedTiles(0.3);
  const beige = ['#c3a883', '#b99c76', '#cbb391', '#ad8f69', '#bfa178'];
  const w = 0.82, d = 0.92, h = 2.12;
  const g = group(box(w - 0.04, h, d - 0.04, mat('#5d4c39', 0.95), 0, 0, 0));
  g.add(at(tiledFace(w - 0.1, h, 0.215, 0.165, beige, glaze, 5), 0, 0, d / 2 - 0.015));
  g.add(at(tiledFace(d - 0.1, h, 0.215, 0.165, beige, glaze, 6), -w / 2 + 0.015, 0, 0, -Math.PI / 2));
  g.add(at(tiledFace(d - 0.1, h, 0.215, 0.165, beige, glaze, 8), w / 2 - 0.015, 0, 0, Math.PI / 2));
  // rounded corner tiles
  const corner = tiledFace(0.075, h, 0.075, 0.165, beige, glaze, 9, false);
  for (const s of [-1, 1]) { const c = corner.clone(); g.add(at(c, s * (w / 2 - 0.035), 0, d / 2 - 0.035, s * Math.PI / 4)); }
  const cornice = mat('#b89b74', 0.35);
  g.add(rbox(w + 0.06, 0.07, d + 0.06, 0.025, cornice, 0, h, 0), rbox(w + 0.1, 0.05, d + 0.1, 0.02, cornice, 0, h + 0.07, 0));
  g.add(box(0.24, 0.2, 0.02, mat('#2c2825', 0.5, { metalness: 0.6 }), 0.1, 0.18, d / 2 + 0.006));
  return at(g, W - w / 2 - 0.02, 0, d / 2 + 0.02);
}

function windowWall(wall) {
  const g = new THREE.Group();
  const cx = (WIN.x0 + WIN.x1) / 2, ww = WIN.x1 - WIN.x0, wh = WIN.y1 - WIN.y0;
  for (const [a, b, c, d] of [[0, W - WIN.x1, 0, H], [W - WIN.x0, W - X0, 0, H], [W - WIN.x1, W - WIN.x0, 0, WIN.y0], [W - WIN.x1, W - WIN.x0, WIN.y1, H]]) g.add(strip(wall, a, b, c, d));
  g.position.set(W, 0, D); g.rotation.y = Math.PI;
  const out = new THREE.Group();
  const white = mat('#ddd9d0', 0.5);
  out.add(box(ww + 0.12, 0.05, 0.24, white, cx, WIN.y0 - 0.05, D + 0.02), box(ww, 0.06, 0.07, white, cx, WIN.y1 - 0.06, D + 0.06), box(ww, 0.07, 0.07, white, cx, WIN.y0, D + 0.06));
  for (const t of [0, 1 / 3, 2 / 3, 1]) out.add(box(t % 1 ? 0.1 : 0.06, wh, 0.07, white, WIN.x0 + ww * t, WIN.y0, D + 0.06));
  const view = new THREE.MeshBasicMaterial({ map: T.outdoors() });
  const v = mesh(new THREE.PlaneGeometry(ww + 0.7, wh + 0.6), view, cx, WIN.y0 + wh / 2, D + 0.4, [0, Math.PI, 0]);
  v.userData.noShadow = true;
  const glass = mesh(new THREE.PlaneGeometry(ww, wh), glassMat('#8693a0', 0.16, 0.06), cx, WIN.y0 + wh / 2, D + 0.05, [0, Math.PI, 0]);
  glass.userData.noShadow = true;
  out.add(v, glass);
  // radiator
  for (let i = 0; i < 13; i++) out.add(rbox(0.06, 0.56, 0.1, 0.02, mat('#d8d2c2', 0.45), cx - 0.48 + i * 0.08, 0.14, D - 0.09));
  // net curtain
  const laceTex = T.lace(); laceTex.repeat.set(1.5, 1);
  const lace = surface((u, v2) => [WIN.x0 - 0.18 + u * (ww + 0.36), 0.42 + v2 * 1.92, D - 0.2 + Math.sin(u * 74) * 0.014 + n3(u * 5, v2, 1) * 0.02], 160, 8,
    new THREE.MeshStandardMaterial({ map: laceTex, color: '#b9bcc6', transparent: true, side: THREE.DoubleSide, roughness: 0.95, depthWrite: false }));
  lace.userData.noShadow = true;
  out.add(lace);
  // heavy curtains and pelmet board
  const ct = T.curtain(), cm = texMat(ct, 0.95, { side: THREE.DoubleSide });
  const drape = (x0, x1, seed) => surface((u, v2) => {
    const open = 1 - 0.1 * v2, m = (x0 + x1) / 2;
    return [m + (x0 + u * (x1 - x0) - m) / open * 0.96, 0.04 + v2 * 2.3, D - 0.29 + Math.sin(u * 40 + seed + n3(u * 3, v2, seed)) * 0.045 * (1.15 - 0.4 * v2) + n3(u * 6 + seed, v2 * 1.2, 2) * 0.03];
  }, 110, 14, cm, [0.75, 1]);
  out.add(drape(3.3, 3.93, 3), drape(1.6, 2.22, 8));
  out.add(box(2.52, 0.05, 0.07, mat('#a58a6c', 0.6), 2.85, 2.345, D - 0.29), box(2.52, 0.1, 0.02, mat('#b59a79', 0.6), 2.85, 2.35, D - 0.34));
  const all = group(g, out);
  all.userData.view = view;
  return all;
}

export function buildShell() {
  const root = new THREE.Group();
  const wall = texMat(T.wallPanel(), 0.82), RW = W - X0, mx = (X0 + W) / 2;
  // floor
  const planks = T.floorPlanks(); planks.repeat.set(RW / 1.1, D / 2.4);
  const floor = plane(RW, D, texMat(planks, 0.6)); floor.rotation.x = -Math.PI / 2; floor.position.set(mx, 0, D / 2); root.add(floor);
  // coffered ceiling
  const ct = T.ceilingPanel(); ct.repeat.set(5, 5);
  const ceil = plane(RW, D, texMat(ct, 0.7)); ceil.rotation.x = Math.PI / 2; ceil.position.set(mx, H, D / 2); root.add(ceil);
  const batten = mat('#33251a', 0.6);
  for (let i = 0; i <= 5; i++) root.add(box(0.045, 0.02, D, batten, X0 + (RW / 5) * i, H - 0.02, D / 2));
  for (let i = 0; i <= 8; i++) root.add(box(RW, 0.018, 0.04, batten, mx, H - 0.018, (D / 8) * i));
  for (const [w, d, x, z] of [[RW, 0.05, mx, 0.02], [RW, 0.05, mx, D - 0.02], [0.05, D, X0 + 0.02, D / 2], [0.05, D, W - 0.02, D / 2]]) root.add(box(w, 0.05, d, batten, x, H - 0.05, z));
  // walls: kitchen side, couch side, poster side, window side
  root.add(strip(wall, X0, DOOR.x0, 0, H), strip(wall, DOOR.x1, W, 0, H), strip(wall, DOOR.x0, DOOR.x1, DOOR.h, H));
  const east = strip(wall, 0, D, 0, H); east.position.set(W, 0, 0); east.rotation.y = -Math.PI / 2; root.add(east);
  const west = strip(wall, 0, D, 0, H); west.position.set(X0, 0, D); west.rotation.y = Math.PI / 2; root.add(west);
  const win = windowWall(wall); root.add(win);
  // skirting
  const skirt = mat('#6a4628', 0.55);
  root.add(box(0.02, 0.08, D, skirt, W - 0.01, 0, D / 2), box(0.02, 0.08, D, skirt, X0 + 0.01, 0, D / 2), box(RW, 0.08, 0.02, skirt, mx, 0, D - 0.01), box(0.9, 0.08, 0.02, skirt, 3.5, 0, 0.01));
  // doorway: brown casing around a grey-green steel jamb
  const casing = texMat(T.wood('#8a5a3b', '#4d2c18', 203), 0.5), steel = mat('#6a7068', 0.38, { metalness: 0.35 });
  const mid = (DOOR.x0 + DOOR.x1) / 2, dw = DOOR.x1 - DOOR.x0;
  for (const s of [-1, 1]) {
    const x = mid + s * dw / 2;
    root.add(box(0.095, DOOR.h + 0.1, 0.022, casing, x + s * 0.045, 0, 0.012), box(0.05, DOOR.h, 0.18, steel, x, 0, -0.05), box(0.022, DOOR.h, 0.026, steel, x - s * 0.03, 0, 0.03), box(0.012, DOOR.h, 0.01, mat('#1f2522', 0.6), x - s * 0.02, 0, 0.046));
  }
  root.add(box(dw + 0.28, 0.095, 0.022, casing, mid, DOOR.h + 0.005, 0.013), box(dw, 0.05, 0.18, steel, mid, DOOR.h - 0.05, -0.05), box(dw, 0.02, 0.2, mat('#6b4a2c', 0.5), mid, 0, -0.06));
  // white tiles behind the coats
  const pale = ['#ddd6ca', '#d3cabb', '#e4ded3', '#cbc1b0'];
  root.add(at(tiledFace(0.66, 2.1, 0.22, 0.165, pale, glazedTiles(0.25), 12, false), 3.42, 0, 0.012));
  root.add(stove());
  // bare bulb
  const bulb = new THREE.MeshBasicMaterial({ color: '#ffe9c0' });
  const lamp = group(cyl(0.045, 0.05, 0.03, mat('#d8d2c6'), 0, H - 0.05, 0), cyl(0.004, 0.004, 0.16, mat('#d8d2c6'), 0, H - 0.2, 0), cyl(0.022, 0.018, 0.06, mat('#e8e4da', 0.4), 0, H - 0.25, 0), mesh(new THREE.SphereGeometry(0.036, 20, 16), bulb, 0, H - 0.28, 0));
  lamp.position.set(LAMP.x, 0, LAMP.z);
  lamp.traverse((o) => { o.userData.noShadow = true; });
  root.add(lamp);
  root.userData = { bulb, view: win.userData.view };
  return root;
}
