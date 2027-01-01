// Surfaces of the hall as the recordings show it with the lamp on: marbled wall boards,
// golden lino, oxblood and cream gloss paint that has seen a lot of hands.
import { rng, make, fill, speckle, blotches, grain } from './textures.js';

// 2.4 m x 2.5 m of glossy boards, pale grey clouded with blue, jointed every 1.2 m.
export const marble = () => make(1024, 1024, (g, w, h) => {
  const r = rng(1401);
  fill(g, '#d3dade', w, h);
  blotches(g, w, h, r, 40, '#e9eef1', [30, 130], 0.3);
  blotches(g, w, h, r, 40, '#b3bcc3', [24, 110], 0.2);
  // small torn clouds, no two alike
  for (let i = 0; i < 1100; i++) { const x = r() * w, y = r() * h, q = 4 + r() * 15; g.globalAlpha = 0.05 + r() * 0.09; g.fillStyle = r() < 0.5 ? '#9aa6b0' : '#f6f9fa'; g.beginPath(); for (let k = 0; k < 8; k++) g.lineTo(x + Math.cos(k * 0.785) * q * (0.4 + r() * 1.2), y + Math.sin(k * 0.785) * q * (0.4 + r() * 1.2)); g.fill(); }
  g.globalAlpha = 1;
  for (const x of [0, w / 2]) { g.fillStyle = 'rgba(70,74,78,.6)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 2, 0, 3, h); }
  // dust along the floor and under the ceiling
  for (const [a, b, o] of [[h, h * 0.86, 0.3], [0, h * 0.06, 0.12]]) { const k = g.createLinearGradient(0, a, 0, b); k.addColorStop(0, `rgba(88,74,52,${o})`); k.addColorStop(1, 'rgba(88,74,52,0)'); g.fillStyle = k; g.fillRect(0, 0, w, h); }
  speckle(g, w, h, r, 300, ['#6a6252', '#f4f6f6'], [1, 4], 0.3);
}, { repeat: true });

export const greyCeiling = () => make(512, 512, (g, w, h) => {
  const r = rng(1403);
  fill(g, '#b9b6b0', w, h);
  blotches(g, w, h, r, 20, '#cfccc6', [50, 180], 0.3);
  blotches(g, w, h, r, 16, '#a29f98', [50, 180], 0.2);
}, { repeat: true });

// 1.3 m of lino printed as parquet, mostly worn off.
export const goldLino = () => make(1024, 1024, (g, w, h) => {
  const r = rng(1405), b = w / 16;
  fill(g, '#94703a', w, h);
  // herringbone: blocks of four by one laid in steps
  for (let j = -6; j < 22; j++) for (let i = -6; i < 8; i++) for (const s of [0, 1]) {
    const x = (i * 4 + (j % 4)) * b, y = j * b, v = (r() - 0.5) * 44;
    g.fillStyle = `rgb(${152 + v},${116 + v},${62 + v * 0.8})`; g.globalAlpha = 0.75;
    g.save(); g.translate(w / 2, h / 2); g.rotate(Math.PI / 4); g.translate(-w / 2, -h / 2);
    s ? g.fillRect(x + 1, y + 1, b * 4 - 2, b - 2) : g.fillRect(x + b * 4 + 1, y - b * 3 + 1, b - 2, b * 4 - 2);
    g.restore();
  }
  g.globalAlpha = 1;
  blotches(g, w, h, r, 24, '#bb9450', [40, 170], 0.2);
  blotches(g, w, h, r, 34, '#5c4218', [30, 150], 0.22);
  speckle(g, w, h, r, 2600, ['#4a3514', '#dcbd72'], [1, 5], 0.2);
}, { repeat: true });

// Gloss paint with scratches across it and chips down to the undercoat.
export const gloss = (base, dark, chip, seed, wear = 1) => make(512, 1024, (g, w, h) => {
  const r = rng(seed);
  fill(g, base, w, h);
  blotches(g, w, h, r, 16, dark, [70, 260], 0.3);
  grain(g, w, h, r, 40, dark, 0.14);
  g.fillStyle = chip;
  for (let i = 0; i < 46 * wear; i++) { g.globalAlpha = 0.25 + r() * 0.5; g.fillRect(r() * w, h * (0.25 + r() * 0.5), 6 + r() * 70, 1 + r() * 1.5); }
  for (let i = 0; i < 26 * wear; i++) { g.globalAlpha = 0.7; g.beginPath(); const x = r() * w, y = r() * h, q = 2 + r() * 6; for (let k = 0; k < 6; k++) g.lineTo(x + Math.cos(k * 1.05) * q * (0.5 + r()), y + Math.sin(k * 1.05) * q * (0.4 + r())); g.fill(); }
  g.globalAlpha = 1;
}, { repeat: true });

// Edge of a door where the hand goes: paint flaked off in layers, brown at handle height.
export const wornEdge = (base, seed, bare = 1) => make(128, 1024, (g, w, h) => {
  const r = rng(seed), q = h * 0.47;
  fill(g, base, w, h);
  grain(g, w, h, r, 30, '#8d7c58', 0.2);
  const near = (n, c, spread, size, a) => { g.fillStyle = c; for (let i = 0; i < n * bare; i++) { const y = q + (r() + r() + r() - 1.5) * spread, x = r() ** 1.6 * w, s = size * (0.3 + r()); g.globalAlpha = a * (0.5 + r() * 0.5); g.beginPath(); for (let k = 0; k < 7; k++) g.lineTo(x + Math.cos(k * 0.9) * s * (0.4 + r() * 0.7), y + Math.sin(k * 0.9) * s * (0.6 + r() * 1.3)); g.fill(); } };
  near(120, '#5a4020', 420, 15, 0.5); near(90, '#3a2814', 260, 12, 0.6); near(110, '#f2ead2', 420, 8, 0.8); near(50, '#8a6a3c', 480, 12, 0.5);
  g.globalAlpha = 1;
}, { repeat: true });
