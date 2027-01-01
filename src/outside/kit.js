// Geometry kit for the yard: the hundreds of planks, twigs and rails out there are merged
// into one mesh per material, and leaves and grass are instanced cards.
import * as THREE from 'three';
import { rng } from '../room/textures.js';
import { wear } from './season.js';

const UP = new THREE.Vector3(0, 1, 0), EAST = new THREE.Vector3(1, 0, 0);
const vec = (p) => (p.isVector3 ? p.clone() : new THREE.Vector3(...p));

export class Batch {
  constructor() {
    Object.assign(this, { pos: [], nor: [], uv: [], col: [], idx: [], tint: new THREE.Color(), m: new THREE.Matrix4(), v: new THREE.Vector3() });
  }

  // Everything added inside `fn` is placed by this position, turn and scale.
  place([x, y, z], [rx, ry, rz], fn, s = 1) {
    const old = this.m.clone();
    this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(s, s, s)));
    fn(this);
    this.m.copy(old);
    return this;
  }

  vertex(p, n, u, v) {
    const { m, tint } = this;
    this.v.copy(p).applyMatrix4(m); this.pos.push(this.v.x, this.v.y, this.v.z);
    this.v.copy(n).transformDirection(m); this.nor.push(this.v.x, this.v.y, this.v.z);
    this.uv.push(u, v); this.col.push(tint.r, tint.g, tint.b);
  }

  face(a, b, c, d, n, w, h) {
    const i = this.pos.length / 3;
    this.vertex(a, n, 0, 0); this.vertex(b, n, w, 0); this.vertex(c, n, w, h); this.vertex(d, n, 0, h);
    this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }

  // Squared timber from a to b: w wide, measured level, and t thick. Grain runs along it.
  bar(a, b, w, t, color, roll = 0) {
    this.tint.set(color);
    a = vec(a); b = vec(b);
    const d = b.clone().sub(a), len = d.length(); d.divideScalar(len);
    const s = new THREE.Vector3().crossVectors(d, Math.abs(d.y) > 0.999 ? EAST : UP).normalize().applyAxisAngle(d, roll), n = new THREE.Vector3().crossVectors(s, d);
    const c = (e, i, j) => e.clone().addScaledVector(s, (i * w) / 2).addScaledVector(n, (j * t) / 2);
    const side = (i0, j0, i1, j1, q, k) => this.face(c(a, i0, j0), c(a, i1, j1), c(b, i1, j1), c(b, i0, j0), q, k, len);
    side(-1, 1, 1, 1, n, w); side(1, -1, -1, -1, n.clone().negate(), w); side(1, 1, 1, -1, s, t); side(-1, -1, -1, 1, s.clone().negate(), t);
    this.face(c(b, -1, 1), c(b, 1, 1), c(b, 1, -1), c(b, -1, -1), d, w, t);
    this.face(c(a, -1, -1), c(a, 1, -1), c(a, 1, 1), c(a, -1, 1), d.clone().negate(), w, t);
    return this;
  }

  // Upright box standing on y.
  box(w, h, d, color, x, y, z) { return this.bar([x, y, z], [x, y + h, z], d, w, color, Math.PI); }

  // Round pole from a to b.
  rod(a, b, r0, r1, color, sides = 6) {
    this.tint.set(color);
    a = vec(a); b = vec(b);
    const d = b.clone().sub(a), len = d.length(); d.divideScalar(len);
    const s = new THREE.Vector3().crossVectors(d, Math.abs(d.y) > 0.99 ? EAST : UP).normalize(), t = new THREE.Vector3().crossVectors(d, s), i = this.pos.length / 3, n = new THREE.Vector3();
    for (let k = 0; k <= sides; k++) {
      const q = (k / sides) * Math.PI * 2;
      n.copy(s).multiplyScalar(Math.cos(q)).addScaledVector(t, Math.sin(q));
      this.vertex(a.clone().addScaledVector(n, r0), n, (k / sides) * r0 * 6, 0);
      this.vertex(b.clone().addScaledVector(n, r1), n, (k / sides) * r0 * 6, len);
    }
    for (let k = 0; k < sides; k++) { const j = i + k * 2; this.idx.push(j, j + 2, j + 3, j, j + 3, j + 1); }
    return this;
  }

  // Poles through a run of points.
  path(points, r, color, sides = 6) {
    for (let i = 1; i < points.length; i++) this.rod(points[i - 1], points[i], r, r, color, sides);
    return this;
  }

  // Trunk or limb through points of [x, y, z, radius], its rings shared so that it bends
  // without a gap.
  tube(points, color, sides = 10) {
    this.tint.set(color);
    const p = points.map((q) => new THREE.Vector3(...q)), i0 = this.pos.length / 3, s = new THREE.Vector3(1, 0, 0), t = new THREE.Vector3(), n = new THREE.Vector3(), d = new THREE.Vector3();
    let along = 0;
    p.forEach((c, i) => {
      d.copy(p[Math.min(i + 1, p.length - 1)]).sub(p[Math.max(i - 1, 0)]).normalize();
      if (Math.abs(s.dot(d)) > 0.95) s.set(0, 0, 1);
      s.addScaledVector(d, -s.dot(d)).normalize(); t.crossVectors(d, s);
      if (i) along += c.distanceTo(p[i - 1]);
      for (let k = 0; k <= sides; k++) { const q = (k / sides) * Math.PI * 2; n.copy(s).multiplyScalar(Math.cos(q)).addScaledVector(t, Math.sin(q)); this.vertex(n.clone().multiplyScalar(points[i][3]).add(c), n, (k / sides) * points[0][3] * 6, along); }
    });
    const w = sides + 1;
    for (let i = 1; i < p.length; i++) for (let k = 0; k < sides; k++) { const a = i0 + (i - 1) * w + k, b = a + w; this.idx.push(a, a + 1, b + 1, a, b + 1, b); }
    return this;
  }

  build(material) {
    const g = new THREE.BufferGeometry();
    for (const [k, a, n] of [['position', this.pos, 3], ['normal', this.nor, 3], ['uv', this.uv, 2], ['color', this.col, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
    g.setIndex(this.idx);
    material.vertexColors = true;
    return new THREE.Mesh(g, material);
  }
}

// Leafy cards at `spots` of { p, n, s, c }: position, the way they face, size and colour.
// What `kind` of leaf they are says how they look on a day of the year: see season.js.
// They are lit as if each lay flat on the bush, or the light would flicker from leaf to leaf.
export function cards(spots, material, { fan = 4, tilt = 0.7, seed = 1, roll: turn = 6.28, kind } = {}) {
  const r = rng(seed), quads = new THREE.BufferGeometry(), pos = [], nor = [], uv = [], idx = [], v = new THREE.Vector3(), e = new THREE.Euler();
  for (let i = 0; i < fan; i++) {
    e.set((r() - 0.5) * tilt * 2, (r() - 0.5) * tilt * 2, r() * turn);
    const o = [(r() - 0.5) * 0.5, (r() - 0.5) * 0.5, r() * 0.3];
    for (const [x, y] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) { v.set(x, y, 0).applyEuler(e); pos.push(v.x + o[0], v.y + o[1], v.z + o[2]); nor.push(0, 0, 1); uv.push(x + 0.5, y + 0.5); }
    idx.push(...[0, 1, 2, 0, 2, 3].map((k) => k + i * 4));
  }
  quads.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  quads.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  quads.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  quads.setIndex(idx);
  const im = new THREE.InstancedMesh(quads, material, spots.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), z = new THREE.Vector3(0, 0, 1), roll = new THREE.Quaternion(), c = new THREE.Color(), luck = rng(seed + 7000), at = new THREE.Vector3(), big = new THREE.Vector3();
  const leaves = spots.map((spot) => {
    const { n, spin = r() * 6.28 } = spot;
    return { spot: { kind, ...spot }, turned: q.setFromUnitVectors(z, v.set(...n).normalize()).multiply(roll.setFromAxisAngle(z, spin)).clone(), a: luck(), b: luck() };
  });
  im.userData.thin = true;
  im.userData.dress = (season) => {
    let i = 0;
    for (const { spot, turned, a, b } of leaves) {
      const size = wear(spot, season, a, b, c), { p } = spot;
      if (!size) continue;
      im.setMatrixAt(i, m.compose(at.set(p[0], spot.kind === 'turf' ? p[1] * size : p[1], p[2]), turned, big.setScalar(spot.s * size)));
      im.setColorAt(i++, c);
    }
    im.count = i;
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.boundingSphere = null;
  };
  im.setColorAt(0, c);
  return im;
}
