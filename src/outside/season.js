// What the time of year does to the plants. In the footage it is late autumn: most trees are
// bare, the vine has withered and the grass is half dry. Without a season they look like that.
import * as THREE from 'three';
import { rng } from '../room/textures.js';
import { ease } from '../weather.js';

const colors = (...list) => list.map((c) => new THREE.Color(c));
const LEAVES = { tree: colors('#466e2c', '#557f34', '#3d5f2e', '#628a3a'), fruit: colors('#3a6a30', '#2f5729', '#4c7c36', '#466b2c'), vine: colors('#4d7c33', '#5f8f3c', '#3d6a2c', '#6d9a44'), herb: colors('#4f8a34', '#3d7030', '#68a040', '#2f5c2c') };
const FRESH = colors('#8db548', '#a2c457', '#7da63e'), TURNED = colors('#f0c030', '#e29a26', '#cf7626', '#a8602e', '#f2d24a'), DEAD = colors('#8a7049', '#72593a', '#a5875a'), BLOSSOM = colors('#fff0dc', '#ffe2d2', '#fff6e2');
const STRAW = colors('#b3a26c', '#9c8f58', '#a89a66'), LUSH = colors('#4f8a2c', '#3f7526', '#6aa036', '#5d8f34');
const pick = (list, k) => list[Math.min(list.length - 1, Math.floor(k * list.length))];

// How large a leaf is on the day, 0 if it isn't there, and its colour put into `tint`. Its
// luck, a and b, says when it comes, turns and drops.
export function wear({ kind, c, added }, season, a, b, tint) {
  if (c) tint.set(c);
  if (!season) return added ? 0 : 1;
  if (!kind) return 1;
  const { day, turn, fresh } = season, spring = day < 200, shade = 0.75 + 0.6 * ((a * 7.3 + b * 3.1) % 1);
  if (kind === 'turf') {
    tint.copy(pick(STRAW, a)).lerp(pick(LUSH, b), Math.min(1, Math.max(0, season.green * 1.25 - 0.12 + (b - 0.5) * 0.5))).multiplyScalar(shade * 0.85);
    return season.tall * (0.8 + a * 0.4);
  }
  if (kind === 'litter') {
    if (a > season.litter) return 0;
    const gold = ease(day, 268, 285) * (1 - ease(day, 305, 335));
    if (!c) tint.copy(pick(DEAD, b)).multiplyScalar(shade * 0.8);
    tint.lerp(pick(TURNED, b), gold * 0.85);
    return 1;
  }
  const much = season[kind];
  if (spring ? much < 0.02 || (kind === 'herb' && a > much) : a > much) {
    // dead leaves stay on the vine until the spring storms have had them
    if (kind !== 'vine' || b < ease(day, 20, 110) * (spring ? 1 : 0) || (spring && much > 0.3)) return 0;
    if (!c || tint.g > tint.r) tint.copy(pick(DEAD, b)).multiplyScalar(shade * 0.7);
    return 1;
  }
  tint.copy(pick(LEAVES[kind], b)).lerp(pick(FRESH, a), fresh * 0.75);
  if (!spring && kind !== 'herb') tint.lerp(pick(TURNED, (a * 5.7) % 1), Math.min(1, Math.max(0, turn * 1.7 - b * 0.7)));
  tint.multiplyScalar(shade);
  if (kind === 'fruit' && b < season.bloom * 0.8) { tint.copy(pick(BLOSSOM, a)).multiplyScalar(0.8 + shade * 0.15); return 0.85; }
  return spring ? 0.3 + 0.7 * much : 1;
}

// Hears of the twigs of a tree that is bare in the footage, and hangs summer leaves on them.
export function crown(spots, seed, chance, size, kind = 'tree') {
  const r = rng(seed);
  return (q) => {
    if (r() > chance) return;
    spots.push({ added: true, kind, p: [q.x + (r() - 0.5) * size, q.y + (r() - 0.5) * size * 0.6, q.z + (r() - 0.5) * size], n: [r() - 0.5, 0.35 + r() * 0.5, r() - 0.5], s: size * (0.7 + r() * 0.6), spin: r() * 6.28 });
  };
}

// Leaves that come down under the trees, over a rectangle.
export function fallen(spots, seed, [x0, x1, z0, z1], n, size = 0.1) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) spots.push({ added: true, p: [x0 + r() * (x1 - x0), 0.025 + r() * 0.04, z0 + r() * (z1 - z0)], n: [(r() - 0.5) * 0.7, 1, (r() - 0.5) * 0.7], s: size * (0.6 + r() * 0.8), spin: r() * 6.28 });
}

// For painting: something grassy that is this colour in the footage, on the day.
export function sward(season) {
  if (!season) return (color) => color;
  const c = new THREE.Color(), straw = new THREE.Color('#978960'), lush = new THREE.Color('#56782f');
  return (color) => `#${c.set(color).lerp(straw, 0.55 * (1 - season.green)).lerp(lush, 0.7 * season.green).getHexString()}`;
}
