// Surfaces of the unused room: smoke-stained plaster, flowered curtains, glazed brick,
// lacquer, and the wrappers and prints that lie about in it.
import { rng, make, fill, speckle, blotches, grain, smallPrint } from './textures.js';

// 2.4 m x 2.5 m of peach distemper, streaked where damp has run down it.
export const plaster = () => make(1024, 1024, (g, w, h) => {
  const r = rng(1501);
  fill(g, '#d2b283', w, h);
  blotches(g, w, h, r, 30, '#e8cc9c', [70, 260], 0.36);
  blotches(g, w, h, r, 30, '#a07a48', [50, 220], 0.28);
  for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h * 0.5, l = 60 + r() * 420, k = g.createLinearGradient(0, y, 0, y + l); k.addColorStop(0, `rgba(84,58,30,${0.1 + r() * 0.26})`); k.addColorStop(1, 'rgba(84,58,30,0)'); g.fillStyle = k; g.fillRect(x, y, 2 + r() * 9, l); }
  g.strokeStyle = '#5a3f20'; for (let i = 0; i < 9; i++) { let x = r() * w, y = r() * h * 0.4; g.globalAlpha = 0.5; g.lineWidth = 1 + r() * 1.6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 16; k++) { x += (r() - 0.5) * 20; y += 8 + r() * 20; g.lineTo(x, y); } g.stroke(); }
  g.globalAlpha = 1;
  speckle(g, w, h, r, 900, ['#5f4526', '#f0dcb4'], [1, 5], 0.3);
  const k = g.createLinearGradient(0, 0, 0, h * 0.24); k.addColorStop(0, 'rgba(70,50,28,.44)'); k.addColorStop(1, 'rgba(70,50,28,0)'); g.fillStyle = k; g.fillRect(0, 0, w, h);
}, { repeat: true });

// Big flat flowers on yellowish cream: green leaves, pink blooms, brown-eyed yellow ones.
export const daisies = () => make(768, 768, (g, w, h) => {
  const r = rng(1503);
  fill(g, '#e6ddb0', w, h);
  const bloom = (x, y, s, n, petal, line, eye, a = r() * 6.3) => {
    for (const ox of [0, x > w / 2 ? -w : w]) for (const oy of [0, y > h / 2 ? -h : h]) {
      for (let k = 0; k < n; k++) { const q = a + (k / n) * 6.283; g.beginPath(); g.ellipse(x + ox + Math.cos(q) * s * 0.6, y + oy + Math.sin(q) * s * 0.6, s * 0.46, s * (n > 6 ? 0.2 : 0.34), q, 0, 7); g.fillStyle = petal; g.fill(); g.lineWidth = 3; g.strokeStyle = line; g.stroke(); }
      g.beginPath(); g.arc(x + ox, y + oy, s * 0.24, 0, 7); g.fillStyle = eye; g.fill();
    }
  };
  g.strokeStyle = '#5c6a34'; g.lineWidth = 4;
  for (let i = 0; i < 26; i++) { let x = r() * w, y = r() * h, a = r() * 6.3; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { a += (r() - 0.5) * 0.9; x += Math.cos(a) * 17; y += Math.sin(a) * 17; g.lineTo(x, y); } g.stroke(); }
  const kinds = [[72, 5, '#3c8a3e', '#1f4f28', '#d8d08a'], [64, 5, '#e08a86', '#a8403e', '#f0dca0'], [86, 9, '#e0a03a', '#4e2a14', '#4e2a14'], [58, 5, '#5a9a48', '#28582c', '#dfe0a0'], [50, 6, '#d4605c', '#7c2826', '#3c1c12']];
  for (let i = 0; i < 20; i++) { const [s, n, p, l, e] = kinds[i % 5]; bloom(((i % 4) + 0.3 + (((i / 4) | 0) % 2) * 0.5 + (r() - 0.5) * 0.3) * (w / 4), (((i / 4) | 0) + 0.5 + (r() - 0.5) * 0.3) * (h / 5), s * (0.85 + r() * 0.35), n, p, l, e); }
  blotches(g, w, h, r, 14, '#a88a50', [60, 200], 0.2);
}, { repeat: true });

// Net curtain: rows of dots up and down it, grey with dust. Alpha holds the pattern.
export const net = () => make(512, 512, (g, w, h) => {
  const r = rng(1505);
  g.fillStyle = 'rgba(206,202,210,.5)'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(236,234,240,.45)'; g.fillRect(x, 0, 26, h); for (let y = 8; y < h; y += 20) { g.fillStyle = 'rgba(250,249,252,.92)'; g.beginPath(); g.ellipse(x + 13, y, 8, 6, 0, 0, 7); g.fill(); } }
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(244,242,248,${0.15 + r() * 0.3})`; g.fillRect(r() * w, r() * h, 3, 3); }
}, { repeat: true });

// Running bond shared by the glazed brick face and its picture: [x, y, width] of each.
export const BRICK = { w: 0.215, h: 0.128 };
export function bond(w, h) {
  const rows = Math.round(h / BRICK.h), cols = Math.round(w / BRICK.w), a = w / cols, b = h / rows, out = [];
  for (let j = 0; j < rows; j++) for (let i = j % 2 ? -1 : 0; i < cols; i++) { const l = Math.max(0, (i + (j % 2) / 2) * a), q = Math.min(w, (i + 1 + (j % 2) / 2) * a); if (q - l > 0.02) out.push([l, j * b, q - l, b]); }
  return out;
}
// Each brick its own shade of orange and tan, soot and brown runs over all of them.
export const glazedBrick = (w, h, seed) => make(Math.round(w * 640), Math.round(h * 640), (g, W, H) => {
  const r = rng(seed), k = 640;
  fill(g, '#cf9a6c', W, H);
  for (const [x, y, bw, bh] of bond(w, h)) { g.fillStyle = ['#d8a278', '#d39a6c', '#dfae84', '#c98a5c', '#daa67c', '#cf9670'][(r() * 6) | 0]; g.fillRect(x * k, H - (y + bh) * k, bw * k + 1, bh * k + 1); }
  blotches(g, W, H, r, 18, '#9a6238', [30, 120], 0.22);
  for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H * 0.35, l = 20 + r() * 90; g.fillStyle = `rgba(66,38,18,${0.15 + r() * 0.35})`; g.fillRect(x, y, 3 + r() * 20, l * 0.3); g.fillRect(x + r() * 10, y, 2 + r() * 3, l); }
  speckle(g, W, H, r, 260, ['#5a3518', '#f0d2a0'], [1, 5], 0.4);
});

// Polished wardrobe door: brown lacquer giving back a little of the curtain and the crates.
export const lacquer = () => make(640, 1024, (g, w, h) => {
  const r = rng(1507);
  fill(g, '#6e4424', w, h);
  for (let x = 0; x < w; x += 4 + r() * 8) { g.globalAlpha = 0.1 + r() * 0.16; g.fillStyle = r() < 0.6 ? '#35190a' : '#7d4a26'; g.fillRect(x, 0, 2 + r() * 4, h); }
  g.globalAlpha = 1;
  const torn = (x, y, a, b, c, o) => { g.globalAlpha = o; g.fillStyle = c; g.beginPath(); g.moveTo(x, y); for (let q = 0; q <= a; q += 14) g.lineTo(x + q, y + (r() - 0.5) * 5); for (let q = a; q >= 0; q -= 14) g.lineTo(x + q, y + b + (r() - 0.5) * 12); g.fill(); };
  torn(w * 0.56, h * 0.06, w * 0.32, h * 0.19, '#8a5624', 0.3);
  for (let i = 0; i < 40; i++) { g.globalAlpha = 0.16; g.fillStyle = ['#c08a3a', '#6a4a1c', '#8a5a2a'][i % 3]; g.beginPath(); g.ellipse(w * (0.58 + r() * 0.28), h * (0.08 + r() * 0.16), 6 + r() * 16, 5 + r() * 12, r() * 3, 0, 7); g.fill(); }
  torn(w * 0.57, h * 0.255, w * 0.3, h * 0.04, '#b89a7c', 0.5);
  torn(w * 0.02, h * 0.53, w * 0.42, h * 0.014, '#c9b8a6', 0.5);
  g.globalAlpha = 1; g.fillStyle = 'rgba(20,8,3,.7)'; for (const x of [0.16, 0.5]) g.fillRect(w * x, 0, 3, h);
  blotches(g, w, h, r, 10, '#281208', [90, 260], 0.3);
});

export const wicker = (base, dark, seed) => make(256, 256, (g, w, h) => {
  const r = rng(seed), q = 16;
  fill(g, dark, w, h);
  for (let j = 0; j * 9 < h; j++) for (let i = -1; i * q * 2 < w; i++) { const v = 0.75 + r() * 0.25; g.globalAlpha = v; g.fillStyle = base; g.beginPath(); g.roundRect(i * q * 2 + (j % 2) * q + 1, j * 9 + 1, q * 2 - 3, 7, 3); g.fill(); }
  g.globalAlpha = 1;
}, { repeat: true });

// Purple wrapper of a bale of toilet paper.
export const purplePack = () => make(512, 384, (g, w, h) => {
  const r = rng(1511), k = g.createLinearGradient(0, 0, w, h);
  k.addColorStop(0, '#7a2f94'); k.addColorStop(0.55, '#5c1f78'); k.addColorStop(1, '#b06a8c');
  g.fillStyle = k; g.fillRect(0, 0, w, h);
  blotches(g, w, h, r, 10, '#d8a8c8', [30, 110], 0.5); blotches(g, w, h, r, 8, '#a8442c', [30, 90], 0.5);
  g.fillStyle = '#efe6f4'; g.font = 'italic 900 118px Georgia, serif'; g.textAlign = 'center'; g.fillText('Hok', w * 0.4, h * 0.52);
  smallPrint(g, w * 0.14, h * 0.66, w * 0.6, 4, 16, '#e4d4ee', r, 5);
  for (let i = 0; i < 26; i++) { g.globalAlpha = 0.25; g.fillStyle = '#ffffff'; g.fillRect(r() * w, r() * h, 2 + r() * 4, 20 + r() * 80); }
  g.globalAlpha = 1;
}, { repeat: true });

// Kitchen roll wrap, white with a blue wave; `end` is the roll seen from its end.
export const rollWrap = () => make(256, 256, (g, w, h) => {
  const r = rng(1513);
  fill(g, '#e9ebee', w, h);
  g.fillStyle = '#27409a'; g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(w * 0.3, 120, w * 0.6, -20, w, 70); g.lineTo(w, 150); g.bezierCurveTo(w * 0.6, 60, w * 0.3, 210, 0, 110); g.fill();
  g.fillStyle = '#6f8fd0'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(r() * w, h * 0.75 + r() * 50, 12, 7, r() * 3, 0, 7); g.fill(); }
}, { repeat: true });
export const rollEnd = () => make(128, 128, (g, w, h) => {
  const r = rng(1515);
  fill(g, '#e8e3da', w, h);
  g.strokeStyle = 'rgba(150,140,126,.55)'; for (let q = 20; q < 62; q += 4) { g.beginPath(); g.ellipse(w / 2, h / 2, q, q - 1, r(), 0, 7); g.stroke(); }
  g.fillStyle = '#a89478'; g.beginPath(); g.arc(w / 2, h / 2, 19, 0, 7); g.fill(); g.fillStyle = '#5a4a38'; g.beginPath(); g.arc(w / 2, h / 2, 15, 0, 7); g.fill();
});

// White quilt printed with little black prints and bars.
export const quilt = () => make(512, 512, (g, w, h) => {
  const r = rng(1517);
  fill(g, '#dcdad4', w, h);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
    const x = (i + 0.5 + (j % 2) / 2) * 64, y = (j + 0.5) * 64; g.fillStyle = '#26262a'; g.save(); g.translate(x % w, y); g.rotate((r() - 0.5) * 1.4);
    if ((i + j) % 3) { g.beginPath(); g.ellipse(0, 5, 9, 7, 0, 0, 7); g.fill(); for (const a of [-9, -3, 3, 9]) { g.beginPath(); g.arc(a, -7 + Math.abs(a) * 0.3, 3.2, 0, 7); g.fill(); } } else { g.fillRect(-18, -4, 36, 7); g.fillRect(-12, 6, 24, 3); }
    g.restore();
  }
  blotches(g, w, h, r, 12, '#8d877a', [50, 160], 0.25);
}, { repeat: true });

const check = (ground, lines, step) => make(256, 256, (g, w, h) => {
  fill(g, ground, w, h);
  for (const [c, o, t, a] of lines) { g.fillStyle = c; g.globalAlpha = a; for (let q = o; q < w; q += step) { g.fillRect(q, 0, t, h); g.fillRect(0, q, w, t); } }
  g.globalAlpha = 1;
}, { repeat: true });
export const foilCheck = () => check('#c9cbc8', [['#17181a', 0, 15, 0.8], ['#17181a', 24, 4, 0.8], ['#f6f6f2', 32, 5, 0.9]], 64);
export const darkCheck = () => check('#232338', [['#0d0d16', 0, 26, 0.7], ['#6a5a70', 34, 3, 0.7], ['#3a3a58', 44, 10, 0.5]], 64);
export const pinkCheck = () => check('#e0a294', [['#c0564e', 0, 8, 0.5], ['#f4dcd0', 10, 4, 0.8]], 18);

// Crocheted doily, holes and all.
export const doily = () => make(256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.translate(w / 2, h / 2); g.strokeStyle = g.fillStyle = '#e6dcc2';
  for (let k = 0; k < 6; k++) { g.save(); g.rotate((k / 6) * 6.283); g.lineWidth = 9; g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(34, -62, 0, -104); g.quadraticCurveTo(-34, -62, 0, -18); g.stroke(); g.beginPath(); g.ellipse(0, -60, 7, 26, 0, 0, 7); g.fill(); g.rotate(Math.PI / 6); g.beginPath(); g.arc(0, -96, 15, 0, 7); g.lineWidth = 7; g.stroke(); g.restore(); }
  g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill(); g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 112, 0, 7); g.stroke();
});

// Christmas carrier, gold with a red picture.
export const goldBag = () => make(256, 288, (g, w, h) => {
  const r = rng(1519);
  fill(g, '#a8702c', w, h); blotches(g, w, h, r, 14, '#dca850', [20, 90], 0.5);
  for (let i = 0; i < 40; i++) { g.fillStyle = '#f0d8a0'; const x = r() * w, y = r() * h; for (let k = 0; k < 3; k++) { g.save(); g.translate(x, y); g.rotate(k * 1.05); g.fillRect(-7, -1, 14, 2); g.restore(); } }
  g.fillStyle = '#e8dcc4'; g.fillRect(44, 70, 168, 150); g.fillStyle = '#b0241e'; g.fillRect(52, 78, 152, 134); blotches(g, w, h, r, 8, '#3a1210', [14, 40], 0.7);
  g.fillStyle = '#f0e8e0'; g.beginPath(); g.ellipse(116, 168, 46, 18, 0.2, 0, 7); g.fill(); g.fillStyle = '#d83a2c'; g.beginPath(); g.ellipse(140, 128, 22, 30, 0.3, 0, 7); g.fill();
});

// Print for the sides of boxes: a word and some lines on a plain colour.
export const boxPrint = (ground, ink, word, seed) => make(256, 160, (g, w, h) => {
  const r = rng(seed);
  fill(g, ground, w, h);
  g.fillStyle = ink; g.textAlign = 'center'; g.font = '700 44px Arial, sans-serif'; if (word) g.fillText(word, w / 2, 62, w - 30);
  smallPrint(g, 34, 92, w - 80, 4, 13, ink, r, 4);
  blotches(g, w, h, r, 5, '#4a3a2a', [30, 90], 0.14);
});

// Lattice of white lines on grey, as on the cloth under the cartons.
export const lattice = () => make(256, 256, (g, w, h) => {
  fill(g, '#8f9096', w, h); g.strokeStyle = '#dcdde0'; g.lineWidth = 9;
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.beginPath(); for (let k = 0; k <= 6; k++) g.lineTo(i * 64 + 32 + (j % 2) * 32 + Math.cos(k * 1.047) * 34, j * 64 + 32 + Math.sin(k * 1.047) * 34); g.stroke(); }
}, { repeat: true });

// Black cloth with a bold white ornament.
export const ornament = () => make(256, 256, (g, w, h) => {
  const r = rng(1521);
  fill(g, '#16171c', w, h); g.strokeStyle = g.fillStyle = '#d8d9dc'; g.lineWidth = 7;
  for (let i = 0; i < 9; i++) { const x = ((i % 3) + 0.5) * (w / 3), y = (((i / 3) | 0) + 0.5) * (h / 3); for (let k = 0; k < 8; k++) { g.save(); g.translate(x, y); g.rotate(k * 0.785); g.beginPath(); g.moveTo(6, 0); g.quadraticCurveTo(20, -14, 36, 0); g.quadraticCurveTo(20, 14, 6, 0); k % 2 ? g.stroke() : g.fill(); g.restore(); } }
  speckle(g, w, h, r, 300, ['#16171c'], [1, 4], 0.5);
}, { repeat: true });
