// Door leaves, and doors that swing open as the camera comes near and fall shut behind it.
import * as THREE from 'three';
import { smudge } from './textures.js';
import { box, rbox, cable, mesh, mat, group } from './shapes.js';

// Panelled leaf hinged at x = 0 and reaching along +x, handles on both faces. With one
// face it is only half as thick, so that each room can have its own side of a door.
export function doorLeaf(oak, panels, grooveTint, lipTint, { metal = '#3a2219', plate = false, grime = 0, faces = [-1, 1] } = {}) {
  const g = new THREE.Group(), w = 0.86, h = 2.06;
  const groove = mat(grooveTint, 0.7), lip = mat(lipTint, 0.4), bronze = mat(metal, 0.35, { metalness: 0.4 });
  const thick = faces.length * 0.02;
  g.add(rbox(w, h, thick, 0.004, oak, w / 2, 0.02, faces.length > 1 ? 0 : faces[0] * 0.01));
  const panel = (y0, y1, z) => {
    const x0 = 0.15, x1 = w - 0.15, m = (x0 + x1) / 2;
    for (const [bw, bh, bx, by] of [[x1 - x0, 0.014, m, y0], [x1 - x0, 0.014, m, y1], [0.014, y1 - y0, x0, y0], [0.014, y1 - y0, x1, y0]]) g.add(box(bw, bh, 0.004, groove, bx, by, z), box(bh < bw ? bw : 0.005, bh < bw ? 0.005 : bh, 0.007, lip, bh < bw ? bx : bx + 0.01, bh < bw ? by - 0.006 : by, z));
  };
  for (const s of faces) for (const [y0, y1] of panels) panel(y0, y1, s * 0.02);
  // years of hands around the handles
  for (const s of grime ? faces : []) {
    const m = mesh(new THREE.PlaneGeometry(0.17, 0.62), new THREE.MeshStandardMaterial({ map: smudge(), color: '#120906', transparent: true, opacity: grime, roughness: 0.9, depthWrite: false }), w - 0.09, 0.86, s * 0.0225, [0, s < 0 ? Math.PI : 0, 0]);
    m.userData.noShadow = true; g.add(m);
  }
  for (const s of faces) g.add(plate ? rbox(0.036, 0.23, 0.008, 0.003, bronze, w - 0.065, 0.93, s * 0.024) : mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.014, 20), bronze, w - 0.065, 1.08, s * 0.026, [Math.PI / 2, 0, 0]), cable([[w - 0.065, 1.08, s * 0.03], [w - 0.065, 1.08, s * 0.065], [w - 0.09, 1.078, s * 0.072], [w - 0.185, 1.068, s * 0.07]], 0.009, bronze, 24));
  return g;
}

// Lining, threshold and casing boards of a doorway. `along` is the axis the wall runs
// on, a0..a1 the opening on it, c0..c1 the wall's thickness, faces which sides get casing.
export function doorway(along, [a0, a1], [c0, c1], h, wood, { sill = 0.02, sillWood = wood, faces = [1, 1], trim = 0.08 } = {}) {
  const b = (m, la, hh, lc, a, y, c) => (along === 'x' ? box(la, hh, lc, m, a, y, c) : box(lc, hh, la, m, c, y, a));
  const mid = (a0 + a1) / 2, w = a1 - a0, c = (c0 + c1) / 2, d = c1 - c0;
  const g = group(b(wood, 0.02, h, d, a0 + 0.01, 0, c), b(wood, 0.02, h, d, a1 - 0.01, 0, c), b(wood, w, 0.02, d, mid, h - 0.02, c), b(sillWood, w, sill, d + 0.03, mid, 0, c));
  [c0 - 0.01, c1 + 0.01].forEach((f, i) => {
    if (!faces[i]) return;
    for (const a of [a0 - trim / 2 + 0.01, a1 + trim / 2 - 0.01]) g.add(b(wood, trim, h + trim - 0.01, 0.022, a, 0, f));
    g.add(b(wood, w - 0.02, trim, 0.022, mid, h - 0.01, f));
  });
  return g;
}

// Only seen by the shadow maps: overlaps the frame so that no light slips round a shut leaf.
const veil = () => box(0.98, 2.2, 0.02, new THREE.MeshStandardMaterial({ colorWrite: false, depthWrite: false }), 0.43, -0.02, 0);

const NEAR = 1.6, FAR = 2.2, SECONDS = 0.75;

export class SwingDoor {
  // Hinge at x, z; closed the leaf points along `yaw`, open it has turned by `swing`.
  // `lights` names the lamps whose shadows the leaf falls in; `far` is the side facing the
  // next room, if that is separate, and hangs from its own pivot. `near` is how close the
  // camera has to come for it to open, `leave` how far it has to go for it to shut.
  constructor(leaf, { x, y = 0, z, yaw, swing, lights, far, near = NEAR, leave = FAR }) {
    Object.assign(this, { yaw, swing, lights, near, leave, w: 0.86, h: 2.1 + y, t: 0, wanted: 0 });
    this.pivot = group(leaf, veil());
    this.pivot.position.set(x, y, z);
    if (far) this.back(far);
    this.centre = [x + (Math.cos(yaw) * this.w) / 2, z - (Math.sin(yaw) * this.w) / 2];
    this.turn();
  }

  // Put on the side that faces the next room.
  back(leaf) {
    this.farPivot = group(leaf);
    this.farPivot.position.copy(this.pivot.position);
    return this.farPivot;
  }

  turn() {
    const { t } = this;
    this.pivot.rotation.y = this.yaw + this.swing * t * t * (3 - 2 * t);
    this.farPivot?.rotation.copy(this.pivot.rotation);
  }

  // Moves towards open or shut depending on how near p is; says whether the leaf moved.
  // One that is `held` stays shut if it is.
  update(p, dt, held = false) {
    const d = Math.hypot(p.x - this.centre[0], p.z - this.centre[1]);
    if (d < this.near) this.wanted = 1;
    else if (d > this.leave) this.wanted = 0;
    if (this.t === this.wanted || (held && !this.t)) return false;
    const step = dt / SECONDS;
    this.t = THREE.MathUtils.clamp(this.t + (this.wanted ? step : -step), 0, 1);
    this.turn();
    return true;
  }

  // Is p within r of the leaf where it stands now?
  hit(p, r) {
    const { x, z } = this.pivot.position, a = this.pivot.rotation.y, dx = p.x - x, dz = p.z - z;
    const along = dx * Math.cos(a) - dz * Math.sin(a), off = dx * Math.sin(a) + dz * Math.cos(a);
    return along > -r && along < this.w + r && Math.abs(off) < 0.03 + r && p.y < this.h + r;
  }
}
