// The bathroom's east side: cupboard under checked oilcloth with all that stands on and in
// it, and the corner beyond it at the foot of the bath.
import * as THREE from 'three';
import * as T from './textures.js';
import * as P from './bathPaint.js';
import { chips } from './bathroomFixtures.js';
import { box, rbox, cyl, lathe, cable, mesh, mat, texMat, glassMat, group, at, surface, heap, crumple, weld, n3 } from './shapes.js';

const two = { side: THREE.DoubleSide }, { rng } = T;
// From the door end to the bath, front to wall.
export const cupboardOf = ({ x1, z0 }) => ({ x0: x1 - 0.48, x1, z0: z0 + 0.71, z1: z0 + 1.57, top: 0.85 });

let print;
const onto = (m, name) => { const [x, y, w, h] = P.LABEL[name], uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (x + 1 + uv.getX(i) * (w - 2)) / 1024, 1 - (y + 1 + (1 - uv.getY(i)) * (h - 2)) / 1024); return m; };
// Label round something turned, its middle facing into the room or `turn` away from that.
const wrap = (rt, rb, h, name, y, turn = 0, span = Math.PI * 2) => group(onto(mesh(new THREE.CylinderGeometry(rt, rb, h, 36, 1, true, Math.PI * 1.5 + turn - span / 2, span), print, 0, y + h / 2, 0), name));
const pack = (w, h, d, name) => group(onto(mesh(new THREE.BoxGeometry(w, h, d), print, 0, h / 2, 0), name));

const white = mat('#e6e5df', 0.35), black = mat('#131315', 0.28), iron = mat('#2b2926', 0.55), red = mat('#c3222a', 0.35), navy = mat('#1c2f86', 0.35), chrome = mat('#cfd0ce', 0.2, { metalness: 0.8 });
const clear = glassMat('#dfe9ec', 0.34, 0.08), milky = glassMat('#e3e9e0', 0.78, 0.35);

// Turned bottle: shoulders at `s` of its height, neck as wide as q.
const bottle = (r, h, m, { s = 0.72, q = 0.35, flat = 1 } = {}) => { const o = lathe([[0, 0], [r * 0.92, 0], [r, 0.008], [r, h * s * 0.5], [r * 0.985, h * s], [r * 0.86, h * (s + 0.1)], [r * q * 1.2, h * 0.94], [r * q, h * 0.97], [r * q, h], [0, h]], m, 0, 0, 0, 32); o.scale.x = flat; return o; };
// Spray head, nozzle towards -x.
function trigger(y, head, lever, collar) {
  return group(cyl(0.015, 0.017, 0.028, collar, 0, y, 0, 18), rbox(0.075, 0.034, 0.026, 0.008, head, -0.012, y + 0.045, 0, [0, 0, -0.12]), rbox(0.03, 0.03, 0.024, 0.006, head, 0.006, y + 0.024, 0), cyl(0.009, 0.009, 0.014, lever, 0, 0, 0, 12).translateX(-0.055).translateY(y + 0.068).rotateZ(1.45), cable([[-0.022, y + 0.048, 0], [-0.034, y + 0.03, 0], [-0.03, y + 0.006, 0], [-0.04, y - 0.014, 0]], 0.0055, lever, 12));
}

function carcass(c) {
  const g = new THREE.Group(), { x0, x1, z0, z1, top } = c, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, L = z1 - z0, D = x1 - x0, h = top - 0.006;
  const side = texMat(T.wood('#7a4a26', '#3c2110', 1831), 0.5), front = texMat(T.wood('#b87a42', '#7c4c26', 1832), 0.42), inner = mat('#5f3b22', 0.8), edge = mat('#a5683a', 0.6);
  g.add(box(D - 0.02, h, 0.018, side, cx + 0.01, 0, z1 - 0.009), box(D - 0.02, h, 0.018, side, cx + 0.01, 0, z0 + 0.009), box(0.008, h, L, inner, x1 - 0.005, 0, cz), box(D - 0.02, 0.018, L - 0.03, inner, cx + 0.01, 0.07, cz), box(0.016, 0.07, L - 0.03, side, x0 + 0.05, 0, cz), box(D, 0.02, L, inner, cx, h - 0.02, cz));
  const shelf = 0.45; g.add(box(D - 0.05, 0.018, L - 0.036, edge, cx + 0.02, shelf - 0.018, cz));
  // cloth over the top: lies in waves, hangs over the front, lower where there is no door to
  // tuck it behind and torn where that stretch ends
  const bay = 0.52, cloth = texMat(P.oilcheck(L + 0.03, D + 0.12), 0.42, two);
  const lie = (v) => 0.005 + n3(v * 3, 1, 4) * 0.002;
  g.add(surface((u, v) => {
    const z = z1 + 0.012 - u * (L + 0.024), flat = Math.min(1, v / 0.82), down = Math.max(0, v - 0.82) / 0.18, loose = THREE.MathUtils.smoothstep(u, bay - 0.03, bay + 0.03), torn = Math.max(0, 1 - Math.abs(u - bay) / 0.025), drop = (0.032 + n3(u * 9, 2, 1) * 0.006) * (1 - loose) + loose * (0.075 - 0.035 * Math.abs(u - 0.78) * 4) - torn * 0.026;
    return [x1 - 0.004 - flat * (D + 0.006) - down * 0.006 - Math.sin(u * 40) * 0.004 * down, top + lie(flat * 2 + u) + n3(u * 6, flat * 4, 3) * 0.0025 - down * drop - (down ? Math.sin(Math.min(1, down * 3) * 1.57) * 0.004 : 0), z];
  }, 96, 30, cloth));
  const lining = texMat(P.oilcheck(L, D, 0.6, 1833), 0.5, two);
  g.add(surface((u, v) => [x1 - 0.02 - Math.min(1, v / 0.92) * (D - 0.045), shelf + 0.003 - Math.max(0, v - 0.92) * 0.22, z1 - 0.02 - u * (L - 0.04)], 2, 12, lining));
  // doors: the one by the bath stands wide open, the other a hand's width ajar
  const w = L / 2 - 0.006, dh = h - 0.1, door = () => group(box(0.018, dh, w, front, 0, 0.085, 0));
  const far = group(at(door(), 0, 0, w / 2)); g.add(at(far, x0 - 0.004, 0, z0 + 0.004, -1.5));
  const near = group(at(door(), 0, 0, -w / 2)), hz = -w + 0.05, hy = dh - 0.14;
  const grip = mesh(new THREE.LatheGeometry([[0, 0], [0.006, 0.002], [0.0105, 0.02], [0.0115, 0.05], [0.009, 0.082], [0.0075, 0.09]].map(([a, b]) => new THREE.Vector2(a, b)), 18), mat('#d8993a', 0.35)), cap = cyl(0.0085, 0.0078, 0.03, chrome, 0, 0.088, 0, 18);
  near.add(group(at(grip, -0.036, hy, hz), at(cap, -0.036, hy + 0.088, hz), mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.03, 10), chrome, -0.022, hy + 0.1, hz, [0, 0, Math.PI / 2]), mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.03, 10), chrome, -0.022, hy + 0.012, hz, [0, 0, Math.PI / 2])));
  g.add(at(near, x0 - 0.004, 0, z1 - 0.004, 0.17));
  // brown wooden pull on the open one, seen past the corner of the top
  g.add(cable([[x0 - 0.36, 0.72, z0 + 0.03], [x0 - 0.36, 0.73, z0 + 0.07], [x0 - 0.36, 0.64, z0 + 0.075], [x0 - 0.36, 0.6, z0 + 0.03]], 0.009, side, 20));
  return g;
}

// u along the cupboard from the door end, d in from its front edge.
function onTop(c) {
  const g = new THREE.Group(), y = c.top + 0.009, put = (o, u, d, ry = 0, dy = 0) => { g.add(at(o, c.x0 + d, y + dy, c.z1 - u, ry)); return o; };
  const plum = mat('#7d2a9c', 0.38), teal = mat('#1f8fc8', 0.4);
  // by the door: shampoos, shaving foam, hair spray
  const tall = group(bottle(0.036, 0.215, black, { s: 0.7, q: 0.42, flat: 0.75 }), cyl(0.014, 0.014, 0.05, black, 0, 0.212, 0, 16)); put(tall, 0.07, 0.11); put(wrap(0.0365, 0.0365, 0.12, 'black', 0.02, 0, 2.6), 0.07, 0.11).scale.x = 0.76;
  put(group(wrap(0.0265, 0.0265, 0.15, 'grey', 0.004), cyl(0.026, 0.026, 0.15, mat('#4f5358', 0.3), 0, 0.003, 0, 24), cyl(0.022, 0.0255, 0.036, black, 0, 0.154, 0, 24)), 0.135, 0.07);
  put(group(wrap(0.0265, 0.0265, 0.16, 'navy', 0.004, 0.3), cyl(0.026, 0.026, 0.16, navy, 0, 0.003, 0, 24), cyl(0.021, 0.0255, 0.04, black, 0, 0.164, 0, 24)), 0.19, 0.12);
  const mint = mat('#566e62', 0.35); put(group(bottle(0.038, 0.2, mint, { s: 0.84, q: 0.7, flat: 0.8 }), cyl(0.03, 0.032, 0.045, glassMat('#7fae92', 0.75, 0.2), 0, 0.19, 0, 24)), 0.06, 0.22);
  put(group(bottle(0.036, 0.19, mint, { s: 0.84, q: 0.5 }), wrap(0.0368, 0.0368, 0.12, 'mint', 0.02), cyl(0.019, 0.019, 0.03, mat('#c5532c', 0.4), 0, 0.188, 0, 18)), 0.06, 0.32);
  // window cleaner by the wall, scourer in its white bottle standing in the roasting tin
  put(group(bottle(0.04, 0.19, glassMat('#1f6fd6', 0.78, 0.08), { s: 0.66, q: 0.33 }), bottle(0.036, 0.15, mat('#1a66cf', 0.2), { s: 0.9, q: 0.7 }), trigger(0.19, red, red, white)), 0.2, 0.4, -0.2);
  const tin = group(box(0.2, 0.004, 0.24, iron), ...[-1, 1].map((s) => box(0.2, 0.05, 0.005, iron, 0, 0, s * 0.122, [s * 0.18, 0, 0])), ...[-1, 1].map((s) => box(0.005, 0.05, 0.245, iron, s * 0.102, 0, 0, [0, 0, -s * 0.18])), at(heap(0.085, 0.02, 0.1, mat('#4c4638', 0.95), 1841, { detail: 3 }), 0, 0.014, 0)); put(tin, 0.4, 0.3, 0.06);
  put(group(rbox(0.062, 0.17, 0.105, 0.016, white), rbox(0.055, 0.07, 0.055, 0.014, white, 0, 0.15, 0.018, [0.32, 0, 0]), box(0.063, 0.05, 0.034, mat('#d6d32c', 0.4), 0, 0.05, 0.03), at(trigger(0.212, red, red, red), 0, 0, 0.034)), 0.35, 0.28, 0.25, 0.012);
  put(group(mesh(new THREE.CylinderGeometry(0.017, 0.019, 0.13, 16), mat('#c9642a', 0.5), 0, 0.045, 0, [Math.PI / 2, 0, 0.1]), box(0.02, 0.014, 0.16, mat('#8a5c38', 0.7), 0.02, 0.016, 0.02, [0, 0.25, 0]), box(0.006, 0.13, 0.008, chrome, -0.01, 0, -0.04, [0, 0, 0.12]), box(0.05, 0.006, 0.008, chrome, -0.02, 0.06, -0.04)), 0.27, 0.27, 0.5);
  put(group(mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.1, 10), black, 0, 0.006, 0, [Math.PI / 2, 0, 0]), mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.02, 10), navy, 0, 0.006, 0.058, [Math.PI / 2, 0, 0])), 0.245, 0.085, -0.9);
  // splinter of a mirror leant on the wall
  const shard = new THREE.Shape([[-0.05, 0], [0.055, 0.01], [0.075, 0.22], [0.01, 0.265], [-0.06, 0.15]].map(([a, b]) => new THREE.Vector2(a, b))); const glass = new THREE.Mesh(new THREE.ShapeGeometry(shard), mat('#dce9ec', 0.06, { metalness: 0.75, ...two })); glass.rotation.order = 'YXZ'; put(glass, 0.3, 0.44, -Math.PI / 2, 0.02).rotation.x = -0.16;
  // shampoo by the litre, half of it left
  const soap = mat('#0aa31e', 0.1, { emissive: '#06a018', emissiveIntensity: 0.3 }); put(group(bottle(0.0405, 0.245, clear, { s: 0.76, q: 0.42, flat: 0.8 }), at(bottle(0.0385, 0.128, soap, { s: 0.94, q: 0.9, flat: 0.8 }), 0, 0.003, 0), cyl(0.021, 0.027, 0.055, white, 0, 0.24, 0, 20)), 0.425, 0.12); put(wrap(0.0412, 0.0412, 0.036, 'shampoo', 0.135, 0.5, 1.8), 0.425, 0.12).scale.x = 0.81;
  // stain remover
  put(group(wrap(0.0525, 0.0525, 0.1, 'tub', 0.006, -0.5), cyl(0.052, 0.052, 0.108, plum, 0, 0, 0, 36), cyl(0.0545, 0.0545, 0.032, plum, 0, 0.106, 0, 36), cyl(0.05, 0.0545, 0.003, mat('#9a4cb8', 0.4), 0, 0.138, 0, 36)), 0.535, 0.085);
  // blue liquid in a spray bottle with a dark label
  put(group(bottle(0.0375, 0.195, clear, { s: 0.72, q: 0.38 }), bottle(0.035, 0.105, mat('#2a86c8', 0.15), { s: 0.94, q: 0.9 }), wrap(0.038, 0.038, 0.085, 'blue', 0.03, 0.1, 2.4), trigger(0.192, white, navy, navy)), 0.6, 0.2, 0.3);
  // four-pack of lavatory paper on its side, still in the wrapping, scourer leaning behind it
  const rolls = group(at(pack(0.1, 0.11, 0.2, 'pack'), 0, 0.006, 0), ...[-0.1, 0.1].map((z) => mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.012, 32), mat('#eef0ee', 0.5), 0, 0.06, z, [Math.PI / 2, 0, 0])), ...[-0.107, 0.107].map((z) => mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.002, 20), mat('#3c3a36', 0.9), 0, 0.06, z, [Math.PI / 2, 0, 0])), at(crumple(0.062, 0.068, 0.125, glassMat('#dff2f6', 0.3, 0.1), 1843, { detail: 4, faces: 26, rough: 0.05 }), 0, 0.064, 0)); put(rolls, 0.47, 0.37, 0.12, 0.03);
  const jug = group(cyl(0.043, 0.045, 0.21, mat('#edcf1c', 0.35), 0, 0, 0, 32), wrap(0.0455, 0.0455, 0.1, 'yellow', 0.02, 0.2, 2.4), cyl(0.02, 0.041, 0.035, mat('#edcf1c', 0.35), 0, 0.21, 0, 24), cyl(0.02, 0.02, 0.035, red, 0, 0.243, 0, 18)); put(jug, 0.6, 0.41, 0, 0.01).rotation.set(-0.26, 0, -0.06);
  // blue plastic tray, scrubbing brush, two green soap boxes with what is left in them
  put(group(box(0.13, 0.03, 0.2, mat('#2c5f86', 0.5))), 0.52, 0.2, 0.15);
  const bristles = bristle(0.13, 0.042); put(group(rbox(0.05, 0.026, 0.145, 0.011, mat('#b01a5c', 0.3)), bristles), 0.665, 0.19, 1.25);
  const lidless = glassMat('#25b53c', 0.72, 0.18), crust = [mat('#8b8272', 0.95), mat('#b9b878', 0.9), mat('#4a443a', 0.95), mat('#e0dcca', 0.9)];
  for (const [u, d, a, s] of [[0.69, 0.06, 0.3, 1], [0.775, 0.095, 0.5, 2]]) {
    const o = group(surface((p, q) => { const t = p * 6.283, k = q < 0.34 ? q / 0.34 : 1, h = q < 0.34 ? 0 : (q - 0.34) / 0.66, e = (v) => Math.sign(v) * Math.abs(v) ** 0.45; return [e(Math.cos(t)) * 0.036 * k * (0.86 + 0.14 * h), 0.001 + h * 0.03, e(Math.sin(t)) * 0.055 * k * (0.9 + 0.1 * h)]; }, 48, 9, lidless), box(0.062, 0.003, 0.094, crust[2], 0, 0.002, 0));
    o.add(at(crumple(0.022, 0.013, 0.018, crust[s === 1 ? 0 : 3], 1845 + s, { detail: 2 }), 0.004, 0.016, -0.022), at(crumple(0.021, 0.006, 0.02, crust[1], 1847 + s, { detail: 2 }), -0.002, 0.009, 0.024)); o.add(chips(46, 1850 + s, ['#1d1a14', '#2c2a20', '#5d6a3c'], (q) => [(q() - 0.5) * 0.055, 0.012 + q() * 0.018, (q() - 0.5) * 0.085], 0.0045)); put(o, u, d, a);
  }
  // white pail with a red rim, paint tin and torn paper in it
  const bucket = group(lathe([[0, 0], [0.084, 0], [0.088, 0.006], [0.103, 0.165], [0.106, 0.168], [0.106, 0.18]], white, 0, 0, 0, 44), wrap(0.1008, 0.0905, 0.12, 'pail', 0.03, 0.3), lathe([[0.104, 0.172], [0.112, 0.174], [0.113, 0.19], [0.105, 0.193], [0.099, 0.186], [0.098, 0.15], [0, 0.148]], red, 0, 0, 0, 44)), paper = mat('#dcd8cb', 0.9, two), r = rng(1849);
  const can = group(cyl(0.056, 0.056, 0.105, white, 0, 0, 0, 36), wrap(0.0565, 0.0565, 0.1, 'tin', 0.002, 0.25), mesh(new THREE.TorusGeometry(0.056, 0.003, 6, 36), chrome, 0, 0.105, 0, [Math.PI / 2, 0, 0])); bucket.add(at(can, -0.018, 0.15, 0.012));
  for (let i = 0; i < 22; i++) { const top = i < 11, a = r() * 6.283, q = top ? r() * 0.04 : 0.065 + r() * 0.03, t = r() * 6; bucket.add(at(surface((p, v) => [(p - 0.5) * 0.05, n3(p * 2 + i, v * 2, 1) * 0.02 + Math.abs(p - 0.5) * 0.03, (v - 0.5) * 0.045], 3, 3, paper), (top ? -0.018 : 0) + Math.cos(a) * q, (top ? 0.262 : 0.185) + r() * 0.03, (top ? 0.012 : 0) + Math.sin(a) * q, t).rotateX((r() - 0.5) * 1.6)); }
  put(bucket, 0.7, 0.35, 0);
  // pot of green paint with the brush left in it
  const pot = group(lathe([[0, 0], [0.056, 0], [0.06, 0.006], [0.07, 0.118], [0.077, 0.12], [0.078, 0.134], [0.07, 0.137], [0.066, 0.118]], milky, 0, 0, 0, 40), lathe([[0.053, 0.014], [0.064, 0.114]], mat('#3f9d6c', 0.6, two), 0, 0, 0, 40), cyl(0.055, 0.055, 0.003, mat('#2f6e4c', 0.5), 0, 0.014, 0, 30), mesh(new THREE.CylinderGeometry(0.008, 0.011, 0.2, 12), mat('#4a4238', 0.7), -0.032, 0.125, 0.018, [0.2, 0, 0.42])); put(pot, 0.795, 0.215);
  // mug behind the pot
  put(group(cyl(0.04, 0.036, 0.085, mat('#1f8a86', 0.3), 0, 0, 0, 30), cyl(0.036, 0.036, 0.002, mat('#4a3626', 0.9), 0, 0.085, 0, 24), cable([[-0.036, 0.068, 0], [-0.066, 0.064, 0], [-0.068, 0.03, 0], [-0.034, 0.02, 0]], 0.0055, mat('#1f8a86', 0.3), 20)), 0.79, 0.35, 0.5);
  // crumbs and brown paper pushed to the back
  for (const [u, d, s] of [[0.66, 0.27, 1], [0.58, 0.3, 2], [0.72, 0.24, 3]]) put(crumple(0.05, 0.018, 0.045, mat('#8d7a5e', 0.95), 1851 + s, { detail: 2 }), u, d, s, 0.006);
  return g;
}
// Bristles in rows, on the brush's upper side.
function bristle(l, w) { const g = new THREE.Group(), m = mat('#ecebe8', 0.7); for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) g.add(box(0.0085, 0.02, 0.009, m, (j / 3 - 0.5) * w * 0.8, 0.024, (i / 11 - 0.5) * l * 0.95, [0, i + j, 0])); return g; }

// On the shelf and below it, as seen through the open door and past the other.
function inside(c) {
  const g = new THREE.Group(), put = (o, u, d, y, ry = 0) => { g.add(at(o, c.x0 + d, y, c.z1 - u, ry)); return o; }, s = 0.455, b = 0.09;
  for (let i = 0; i < 3; i++) put(pack(0.11, 0.066, 0.115, 'bulbs'), 0.765 + (i % 2) * 0.006, 0.2, s + i * 0.067, 0.05 * (i - 1));
  const bar = mat('#b98756', 0.6), wrapr = glassMat('#efe2c8', 0.3, 0.12); for (const [u, d, k] of [[0.62, 0.17, 0], [0.62, 0.175, 1], [0.6, 0.2, 2], [0.66, 0.2, 2]]) put(group(rbox(0.05, 0.05, k < 2 ? 0.1 : 0.052, 0.012, bar), at(crumple(0.032, 0.03, k < 2 ? 0.062 : 0.034, wrapr, 1861 + k, { detail: 2 }), 0, 0.026, 0)), u, d, s + k * 0.052, 0.1 * k);
  for (let i = 0; i < 3; i++) put(pack(0.09, 0.028, 0.14, i ? 'wipes' : 'green'), 0.5, 0.17, s + i * 0.031, 0.25 - i * 0.12);
  put(pack(0.1, 0.03, 0.15, 'green'), 0.45, 0.28, s, 0.4);
  put(group(wrap(0.047, 0.039, 0.095, 'feather', 0.002), cyl(0.046, 0.0385, 0.096, mat('#e6dfcc', 0.5), 0, 0.001, 0, 32), cyl(0.05, 0.05, 0.012, mat('#3a4654', 0.5), 0, 0.096, 0, 32)), 0.33, 0.13, s);
  put(crumple(0.032, 0.026, 0.045, mat('#c9ab82', 0.85), 1865, { detail: 3, rough: 0.03 }), 0.235, 0.09, s + 0.022, 0.2); put(group(rbox(0.06, 0.035, 0.1, 0.006, mat('#dfcc3e', 0.9))), 0.17, 0.2, s, 0.3); put(group(cyl(0.026, 0.026, 0.08, clear, 0, 0, 0, 20), cyl(0.024, 0.024, 0.02, mat('#c8c23c', 0.3), 0, 0.002, 0, 20)), 0.12, 0.09, s);
  put(pack(0.08, 0.14, 0.11, 'lilac'), 0.75, 0.16, b, 0.2); put(pack(0.07, 0.1, 0.1, 'sea'), 0.64, 0.14, b, 0.35); put(crumple(0.1, 0.13, 0.1, mat('#1a1b1d', 0.3), 1867, { detail: 3 }), 0.7, 0.32, b + 0.07);
  put(group(bottle(0.037, 0.24, glassMat('#9fb59a', 0.6, 0.12)), wrap(0.0376, 0.0376, 0.09, 'green', 0.05, 0, 2)), 0.53, 0.12, b).rotation.x = 0.2; put(crumple(0.08, 0.09, 0.09, glassMat('#7fa6b8', 0.55, 0.1), 1868, { detail: 3 }), 0.42, 0.25, b + 0.05); put(group(box(0.14, 0.09, 0.1, mat('#1c1a18', 0.8))), 0.4, 0.12, b, 0.2);
  put(group(wrap(0.029, 0.029, 0.16, 'scour', 0.002), cyl(0.0285, 0.0285, 0.162, white, 0, 0, 0, 24), cyl(0.024, 0.028, 0.012, white, 0, 0.162, 0, 24)), 0.25, 0.11, b); put(group(lathe([[0, 0], [0.042, 0], [0.05, 0.09], [0.053, 0.095], [0.05, 0.1]], mat('#d8dad2', 0.5), 0, 0, 0, 30), cyl(0.037, 0.04, 0.07, mat('#4f7d72', 0.5), 0.008, 0.085, 0.006, 30)), 0.14, 0.12, b);
  return g;
}

// Foot of the bath: boards with sponges on them, a blue tub holding a bucket, the clear one
// beside it; hooks above with a towel and a black brush.
function corner(c, room, rim) {
  const g = new THREE.Group(), B = room.x1, N = room.z0, y = rim - 0.045, x = footOf(room), w = B - x;
  const plank = texMat(T.wood('#6c4c34', '#2e1d12', 1871, true), 0.75), blue = mat('#62b2d0', 0.42, two), cream = mat('#ddd6c4', 0.45, two);
  g.add(box(w - 0.01, 0.024, 0.3, plank, x + w / 2, y, N + 0.16), box(w - 0.01, 0.024, 0.33, plank, x + w / 2, y - 0.004, N + 0.49), box(0.03, y, 0.03, plank, B - 0.05, 0, N + 0.62), box(0.03, y, 0.03, plank, x + 0.03, 0, N + 0.62));
  // eight-cornered tub, one end out over the bath
  const ring = (a, k) => { const q = a * 8, i = Math.floor(q) % 8, f = q - Math.floor(q), P8 = [[1, 0.5], [0.72, 1], [-0.72, 1], [-1, 0.5], [-1, -0.5], [-0.72, -1], [0.72, -1], [1, -0.5]], [p, s] = [P8[i], P8[(i + 1) % 8]]; return [(p[0] + (s[0] - p[0]) * f) * 0.235 * k, (p[1] + (s[1] - p[1]) * f) * 0.165 * k]; };
  const shape = [[0, 0.002], [0.8, 0], [0.84, 0.01], [0.95, 0.14], [1.03, 0.145], [1.03, 0.16], [0.95, 0.16], [0.82, 0.014], [0, 0.012]];
  const tub = surface((u, v) => { const q = v * (shape.length - 1), i = Math.min(shape.length - 2, Math.floor(q)), f = q - i, k = shape[i][0] + (shape[i + 1][0] - shape[i][0]) * f, [a, b] = ring(1 - u, k); return [a, shape[i][1] + (shape[i + 1][1] - shape[i][1]) * f, b]; }, 64, (shape.length - 1) * 2, blue);
  const pail = group(lathe([[0, 0], [0.076, 0], [0.08, 0.006], [0.096, 0.172], [0.102, 0.174], [0.102, 0.185], [0.095, 0.186], [0.078, 0.012], [0, 0.01]], cream, 0, 0, 0, 40), cable(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * Math.PI; return [Math.cos(a) * 0.104, 0.178 + Math.sin(a) * 0.012, -Math.sin(a) * 0.11]; }), 0.0032, cream, 30)); pail.rotation.set(0.1, 0, 0.16); pail.scale.setScalar(1.22); pail.position.set(-0.045, 0.02, 0.012);
  g.add(at(group(tub, pail), B - 0.27, rim + 0.005, N + 0.19, 0.05));
  g.add(at(lathe([[0, 0], [0.066, 0], [0.07, 0.006], [0.08, 0.13], [0.086, 0.132], [0.086, 0.14], [0.079, 0.14], [0.068, 0.01], [0, 0.008]], milky, 0, 0, 0, 36), B - 0.1, y + 0.026, N + 0.5), at(crumple(0.04, 0.02, 0.04, mat('#3c62b0', 0.5), 1873, { detail: 2 }), B - 0.1, y + 0.045, N + 0.5));
  const green = mat('#4f8f76', 0.95), brick = mat('#b85636', 0.95); g.add(rbox(0.055, 0.03, 0.09, 0.008, green, x + 0.06, y + 0.022, N + 0.46, [0, 0.3, 0]), rbox(0.055, 0.02, 0.09, 0.006, brick, x + 0.06, y + 0.005, N + 0.463, [0, 0.3, 0]), rbox(0.09, 0.03, 0.06, 0.008, brick, x + 0.14, y + 0.02, N + 0.42, [0, 0.5, 0.05]), rbox(0.05, 0.022, 0.08, 0.006, white, x + 0.07, y + 0.02, N + 0.57, [0, -0.3, 0]), cyl(0.014, 0.014, 0.012, white, x + 0.03, y + 0.022, N + 0.58, 16));
  // hooks on the wall
  const hy = 1.74, a = N + 0.1, b = N + 0.5; g.add(box(0.008, 0.022, b - a, black, B - 0.008, hy, (a + b) / 2));
  for (let i = 0; i < 8; i++) { const z = a + 0.025 + i * 0.05; g.add(cable([[B - 0.012, hy + 0.02, z], [B - 0.035, hy + 0.01, z], [B - 0.04, hy + 0.03, z], [B - 0.034, hy + 0.045, z]], 0.0028, black, 12)); }
  const linen = texMat(P.teaTowel(), 0.95, two), hang = (z, half, l, dx, seed) => surface((u, v) => { const k = Math.min(1, v * 2.2) ** 0.7, wv = Math.sin(u * 15 + seed + v * 2); return [B - dx - 0.012 - (0.012 + 0.02 * k) * (1 + wv) * 0.7, hy + 0.02 - v * l * (1 - 0.22 * Math.abs(u - 0.5) * 2 * (seed % 2)), z + (u - 0.5) * 2 * half * (0.16 + 0.84 * k) + n3(v * 3, u, seed) * 0.02]; }, 30, 30, linen);
  g.add(hang(N + 0.2, 0.16, 0.92, 0.0, 3), hang(N + 0.27, 0.1, 0.66, 0.02, 4));
  g.add(cable([[B - 0.035, hy + 0.01, N + 0.41], [B - 0.03, hy - 0.16, N + 0.415], [B - 0.03, hy - 0.3, N + 0.41]], 0.008, black, 16), at(heap(0.04, 0.045, 0.045, mat('#0f1012', 1), 1875, { detail: 3, wrinkle: 0.4, freq: 5 }), B - 0.055, hy - 0.34, N + 0.41), cable([[B - 0.035, hy + 0.01, N + 0.46], [B - 0.03, hy - 0.2, N + 0.47]], 0.004, navy, 8));
  return g;
}
const footOf = (room) => room.x0 + room.bath + 0.005;

export function buildCupboard(room, rim) {
  print = texMat(P.labels(), 0.38);
  const c = cupboardOf(room);
  return weld(group(carcass(c), onTop(c), inside(c), corner(c, room, rim)));
}
