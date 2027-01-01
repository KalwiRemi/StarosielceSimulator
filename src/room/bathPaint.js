// Surfaces and print for the bathroom as the longer recording shows it.
import { rng, make, fill, blotches, speckle } from './textures.js';

const flake = (g, r, x, y, q, sx = 1, sy = 1) => { g.beginPath(); for (let k = 0; k < 9; k++) g.lineTo(x + Math.cos(k * 0.7) * q * sx * (0.45 + r() * 0.75), y + Math.sin(k * 0.7) * q * sy * (0.45 + r() * 0.75)); g.fill(); };

// Checked oilcloth, `w` by `h` metres, brown on white; the grime collects along the top edge.
export const oilcheck = (w, h, dirt = 1, seed = 1801) => make(Math.round(w * 1100), Math.round(h * 1100), (g, W, H) => {
  const r = rng(seed), t = 26.4;
  fill(g, '#ece8e0', W, H);
  g.fillStyle = 'rgba(112,78,56,.62)';
  for (let x = 0; x < W; x += t * 2) g.fillRect(x, 0, t, H);
  for (let y = 0; y < H; y += t * 2) g.fillRect(0, y, W, t);
  blotches(g, W, H, r, 16, '#8a7a5c', [30, 130], 0.16);
  for (let i = 0; i < 46 * dirt; i++) { const x = r() * W, y = r() ** 2 * H * 0.8, q = 18 + r() * 60, c = g.createRadialGradient(x, y, 0, x, y, q); c.addColorStop(0, 'rgba(38,32,22,.42)'); c.addColorStop(1, 'rgba(38,32,22,0)'); g.fillStyle = c; g.fillRect(x - q, y - q, q * 2, q * 2); }
  speckle(g, W, H, r, 900 * dirt, ['#2b241a', '#6e5a3c', '#f4f2ea'], [1, 4], 0.45);
});

// Cream enamel of the water heater: runs of rust down its sides, chipped along the top.
export const boilerSide = () => make(1024, 1024, (g, w, h) => {
  const r = rng(1803);
  fill(g, '#dcd8c9', w, h);
  blotches(g, w, h, r, 22, '#efece2', [60, 220], 0.35); blotches(g, w, h, r, 16, '#a59a80', [40, 160], 0.18);
  // u runs round it from the underside, so a run down the side is a level line here
  for (let i = 0; i < 34; i++) { const y = r() * h, l = 60 + r() * 260, s = r() < 0.5 ? 0 : 1; g.globalAlpha = 0.1 + r() * 0.2; g.fillStyle = '#8a6a3c'; g.fillRect(s ? w * 0.55 : w * 0.45 - l, y, l, 2 + r() * 6); }
  for (let i = 0; i < 90; i++) { g.globalAlpha = 0.7 + r() * 0.3; g.fillStyle = ['#5b3a20', '#3c2818', '#7c5430'][(r() * 3) | 0]; flake(g, r, w * (0.5 + (r() - 0.5) * 0.44), (r() < 0.6 ? r() * 0.3 + 0.7 : r()) * h, 3 + r() ** 3 * 22, 1, 1.4); }
  g.globalAlpha = 1; speckle(g, w, h, r, 700, ['#6a5436', '#fbfaf4'], [1, 4], 0.3);
});

// Its round end: the paint has crazed into a ladder of cracks down the middle and is coming
// off along the lower edge.
export const boilerEnd = () => make(768, 768, (g, w, h) => {
  const r = rng(1805), bare = ['#4a2c1a', '#38200f', '#5e3a20'];
  fill(g, '#e2d3b8', w, h);
  blotches(g, w, h, r, 22, '#efe5cf', [60, 190], 0.45); blotches(g, w, h, r, 14, '#b89a70', [40, 150], 0.2);
  const crack = (x, y, dx, dy, n, q) => { g.strokeStyle = bare[(r() * 3) | 0]; g.lineCap = 'butt'; for (let i = 0; i < n; i++) { const a = x + dx * (i / n), b = y + dy * (i / n); g.lineWidth = q * (0.3 + r() * 1.1); g.beginPath(); g.moveTo(a + (r() - 0.5) * 5, b + (r() - 0.5) * 5); g.lineTo(a + dx / n + (r() - 0.5) * 6, b + dy / n + (r() - 0.5) * 6); g.stroke(); } };
  for (const [x, y0, y1, q] of [[0.36, 0.16, 0.46, 13], [0.38, 0.3, 0.52, 8], [0.63, 0.14, 0.42, 9], [0.6, 0.2, 0.55, 6]]) crack(w * x, h * y0, w * 0.02 * (r() - 0.5), h * (y1 - y0), 12, q);
  for (let i = 0; i < 9; i++) crack(w * (0.37 + r() * 0.07), h * (0.18 + i * 0.038), w * (0.12 + r() * 0.13), h * (r() - 0.5) * 0.02, 6, 4 + r() * 8);
  for (let i = 0; i < 60; i++) { g.fillStyle = bare[(r() * 3) | 0]; flake(g, r, w * (0.34 + r() * 0.34), h * (0.14 + r() * 0.44), 2 + r() * 7, 1.5, 0.8); }
  for (let i = 0; i < 150; i++) { const a = 0.25 + r() * 2.2, q = w * (0.5 - r() ** 2 * 0.075); g.fillStyle = bare[(r() * 3) | 0]; flake(g, r, w / 2 + Math.cos(a) * q, h / 2 + Math.sin(a) * q, 4 + r() * 13); }
  for (let i = 0; i < 9; i++) { const x = w * (0.3 + r() * 0.4), y = h * (0.5 + r() * 0.1), k = g.createLinearGradient(0, y, 0, y + h * 0.3); k.addColorStop(0, 'rgba(140,92,48,.3)'); k.addColorStop(1, 'rgba(140,92,48,0)'); g.fillStyle = k; g.fillRect(x, y, 4 + r() * 12, h * 0.3); }
  g.globalAlpha = 1; speckle(g, w, h, r, 260, ['#7c5a3a', '#f6efdc'], [1, 3], 0.4);
});

// Smooth painted board, off-white and shiny, old runs of water down it.
export const bathBoard = () => make(512, 1024, (g, w, h) => {
  const r = rng(1804);
  fill(g, '#e4e1d8', w, h);
  blotches(g, w, h, r, 16, '#f0eee8', [70, 220], 0.4); blotches(g, w, h, r, 14, '#bdb49f', [50, 200], 0.16);
  for (let i = 0; i < 14; i++) { const x = r() * w, k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, 'rgba(120,98,66,.16)'); k.addColorStop(1, 'rgba(120,98,66,0)'); g.fillStyle = k; g.fillRect(x, r() * h * 0.4, 1 + r() * 4, h * 0.5); }
  speckle(g, w, h, r, 260, ['#7a6a50', '#fbfaf6'], [1, 3], 0.3);
}, { repeat: true });

// Inside of the bath seen from above, taps to the left: brown dirt dried into the bottom,
// scraped white where the basin gets dragged about.
export const tubDirt = () => make(1024, 560, (g, w, h) => {
  const r = rng(1806), soft = (x, y, q, a, c = '46,32,22') => { const k = g.createRadialGradient(x, y, 0, x, y, q); k.addColorStop(0, `rgba(${c},${a})`); k.addColorStop(0.6, `rgba(${c},${a * 0.45})`); k.addColorStop(1, `rgba(${c},0)`); g.fillStyle = k; g.fillRect(x - q, y - q, q * 2, q * 2); };
  fill(g, '#e4ddd0', w, h);
  blotches(g, w, h, r, 26, '#f0ebe2', [50, 180], 0.4); blotches(g, w, h, r, 18, '#a89a80', [30, 150], 0.2);
  // runs of rust below the taps
  for (let i = 0; i < 24; i++) { g.globalAlpha = 0.08 + r() * 0.2; g.fillStyle = '#7f5a30'; g.fillRect(w * (0.05 + r() * 0.05), h * (0.34 + r() * 0.34), 50 + r() * 110, 2 + r() * 5); }
  g.globalAlpha = 1;
  const x0 = w * 0.16, x1 = w * 0.79, y0 = h * 0.3, y1 = h * 0.7;
  for (let i = 0; i < 90; i++) { const s = (r() * 4) | 0, e = r() * 46; soft(s === 0 ? x0 + e * 1.5 : s === 1 ? x1 - e * 1.5 : x0 + r() * (x1 - x0), s === 2 ? y0 + e : s === 3 ? y1 - e : y0 + r() * (y1 - y0), 18 + r() * 52, 0.2 + r() * 0.28); }
  for (const [x, y, q] of [[0.76, 0.42, 90], [0.74, 0.58, 80], [0.2, 0.38, 70], [0.19, 0.6, 60]]) soft(w * x, h * y, q, 0.6);
  for (let i = 0; i < 620; i++) { g.globalAlpha = 0.25 + r() * 0.55; g.strokeStyle = r() < 0.7 ? '#ebe5da' : '#4b3a2b'; g.lineWidth = 0.8 + r() * 2.2; const x = x0 + r() ** 0.8 * (x1 - x0), y = y0 + r() * (y1 - y0), a = (r() - 0.5) * 1.2, l = 6 + r() * 30; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  g.globalAlpha = 1; speckle(g, w, h, r, 420, ['#6d5531', '#3a2c20'], [1, 4], 0.4);
});

// Underside of the lavatory lid: dirty white, brown along the edge and at the hinge.
export const lidDirt = () => make(512, 600, (g, w, h) => {
  const r = rng(1808);
  fill(g, '#dfdbd0', w, h);
  blotches(g, w, h, r, 26, '#eeece5', [40, 150], 0.5); blotches(g, w, h, r, 34, '#9a8b74', [14, 80], 0.2);
  for (let i = 0; i < 60; i++) { const x = r() * w, y = h * (0.86 + r() * 0.12), q = 12 + r() * 34, c = g.createRadialGradient(x, y, 0, x, y, q); c.addColorStop(0, `rgba(58,38,22,${0.25 + r() * 0.4})`); c.addColorStop(1, 'rgba(58,38,22,0)'); g.fillStyle = c; g.fillRect(x - q, y - q, q * 2, q * 2); }
  speckle(g, w, h, r, 420, ['#4d3b26', '#8a7a60'], [1, 4], 0.5);
});

// Brown damp, and the half of it that somebody has gone over with white.
export const halfPainted = () => make(1024, 1024, (g, w, h) => {
  const r = rng(1807);
  fill(g, '#c3b6a2', w, h);
  blotches(g, w, h, r, 30, '#d9cfbd', [60, 260], 0.35); blotches(g, w, h, r, 44, '#77705f', [16, 130], 0.26);
  g.fillStyle = '#ddddd6'; g.beginPath(); g.moveTo(w * 0.42, 0);
  const edge = (i) => Math.sin(i * 0.31) * 0.018 + Math.sin(i * 0.83 + 1) * 0.012 + (r() - 0.5) * 0.014;
  for (let i = 0; i <= 50; i++) g.lineTo(w * (0.45 + edge(i)), h * 0.62 * (i / 50));
  for (let i = 0; i <= 50; i++) g.lineTo(w * (0.46 + 0.54 * (i / 50)), h * (0.62 + edge(i + 20)));
  g.lineTo(w, 0); g.globalAlpha = 0.86; g.fill();
  for (let i = 0; i < 12; i++) { g.globalAlpha = 0.3; g.fillStyle = '#f2f3ee'; g.fillRect(w * (0.45 + r() * 0.45), h * r() * 0.5, 60 + r() * 150, 40 + r() * 90); }
  g.globalAlpha = 1; speckle(g, w, h, r, 1000, ['#5a5648', '#e8e2d4'], [1, 5], 0.25);
});

// 2.4 m of the lobby's wall, floor to ceiling: grey-green above, blue below where the top
// coat has come away, holes knocked into the plaster.
export const lobbyPaint = () => make(1024, 1024, (g, w, h) => {
  const r = rng(1809);
  fill(g, '#83a6a6', w, h);
  blotches(g, w, h, r, 24, '#a5bab0', [50, 200], 0.35); blotches(g, w, h, r, 18, '#5d776f', [40, 170], 0.25);
  const edge = (y0, amp, color) => { g.fillStyle = color; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 32) g.lineTo(x, y0 + Math.sin(x * 0.012) * amp + (r() - 0.5) * amp); g.lineTo(w, h); g.fill(); };
  edge(h * 0.6, 14, '#4f8790');
  g.fillStyle = '#23466e'; for (const [x, y, q] of [[0.2, 0.7, 120], [0.34, 0.76, 90], [0.7, 0.68, 110], [0.84, 0.74, 70], [0.55, 0.86, 90]]) flake(g, r, w * x, h * y, q, 1.5, 0.7);
  for (const [x, y] of [[0.3, 0.26], [0.33, 0.33], [0.72, 0.2], [0.78, 0.3]]) { g.fillStyle = '#e3e2da'; flake(g, r, w * x, h * y, 17); g.fillStyle = '#171a18'; flake(g, r, w * x + 2, h * y + 2, 11); }
  const k = g.createLinearGradient(0, h, 0, h * 0.8); k.addColorStop(0, 'rgba(14,16,16,.6)'); k.addColorStop(1, 'rgba(14,16,16,0)'); g.fillStyle = k; g.fillRect(0, 0, w, h);
  speckle(g, w, h, r, 900, ['#26332f', '#cfd9d2'], [1, 4], 0.3);
}, { repeat: true });

// Fly paper, still yellow where it hangs over the glass and brown below the frame.
export const flyPaper = () => make(64, 1024, (g, w, h) => {
  const r = rng(1811), k = g.createLinearGradient(0, 0, 0, h);
  k.addColorStop(0, '#ecd53a'); k.addColorStop(0.46, '#e2c52c'); k.addColorStop(0.52, '#6d5634'); k.addColorStop(1, '#8a5f22');
  g.fillStyle = k; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 320; i++) { g.fillStyle = r() < 0.85 ? '#17140e' : '#4c3c20'; flake(g, r, r() * w, r() * h, 2 + r() * 5, 1.5, 0.8); }
});

// Linen towel with pink stripes across its ends.
export const teaTowel = () => make(128, 512, (g, w, h) => {
  const r = rng(1813);
  fill(g, '#e9e2d8', w, h);
  for (const y of [0.05, 0.1, 0.3, 0.35, 0.56, 0.61, 0.8, 0.85, 0.93, 0.97]) { g.fillStyle = '#d0607c'; g.globalAlpha = 0.85; g.fillRect(0, h * y, w, 7); }
  g.globalAlpha = 1; blotches(g, w, h, r, 10, '#b9a58c', [20, 70], 0.25);
});

// Everything printed on the packs, on one sheet: where each label is, in pixels.
export const LABEL = {
  tub: [0, 0, 512, 192], shampoo: [512, 0, 256, 128], pail: [0, 192, 512, 160], tin: [512, 128, 512, 160], grey: [0, 352, 256, 192], navy: [256, 352, 256, 192], black: [512, 352, 192, 192], mint: [704, 352, 192, 192],
  blue: [0, 544, 192, 192], pack: [192, 544, 320, 192], yellow: [512, 544, 160, 192], bulbs: [672, 544, 256, 160], wipes: [0, 736, 256, 128], green: [256, 736, 256, 128], feather: [512, 736, 256, 160], scour: [768, 736, 192, 160], lilac: [0, 880, 160, 128], sea: [160, 880, 160, 128],
};
export const labels = () => make(1024, 1024, (g) => {
  const r = rng(1815), type = (s, x, y, size, color, weight = 800) => { g.font = `${weight} ${size}px Arial, sans-serif`; g.fillStyle = color; g.fillText(s, x, y); };
  const on = (name, base, draw) => { const [x, y, w, h] = LABEL[name]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); g.fillStyle = base; g.fillRect(0, 0, w, h); g.textAlign = 'center'; draw(w, h); g.restore(); };
  const lines = (x, y, w, n, color, gap = 9) => { g.fillStyle = color; for (let i = 0; i < n; i++) g.fillRect(x, y + i * gap, w * (0.6 + r() * 0.4), 3); };
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, oval = (x, y, a, b, c, t = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, t, 0, 7); g.fill(); };
  on('tub', '#c8267e', (w, h) => { oval(w / 2, 84, 110, 74, '#f0c4dc'); type('OXI', w / 2, 104, 66, '#1f8fd0', 900); rect(0, h - 34, w, 34, '#2196cf'); lines(24, 40, 110, 12, '#f2b6d2'); rect(w - 112, 30, 84, 96, '#d9d13a'); lines(w - 104, 42, 66, 8, '#8a3a6a'); });
  on('shampoo', '#dfeef2', (w, h) => { rect(0, 0, w, 62, '#1f8fc8'); type('domowy', w / 2, 46, 46, '#ffffff'); type('SZAMPON', w / 2, 104, 30, '#3a5a68'); });
  on('pail', '#ecebe8', (w, h) => { for (const y of [22, 74, 128]) rect(40, y, w - 80, 5, '#d23a30'); lines(50, 36, 190, 4, '#8a8a8c'); lines(280, 36, 170, 4, '#8a8a8c'); lines(50, 88, 180, 4, '#8a8a8c'); lines(280, 88, 180, 4, '#8a8a8c'); });
  on('tin', '#3a9aae', (w, h) => { rect(w / 2 - 90, 8, 180, 46, '#1c2350'); type('FARBA', w / 2, 44, 38, '#ffffff'); type('Do kaloryferów', w / 2, 80, 26, '#eaf6f6', 600); for (let i = 0; i < 6; i++) rect(w / 2 - 80 + i * 28, 94, 18, 60, '#e4e8ea'); lines(20, 20, 90, 13, '#bfe0e6'); lines(w - 120, 20, 90, 13, '#bfe0e6'); for (const x of [60, 140, 330, 430]) rect(x, 0, 8, 60 + r() * 80, '#f4f4f0'); });
  on('grey', '#5c6064', (w, h) => { lines(50, 40, 160, 14, '#c9ccce', 10); type('PIANKA', w / 2, 32, 26, '#e6e8ea'); });
  on('navy', '#26365e', (w, h) => { rect(0, h - 52, w, 52, '#1fa79a'); oval(w / 2, 120, 26, 20, '#e4e8ee'); g.fillStyle = '#10182e'; for (let i = 0; i < 6; i++) g.fillRect(i * 46, 0, 18, 110); });
  on('black', '#141416', (w, h) => { for (const y of [70, 82, 92]) rect(30, y, w - 60, 3, '#c8cacc'); type('CZARNY', w / 2, 56, 26, '#b9bcc0'); lines(50, 120, 90, 4, '#6a6c70'); });
  on('mint', '#57806a', (w, h) => { for (let i = 0; i < 16; i++) oval(r() * w, 90 + r() * 90, 20, 9, ['#2f5a40', '#86b294', '#3f6e50'][i % 3], r() * 3); type('ZIOŁA', w / 2, 52, 34, '#e2eee4'); });
  on('blue', '#22272c', (w, h) => { type('PŁYN', w / 2, 42, 36, '#eceff0'); rect(36, 60, 120, 52, '#a9c0cc'); lines(40, 126, 110, 4, '#c2c6c8'); oval(w / 2, 174, 9, 9, '#d8382e'); });
  on('pack', '#e6eef0', (w, h) => { for (let i = 0; i < 7; i++) { g.strokeStyle = ['#7cc8dc', '#a9dbe6', '#5aa8cc'][i % 3]; g.lineWidth = 15; g.beginPath(); g.arc(-30, 250, 90 + i * 46, 4.4, 6.3); g.stroke(); } oval(206, 62, 54, 32, '#cf2c34', -0.3); type('XXL', 206, 76, 38, '#ffffff'); oval(276, 46, 34, 24, '#ece6dc', -0.3); oval(286, 42, 22, 16, '#dd7a36', -0.3); });
  on('yellow', '#edcf1c', (w, h) => { oval(w / 2, 110, 64, 48, '#c92a24', -0.3); type('MAX', w / 2, 124, 38, '#ffffff', 900); });
  on('bulbs', '#eeeeef', (w, h) => { type('ŻARÓWKA', w / 2 - 20, 40, 32, '#c4222e'); type('LED 60W', w / 2 - 34, 92, 28, '#55585e'); const k = g.createLinearGradient(20, 0, 170, 0); k.addColorStop(0, '#d8402e'); k.addColorStop(1, '#ecd23a'); g.fillStyle = k; g.fillRect(20, 104, 150, 16); oval(214, 92, 24, 24, '#4c3026'); oval(214, 88, 9, 11, '#f0efe8'); });
  on('wipes', '#e4ecf2', (w, h) => { oval(90, 70, 100, 30, '#2f6fb4', -0.2); oval(120, 50, 26, 17, '#e8d034'); type('MYDŁO', 180, 104, 28, '#1f4c8c'); });
  on('green', '#3fae34', (w, h) => { rect(150, 0, 70, h, '#c42a3a'); rect(220, 0, 36, h, '#26408c'); type('czysto', 78, 76, 36, '#ffffff'); });
  on('feather', '#e6dfcc', (w, h) => { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { g.strokeStyle = '#2f9ac4'; g.lineWidth = 7; g.beginPath(); g.moveTo(w / 2 + s * 8, 104 - i * 3); g.quadraticCurveTo(w / 2 + s * (34 + i * 9), 96 - i * 8, w / 2 + s * (40 + i * 13), 30 - i * 2); g.stroke(); } type('pasta do rąk', w / 2, 136, 22, '#3a4650', 600); });
  on('scour', '#2f86cc', (w, h) => { rect(0, 76, w, 84, '#ecd63a'); g.save(); g.translate(w / 2, 62); g.rotate(-0.18); type('BIEL', 0, 12, 56, '#d42e30', 900); g.restore(); oval(w / 2, 124, 30, 18, '#dceaf4'); });
  on('lilac', '#5f2f7c', (w, h) => { oval(w / 2, 60, 58, 30, '#c4304c'); type('PRANIE', w / 2, 72, 30, '#ffffff'); });
  on('sea', '#2a7f9a', (w, h) => { oval(w / 2, 70, 56, 34, '#9fdbe2'); type('SODA', w / 2, 82, 34, '#1a4c70'); });
});
