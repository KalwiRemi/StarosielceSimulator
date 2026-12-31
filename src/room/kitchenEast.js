// East end of the kitchen, from the two photos: white tiled range beside the
// doorway, its chimney breast, and the sink tucked into the corner behind that.
import * as THREE from 'three';
import * as T from './textures.js';
import { H, K, plane } from './shell.js';
import { box, rbox, cyl, lathe, cable, mesh, mat, texMat, group, at, surface, crumple, n3 } from './shapes.js';

// Plan of the range: cooktop X0..X1, chimney breast X1..X2, sink corner X2..K.x1.
export const RANGE = { x0: 3.07, x1: 3.99, x2: 4.37, z: -0.9, top: 0.8, hood: 1.69 };
const { x0: A, x1: B, x2: C, z: F, top: TOP, hood: HOOD } = RANGE, S = K.z1, E = K.x1;

const iron = mat('#615f58', 0.5, { metalness: 0.2 }), black = mat('#19181a', 0.5), alu = mat('#dad7ce', 0.3, { metalness: 0.7 });
const chrome = mat('#c9cbcb', 0.18, { metalness: 0.9 }), white = mat('#e8e3da', 0.35);

// Path on the floor plan with rounded outer corners; at(s) gives point and outward normal.
function outline(points, r) {
  const parts = [];
  let len = 0, from = points[0];
  const add = (l, f) => { parts.push([len, len + l, f]); len += l; };
  for (let i = 1; i < points.length; i++) {
    const [px, pz] = points[i - 1], [qx, qz] = points[i], l = Math.hypot(qx - px, qz - pz), d = [(qx - px) / l, (qz - pz) / l], n = [d[1], -d[0]];
    const last = i === points.length - 1, to = last ? [qx, qz] : [qx - d[0] * r, qz - d[1] * r], start = from;
    add(Math.hypot(to[0] - start[0], to[1] - start[1]), (s) => [start[0] + d[0] * s, start[1] + d[1] * s, ...n]);
    if (last) break;
    const c = [to[0] - n[0] * r, to[1] - n[1] * r];
    add((r * Math.PI) / 2, (s) => { const a = s / r, nx = n[0] * Math.cos(a) + d[0] * Math.sin(a), nz = n[1] * Math.cos(a) + d[1] * Math.sin(a); return [c[0] + nx * r, c[1] + nz * r, nx, nz]; });
    from = [c[0] + d[0] * r, c[1] + d[1] * r];
  }
  return { len, at: (s) => { const p = parts.find(([, b]) => s <= b) ?? parts.at(-1); return p[2](s - p[0]); } };
}

// Glazed tiles in running bond along an outline; tiles bend round the corners.
const CREAM = ['#f6f3ee', '#f1ede5', '#faf8f4', '#ebe6dd', '#f4f0ea'];
const glaze = new THREE.MeshStandardMaterial({ map: T.whiteGlaze(), vertexColors: true, roughness: 0.17 });
const grout = mat('#5f5348', 0.95);
function tiles(points, y0, y1, seed, { tw = 0.193, th = 0.152, r = 0.045 } = {}) {
  const path = outline(points, r), rand = T.rng(seed), STAND = 0.01, GAP = 0.0014;
  const pos = [], uv = [], col = [], idx = [], c = new THREE.Color();
  const edge = [0, 0.003, 0.013], lift = (d) => (d < 1e-6 ? 0 : d < 0.004 ? 0.62 : 1);
  const steps = (a, b, step) => { const k = Math.max(1, Math.ceil((b - a - 0.026) / step)); return [...edge.map((e) => a + e), ...Array.from({ length: k - 1 }, (_, i) => a + 0.013 + ((b - a - 0.026) * (i + 1)) / k), ...edge.map((e) => b - e).reverse()]; };
  for (let j = 0, y = y0; y < y1 - 0.02; j++, y += th) {
    const ya = y + GAP, yb = Math.min(y + th, y1) - GAP, shift = j % 2 ? tw / 2 : 0;
    for (let s = -shift; s < path.len - 0.02; s += tw) {
      const sa = Math.max(0, s) + GAP, sb = Math.min(path.len, s + tw) - GAP;
      if (sb - sa < 0.03) continue;
      const us = steps(sa, sb, 0.016), vs = steps(ya, yb, 0.2), base = pos.length / 3, du = rand() * 3, tip = (rand() - 0.5) * 0.003;
      c.set(CREAM[(rand() * CREAM.length) | 0]).multiplyScalar(0.9 + rand() * 0.12);
      for (const v of vs) for (const u of us) {
        const [x, z, nx, nz] = path.at(u), o = STAND * Math.min(lift(Math.min(u - sa, sb - u)), lift(Math.min(v - ya, yb - v))) + tip * ((u - sa) / (sb - sa));
        pos.push(x + nx * o, v, z + nz * o); uv.push(u * 0.9 + du, v * 0.9); col.push(c.r, c.g, c.b);
      }
      const w = us.length;
      for (let b = 0; b < vs.length - 1; b++) for (let a = 0; a < w - 1; a++) { const p = base + b * w + a; idx.push(p, p + w + 1, p + 1, p, p + w, p + w + 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  const back = surface((u, v) => { const [x, z, nx, nz] = path.at((1 - u) * path.len); return [x + nx * 0.003, y0 + v * (y1 - y0), z + nz * 0.003]; }, Math.ceil(path.len / 0.02), 1, grout);
  return group(new THREE.Mesh(g, glaze), back);
}

function range() {
  const g = new THREE.Group();
  // base, chimney breast up to the ceiling, tiled wall above the cooktop
  g.add(tiles([[A, S], [A, F], [B, F]], 0.02, TOP - 0.035, 501, { th: 0.122 }));
  g.add(tiles([[B, S], [B, F], [C, F], [C, S]], 0.02, H - 0.06, 502), tiles([[A, S], [B, S]], TOP, HOOD + 0.3, 503));
  // cooktop: steel rim with a rounded corner around cast-iron plates
  const rim = new THREE.Shape(), a = A - 0.02, f = -(F - 0.02), r = 0.07;
  rim.moveTo(a, -S); rim.lineTo(a, f - r); rim.absarc(a + r, f - r, r, Math.PI, Math.PI / 2, true); rim.lineTo(B, f); rim.lineTo(B, -S);
  const slab = mesh(new THREE.ExtrudeGeometry(rim, { depth: 0.034, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 10 }), mat('#a6a295', 0.28, { metalness: 0.45 }), 0, TOP - 0.038, 0, [-Math.PI / 2, 0, 0]);
  const plate = plane(B - A - 0.08, S - F - 0.09, texMat(T.hotplate(), 0.5, { metalness: 0.25 })); plate.rotation.x = -Math.PI / 2;
  plate.position.set((A + B) / 2 + 0.03, TOP + 0.0015, (S + F) / 2 + 0.03);
  g.add(slab, plate);
  // iron front: fire door with a latch, ash door hanging open under it
  const x = 3.44, z = F - 0.013, dull = mat('#8d8a80', 0.42, { metalness: 0.25 });
  g.add(rbox(0.37, 0.5, 0.012, 0.004, iron, x, 0.255, z), rbox(0.28, 0.2, 0.02, 0.006, dull, x + 0.02, 0.52, z - 0.01), rbox(0.2, 0.12, 0.008, 0.003, iron, x + 0.03, 0.56, z - 0.021));
  for (let i = 0; i < 3; i++) g.add(box(0.012, 0.05, 0.006, dull, x + 0.075 - i * 0.045, 0.595, z - 0.026, [0, 0, i % 2 ? 0.5 : 0]));
  g.add(box(0.02, 0.2, 0.014, alu, x - 0.145, 0.52, z - 0.02), cable([[x - 0.145, 0.68, z - 0.025], [x - 0.15, 0.68, z - 0.06], [x - 0.15, 0.56, z - 0.06]], 0.007, chrome, 16), mesh(new THREE.SphereGeometry(0.013, 14, 10), chrome, x - 0.02, 0.765, z - 0.03));
  for (const y of [0.55, 0.67]) g.add(cyl(0.008, 0.008, 0.035, iron, x + 0.165, y, z - 0.014, 10));
  g.add(box(0.25, 0.17, 0.004, mat('#070606', 1), x + 0.02, 0.3, z - 0.0075), box(0.25, 0.012, 0.014, dull, x + 0.02, 0.29, z - 0.008), box(0.25, 0.012, 0.014, dull, x + 0.02, 0.468, z - 0.008));
  const ash = group(rbox(0.23, 0.16, 0.01, 0.004, dull, -0.115, 0, 0), rbox(0.17, 0.1, 0.008, 0.003, iron, -0.115, 0.03, -0.006), cyl(0.013, 0.013, 0.03, alu, -0.205, 0.07, -0.012, 14));
  g.add(at(ash, x - 0.11, 0.3, z - 0.012, -0.95));
  // hood: rounded shelf rim, tiled slopes narrowing to the ceiling
  const sheet = texMat(T.whiteTiles(), 0.22, { side: THREE.DoubleSide }), lo = { x: A + 0.17, z: F + 0.1 }, hi = { x: B - 0.24, z: S - 0.3 };
  const mix = (p, q, t) => p + (q - p) * t, y0 = HOOD + 0.05, dy = H - y0;
  g.add(rbox(B - A - 0.07, 0.05, S - F - 0.03, 0.02, mat('#ddd6c6', 0.25), (A + B + 0.07) / 2, HOOD, (S + F + 0.03) / 2));
  g.add(surface((u, v) => [mix(lo.x, hi.x, v), y0 + v * dy, mix(S, mix(lo.z, hi.z, v), 1 - u)], 1, 8, sheet, [0.88, 1.05]), surface((u, v) => [mix(B, mix(lo.x, hi.x, v), u), y0 + v * dy, mix(lo.z, hi.z, v)], 1, 8, sheet, [0.9, 1.05]));
  for (const [px, pz, w, h, m] of [[A + 0.11, -0.62, 0.06, 0.035, white], [A + 0.115, -0.44, 0.065, 0.05, mat('#d9cfb8', 0.6)], [A + 0.11, -0.3, 0.06, 0.03, white]]) g.add(rbox(w, h, 0.11, 0.008, m, px, HOOD + 0.05, pz, [0, 0.1, 0]));
  return g;
}

// Row of black hooks with a ladle, and the pots on the cooktop.
function pots() {
  const g = new THREE.Group(), hy = 1.585, t = TOP + 0.002;
  const hook = (x, z, nx, nz) => g.add(mesh(new THREE.SphereGeometry(0.012, 12, 8), black, x + nx * 0.014, hy, z + nz * 0.014), cable([[x, hy, z], [x + nx * 0.03, hy - 0.004, z + nz * 0.03], [x + nx * 0.036, hy - 0.022, z + nz * 0.036], [x + nx * 0.05, hy - 0.016, z + nz * 0.05], [x + nx * 0.054, hy + 0.004, z + nz * 0.054]], 0.0055, black, 14));
  for (const z of [-0.76, -0.55, -0.34]) hook(B, z, -1, 0);
  for (const x of [B - 0.2, B - 0.56]) hook(x, S, 0, -1);
  const lx = B - 0.045;
  g.add(cable([[lx, hy + 0.012, -0.55], [lx - 0.004, hy - 0.02, -0.55], [lx, hy - 0.16, -0.548], [lx + 0.008, hy - 0.3, -0.545]], 0.0055, alu, 16));
  const cup = lathe([[0, 0], [0.026, 0.005], [0.043, 0.024], [0.048, 0.045], [0.045, 0.045], [0.038, 0.024], [0, 0.007]], mat('#b7b4aa', 0.3, { metalness: 0.75, side: THREE.DoubleSide }), lx - 0.035, hy - 0.34, -0.54); cup.rotation.z = 0.35; g.add(cup);
  const pan = (x, z, r, h, m, ears = black) => {
    g.add(lathe([[0, 0], [r * 0.94, 0], [r, 0.015], [r, h - 0.004], [r + 0.006, h], [r - 0.004, h], [0, h - 0.004]], m, x, t, z, 40));
    for (const s of [-1, 1]) { const e = mesh(new THREE.TorusGeometry(0.036, 0.007, 8, 16, Math.PI), ears, x + s * r * 0.5, t + h - 0.045, z - s * r * 0.86); e.rotation.set(Math.PI / 2, 0, s > 0 ? -2.62 : 0.52); g.add(e); }
  };
  // aluminium stockpot with a checked cloth on its lid
  const [px, pz] = [3.665, -0.765];
  pan(px, pz, 0.15, 0.205, alu);
  g.add(lathe([[0, 0.022], [0.05, 0.02], [0.13, 0.008], [0.155, 0.006], [0.156, 0], [0, 0]], alu, px, t + 0.205, pz, 40));
  g.add(surface((u, v) => {
    const a = u * 2 - 1, b = v * 2 - 1, d = Math.hypot(a, b);
    return [px + 0.015 + a * 0.12, t + 0.222 + Math.max(0, 0.055 * (1 - d * 0.8)) * (0.9 + n3(a * 1.3, b * 1.3, 7) * 0.5) + Math.abs(n3(a * 1.6, 3, b * 1.6)) * 0.022 - Math.max(0, d - 1) * 0.06, pz + 0.015 + b * 0.12];
  }, 26, 26, texMat(T.gingham(), 0.95, { side: THREE.DoubleSide })));
  // white enamel pot under a red lid, dark green pot under a black one
  pan(3.835, -0.505, 0.13, 0.205, white);
  g.add(lathe([[0, 0.04], [0.05, 0.036], [0.105, 0.018], [0.132, 0.006], [0.134, 0], [0, 0]], mat('#b3222a', 0.22), 3.835, t + 0.205, -0.505, 40), cyl(0.016, 0.01, 0.022, black, 3.835, t + 0.243, -0.505, 16));
  pan(3.83, -0.265, 0.12, 0.135, mat('#4a5128', 0.3));
  g.add(lathe([[0, 0.014], [0.12, 0.012], [0.14, 0.006], [0.141, 0], [0, 0]], mat('#1f1f22', 0.4), 3.83, t + 0.135, -0.265, 40));
  // red packet dropped by the ash door
  g.add(at(crumple(0.07, 0.035, 0.05, mat('#b3202a', 0.4), 511, { detail: 3 }), 3.78, 0.025, F - 0.09));
  return g;
}

// Sink on the east wall between the back door and the corner.
function sinkCorner() {
  const g = new THREE.Group(), Y = 0.86, sx = E - 0.205, sz = -0.45;
  const w = E - C, d = 0.74;
  const east = plane(d, H, texMat(T.sinkWall(false), 0.38)), south = plane(w, H, texMat(T.sinkWall(true), 0.38));
  g.add(at(east, E - 0.004, H / 2, S - d / 2, -Math.PI / 2), at(south, C + w / 2, H / 2, S - 0.004, Math.PI));
  // basin: rounded outline swept through the bowl, rim and underside
  const prof = [[0, -0.13], [0.3, -0.13], [0.58, -0.115], [0.7, -0.05], [0.75, -0.004], [0.79, 0], [0.96, 0.004], [1, -0.006], [1, -0.05], [0.95, -0.066], [0.72, -0.1], [0.5, -0.17], [0.16, -0.2]];
  g.add(surface((u, v) => {
    const q = v * (prof.length - 1), i = Math.min(prof.length - 2, Math.floor(q)), k = prof[i][0] + (prof[i + 1][0] - prof[i][0]) * (q - i), y = prof[i][1] + (prof[i + 1][1] - prof[i][1]) * (q - i);
    const a = -u * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), n = c > 0 ? 0.28 : 0.5, inner = q < 5 ? -0.03 : 0;
    return [sx + inner + Math.sign(c) * Math.abs(c) ** n * 0.2 * k, Y + y, sz + Math.sign(s) * Math.abs(s) ** (c > 0 ? 0.28 : 0.5) * 0.29 * k];
  }, 72, (prof.length - 1) * 2, mat('#dfdbe0', 0.2, { side: THREE.DoubleSide })));
  // wall mixer: two taps on a bar, swivelling spout over the bowl
  const mx = E - 0.055, my = Y + 0.13, mz = -0.36;
  g.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.17, 16), chrome, mx, my, mz, [Math.PI / 2, 0, 0]));
  for (const s of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.055, 14), chrome, mx + 0.03, my, mz + s * 0.075, [0, 0, Math.PI / 2]), mesh(new THREE.CylinderGeometry(0.021, 0.017, 0.032, 8), chrome, mx, my, mz + s * 0.105, [Math.PI / 2, 0, 0]));
  g.add(cyl(0.017, 0.017, 0.05, chrome, mx, my, mz), cable([[mx, my + 0.04, mz], [mx - 0.01, my + 0.085, mz + 0.01], [mx - 0.09, my + 0.115, mz + 0.04], [mx - 0.2, my + 0.125, mz + 0.07], [mx - 0.235, my + 0.105, mz + 0.08], [mx - 0.24, my + 0.07, mz + 0.081]], 0.0095, chrome, 40));
  // blue board and a white lid leaning on the taps
  const board = rbox(0.012, 0.47, 0.34, 0.005, mat('#2338a8', 0.38), E - 0.035, my + 0.012, -0.45, [0, 0, -0.04]);
  const lid = lathe([[0, 0], [0.09, 0.004], [0.105, 0.014], [0.108, 0.02], [0.1, 0.018], [0.085, 0.01], [0, 0.008]], mat('#e9e2da', 0.4, { side: THREE.DoubleSide }), E - 0.055, my + 0.125, -0.47, 40); lid.rotation.set(0, 0, Math.PI / 2 - 0.12);
  g.add(board, lid, cable([[E - 0.07, my + 0.1, -0.44], [E - 0.1, my + 0.105, -0.44], [E - 0.102, my + 0.145, -0.44], [E - 0.076, my + 0.15, -0.44]], 0.006, white, 16));
  // sponges and a lime soap dish along the back of the sink
  const foam = mat('#c99a3c', 0.95), scour = mat('#1f5138', 0.95);
  const sponge = (x, y, z, ry, rx = 0) => { const s = group(rbox(0.105, 0.028, 0.07, 0.006, foam), rbox(0.105, 0.01, 0.07, 0.004, scour, 0, 0.027, 0)); s.position.set(x, y, z); s.rotation.set(rx, ry, 0); g.add(s); };
  sponge(E - 0.085, Y + 0.004, -0.67, 0.35); sponge(E - 0.065, Y + 0.012, -0.54, 1.1, 0.12); sponge(E - 0.06, Y + 0.03, -0.22, 1.5, 0.5);
  g.add(rbox(0.07, 0.022, 0.09, 0.008, mat('#8fbf3c', 0.4), E - 0.06, Y + 0.02, -0.385), rbox(0.03, 0.02, 0.055, 0.008, mat('#e6bfa0', 0.5), E - 0.06, Y + 0.036, -0.38, [0.2, 0.3, 0]), rbox(0.022, 0.018, 0.03, 0.006, mat('#3a4a8c', 0.5), E - 0.075, Y + 0.036, -0.41));
  // white colander sitting in the bowl, handle towards the room
  const bowl = lathe([[0, 0], [0.058, 0], [0.098, 0.034], [0.124, 0.092], [0.131, 0.094], [0.131, 0.087], [0.115, 0.054], [0.064, -0.006], [0, -0.006]], mat('#ece4d8', 0.38, { side: THREE.DoubleSide }), sx - 0.035, Y - 0.058, sz + 0.01, 44); g.add(bowl);
  for (let i = 0; i < 6; i++) g.add(cable([[sx - 0.07 + i * 0.014, Y - 0.054, sz + 0.0], [sx - 0.07 + i * 0.014, Y - 0.054, sz + 0.055], [sx - 0.07 + i * 0.013, Y - 0.028, sz + 0.09]], 0.0022, mat('#3a342d', 0.9), 8));
  g.add(rbox(0.032, 0.014, 0.17, 0.006, mat('#ddd0bf', 0.45), sx + 0.028, Y + 0.022, sz - 0.185, [0.12, -0.4, 0]));
  // candle stub on a black saucer at the corner of the rim
  g.add(cyl(0.034, 0.026, 0.012, black, sx - 0.12, Y + 0.004, sz + 0.245), cyl(0.009, 0.011, 0.05, white, sx - 0.12, Y + 0.014, sz + 0.245, 12));
  // waste trap and hose
  const pvc = mat('#d6d4d4', 0.4);
  g.add(cyl(0.028, 0.028, 0.09, pvc, sx - 0.05, Y - 0.26, sz - 0.05), cyl(0.036, 0.036, 0.03, pvc, sx - 0.05, Y - 0.275, sz - 0.05), cyl(0.04, 0.03, 0.11, pvc, sx - 0.05, Y - 0.385, sz - 0.05), cable([[sx - 0.03, Y - 0.31, sz - 0.05], [sx + 0.06, Y - 0.3, sz + 0.03], [sx + 0.12, Y - 0.42, sz + 0.06], [sx + 0.18, Y - 0.62, sz + 0.1]], 0.014, black, 24));
  // fire extinguisher on the floor
  const red = mat('#a8141d', 0.25), fx = sx - 0.03, fz = -0.235;
  g.add(lathe([[0, 0], [0.066, 0], [0.07, 0.012], [0.07, 0.29], [0.058, 0.335], [0.028, 0.36], [0, 0.362]], red, fx, 0, fz, 32), rbox(0.075, 0.11, 0.004, 0.002, white, fx, 0.13, fz - 0.07), cyl(0.018, 0.02, 0.04, chrome, fx, 0.36, fz, 16));
  g.add(rbox(0.13, 0.012, 0.02, 0.005, red, fx - 0.05, 0.405, fz, [0, 0.3, -0.25]), rbox(0.1, 0.012, 0.02, 0.005, red, fx - 0.04, 0.382, fz, [0, 0.3, 0.05]), cable([[fx + 0.01, 0.38, fz], [fx + 0.07, 0.4, fz - 0.02], [fx + 0.1, 0.3, fz - 0.03], [fx + 0.085, 0.1, fz - 0.03]], 0.009, black, 24));
  // brooms leaning in the gap beside the chimney breast
  const pale = mat('#b48a5e', 0.6), dark = mat('#2b1f1a', 0.6);
  const stick = (p, q, r, m) => g.add(cable([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], q], r, m, 4));
  stick([C + 0.26, 0.05, -0.46], [C + 0.17, 1.38, S - 0.02], 0.0125, pale); stick([C + 0.1757, 1.33, S - 0.034], [C + 0.169, 1.42, S - 0.016], 0.0145, black);
  stick([C + 0.23, 0.05, -0.38], [C + 0.14, 1.13, S - 0.02], 0.012, dark); stick([C + 0.12, 0.02, -0.33], [C + 0.035, 1.16, S - 0.02], 0.011, mat('#4a3425', 0.6));
  g.add(rbox(0.045, 0.05, 0.26, 0.012, dark, C + 0.265, 0.07, -0.48, [0, 0.5, 0]), rbox(0.05, 0.075, 0.28, 0.01, mat('#6d5a35', 0.95), C + 0.265, 0, -0.48, [0, 0.5, 0]));
  // pipework on the south wall, wooden cupboard over the sink
  const pipe = mat('#33352f', 0.55), px = E - 0.17;
  g.add(cable([[px, 0.74, S - 0.02], [px, 1.1, S - 0.02], [px, 1.5, S - 0.02], [px + 0.02, 1.535, S - 0.02], [px + 0.09, 1.54, S - 0.02], [E, 1.54, S - 0.02]], 0.011, pipe, 40), cable([[E, 0.5, S - 0.025], [C + 0.3, 0.485, S - 0.025], [C, 0.465, S - 0.025]], 0.021, mat('#4a4037', 0.8), 10));
  const oak = texMat(T.wood('#b98550', '#875a2e', 521), 0.5);
  g.add(box(0.27, 0.52, d - 0.05, oak, E - 0.137, 1.83, S - d / 2), box(0.008, 0.5, 0.004, mat('#5b3a1d', 0.8), E - 0.274, 1.84, S - d / 2));
  return g;
}

// Rough posts and lintel around the second door, in the east wall.
export const BACK_DOOR = { z0: -1.82, z1: -0.96, h: 2.08, gap: [-1.845, -0.935], top: 2.1 };
function backFrame() {
  const wood = texMat(T.wood('#5e3320', '#2f160d', 523), 0.75), { z0, z1, h } = BACK_DOOR;
  return group(box(0.075, h + 0.09, 0.1, wood, E - 0.037, 0, z1 + 0.05), box(0.05, h + 0.09, 0.09, wood, E - 0.025, 0, z0 - 0.045), box(0.05, 0.09, z1 - z0 + 0.19, wood, E - 0.025, h, (z0 + z1) / 2));
}

export const buildEastEnd = () => group(range(), pots(), sinkCorner(), backFrame());
