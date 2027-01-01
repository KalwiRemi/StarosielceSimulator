// Trees, yews, ivy, brushwood and grass.
import * as THREE from 'three';
import { rng } from '../room/textures.js';
import { n3 } from '../room/shapes.js';
import { cards } from './kit.js';

// Leafless tree. `lean` tips the trunk, `cut` prunes it to stubs, `droop` lets twigs hang.
// `onTwig` hears of every length of twig, for leaves to be put there.
export function tree(b, seed, x, z, { h = 7, girth = 0.15, lean = [0, 0], limbs = 8, from = 0.35, reach = 0.55, levels = 3, droop = 0, color = '#5b5046', cut = false, y = 0, lime = 0, onTwig } = {}) {
  const r = rng(seed), up = new THREE.Vector3(0, 1, 0), axis = new THREE.Vector3();
  const grow = (p, dir, len, rad, level) => {
    const n = [7, 4, 3, 2][level], d = dir.clone();
    p = p.clone();
    const line = [[...p, rad]];
    for (let i = 0; i < n; i++) {
      const q = p.clone().addScaledVector(d, len / n), taper = (k) => rad * (1 - (k / n) * (cut && !level ? 0.35 : 0.72));
      if (!level && lime) b.rod(p, q, taper(i), taper(i + 1), p.y < y + lime ? '#cfccc2' : color, 9);
      line.push([...q, taper(i + 1)]);
      if (level > 1) onTwig?.(q, d);
      if (level < levels && (level || (i + 1) / n > from)) {
        const kids = level ? 2 : Math.ceil(limbs / (n * (1 - from)));
        for (let k = 0; k < kids; k++) {
          axis.set(r() - 0.5, r() - 0.5, r() - 0.5).cross(d).normalize();
          const side = d.clone().applyAxisAngle(axis, 0.6 + r() * 0.6).addScaledVector(up, level ? 0.1 - droop : 0.25).normalize();
          grow(q, side, len * (level ? 0.5 : reach) * (0.6 + r() * 0.6) * (1 - (i / n) * 0.35), taper(i + 1) * (cut && !level ? 0.7 : 0.55), level + 1);
        }
      }
      d.add(new THREE.Vector3(r() - 0.5, r() - 0.4 - droop * level, r() - 0.5).multiplyScalar(level ? 0.5 : 0.22)).normalize();
      p = q;
    }
    if (level || !lime) b.tube(line, color, [9, 6, 3, 3][level]);
  };
  grow(new THREE.Vector3(x, y, z), new THREE.Vector3(lean[0], 1, lean[1]).normalize(), h, girth, 0);
}

// Clipped-looking but shaggy evergreen: sprays standing off a dark lump. Spots of leaf for
// cards(), and the lump itself.
export function yew(spots, seed, x, z, [rx, h, rz], { density = 125, y = 0 } = {}) {
  const r = rng(seed), n = Math.round(density * (rx + rz) * h), shape = (a, t) => (0.62 + 0.38 * Math.sin(Math.min(1, t * 1.7 + 0.16) * 1.57)) * (1 - Math.max(0, t - 0.55) ** 1.6 * 1.9) * (1 + n3(Math.cos(a) * 1.6 + seed, t * 4.5, Math.sin(a) * 1.6) * 0.3);
  for (let i = 0; i < n; i++) {
    const t = r() ** 0.85, a = r() * 6.28, k = shape(a, t) * (0.9 + r() * 0.2), v = r() * 0.5 + (t + n3(Math.cos(a) * 3, t * 7, Math.sin(a) * 3 + seed)) * 0.35;
    spots.push({ p: [x + Math.cos(a) * rx * k, y + 0.12 + t * h, z + Math.sin(a) * rz * k], n: [Math.cos(a), 0.15 + t * 0.9, Math.sin(a)], s: 0.26 + r() * 0.26, spin: (r() - 0.5) * 1.6, c: new THREE.Color().setHSL(0.245 - v * 0.05, 0.62, 0.065 + Math.max(0, v) * 0.13) });
  }
  const g = new THREE.SphereGeometry(1, 30, 24), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = (p.getY(i) + 1) / 2, a = Math.atan2(p.getZ(i), p.getX(i)), k = shape(a, t) * 0.88 * Math.min(1, Math.sqrt(Math.max(0, t * (1 - t))) * 5); p.setXYZ(i, x + Math.cos(a) * rx * k, y + t * h * 0.98, z + Math.sin(a) * rz * k); }
  g.computeVertexNormals();
  return g;
}

// Ivy on a trunk.
export function ivy(spots, seed, x, z, y0, y1, rad, n) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const a = r() * 6.28, y = y0 + r() * (y1 - y0), k = rad * (0.6 + r() * 0.7) * (0.8 + n3(a, y * 1.3, seed) * 0.5); spots.push({ p: [x + Math.cos(a) * k, y, z + Math.sin(a) * k], n: [Math.cos(a), 0.4, Math.sin(a)], s: 0.24 + r() * 0.2, c: new THREE.Color().setHSL(0.27, 0.4, 0.09 + r() * 0.13) }); }
}

// Tangle of brushwood: sticks lying every way in a low mound.
export function brush(b, seed, x, z, rx, h, rz, n, colors = ['#5a4a3c', '#6f5c49', '#40342b', '#87705a']) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, q = Math.sqrt(r()), px = x + Math.cos(a) * rx * q, pz = z + Math.sin(a) * rz * q, py = r() * h * (1 - q * q) + 0.03, l = 0.3 + r() * 0.7, t = r() * 6.28, s = (r() - 0.35) * 0.7, k = 0.004 + r() * 0.012;
    b.rod([px - Math.cos(t) * l, Math.max(0.01, py - s * l), pz - Math.sin(t) * l], [px + Math.cos(t) * l, Math.max(0.02, py + s * l), pz + Math.sin(t) * l], k, k * 0.5, colors[(r() * colors.length) | 0], 3);
  }
}

// Thin stems springing from the ground.
export function saplings(b, seed, [x0, x1, z0, z1], n, h, color = '#8d7a63') {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0), l = h * (0.5 + r() * 0.6), dx = (r() - 0.5) * 0.5 * l, dz = (r() - 0.5) * 0.5 * l;
    b.rod([x, 0, z], [x + dx * 0.4, l * 0.5, z + dz * 0.4], 0.011, 0.007, color, 3); b.rod([x + dx * 0.4, l * 0.5, z + dz * 0.4], [x + dx, l, z + dz], 0.007, 0.003, color, 3);
    for (let k = 0; k < 3; k++) { const t = 0.4 + r() * 0.5, a = r() * 6.28; b.rod([x + dx * t, l * t, z + dz * t], [x + dx * t + Math.cos(a) * 0.3, l * t + 0.25, z + dz * t + Math.sin(a) * 0.3], 0.005, 0.002, color, 3); }
  }
}

// Tufts of grass over a rectangle.
export function tufts(spots, seed, [x0, x1, z0, z1], n, size, hues) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const s = size * (0.5 + r() * 0.8), a = r() * 6.28; spots.push({ p: [x0 + r() * (x1 - x0), s * 0.42, z0 + r() * (z1 - z0)], n: [Math.cos(a), 0.05, Math.sin(a)], s, spin: 0, c: new THREE.Color(hues[(r() * hues.length) | 0]).multiplyScalar(0.7 + r() * 0.5) }); }
}
export const grass = (spots, material) => cards(spots, material, { fan: 1, tilt: 0, roll: 0, kind: 'turf' });

// Bark and twigs: too thin to keep the snow or rain off what is underneath.
export const bare = (b, material) => { const m = b.build(material); m.userData.thin = true; return m; };
