// Surfaces of the gabinet: its two wallpapers, painted boards, veneer, and the maps,
// posters, calendars and packets that are stuck up and stacked in it.
import { rng, make, fill, speckle, blotches, grain, smallPrint } from './textures.js';

const flower = (g, x, y, s, petal, r) => {
  const a = r() * 6.3, n = 5 + ((r() * 2) | 0);
  g.fillStyle = petal;
  for (let k = 0; k < n; k++) { const q = a + (k / n) * 6.283; g.beginPath(); g.ellipse(x + Math.cos(q) * s * 0.58, y + Math.sin(q) * s * 0.58, s * 0.42, s * 0.25, q, 0, 7); g.fill(); }
};

// 2.4 m x 2.5 m of old paper: sprays of pale flowers on a woven ground.
export const flowerWall = (base, petal, dark, seed, strength = 0.4) => make(1024, 1024, (g, w, h) => {
  const r = rng(seed);
  fill(g, base, w, h);
  blotches(g, w, h, r, 26, petal, [80, 260], 0.13);
  blotches(g, w, h, r, 34, dark, [60, 260], 0.3);
  g.globalAlpha = 0.13; g.fillStyle = dark;
  for (let y = 0; y < h; y += 7) for (let x = (y % 14) ? 5 : 0; x < w; x += 10) g.fillRect(x, y, 6, 2);
  for (let i = 0; i < 30; i++) {
    const x = ((i % 5) + 0.3 + (((i / 5) | 0) % 2) * 0.5 + r() * 0.3) * (w / 5), y = (((i / 5) | 0) + 0.3 + r() * 0.4) * (h / 6);
    for (const [dx, dy, s] of [[0, 0, 25], [40, 26, 20], [-26, 40, 17], [22, -36, 14]]) { g.globalAlpha = strength * (0.5 + r() * 0.5); for (const o of x > w - 80 ? [0, -w] : [0]) flower(g, x + dx + o, y + dy, s, petal, r); }
  }
  g.globalAlpha = 1;
  // seams of the rolls, runs of damp, years of smoke towards the ceiling and the floor
  for (let x = 130; x < w; x += 226) { g.fillStyle = 'rgba(30,14,6,.34)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(255,220,180,.1)'; g.fillRect(x + 2, 0, 3, h); }
  grain(g, w, h, r, 70, dark, 0.3);
  for (const [a, b, o] of [[0, h * 0.2, 0.3], [h, h * 0.62, 0.42]]) { const k = g.createLinearGradient(0, a, 0, b); k.addColorStop(0, `rgba(26,12,6,${o})`); k.addColorStop(1, 'rgba(26,12,6,0)'); g.fillStyle = k; g.fillRect(0, 0, w, h); }
  speckle(g, w, h, r, 2600, [dark, petal], [1, 3], 0.16);
}, { repeat: true });

// Floorboards under worn red-brown paint; 1.2 m square.
export const paintedBoards = () => make(1024, 1024, (g, w, h) => {
  const r = rng(1101), n = 8, pw = w / n;
  for (let i = 0; i < n; i++) { const v = r() * 16; g.fillStyle = `rgb(${128 + v},${66 + v * 0.7},${36 + v * 0.5})`; g.fillRect(i * pw, 0, pw, h); }
  blotches(g, w, h, r, 30, '#b87a4a', [40, 170], 0.32);
  blotches(g, w, h, r, 34, '#3a1b0e', [40, 180], 0.36);
  grain(g, w, h, r, 220, '#45200f', 0.3);
  for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(20,8,3,.85)'; g.fillRect(i * pw - 2, 0, 4, h); g.fillStyle = 'rgba(210,150,110,.16)'; g.fillRect(i * pw + 2, 0, 3, h); }
  speckle(g, w, h, r, 1600, ['#d8b08a', '#1d0c06'], [1, 4], 0.22);
}, { repeat: true });

// Veneer with fine upright stripes, as on sixties furniture.
export const veneer = (base, dark, pale, seed) => make(512, 512, (g, w, h) => {
  const r = rng(seed);
  fill(g, base, w, h);
  for (let x = 0; x < w; x += 3 + r() * 5) { g.globalAlpha = 0.16 + r() * 0.3; g.fillStyle = r() < 0.62 ? dark : pale; g.fillRect(x, 0, 1 + r() * 2.4, h); }
  g.globalAlpha = 1;
  grain(g, w, h, r, 60, dark, 0.3);
  blotches(g, w, h, r, 9, dark, [70, 220], 0.18);
}, { repeat: true });

// ------------------------------------------------------------- on the walls

export const wallMap = (seed) => make(900, 640, (g, w, h) => {
  const r = rng(seed), walk = (n, step, turn) => { let x = r() * w, y = r() * h, a = r() * 6.3; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < n; k++) { a += (r() - 0.5) * turn; x += Math.cos(a) * step; y += Math.sin(a) * step; g.lineTo(x, y); } };
  fill(g, '#d3c6a0', w, h);
  // woods and lakes with ragged edges
  for (let i = 0; i < 46; i++) { const x = r() * w, y = r() * h, q = 14 + r() * 58; g.fillStyle = i % 9 ? ['#8dab7c', '#a3b88a', '#7f9f7e'][i % 3] : '#86a9ba'; g.globalAlpha = 0.75; g.beginPath(); for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.283, d = q * (0.5 + r() * 0.7); g.lineTo(x + Math.cos(a) * d * 1.3, y + Math.sin(a) * d); } g.fill(); }
  blotches(g, w, h, r, 12, '#9a7f56', [60, 200], 0.3);
  for (let i = 0; i < 60; i++) { g.strokeStyle = ['#b0543c', '#f0e6c4', '#6d8a9c', '#8a6f4a'][i % 4]; g.globalAlpha = 0.8; g.lineWidth = i < 12 ? 4.5 : 1.6; walk(16, 24, 0.9); g.stroke(); }
  for (let i = 0; i < 240; i++) { g.globalAlpha = 0.75; g.fillStyle = '#4a3a2b'; g.fillRect(r() * w, r() * h, 5 + r() * (i % 12 ? 14 : 52), i % 12 ? 2.4 : 7); }
  g.globalAlpha = 0.45; g.fillStyle = '#6a5235'; for (const q of [0.25, 0.5, 0.75]) g.fillRect(w * q, 0, 2.5, h); g.fillRect(0, h / 2, w, 2.5);
  g.globalAlpha = 1; g.strokeStyle = '#e0d3b0'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
});

// Sheets of small ads and cuttings, some of them yellow.
export const cuttings = (seed, paper, ink, yellow = 0) => make(512, 640, (g, w, h) => {
  const r = rng(seed), cols = 2 + ((r() * 2) | 0), rows = 5;
  fill(g, '#6b4a2e', w, h);
  for (let i = 0; i < cols * rows; i++) {
    const cw = w / cols, ch = h / rows, x = (i % cols) * cw, y = ((i / cols) | 0) * ch, gold = r() < yellow;
    g.save(); g.translate(x + cw / 2, y + ch / 2); g.rotate((r() - 0.5) * 0.06);
    g.fillStyle = gold ? '#c9962b' : paper; g.fillRect(-cw / 2 + 4, -ch / 2 + 4, cw - 8, ch - 8);
    g.fillStyle = gold ? '#231a10' : ink; g.fillRect(-cw / 2 + 14, -ch / 2 + 14, cw * (0.3 + r() * 0.4), 14);
    if (r() < 0.45) { g.fillStyle = ['#6d7f88', '#8e5b42', '#3a3d44', '#9a8f78'][(r() * 4) | 0]; g.fillRect(0, -ch / 2 + 36, cw / 2 - 16, ch * 0.5); }
    smallPrint(g, -cw / 2 + 14, -ch / 2 + 40, cw * 0.42, 9, 8, gold ? '#3a2c18' : ink, r, 2);
    g.restore();
  }
  blotches(g, w, h, r, 14, '#5a3c20', [40, 180], 0.4);
});

export const wallCalendar = (seed) => make(420, 640, (g, w, h) => {
  const r = rng(seed);
  fill(g, '#cdb293', w, h);
  g.fillStyle = '#7c2a22'; g.fillRect(0, 0, w, 60); g.fillStyle = '#d9b44a'; g.fillRect(30, 16, 180, 26); g.fillRect(260, 16, 120, 26);
  for (const y0 of [74, 366]) for (let m = 0; m < 6; m++) {
    const x = 16 + (m % 3) * 134, y = y0 + ((m / 3) | 0) * 142;
    g.fillStyle = m % 2 ? '#a04a3c' : '#8a5a48'; g.fillRect(x, y, 120, 13);
    for (let i = 0; i < 35; i++) { g.fillStyle = i % 7 === 6 ? '#b23a30' : '#6e5346'; g.fillRect(x + 4 + (i % 7) * 16, y + 24 + ((i / 7) | 0) * 20, 9, 9); }
  }
  blotches(g, w, 60, r, 8, '#3a1c14', [20, 80], 0.5); blotches(g, w, h, r, 8, '#8d6238', [60, 200], 0.4);
  g.fillStyle = 'rgba(90,40,30,.6)'; g.fillRect(0, 356, w, 4);
});

// Crowned white eagle on black, with lettering under it.
export const eagle = () => make(360, 640, (g, w, h) => {
  const r = rng(1121), white = '#dcd8d2', text = (t, size, y) => { g.font = `900 ${size}px "Arial Black", Arial, sans-serif`; g.textAlign = 'center'; g.fillText(t, w / 2, y); };
  fill(g, '#151416', w, h);
  g.fillStyle = '#c4727c'; g.fillRect(0, h * 0.42, w, h * 0.3); blotches(g, w, h, r, 16, '#151416', [30, 90], 0.9);
  g.fillStyle = white;
  for (const s of [-1, 1]) for (let k = 0; k < 8; k++) { const a = -1.15 + k * 0.3; g.save(); g.translate(w / 2 + s * 24, 232); g.scale(s, 1); g.rotate(a); g.beginPath(); g.ellipse(74, 0, 72 - k * 3.5, 13, 0, 0, 7); g.fill(); g.restore(); }
  g.beginPath(); g.ellipse(w / 2, 262, 42, 78, 0, 0, 7); g.fill();
  for (const a of [-0.5, -0.17, 0.17, 0.5]) { g.save(); g.translate(w / 2, 320); g.rotate(a); g.beginPath(); g.ellipse(0, 52, 13, 56, 0, 0, 7); g.fill(); g.restore(); }
  g.beginPath(); g.arc(w / 2 - 8, 168, 27, 0, 7); g.fill(); g.beginPath(); g.moveTo(w / 2 - 28, 156); g.lineTo(w / 2 - 62, 176); g.lineTo(w / 2 - 26, 184); g.fill();
  g.beginPath(); g.moveTo(w / 2 - 40, 142); for (const [x, y] of [[-50, 104], [-28, 124], [-8, 98], [12, 124], [34, 104], [24, 142]]) g.lineTo(w / 2 + x, y); g.fill();
  text('POLSKA', 72, 516); text('TO MY', 30, 560); text('POLACY', 42, 604);
  g.fillStyle = '#151416'; for (let i = 0; i < 26; i++) g.fillRect(w / 2 - 36 + r() * 72, 210 + r() * 110, 8, 3);
  g.strokeStyle = '#b8b2aa'; g.lineWidth = 7; g.strokeRect(5, 5, w - 10, h - 10);
  speckle(g, w, h, r, 260, ['#d8d2c8', '#5a4636'], [2, 9], 0.5);
});

// Football stickers, one over another.
export const scarves = () => make(360, 560, (g, w, h) => {
  const r = rng(1123);
  fill(g, '#e8e6e2', w, h);
  const rows = [['#5cb0cf', 62, '', ''], ['#16171b', 96, '1926', '#e8e6e2'], ['#e8e6e2', 54, 'ZAWSZE Z NAMI', '#2a2a30'], ['#16171b', 108, '', ''], ['#5cb0cf', 58, 'NIGDY NIE SAM', '#f2f2f0'], ['#dd94a8', 24, '', ''], ['#62b2d2', 158, 'DUMA I SŁAWA', '#f4f4f2']];
  let y = 0;
  for (const [c, q, t, ink] of rows) {
    g.fillStyle = c; g.fillRect(0, y, w, q);
    if (t) { g.fillStyle = ink; g.textAlign = 'center'; g.font = `900 ${q > 100 ? 46 : 32}px Arial, sans-serif`; g.fillText(t, w / 2, y + q / 2 + 12, w - 16); }
    else if (q > 60) for (let i = 0; i < 40; i++) { g.fillStyle = ['#e8e6e2', '#5cb0cf', '#3a3b42'][(r() * 3) | 0]; g.fillRect(r() * w, y + r() * q, 8 + r() * 30, 4 + r() * 12); }
    y += q;
  }
  blotches(g, w, h, r, 8, '#7a6a58', [40, 120], 0.25);
});

export const bluePoster = () => make(300, 520, (g, w, h) => {
  const r = rng(1125), k = g.createLinearGradient(0, 0, w, h);
  k.addColorStop(0, '#7fb2d8'); k.addColorStop(0.5, '#3a78b4'); k.addColorStop(1, '#28508a');
  g.fillStyle = k; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#1d3c68'; g.lineWidth = 3; for (let i = 0; i < 22; i++) { g.beginPath(); g.moveTo(w * 0.3, h * 0.1 + i * 17); g.lineTo(w * 0.95, h * 0.02 + i * 19); g.stroke(); }
  g.fillStyle = '#e0a4b4'; g.fillRect(0, h * 0.58, w, 34); g.fillRect(w * 0.1, h * 0.69, w * 0.6, 26);
  smallPrint(g, 20, h * 0.8, w * 0.8, 7, 12, '#e8eef4', r, 4);
  g.strokeStyle = '#dfe4ea'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
});

// What shows through the window: an overgrown north side, out of focus.
export const studyView = () => make(512, 512, (g, w, h) => {
  const r = rng(1127), k = g.createLinearGradient(0, 0, 0, h);
  k.addColorStop(0, '#f0f8ff'); k.addColorStop(0.55, '#a9cdf2'); k.addColorStop(1, '#6d9ccc');
  g.fillStyle = k; g.fillRect(0, 0, w, h);
  blotches(g, w, h, r, 24, '#7fa6c6', [40, 130], 0.5); blotches(g, w, h, r, 14, '#ffffff', [40, 120], 0.6);
  g.fillStyle = 'rgba(84,118,150,.35)'; for (let i = 0; i < 9; i++) g.fillRect(r() * w, 0, 5 + r() * 16, h);
  blotches(g, w, h * 0.4, r, 10, '#5b87ab', [30, 110], 0.5);
});

// ------------------------------------------------------------- cloth and paper

export const bigFlowers = () => make(512, 512, (g, w, h) => {
  const r = rng(1131);
  fill(g, '#b7a06b', w, h);
  blotches(g, w, h, r, 16, '#7fa9a4', [50, 130], 0.9); blotches(g, w, h, r, 10, '#d3b657', [40, 110], 0.7);
  for (let i = 0; i < 26; i++) {
    const x = r() * w, y = r() * h, s = 26 + r() * 30, c = ['#b4553a', '#d8c9a0', '#3f7f86', '#c98a34', '#d9a08a'][i % 5];
    for (const ox of [0, -w, w]) for (const oy of [0, -h, h]) { if (x + ox < -60 || x + ox > w + 60 || y + oy < -60 || y + oy > h + 60) continue; const q = rng(i); flower(g, x + ox, y + oy, s, c, q); g.fillStyle = '#6b3a22'; g.beginPath(); g.arc(x + ox, y + oy, s * 0.16, 0, 7); g.fill(); }
  }
  blotches(g, w, h, r, 12, '#4a3a26', [40, 130], 0.28);
}, { repeat: true });

export const plaid = () => make(128, 128, (g, w, h) => {
  fill(g, '#d9d8d4', w, h);
  g.fillStyle = 'rgba(26,27,33,.62)'; g.fillRect(0, 0, w / 2, h); g.fillRect(0, 0, w, h / 2);
  g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(w * 0.24, 0, 3, h); g.fillRect(0, h * 0.24, w, 3);
}, { repeat: true });

export const diamonds = () => make(256, 256, (g, w, h) => {
  fill(g, '#dfe4ec', w, h);
  g.strokeStyle = '#274a8c'; g.lineWidth = 7;
  for (let y = 0; y <= 4; y++) for (let x = 0; x <= 4; x++) for (const s of [30, 14]) { g.beginPath(); g.moveTo(x * 64, y * 64 - s); g.lineTo(x * 64 + s, y * 64); g.lineTo(x * 64, y * 64 + s); g.lineTo(x * 64 - s, y * 64); g.closePath(); g.stroke(); }
}, { repeat: true });

export const cubes = () => make(256, 222, (g, w, h) => {
  const s = 37; fill(g, '#2f6a4c', w, h);
  for (let j = -1; j < 5; j++) for (let i = -1; i < 5; i++) {
    const x = (i + (j % 2 ? 0.5 : 0)) * 64, y = j * 55.5;
    for (const [c, p] of [['#79b48c', [[0, 0], [32, -18], [64, 0], [32, 18]]], ['#24533c', [[0, 0], [32, 18], [32, 56], [0, 37]]], ['#438a63', [[64, 0], [32, 18], [32, 56], [64, 37]]]]) { g.fillStyle = c; g.beginPath(); p.forEach(([a, b]) => g.lineTo(x + a, y + b + s / 2)); g.fill(); }
  }
}, { repeat: true });

// The edges of a pile of old papers seen from the side.
// Pink rubber of the moulded mask, paler where it bulges, red in the folds: 0.38 m square.
export const rubber = () => make(512, 512, (g, w, h) => {
  const X = (x) => w / 2 + x * 1.52, Y = (y) => h / 2 - y * 1.52, glow = (x, y, q, c) => { const k = g.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), q * 1.52); k.addColorStop(0, c); k.addColorStop(1, c.replace(/[^,]+\)$/, '0)')); g.fillStyle = k; g.fillRect(0, 0, w, h); };
  fill(g, '#fb9cab', w, h);
  for (const s of [-1, 1]) { glow(s * 96, -36, 62, 'rgba(255,240,228,1)'); glow(s * 80, 80, 40, 'rgba(255,226,222,1)'); glow(s * 42, 34, 42, 'rgba(255,206,208,.85)'); }
  glow(0, 108, 42, 'rgba(255,204,208,.9)');
  g.strokeStyle = '#b3243c'; g.lineCap = 'round';
  const line = (q, ...p) => { g.lineWidth = q; g.beginPath(); p.forEach(([x, y]) => g.lineTo(X(x), Y(y))); g.stroke(); };
  for (const s of [-1, 1]) { line(7, [s * 34, 4], [s * 38, -40], [s * 32, -92]); line(5, [s * 12, 52], [s * 34, 40], [s * 56, 46]); line(4, [s * 60, 26], [s * 76, 12], [s * 70, 2]); line(3, [s * 50, 70], [s * 60, 52]); }
  for (const y of [4, -26, -56, -86]) line(6, [-26, y + 4], [-8, y - 3], [10, y - 2], [26, y + 5]);
  line(6, [-40, 22], [-18, 14], [8, 24], [34, 16]);
  g.fillStyle = '#2a0d14'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(X(s * 22), Y(122), 21, 10, s * 0.3, 0, 7); g.fill(); }
});

// Panels for boxes, each lettered with something simple.
export const swat = () => make(256, 128, (g, w, h) => { fill(g, '#17171a', w, h); g.fillStyle = '#dfe0e2'; g.font = '900 78px Arial, sans-serif'; g.textAlign = 'center'; g.translate(w / 2, h / 2); g.rotate(Math.PI); g.fillText('SWAT', 0, 27, w - 14); });
export const modelKit = (lid) => make(512, lid ? 384 : 110, (g, w, h) => {
  const r = rng(1141);
  if (!lid) { fill(g, '#2b241e', w, h); g.fillStyle = '#e6e2d8'; g.font = '700 50px Arial, sans-serif'; g.fillText('MODEL KIT', 62, 74); g.fillStyle = '#c8a13a'; g.fillRect(18, 34, 30, 44); g.fillStyle = '#a8764a'; g.fillRect(380, 20, 112, 70); return; }
  fill(g, '#b88752', w, h); blotches(g, w, h, r, 14, '#e0b87c', [60, 180], 0.7);
  g.fillStyle = '#6d4a30'; for (const x of [150, 200, 250]) { g.fillRect(x, 120, 12, 170); g.fillRect(x - 12, 110, 36, 12); } g.fillRect(70, 200, 260, 10);
  g.fillStyle = '#7c5238'; g.fillRect(w * 0.72, 0, w * 0.28, h); g.fillStyle = '#d4c0a8'; for (let i = 0; i < 9; i++) g.fillRect(w * 0.78, 30 + i * 38, 70, 12);
  g.fillStyle = '#2b241e'; g.font = '700 34px Arial, sans-serif'; g.fillText('MODEL KIT', 30, 350);
});
export const kettleBox = () => make(400, 400, (g, w, h) => {
  const r = rng(1143);
  fill(g, '#1f3350', w, h); blotches(g, w, h, r, 8, '#4a78b0', [60, 160], 0.7);
  g.fillStyle = '#c79a32'; g.beginPath(); g.moveTo(w * 0.62, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(w * 0.84, h); g.fill();
  g.fillStyle = '#e8e4d8'; g.font = '700 30px Arial, sans-serif'; g.fillText('CZAJNIK', 36, 62); g.fillText('BEZPRZEWODOWY', 36, 98, 250);
  smallPrint(g, 36, 130, 230, 10, 18, '#c8d0dc', r, 5);
  g.fillStyle = '#e8e4d8'; g.fillRect(36, 320, 96, 52); g.fillStyle = '#16181c'; for (let i = 0; i < 20; i++) g.fillRect(42 + i * 4.3, 326, 1 + r() * 2.4, 38);
  g.fillStyle = '#b3261e'; g.fillRect(0, h - 14, w, 14);
});
export const magazine = () => make(300, 400, (g, w, h) => {
  const r = rng(1145);
  fill(g, '#4c5a35', w, h); blotches(g, w, h, r, 30, '#23291a', [20, 80], 0.8); blotches(g, w, h, r, 20, '#8fa35a', [14, 60], 0.7); blotches(g, w * 0.9, h * 0.8, r, 9, '#d8702c', [14, 44], 0.9);
  g.fillStyle = '#eceae2'; g.font = '900 110px Arial, sans-serif'; g.fillText('MOTO', 10, 100, 280); g.font = '700 26px Arial, sans-serif'; g.fillText('KATALOG', 20, 372);
});
export const tubLid = () => make(256, 192, (g, w, h) => {
  const r = rng(1147);
  fill(g, '#e9e2cc', w, h);
  for (let i = 0; i < 46; i++) { g.fillStyle = ['#b04a42', '#5f7d46', '#8a5a34', '#c98a8a'][(r() * 4) | 0]; g.beginPath(); g.ellipse(r() * w, r() * h, 4 + r() * 9, 3 + r() * 5, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = '#efe9d6'; g.fillRect(w * 0.3, h * 0.3, w * 0.4, h * 0.4); smallPrint(g, w * 0.34, h * 0.4, w * 0.3, 5, 11, '#7a5a48', r, 4);
});
export const leaflet = (seed, tint = '#3f6a4a') => make(300, 420, (g, w, h) => {
  const r = rng(seed);
  fill(g, '#e6e4de', w, h); g.fillStyle = tint; g.fillRect(0, 0, w, 70); g.fillStyle = '#b5372c'; g.fillRect(20, 330, 120, 20);
  g.fillStyle = '#eceae4'; g.font = '700 38px Arial, sans-serif'; g.fillText('OFERTA', 20, 48); smallPrint(g, 20, 100, 250, 16, 14, '#6a6a6c', r, 4);
});
export const logoBox = () => make(300, 110, (g, w, h) => { fill(g, '#dfe2e6', w, h); g.fillStyle = '#1b1b1e'; for (const x of [58, 104]) { g.beginPath(); g.ellipse(x, 40, 17, 13, x, 0, 7); g.fill(); g.fillRect(x - 15, 48, 30, 6); } });
export const radio = () => make(512, 256, (g, w, h) => {
  fill(g, '#8d8677', w, h); g.fillStyle = '#3f3a33'; for (let y = 24; y < h - 60; y += 9) g.fillRect(18, y, w - 170, 4);
  g.fillStyle = '#a59d8c'; g.fillRect(w - 138, 18, 122, h - 36); g.fillStyle = '#2b2824'; g.fillRect(w - 110, 120, 58, 28); g.fillRect(18, h - 42, w - 170, 16);
});
export const printerPanel = () => make(512, 96, (g, w, h) => {
  fill(g, '#4b4f57', w, h); g.fillStyle = '#23262b'; g.fillRect(44, 18, 92, 18); g.fillStyle = '#8b919a'; for (let i = 0; i < 5; i++) g.fillRect(176 + i * 42, 26, 16, 5);
  g.fillStyle = '#d8743c'; g.beginPath(); g.arc(386, 34, 11, 0, 7); g.fill(); g.fillStyle = '#8fb0a8'; g.beginPath(); g.arc(426, 36, 13, 0, 7); g.fill(); g.fillStyle = '#16181b'; g.fillRect(0, 62, w, 34);
});
