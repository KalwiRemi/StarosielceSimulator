// North-east corner of the kitchen, from the video stills: the door to the gabinet,
// scroll-patterned wallpaper, and the junk stacked between it and the back door.
import * as THREE from 'three';
import * as T from './textures.js';
import { H, K, plane } from './shell.js';
import { BACK_DOOR, RANGE } from './kitchenEast.js';
import { box, rbox, cyl, lathe, cable, mesh, mat, texMat, glassMat, group, at, surface, crumple, n3 } from './shapes.js';

const N = K.z0, E = K.x1;
// This door hangs above a papered step.
export const NORTH_DOOR = { x0: 3.42, x1: 4.28, h: 2.06, sill: 0.1 };

const black = mat('#161517', 0.5), steel = mat('#c4c5c4', 0.24, { metalness: 0.8 }), white = mat('#e4e0d8', 0.55);
const film = mat('#e6ebea', 0.18, { transparent: true, opacity: 0.55 }), small = { detail: 3 };

function walls() {
  const g = new THREE.Group(), { x0, x1, h, sill } = NORTH_DOOR, P = 0.21; // pattern repeat, metres
  const paper = (w, hh) => { const t = T.scrollPaper(); t.repeat.set(w / P, hh / P); return plane(w, hh, texMat(t, 0.75)); };
  const a = 3.16, d = BACK_DOOR.z0 - N, scrolls = texMat(T.scrollPaper(), 0.75);
  for (const [p, q, y0] of [[a, x0, 0], [x1, E, 0], [x0, x1, sill + h]]) {
    const m = plane(q - p, H - y0, scrolls), uv = m.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (p - a + uv.getX(i) * (q - p)) / P, (y0 + uv.getY(i) * (H - y0)) / P);
    g.add(at(m, (p + q) / 2, (y0 + H) / 2, N + 0.004));
  }
  g.add(at(paper(d, H), E - 0.004, H / 2, N + d / 2, -Math.PI / 2));
  // casing in pale unpainted boards, papered step with a strip of skirting
  const pale = texMat(T.wood('#d0ae78', '#a07c48', 541), 0.6), mid = (x0 + x1) / 2, dw = x1 - x0, top = sill + h;
  for (const x of [x0 - 0.045, x1 + 0.045]) g.add(box(0.09, top + 0.09, 0.03, pale, x, 0, N + 0.018));
  g.add(box(dw + 0.18, 0.09, 0.03, pale, mid, top, N + 0.018));
  g.add(at(paper(dw, sill), mid, sill / 2, N + 0.05), box(dw, sill - 0.004, 0.042, mat('#5c4a38', 0.8), mid, 0, N + 0.026), box(dw + 0.02, 0.03, 0.014, mat('#4d3a2a', 0.7), mid, 0, N + 0.056));
  g.add(rbox(0.075, 0.12, 0.022, 0.004, texMat(T.wood('#b0703a', '#7a4520', 543), 0.6), x1 + 0.005, 0.5, N + 0.064));
  // light switch by the back door, with the paper around it gone brown
  const stain = (w2, h2, x, y, z, ry, tint, o) => { const m = plane(w2, h2, new THREE.MeshStandardMaterial({ map: T.smudge(), color: tint, transparent: true, opacity: o, roughness: 0.9, depthWrite: false })); m.userData.noShadow = true; g.add(at(m, x, y, z, ry)); };
  g.add(rbox(0.012, 0.075, 0.07, 0.004, mat('#e6dcc2', 0.4), E - 0.01, 1.4, BACK_DOOR.z0 - 0.16), rbox(0.008, 0.04, 0.03, 0.002, white, E - 0.018, 1.418, BACK_DOOR.z0 - 0.16));
  stain(0.2, 0.3, E - 0.0055, 1.4, BACK_DOOR.z0 - 0.15, -Math.PI / 2, '#7a5426', 0.75);
  return g;
}

// Open plastic bucket: tapered wall with thickness, turned rim, two lugs.
export function bucket(r, h, m, { lugs = true } = {}) {
  const b = r * 0.84, side = m.clone(); side.side = THREE.DoubleSide;
  const g = group(lathe([[0, 0], [b, 0], [r, h - 0.03], [r + 0.009, h - 0.028], [r + 0.009, h - 0.004], [r + 0.004, h], [r - 0.003, h], [b - 0.005, 0.006], [0, 0.006]], side, 0, 0, 0, 40));
  if (lugs) for (const s of [-1, 1]) g.add(rbox(0.045, 0.035, 0.012, 0.004, m, 0, h - 0.05, s * (r + 0.008)));
  return g;
}

function microwave(w, h, d) { // front faces -x
  const g = new THREE.Group(), body = mat('#807b7a', 0.5, { metalness: 0.2 }), grime = mat('#3a2b24', 0.8);
  g.add(rbox(w, h, d, 0.006, body, 0, 0, 0), box(0.006, h - 0.012, d - 0.012, mat('#c4bab0', 0.5), -w / 2 - 0.002, 0.006, 0));
  g.add(box(0.004, h * 0.56, d * 0.6, mat('#17151c', 0.15), -w / 2 - 0.006, h * 0.2, -0.045), box(0.004, h - 0.02, d * 0.19, mat('#57545a', 0.5), -w / 2 - 0.006, 0.01, d * 0.39), box(0.005, 0.028, d - 0.012, grime, -w / 2 - 0.006, 0.006, 0));
  for (const y of [0.32, 0.58]) g.add(mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.016, 18), steel, -w / 2 - 0.014, h * y, d * 0.39, [0, 0, Math.PI / 2]));
  g.add(at(crumple(0.02, 0.018, 0.05, mat('#b98d72', 0.7), 551, small), -w / 2 - 0.008, 0.045, -d * 0.36));
  for (const y of [0.2, 0.46, 0.72]) g.add(box(0.03, 0.03, 0.004, black, -w / 2 + 0.05, h * y, d / 2 + 0.001), box(0.012, 0.012, 0.004, white, -w / 2 + 0.045, h * y + 0.008, d / 2 + 0.003));
  return g;
}

function stack() {
  const g = new THREE.Group(), card = texMat(T.cardboard(), 0.85, { color: '#d2a878' }), tape = mat('#a98254', 0.3), brown = mat('#74574b', 0.8);
  // stool with a worn red seat, half under the pile
  const wood = texMat(T.wood('#5e3826', '#2c170f', 553), 0.55), st = new THREE.Group();
  st.add(rbox(0.3, 0.045, 0.29, 0.016, mat('#7c3434', 0.45), 0, 0.42, 0), box(0.27, 0.05, 0.26, wood, 0, 0.375, 0));
  for (const x of [-1, 1]) for (const z of [-1, 1]) st.add(box(0.034, 0.38, 0.034, wood, x * 0.12, 0, z * 0.115));
  for (const s of [-1, 1]) st.add(box(0.24, 0.03, 0.018, wood, 0, 0.25, s * 0.115), box(0.018, 0.03, 0.23, wood, s * 0.12, 0.25, 0));
  g.add(at(st, 4.53, 0, -2.2, 0.52));
  // carton, microwave, taped carton, white polystyrene box
  g.add(box(0.34, 0.46, 0.24, mat('#292220', 0.9), 4.81, 0, N + 0.14), box(0.42, 0.135, 0.29, brown, 4.69, 0.465, N + 0.155));
  g.add(at(microwave(0.42, 0.25, 0.35), 4.63, 0.6, N + 0.185, 0.03));
  const c = group(box(0.34, 0.15, 0.32, card), box(0.344, 0.152, 0.045, tape, 0, -0.001, 0.139), box(0.045, 0.152, 0.324, tape, -0.149, -0.001, 0));
  for (const [x, z, r] of [[-0.173, -0.03, 0], [0.05, 0.163, Math.PI / 2]]) c.add(box(0.003, 0.02, 0.035, mat('#e9cfc4', 0.7), x, 0.07, z, [0.35, r, 0]));
  g.add(at(c, 4.54, 0.852, N + 0.2, 0.14));
  const w = group(rbox(0.33, 0.4, 0.31, 0.008, white), box(0.004, 0.05, 0.09, mat('#c9c4bd', 0.7), -0.167, 0.27, 0.06), box(0.005, 0.035, 0.008, mat('#8d5a50', 0.7), -0.168, 0.275, 0.07), box(0.334, 0.01, 0.314, mat('#c9c5bc', 0.6), 0, 0.33, 0));
  g.add(at(w, 4.56, 1.003, N + 0.21, 0.3));
  g.add(at(crumple(0.17, 0.1, 0.13, film, 555, { faces: 18, rough: 0.02 }), 4.6, 1.46, N + 0.2), at(crumple(0.12, 0.07, 0.11, black, 556, small), 4.68, 1.45, N + 0.22), at(crumple(0.07, 0.04, 0.06, mat('#c98a94', 0.5), 557, small), 4.52, 1.45, N + 0.24));
  // old ball-shaped vacuum cleaner on the microwave, rag thrown over it
  const ball = group(mesh(new THREE.SphereGeometry(0.078, 32, 22), mat('#a8957c', 0.3, { metalness: 0.35 })), mesh(new THREE.TorusGeometry(0.0785, 0.003, 8, 40), mat('#6d6154', 0.5), 0, 0, 0, [0, Math.PI / 2, 0]), mesh(new THREE.TorusGeometry(0.02, 0.006, 10, 22), black, 0.034, 0.004, 0.071, [0, 0.44, 0]), mesh(new THREE.CircleGeometry(0.018, 20), mat('#050505', 1), 0.0335, 0.004, 0.0715, [0, 0.44, 0]));
  g.add(at(ball, 4.81, 0.93, -2.065, -0.45), at(surface((u, v) => {
    const a = u * 2 - 1, b = v * 2 - 1, d = Math.hypot(a * 1.15, b * 0.8), fold = n3(a * 1.5, b * 1.5, 4) * 0.02 + Math.abs(n3(a * 2.4 + 5, b * 2.4, 9)) * 0.018;
    return [a * 0.115 + b * 0.02, 0.088 - 0.045 * d * d + fold * 0.8 - Math.max(0, a - 0.55) * 0.11, b * 0.08 + n3(a * 2, b, 2) * 0.012];
  }, 30, 22, mat('#ece8e2', 0.6, { side: THREE.DoubleSide })), 4.85, 0.945, -2.115));
  g.add(cable([[4.88, 0.93, -2.08], [4.93, 0.82, -2.06], [4.93, 0.6, -2.08], [4.95, 0.4, -2.1]], 0.015, black, 20), cable([[4.9, 0.55, -2.2], [4.94, 1.2, -2.28], [4.975, 1.95, -2.34]], 0.009, mat('#4a2f20', 0.6), 6), cable([[4.76, 1.36, -2.12], [4.86, 1.25, -2.18], [4.84, 1.1, -2.22], [4.92, 1.0, -2.2]], 0.005, black, 24));
  return g;
}

function buckets() {
  const g = new THREE.Group(), beige = mat('#d8bf9c', 0.5), dirty = mat('#cdbfae', 0.7), lid = T.rng(561);
  // big bucket holding a labelled one, a black crate across the top, another bucket on that
  g.add(at(bucket(0.15, 0.28, beige), 4.76, 0, -1.87, 0.7));
  const inner = bucket(0.135, 0.28, mat('#c9b299', 0.6), { lugs: false }); inner.rotation.z = 0.05;
  inner.add(surface((u, v) => { const a = Math.PI + 0.1 + u * 1.1, r = 0.1292 + v * 0.0068; return [Math.cos(a) * r, 0.16 + v * 0.075, -Math.sin(a) * r]; }, 16, 1, mat('#5d7ea6', 0.5, { side: THREE.DoubleSide })));
  g.add(at2(inner, 4.77, 0.13, -1.885));
  g.add(at(crumple(0.09, 0.05, 0.09, mat('#b9947a', 0.8), 562, small), 4.79, 0.36, -1.88));
  const crate = new THREE.Group();
  crate.add(box(0.4, 0.008, 0.29, black, 0, 0, 0));
  for (const y of [0.008, 0.045, 0.082]) for (const s of [-1, 1]) crate.add(box(0.41, 0.016, 0.01, black, 0, y, s * 0.145), box(0.01, 0.016, 0.29, black, s * 0.2, y, 0));
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) crate.add(box(0.012, 0.09, 0.008, black, -0.2 + i * 0.05, 0.005, s * 0.146));
  crate.add(box(0.045, 0.045, 0.003, mat('#d9c0a4', 0.7), -0.1, 0.03, 0.153, [0, 0, 0.1]), at(crumple(0.02, 0.025, 0.012, mat('#d9b9a4', 0.7), 563, small), 0.12, 0.06, 0.15));
  crate.position.set(4.75, 0.425, -1.92); crate.rotation.set(0.05, -0.3, 0.03); g.add(crate);
  const top = bucket(0.138, 0.285, beige); top.rotation.set(0.03, 0.9, -0.03);
  top.add(surface((u, v) => { const a = -2.72 + u * 0.6, r = 0.1212 + v * 0.003; return [Math.cos(a) * r, 0.035 + v * 0.032, -Math.sin(a) * r]; }, 10, 1, mat('#2b2624', 0.6, { side: THREE.DoubleSide })));
  g.add(at2(top, 4.73, 0.46, -1.9), at(crumple(0.07, 0.06, 0.055, film, 564, { faces: 15, rough: 0.015 }), 4.55, 0.5, -1.96));
  // small splashed bucket with a wire handle, full of kindling
  const pail = bucket(0.118, 0.215, dirty), r = T.rng(565);
  pail.add(cable([[0, 0.195, 0.124], [-0.05, 0.225, 0.11], [-0.075, 0.24, 0], [-0.05, 0.225, -0.11], [0, 0.195, -0.124]], 0.0035, white, 24));
  for (let i = 0; i < 9; i++) pail.add(rbox(0.13 + r() * 0.05, 0.012, 0.022 + r() * 0.02, 0.003, mat(['#7d4a34', '#9a6a48', '#5b3527'][i % 3], 0.8), (r() - 0.5) * 0.05, 0.11 + r() * 0.06, (r() - 0.5) * 0.1, [r() * 0.5 - 0.25, r() * 3, r() * 0.7 - 0.35]));
  const spots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0045, 6, 4), mat('#6f5a4b', 0.9), 110), m4 = new THREE.Matrix4();
  for (let i = 0; i < 110; i++) { const a = r() * 6.28, y = 0.01 + r() * 0.17, q = 0.0995 + (y / 0.185) * 0.0185; m4.makeRotationY(-a).setPosition(Math.cos(a) * q, y, Math.sin(a) * q).scale(new THREE.Vector3(0.25, 0.6 + r() * 1.8, 0.5 + r())); spots.setMatrixAt(i, m4); }
  pail.add(spots); g.add(at(pail, 4.42, 0, -1.9, 0.6));
  // steel pot, bottle, rubber gloves and scraps around the stool
  const pot = lathe([[0, 0], [0.095, 0], [0.1, 0.012], [0.1, 0.125], [0.105, 0.13], [0.097, 0.13], [0.095, 0.012], [0, 0.01]], mat('#a9abac', 0.2, { metalness: 0.85, side: THREE.DoubleSide }), 4.27, 0, -2.09, 40); g.add(pot);
  for (const s of [-1, 1]) g.add(mesh(new THREE.TorusGeometry(0.03, 0.009, 8, 16, Math.PI), black, 4.27 + s * 0.085, 0.115, -2.09 - s * 0.055, [Math.PI / 2, 0, s > 0 ? -1.0 : 2.14]));
  const pet = lathe([[0, 0], [0.034, 0], [0.036, 0.15], [0.013, 0.2], [0.013, 0.23], [0, 0.23]], glassMat('#a9c4e2', 0.55), 4.42, 0.03, -2.12, 16); pet.rotation.set(-0.5, 0, -0.6); g.add(pet);
  for (const [x, z, y, tilt, tint] of [[4.585, -2.03, 0.13, 0.12, '#5c9a3c'], [4.625, -2.02, 0.12, -0.05, '#69a844'], [4.605, -2.06, 0.15, 0.02, '#4f8a35']]) g.add(mesh(new THREE.CapsuleGeometry(0.018, 0.12, 5, 14), mat(tint, 0.5), x, y, z, [0.1, 0, tilt]));
  g.add(at(crumple(0.1, 0.05, 0.08, mat('#bba890', 0.7), 569, small), 4.44, 0.03, -2.26), at(crumple(0.12, 0.09, 0.1, mat('#3a3f52', 0.5), 570, small), 4.62, 0.06, -2.2), at(crumple(0.09, 0.05, 0.07, film, 571, small), 4.56, 0.04, -2.1));
  return g;
}
const at2 = (o, x, y, z) => { o.position.set(x, y, z); return o; };

// Iron sheet on the floor before the fire door with a roasting tin of water on it,
// a flue brush on the first hook and an enamel lid against the chimney breast.
function byTheStove() {
  const g = new THREE.Group();
  g.add(box(0.95, 0.004, 0.76, mat('#2c2a28', 0.55, { metalness: 0.2 }), 4.0, 0.001, -1.54, [0, 0.04, 0]));
  const tin = new THREE.Group(), tinMat = mat('#1d1c1e', 0.35, { metalness: 0.3 });
  tin.add(rbox(0.3, 0.008, 0.4, 0.003, tinMat));
  for (const s of [-1, 1]) tin.add(rbox(0.012, 0.055, 0.42, 0.005, tinMat, s * 0.155, 0, 0), rbox(0.32, 0.055, 0.012, 0.005, tinMat, 0, 0, s * 0.205));
  tin.add(box(0.3, 0.002, 0.4, mat('#5d6044', 0.06), 0, 0.034, 0));
  g.add(at(tin, 4.33, 0.005, -1.47, 0.25));
  // brush: twisted wire with rings of red bristles
  const bx = RANGE.x1 - 0.05, bz = -0.76, by = 1.24, r = T.rng(573), wire = mat('#241c1a', 0.6);
  const twist = (o) => cable(Array.from({ length: 40 }, (_, i) => { const t = i / 39, a = t * 40 + o; return [bx + Math.cos(a) * 0.0025, by - 0.04 + t * 0.385, bz + Math.sin(a) * 0.0025]; }), 0.0024, wire, 160);
  g.add(twist(0), twist(Math.PI), cyl(0.007, 0.004, 0.04, wire, bx, by - 0.07, bz, 10));
  const pts = [];
  for (let i = 0; i < 1100; i++) { const t = r(), a = r() * 6.283, l = 0.034 + r() * 0.013, y = by + t * 0.12, c = Math.cos(a), s = Math.sin(a), w = 0.0009; const x1 = bx + Math.max(-1, Math.min(0.55, c)) * l, z1 = bz + s * l, y1 = y + (r() - 0.5) * 0.022; pts.push(bx, y - w, bz, bx, y + w, bz, x1, y1 + w, z1, bx - s * w, y, bz + c * w, bx + s * w, y, bz - c * w, x1, y1, z1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); geo.computeVertexNormals();
  g.add(new THREE.Mesh(geo, mat('#8e2620', 0.7, { side: THREE.DoubleSide })));
  const enamel = lathe([[0, 0.022], [0.07, 0.02], [0.085, 0.012], [0.1, 0.01], [0.118, 0.002], [0.12, -0.004], [0.114, -0.004], [0, 0.012]], mat('#ece4d2', 0.25, { side: THREE.DoubleSide }), RANGE.x1 - 0.045, RANGE.top + 0.115, -0.79, 44);
  enamel.rotation.z = Math.PI / 2 - 0.25; enamel.add(rbox(0.09, 0.018, 0.014, 0.006, white, 0, 0.03, 0)); g.add(enamel);
  return g;
}

export const buildCorner = () => group(walls(), stack(), buckets(), byTheStove());
