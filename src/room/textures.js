// Surfaces painted procedurally on 2D canvases. The only image files are the
// poster wall's prints, in prints.js.
import * as THREE from 'three';

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function make(w, h, draw, { repeat, data = false } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = data ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// ---------------------------------------------------------------- helpers

export const fill = (g, color, w, h) => { g.fillStyle = color; g.fillRect(0, 0, w, h); };

export function speckle(g, w, h, r, n, colors, size = [1, 3], alpha = 0.12) {
  g.save();
  g.globalAlpha = alpha;
  for (let i = 0; i < n; i++) {
    g.fillStyle = colors[(r() * colors.length) | 0];
    const s = size[0] + r() * (size[1] - size[0]);
    g.fillRect(r() * w, r() * h, s, s);
  }
  g.restore();
}

export function blotches(g, w, h, r, n, color, size, alpha) {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, s = size[0] + r() * (size[1] - size[0]);
    const grd = g.createRadialGradient(x, y, 0, x, y, s);
    grd.addColorStop(0, color);
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.save();
    g.globalAlpha = alpha * (0.4 + r() * 0.6);
    g.fillStyle = grd;
    g.fillRect(x - s, y - s, s * 2, s * 2);
    g.restore();
  }
}

export function grain(g, w, h, r, n, color, alpha, vertical = true) {
  g.save();
  g.strokeStyle = color;
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alpha * r();
    g.lineWidth = 0.5 + r() * 1.8;
    g.beginPath();
    const a = r() * (vertical ? w : h);
    const amp = 1 + r() * 5, f = 0.003 + r() * 0.01, ph = r() * 9;
    for (let t = 0; t <= (vertical ? h : w); t += 16) {
      const o = a + Math.sin(t * f + ph) * amp;
      vertical ? g.lineTo(o, t) : g.lineTo(t, o);
    }
    g.stroke();
  }
  g.restore();
}

// Rows of unreadable small print.
export function smallPrint(g, x, y, w, rows, gap, color, r, thick = 2) {
  g.fillStyle = color;
  for (let i = 0; i < rows; i++) {
    let cx = x;
    const end = x + w * (0.65 + r() * 0.35);
    while (cx < end) {
      const l = 4 + r() * 16;
      g.fillRect(cx, y + i * gap, Math.min(l, end - cx), thick);
      cx += l + 4;
    }
  }
}

// ------------------------------------------------------- building surfaces

// 2.4 m x 2.5 m of beige fibreboard panelling, two boards wide.
export const wallPanel = (tint = '#c4a67e', seed = 1) => make(1024, 1024, (g, w, h) => {
  const r = rng(seed);
  fill(g, tint, w, h);
  blotches(g, w, h, r, 26, '#f0d6a8', [80, 260], 0.22);
  blotches(g, w, h, r, 26, '#7d5a30', [60, 240], 0.16);
  grain(g, w, h, r, 240, '#8a6536', 0.16);
  speckle(g, w, h, r, 5000, ['#fff0cf', '#7a5a32'], [1, 3], 0.07);
  // grime near the floor and ceiling
  let grd = g.createLinearGradient(0, h, 0, h * 0.6);
  grd.addColorStop(0, 'rgba(70,48,24,.42)');
  grd.addColorStop(1, 'rgba(70,48,24,0)');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  grd = g.createLinearGradient(0, 0, 0, h * 0.2);
  grd.addColorStop(0, 'rgba(60,44,24,.3)');
  grd.addColorStop(1, 'rgba(60,44,24,0)');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  for (const x of [0, w / 2]) {
    g.fillStyle = 'rgba(60,38,16,.65)'; g.fillRect(x, 0, 3, h);
    g.fillStyle = 'rgba(255,235,195,.3)'; g.fillRect(x + 3, 0, 2, h);
  }
  // scuffs
  g.strokeStyle = 'rgba(90,64,34,.35)';
  for (let i = 0; i < 22; i++) {
    g.lineWidth = 1 + r() * 3;
    const x = r() * w, y = h * (0.4 + r() * 0.6);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 60, y + (r() - 0.5) * 20); g.stroke();
  }
}, { repeat: true });

export const ceilingPanel = () => make(512, 512, (g, w, h) => {
  const r = rng(7);
  fill(g, '#7d826b', w, h);
  blotches(g, w, h, r, 24, '#a3a990', [40, 160], 0.3);
  blotches(g, w, h, r, 20, '#3a3c2c', [40, 160], 0.35);
  speckle(g, w, h, r, 9000, ['#a5ab92', '#383a2c'], [1, 3], 0.16);
}, { repeat: true });

export const floorPlanks = () => make(1024, 1024, (g, w, h) => {
  const r = rng(11);
  const n = 8, pw = w / n;
  for (let i = 0; i < n; i++) {
    const v = r() * 20;
    g.fillStyle = `rgb(${98 + v},${78 + v * 0.8},${60 + v * 0.6})`;
    g.fillRect(i * pw, 0, pw, h);
  }
  grain(g, w, h, r, 420, '#2c1d12', 0.4);
  blotches(g, w, h, r, 30, '#b19c85', [40, 180], 0.25);
  blotches(g, w, h, r, 30, '#1f150d', [40, 160], 0.35);
  g.fillStyle = 'rgba(16,9,4,.85)';
  for (let i = 0; i < n; i++) g.fillRect(i * pw - 2, 0, 4, h);
}, { repeat: true });

export const linoleum = () => make(512, 512, (g, w, h) => {
  const r = rng(13);
  fill(g, '#a5743c', w, h);
  blotches(g, w, h, r, 30, '#d09a58', [30, 140], 0.4);
  blotches(g, w, h, r, 30, '#5d3d1b', [30, 120], 0.3);
  speckle(g, w, h, r, 9000, ['#dfb277', '#5d3d1b'], [1, 3], 0.18);
}, { repeat: true });

export const wood = (base, dark, seed, horizontal = false) => make(512, 512, (g, w, h) => {
  const r = rng(seed);
  fill(g, base, w, h);
  grain(g, w, h, r, 260, dark, 0.3, !horizontal);
  blotches(g, w, h, r, 12, dark, [60, 200], 0.12);
}, { repeat: true });

// Soot and glaze stains, multiplied over the instanced stove tiles.
export const tileGlaze = () => make(512, 512, (g, w, h) => {
  const r = rng(17);
  fill(g, '#ffffff', w, h);
  blotches(g, w, h, r, 16, '#a08a6b', [20, 90], 0.45);
  blotches(g, w, h, r, 9, '#6b5539', [8, 34], 0.35);
  speckle(g, w, h, r, 700, ['#6b563b', '#ffffff'], [1, 4], 0.22);
}, { repeat: true });

// ---------------------------------------------------------------- textiles

export const oilcloth = () => make(1024, 1024, (g, w, h) => {
  const r = rng(19);
  fill(g, '#cfd0ce', w, h);
  blotches(g, w, h, r, 40, '#a2a6a9', [60, 220], 0.45);
  g.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    let x = r() * w, y = r() * h, a = 0.5 + r() * 0.7;
    g.strokeStyle = `rgba(${95 + r() * 40},${98 + r() * 40},${106 + r() * 40},${0.2 + r() * 0.4})`;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 14; k++) {
      a += (r() - 0.5) * 0.8;
      x += Math.cos(a) * 24; y += Math.sin(a) * 24;
      g.lineWidth = 1 + r() * 5;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  blotches(g, w, h, r, 10, '#8d7a5c', [10, 50], 0.35);
}, { repeat: true });

export const tiger = () => make(1024, 1024, (g, w, h) => {
  const r = rng(23);
  fill(g, '#7c5b3c', w, h);
  blotches(g, w, h, r, 60, '#b8976c', [40, 150], 0.5);
  blotches(g, w, h, r, 40, '#54331a', [40, 150], 0.45);
  g.strokeStyle = '#1f120a';
  g.lineCap = 'round';
  for (let i = 0; i < 330; i++) {
    let x = r() * w, y = r() * h;
    const dir = Math.sin(x * 0.006) * 1.2 + (r() - 0.5) * 0.6, n = 5 + ((r() * 6) | 0);
    g.globalAlpha = 0.55 + r() * 0.4;
    for (let k = 0; k < n; k++) {
      const t = k / n, nx = x + Math.cos(dir) * 17 + (r() - 0.5) * 8, ny = y + Math.sin(dir) * 17 + Math.sin(k) * 6;
      g.lineWidth = 13 * Math.sin(Math.PI * (t * 0.85 + 0.1));
      g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
      x = nx; y = ny;
    }
  }
  g.globalAlpha = 1;
  speckle(g, w, h, r, 14000, ['#e6c08c', '#2a1a0e'], [1, 3], 0.18);
}, { repeat: true });

const stripes = (w, h, list, seed) => (g) => {
  const r = rng(seed);
  let x = 0;
  const total = list.reduce((s, [, k]) => s + k, 0);
  for (const [c, k] of list) {
    g.fillStyle = c;
    g.fillRect(x, 0, (k / total) * w + 1, h);
    x += (k / total) * w;
  }
  speckle(g, w, h, r, 9000, ['#ffffff', '#000000'], [1, 2], 0.05);
};

export const stripedPillow = () => make(512, 512, stripes(512, 512, [
  ['#94897c', 3], ['#5f6c7a', 3.4], ['#e6e3dc', 0.2], ['#5f6c7a', 1.4], ['#a4927c', 3], ['#d8d2c6', 0.5], ['#6d7885', 2.4], ['#94897c', 2],
], 29));

export const whiteStripedBedding = () => make(512, 512, stripes(512, 512,
  Array.from({ length: 34 }, (_, i) => [['#ece8e4', '#c9b1b3', '#ece8e4', '#a9b7bb'][i % 4], i % 2 ? 0.45 : 1]), 31));

export const curtain = () => make(1024, 512, (g, w, h) => {
  const r = rng(37);
  fill(g, '#6f5440', w, h);
  let x = 0;
  while (x < w) {
    const s = 6 + r() * 34;
    g.fillStyle = ['#7d6049', '#5a412f', '#8e7159', '#4b3526', '#a18468'][(r() * 5) | 0];
    g.globalAlpha = 0.75;
    g.fillRect(x, 0, s, h);
    x += s;
  }
  g.globalAlpha = 1;
  speckle(g, w, h, r, 12000, ['#caa88a', '#2a1b11'], [1, 3], 0.12);
}, { repeat: true });

// White net curtain with a floral band. Alpha holds the pattern.
export const lace = () => make(1024, 1024, (g, w, h) => {
  const r = rng(41);
  g.clearRect(0, 0, w, h);
  g.fillStyle = 'rgba(236,236,240,.46)';
  g.fillRect(0, 0, w, h);
  const flower = (x, y, s, a) => {
    g.fillStyle = `rgba(250,249,250,${a})`;
    const n = 5 + ((r() * 3) | 0), o = r() * 6;
    for (let k = 0; k < n; k++) {
      const t = o + (k / n) * Math.PI * 2;
      g.beginPath();
      g.ellipse(x + Math.cos(t) * s * 0.55, y + Math.sin(t) * s * 0.55, s * 0.5, s * 0.28, t, 0, 7);
      g.fill();
    }
  };
  for (let i = 0; i < 190; i++) flower(r() * w, h * (0.24 + r() * 0.5), 16 + r() * 40, 0.55 + r() * 0.4);
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.4})`;
    g.beginPath();
    g.ellipse(r() * w, h * (0.22 + r() * 0.54), 6 + r() * 26, 10 + r() * 32, r() * 3, 0, 7);
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(240,238,236,.5)';
  g.fillRect(0, h * 0.78, w, h * 0.22);
}, { repeat: true });

// Pale blue pillowcase with white and lilac paisley medallions.
export const paisley = () => make(768, 768, (g, w, h) => {
  const r = rng(43);
  fill(g, '#79aec4', w, h);
  blotches(g, w, h, r, 26, '#a9d3de', [50, 150], 0.5);
  blotches(g, w, h, r, 18, '#6f7fb4', [40, 130], 0.45);
  const drop = (s) => { g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(s * 0.9, -s * 0.8, s * 0.9, s * 0.7, 0, s * 0.75); g.bezierCurveTo(-s * 0.8, s * 0.7, -s * 0.55, -s * 0.2, -s * 0.05, -s * 0.25); g.bezierCurveTo(s * 0.2, -s * 0.4, s * 0.1, -s * 0.8, 0, -s); };
  for (let i = 0; i < 17; i++) {
    const x = ((i % 4) + 0.5 + (((i / 4) | 0) % 2) * 0.5) * (w / 4) + (r() - 0.5) * 40, y = (((i / 4) | 0) + 0.5) * (h / 4) + (r() - 0.5) * 40;
    g.save(); g.translate(x, y); g.rotate(r() * 6.3);
    for (const [s, c] of [[104, '#4d5f96'], [96, '#b9c9dc'], [82, '#6db0c2'], [62, '#a99ac6'], [48, '#cfd8e6'], [33, '#3f7f9a'], [18, '#b987ac']]) { g.fillStyle = c; drop(s); g.fill(); }
    g.fillStyle = '#eef0f4';
    for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * 92, Math.sin(a) * 92, 6, 0, 7); g.fill(); }
    g.restore();
  }
  for (let i = 0; i < 240; i++) { g.fillStyle = ['#46588f', '#e6ebf2', '#a988b8'][(r() * 3) | 0]; g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 4, 0, 7); g.fill(); }
}, { repeat: true });

export const shirtStripes = () => make(256, 256, stripes(256, 256,
  Array.from({ length: 30 }, (_, i) => [['#6d2338', '#d9b9bd', '#8d3c4d', '#efe4e2', '#4a1626'][i % 5], [1.3, 0.5, 1, 0.4, 0.8][i % 5]]), 45), { repeat: true });

export const flowerCloth = () => make(384, 384, (g, w, h) => {
  const r = rng(46);
  fill(g, '#d5d8d0', w, h);
  blotches(g, w, h, r, 18, '#a9bcc2', [30, 90], 0.5);
  for (let i = 0; i < 46; i++) { g.fillStyle = ['#d3a03a', '#c58432', '#e3c46a', '#7e93a0'][(r() * 4) | 0]; const x = r() * w, y = r() * h, s = 6 + r() * 14; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.26) * s, y + Math.sin(k * 1.26) * s, s * 0.6, 0, 7); g.fill(); } }
  g.fillStyle = '#cf9a35'; g.fillRect(0, 0, 26, h); g.fillRect(w - 26, 0, 26, h);
}, { repeat: true });

export const canadaFlag = () => make(1200, 600, (g, w, h) => {
  g.save();
  g.scale(w / 9600, h / 4800);
  g.fillStyle = '#f1ece4'; g.fillRect(0, 0, 9600, 4800);
  g.fillStyle = '#c0242a';
  g.fillRect(0, 0, 2400, 4800); g.fillRect(7200, 0, 2400, 4800);
  g.fill(new Path2D('m4890 4430-45-863a95 95 0 0 1 111-98l859 151-116-320a65 65 0 0 1 20-73l941-762-212-99a65 65 0 0 1-34-79l186-572-542 115a65 65 0 0 1-73-38l-105-247-423 454a65 65 0 0 1-111-57l204-1052-327 189a65 65 0 0 1-91-27l-332-652-332 652a65 65 0 0 1-91 27l-327-189 204 1052a65 65 0 0 1-111 57l-423-454-105 247a65 65 0 0 1-73 38l-542-115 186 572a65 65 0 0 1-34 79l-212 99 941 762a65 65 0 0 1 20 73l-116 320 859-151a95 95 0 0 1 111 98l-45 863z'));
  g.restore();
  speckle(g, w, h, rng(47), 9000, ['#ffffff', '#000000'], [1, 2], 0.05);
});

// ------------------------------------------------------------- wall prints
// The poster wall uses the real prints instead; see prints.js.

// Faded town photograph with a wide mount.
export const oldPhoto = (seed, mount) => make(420, 520, (g, w, h) => {
  const r = rng(seed), m = mount;
  fill(g, '#d8d3c4', w, h);
  g.save(); g.beginPath(); g.rect(m, m * 1.1, w - 2 * m, h - 2.5 * m); g.clip();
  fill(g, '#7b8178', w, h);
  g.fillStyle = '#a9aca0'; g.fillRect(0, 0, w, h * 0.4);
  g.fillStyle = '#3b4038'; g.fillRect(w * 0.3, h * 0.2, w * 0.16, h * 0.6);
  g.fillStyle = '#4c5248'; g.fillRect(w * 0.5, h * 0.28, w * 0.28, h * 0.5);
  g.fillStyle = '#2f342e'; g.beginPath(); g.moveTo(w * 0.27, h * 0.21); g.lineTo(w * 0.38, h * 0.08); g.lineTo(w * 0.49, h * 0.21); g.fill();
  blotches(g, w, h, r, 26, '#22261f', [20, 90], 0.5);
  blotches(g, w, h, r, 16, '#cfd2c4', [20, 70], 0.4);
  g.restore();
  g.strokeStyle = 'rgba(80,70,50,.5)'; g.lineWidth = 2; g.strokeRect(m, m * 1.1, w - 2 * m, h - 2.5 * m);
});

export const plusSticker = () => make(420, 380, (g, w, h) => {
  fill(g, '#cf2338', w, h);
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, 270); g.lineTo(70, 380); g.lineTo(0, 380); g.fill();
  g.textAlign = 'right';
  g.font = 'bold 104px Arial'; g.fillText('DO 100', 392, 136);
  g.font = 'bold 48px Arial'; g.fillText('NAD WODĄ', 392, 214);
  g.font = 'bold 78px Arial'; g.fillText('plus+', 392, 318);
});

export const clockFace = () => make(256, 256, (g, w, h) => {
  const r = rng(79);
  fill(g, '#3a8fae', w, h);
  blotches(g, w, h, r, 14, '#1c4b66', [20, 80], 0.5);
  for (const [x, y, s, c] of [[150, 100, 34, '#c4506e'], [110, 150, 26, '#dd8c9d'], [165, 160, 20, '#b13c58'], [90, 95, 18, '#7cc0b4']]) {
    g.fillStyle = c;
    for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x + Math.cos(k) * s * 0.6, y + Math.sin(k) * s * 0.6, s * 0.55, 0, 7); g.fill(); }
  }
  g.fillStyle = '#eee'; for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.fillRect(128 + Math.cos(a) * 104 - 4, 128 + Math.sin(a) * 104 - 4, 8, 8); }
  g.strokeStyle = '#101418'; g.lineWidth = 6; g.beginPath(); g.moveTo(170, 62); g.lineTo(128, 128); g.lineTo(98, 104); g.stroke();
});

export const smallCalendar = () => make(400, 320, (g, w, h) => {
  const r = rng(83);
  fill(g, '#e6e0d2', w, h);
  g.fillStyle = '#372a1d'; g.fillRect(0, 0, w, 130);
  blotches(g, w, 130, r, 14, '#c39a5b', [14, 60], 0.7);
  g.fillStyle = '#9a9388';
  for (let m = 0; m < 3; m++) for (let i = 0; i < 28; i++) g.fillRect(18 + m * 128 + (i % 7) * 15, 160 + ((i / 7) | 0) * 22, 9, 9);
  g.fillStyle = '#6c655b'; g.fillRect(0, 252, w, 3);
});

// ------------------------------------------------------------- package art

export const cardboard = (writing) => make(512, 400, (g, w, h) => {
  const r = rng(89);
  fill(g, '#b08355', w, h);
  blotches(g, w, h, r, 18, '#d3a778', [40, 160], 0.4);
  blotches(g, w, h, r, 18, '#6d4a28', [30, 120], 0.28);
  for (let y = 0; y < h; y += 7) { g.fillStyle = 'rgba(80,52,26,.07)'; g.fillRect(0, y, w, 3); }
  g.fillStyle = 'rgba(225,198,158,.55)'; g.fillRect(0, h * 0.45, w, 5);
  if (writing) {
    g.fillStyle = '#1d1a19';
    g.font = '68px "Marker Felt", "Comic Sans MS", cursive';
    writing.forEach(([t, x, y]) => { g.save(); g.translate(x, y); g.rotate(-0.04); g.fillText(t, 0, 0); g.restore(); });
  }
});

export const freemount = () => make(1024, 480, (g, w, h) => {
  const r = rng(97);
  fill(g, '#d9d6cf', w, h);
  g.fillStyle = '#33457a'; g.font = '900 78px Arial'; g.fillText('FREEMOUNT', 34, 88, 440);
  g.font = 'bold 32px Arial'; g.fillText('FREE YOUR LIFE', 36, 130);
  g.fillStyle = '#ab7f60'; g.fillRect(40, 176, 120, 130);
  for (let i = 0; i < 6; i++) { g.fillStyle = ['#7d7689', '#8d8680'][i % 2]; g.fillRect(34 + i * 82, 384, 66, 42); }
  g.strokeStyle = '#3a3c40'; g.lineWidth = 24; g.lineJoin = 'miter';
  g.strokeRect(440, 190, 210, 150);
  g.beginPath(); g.moveTo(560, 70); g.lineTo(480, 420); g.moveTo(740, 80); g.lineTo(660, 400); g.stroke();
  g.lineWidth = 14; g.beginPath(); g.moveTo(560, 250); g.lineTo(720, 230); g.stroke();
  g.fillStyle = '#8d9187'; g.fillRect(820, 60, 160, 100);
  g.fillStyle = '#c22f33'; g.fillRect(800, 184, 184, 58);
  g.fillStyle = '#fff'; g.font = 'bold 40px Arial'; g.fillText('LPL-42B', 812, 228, 160);
  smallPrint(g, 836, 78, 130, 4, 20, '#e6e6de', r, 6);
  g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 0, w, 6); g.fillRect(0, h - 6, w, 6);
});

export const hyperMass = () => make(512, 700, (g, w, h) => {
  const r = rng(101);
  fill(g, '#16151b', w, h);
  blotches(g, w, h, r, 20, '#3d3a5c', [40, 160], 0.6);
  blotches(g, w, h, r, 12, '#8c8b98', [8, 60], 0.35);
  g.textAlign = 'center';
  g.font = '900 128px Arial Black, Arial';
  g.fillStyle = '#6a62a8'; g.fillText('HYPER', w / 2, 340, 450);
  g.fillStyle = '#efeef2'; g.fillText('MASS', w / 2, 460, 450);
  g.fillStyle = '#b48a52'; g.beginPath(); g.arc(120, 560, 40, 0, 7); g.fill();
  smallPrint(g, 200, 540, 220, 5, 22, '#77748c', r, 6);
});

export const giftBag = () => make(360, 420, (g, w, h) => {
  const r = rng(103);
  fill(g, '#e8e4e4', w, h);
  g.fillStyle = '#d79aa6'; g.beginPath(); g.ellipse(270, 240, 62, 46, 0, 0, 7); g.fill();
  g.fillStyle = '#c17688'; g.beginPath(); g.ellipse(270, 268, 72, 14, 0, 0, 7); g.fill();
  g.fillStyle = '#d8b9a0'; g.fillRect(236, 280, 70, 110);
  g.fillStyle = '#b7a4a4'; g.fillRect(12, 20, 40, 180);
  blotches(g, w, h, r, 8, '#a89fa2', [20, 90], 0.35);
});

export const cigarettes = () => make(256, 340, (g, w, h) => {
  const r = rng(107);
  fill(g, '#d8d3c8', w, h);
  g.fillStyle = '#9c7a5d'; g.fillRect(14, 70, w - 28, 120);
  blotches(g, w, 190, r, 10, '#4e3224', [16, 60], 0.6);
  blotches(g, w, 190, r, 6, '#f1c08c', [16, 50], 0.7);
  g.fillStyle = '#e4d02e'; g.fillRect(0, 200, w, 18);
  g.fillStyle = '#1b1b1a'; g.fillRect(0, 218, w, 122);
  g.fillStyle = '#eee9d6'; g.font = 'bold 27px Arial'; g.fillText('Palenie jest', 18, 262); g.fillText('przyczyną raka', 18, 298, 220);
});

export const siadowo = () => make(512, 96, (g, w, h) => {
  fill(g, '#dfdcda', w, h);
  g.fillStyle = '#a2333c'; g.font = 'bold 58px Arial'; g.fillText('SIADOWO.PL', 90, 68, 360);
  g.fillRect(0, 84, w, 6);
});

export const battery = () => make(256, 64, (g, w, h) => {
  fill(g, '#efece2', w, h);
  g.fillStyle = '#1b1a1a'; g.fillRect(0, 0, 34, h); g.fillRect(w - 24, 0, 24, h);
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#1b1a1a' : '#e2a81c'; g.beginPath(); g.moveTo(60 + i * 24, 0); g.lineTo(84 + i * 24, 0); g.lineTo(70 + i * 24, h); g.lineTo(46 + i * 24, h); g.fill(); }
});

export const calculatorFace = () => make(200, 360, (g, w, h) => {
  fill(g, '#26282b', w, h);
  g.fillStyle = '#79867b'; g.fillRect(20, 22, 160, 62);
  for (let y = 0; y < 6; y++) for (let x = 0; x < 4; x++) { g.fillStyle = y ? '#8d9094' : '#b0504a'; g.fillRect(22 + x * 41, 108 + y * 40, 30, 24); }
});

export const printedSheet = (seed) => make(420, 594, (g, w, h) => {
  const r = rng(seed);
  fill(g, '#edf0ef', w, h);
  g.fillStyle = '#5c6066'; g.fillRect(40, 44, 200, 14);
  smallPrint(g, 40, 90, 330, 20, 22, '#9ea3a8', r, 5);
});

export const monitorPicture = () => make(512, 300, (g, w, h) => {
  const r = rng(109);
  fill(g, '#070b14', w, h);
  blotches(g, w, h, r, 9, '#2f6fae', [50, 150], 0.7);
  blotches(g, w, h, r, 4, '#a8d3ee', [20, 60], 0.6);
});

export const outdoors = () => make(512, 512, (g, w, h) => {
  const r = rng(113);
  const s = g.createLinearGradient(0, 0, 0, h);
  s.addColorStop(0, '#dfe7f0'); s.addColorStop(0.6, '#c9d2d6'); s.addColorStop(1, '#8d9988');
  g.fillStyle = s; g.fillRect(0, 0, w, h);
  blotches(g, w, h, r, 26, '#56664f', [30, 110], 0.6);
  g.fillStyle = 'rgba(120,96,84,.6)'; g.fillRect(300, 210, 170, 170);
  blotches(g, w, h, r, 14, '#eef3f7', [40, 140], 0.6);
});

// ---------------------------------------------------------------- kitchen

// Speckled grey-green wallpaper board, sooty towards the ceiling.
export const kitchenPaper = () => make(1024, 1024, (g, w, h) => {
  const r = rng(301);
  fill(g, '#a2b8b2', w, h);
  blotches(g, w, h, r, 40, '#bccabf', [50, 200], 0.35);
  blotches(g, w, h, r, 34, '#8d9d95', [50, 200], 0.3);
  speckle(g, w, h, r, 9000, ['#c3c9b4', '#5d6a62', '#6f8a86'], [1.5, 4], 0.4);
  for (let i = 0; i < 420; i++) { g.fillStyle = i % 3 ? 'rgba(82,98,92,0.4)' : 'rgba(196,200,178,0.4)'; const x = r() * w, y = r() * h; g.beginPath(); g.ellipse(x, y, 3 + r() * 5, 2 + r() * 3, r() * 3, 0, 7); g.fill(); }
  const soot = g.createLinearGradient(0, 0, 0, h);
  soot.addColorStop(0, 'rgba(58,46,46,0.55)'); soot.addColorStop(0.14, 'rgba(66,56,52,0.24)'); soot.addColorStop(0.4, 'rgba(60,52,44,0)'); soot.addColorStop(0.8, 'rgba(70,54,34,0)'); soot.addColorStop(1, 'rgba(66,48,30,0.4)');
  g.fillStyle = soot; g.fillRect(0, 0, w, h);
  for (const x of [2, 512]) { g.fillStyle = 'rgba(40,44,40,0.6)'; g.fillRect(x, 0, 3, h); g.fillStyle = 'rgba(200,205,190,0.25)'; g.fillRect(x + 3, 0, 2, h); }
}, { repeat: true });

// Smoke-stained ceiling with paler wiped patches.
export const sootCeiling = () => make(1024, 1024, (g, w, h) => {
  const r = rng(303);
  fill(g, '#a68d83', w, h);
  blotches(g, w, h, r, 40, '#6f5854', [80, 300], 0.35);
  blotches(g, w, h, r, 26, '#c2aea6', [50, 200], 0.3);
  for (let i = 0; i < 22; i++) {
    g.save(); g.translate(140 + r() * 460, 180 + r() * 660); g.rotate(r() * 0.5 - 0.25); g.scale(1.6 + r() * 1.6, 0.32 + r() * 0.2);
    const k = g.createRadialGradient(0, 0, 0, 0, 0, 60); k.addColorStop(0, 'rgba(196,188,186,0.34)'); k.addColorStop(1, 'rgba(196,188,186,0)');
    g.fillStyle = k; g.fillRect(-60, -60, 120, 120); g.restore();
  }
  speckle(g, w, h, r, 4000, ['#8d7a72', '#3a2c2a'], [1, 3], 0.3);
});

// Blue wall panels printed with rings and rosettes.
export const splashPanel = () => make(512, 512, (g, w, h) => {
  const r = rng(305), s = 128;
  fill(g, '#94b9bb', w, h);
  blotches(g, w, h, r, 14, '#a9cdca', [40, 140], 0.4);
  for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
    const cx = x + s / 2, cy = y + s / 2;
    g.strokeStyle = 'rgba(52,98,116,0.62)'; g.lineWidth = 4;
    g.beginPath(); g.arc(cx, cy, 40, 0, 7); g.stroke();
    g.lineWidth = 2.5; g.beginPath(); g.arc(cx, cy, 25, 0, 7); g.stroke();
    for (let k = 0; k < 8; k++) { g.save(); g.translate(cx, cy); g.rotate((k * Math.PI) / 4); g.fillStyle = k % 2 ? 'rgba(58,106,122,0.5)' : 'rgba(206,226,218,0.5)'; g.beginPath(); g.ellipse(0, -14, 4, 11, 0, 0, 7); g.fill(); g.restore(); }
    for (const [dx, dy] of [[0, 0], [s, 0], [0, s], [s, s]]) { g.beginPath(); g.arc(x + dx, y + dy, 24, 0, 7); g.strokeStyle = 'rgba(52,98,116,0.45)'; g.lineWidth = 3; g.stroke(); }
    g.strokeStyle = 'rgba(214,230,224,0.35)'; g.lineWidth = 2; g.strokeRect(x, y, s, s);
  }
}, { repeat: true });

// Yellow-green flowered oilcloth.
export const greenCloth = () => make(512, 512, (g, w, h) => {
  const r = rng(307);
  fill(g, '#c3c596', w, h);
  blotches(g, w, h, r, 26, '#8f9a5c', [20, 80], 0.5);
  for (let i = 0; i < 130; i++) { const x = r() * w, y = r() * h, c = ['#6f7f46', '#e4e0b8', '#a8a45a', '#cdbf74'][i % 4]; g.fillStyle = c; g.globalAlpha = 0.6; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + Math.cos(k * 1.26) * 8, y + Math.sin(k * 1.26) * 8, 7, 4.5, k * 1.26, 0, 7); g.fill(); } }
  g.globalAlpha = 1;
}, { repeat: true });

// Shiny snack or sweets packet: a bright ground with loose blobs of colour.
export const packet = (base, colors, seed) => make(256, 256, (g, w, h) => {
  const r = rng(seed);
  fill(g, base, w, h);
  blotches(g, w, h, r, 8, '#ffffff', [20, 70], 0.35);
  for (let i = 0; i < 16; i++) { g.fillStyle = colors[i % colors.length]; g.beginPath(); g.ellipse(r() * w, h * (0.25 + r() * 0.6), 10 + r() * 24, 8 + r() * 18, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = colors[0]; g.fillRect(w * 0.16, h * 0.1, w * 0.68, h * 0.13);
});

// White stove glaze: faint clouding, hairline crazing and a few brown chips.
export const whiteGlaze = () => make(512, 512, (g, w, h) => {
  const r = rng(531);
  fill(g, '#ffffff', w, h);
  blotches(g, w, h, r, 16, '#cdbfa6', [30, 120], 0.35);
  speckle(g, w, h, r, 90, ['#8b7355', '#b7a68c'], [1, 4], 0.35);
}, { repeat: true });

// The same tiles drawn flat, for the sloping hood.
export const whiteTiles = () => make(512, 512, (g, w, h) => {
  const r = rng(533), tw = 128, th = 102.4;
  fill(g, '#6e6458', w, h);
  for (let j = 0; j < 5; j++) for (let i = -1; i < 4; i++) {
    const k = 238 + r() * 12, x = i * tw + (j % 2 ? tw / 2 : 0);
    for (const o of [0, w]) { g.fillStyle = `rgb(${k},${k - 6},${k - 18})`; g.fillRect(x + o + 1.2, j * th + 1.2, tw - 2.4, th - 2.4); }
  }
  blotches(g, w, h, r, 12, '#a08b6c', [30, 110], 0.3);
}, { repeat: true });

// Cast-iron cooktop with two sets of rings gone rusty from the heat.
export const hotplate = () => make(1024, 841, (g, w, h) => {
  const r = rng(535);
  fill(g, '#6b6860', w, h);
  blotches(g, w, h, r, 26, '#8c897f', [60, 200], 0.4);
  blotches(g, w, h, r, 22, '#35322e', [50, 180], 0.45);
  g.fillStyle = 'rgba(30,27,25,0.55)'; g.fillRect(560, 0, w - 560, h);
  for (const [x, y] of [[171, 225], [366, 603]]) {
    const heat = g.createRadialGradient(x, y, 40, x, y, 235);
    heat.addColorStop(0, 'rgba(132,92,70,0.95)'); heat.addColorStop(0.6, 'rgba(98,62,46,0.85)'); heat.addColorStop(1, 'rgba(58,44,38,0)');
    g.fillStyle = heat; g.fillRect(x - 240, y - 240, 480, 480);
    [158, 124, 90, 54, 20].forEach((q, i) => {
      g.fillStyle = ['#5a3f33', '#84604c', '#6a4a3b', '#94715c', '#5d4236'][i]; g.globalAlpha = 0.75; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); g.globalAlpha = 1;
      g.strokeStyle = '#1b1614'; g.lineWidth = 5; g.stroke();
      g.strokeStyle = 'rgba(186,160,140,0.5)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, q - 5, 0, 7); g.stroke();
    });
  }
  g.strokeStyle = '#1c1917'; g.lineWidth = 5; for (const x of [560]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  g.beginPath(); g.moveTo(0, 415); g.lineTo(560, 415); g.stroke();
  speckle(g, w, h, r, 5000, ['#17130f', '#a69a8a', '#7a4a33'], [1, 4], 0.25);
});

export const gingham = () => make(256, 256, (g, w, h) => {
  fill(g, '#dfe3ec', w, h);
  g.fillStyle = 'rgba(58,78,132,0.55)';
  for (let i = 0; i < 256; i += 32) { g.fillRect(i, 0, 16, h); g.fillRect(0, i, w, 16); }
}, { repeat: true });

// Walls round the sink: chipped green tiles, scraps of wallpaper above them, damp
// below. The south one also has the blue and mossy patches and a missing course.
export const sinkWall = (south) => make(south ? 640 : 752, 2540, (g, w, h) => {
  const M = 1016, r = rng(south ? 537 : 539), Y = (m) => h - m * M, top = 1.47;
  fill(g, '#a9a99c', w, h);
  // arabesque paper: pairs of scrolls on a staggered grid
  blotches(g, w, h, r, 14, '#8a8b80', [60, 220], 0.35);
  g.strokeStyle = 'rgba(74,78,74,0.8)'; g.lineWidth = 5; g.lineCap = 'round';
  for (let j = 0; j * 62 < Y(top) + 62; j++) for (let i = -1; i * 74 < w + 74; i++) {
    const x = i * 74 + (j % 2 ? 37 : 0), y = j * 62;
    for (const s of [-1, 1]) { g.beginPath(); for (let a = 0; a < 9; a += 0.4) { const q = 3 + a * 2; g.lineTo(x + s * (19 - Math.cos(a) * q), y + Math.sin(a) * q); } g.stroke(); }
    g.fillStyle = 'rgba(92,98,92,0.8)'; g.beginPath(); g.ellipse(x, y + 30, 6, 10, 0, 0, 7); g.fill();
  }
  if (south) {
    g.fillStyle = '#7f9bb0'; g.fillRect(w * 0.5, Y(top + 0.36), w * 0.42, 0.36 * M);
    g.fillStyle = '#5a6530'; g.beginPath(); g.moveTo(w * 0.9, Y(top + 0.5)); g.lineTo(w, Y(top + 0.5)); g.lineTo(w, Y(top - 0.02)); g.lineTo(w * 0.93, Y(top)); g.lineTo(w * 0.89, Y(top + 0.12)); g.fill();
  }
  // tiles
  const s = 0.15 * M, base = south ? [[104, 150, 134], [94, 138, 126], [114, 158, 136], [104, 150, 146]] : [[146, 170, 140], [134, 162, 134], [152, 174, 142], [124, 156, 132]];
  g.fillStyle = '#2a332d'; g.fillRect(0, Y(top), w, h);
  for (let j = 0; j < 10; j++) for (let i = -1; i < 6; i++) {
    const x = i * s + (south ? -14 : -9), y = Y(top) + j * s, c = base[(r() * 4) | 0], k = 0.9 + r() * 0.2;
    g.fillStyle = `rgb(${c.map((v) => (v * k) | 0)})`; g.fillRect(x + 2.5, y + 3, s - 5 + r() * 2, s - 6);
    g.fillStyle = 'rgba(214,232,214,0.14)'; g.fillRect(x + 6, y + 6, s - 12, 9);
  }
  g.fillStyle = 'rgba(58,52,46,0.9)'; g.fillRect(0, Y(top) - 12, w, 16);
  if (south) { // course knocked out below the sink
    g.fillStyle = '#4b443b'; g.beginPath(); g.moveTo(0, Y(0.57)); for (let x = 0; x <= w; x += 32) g.lineTo(x, Y(0.57) + (r() - 0.5) * 22); for (let x = w; x >= 0; x -= 32) g.lineTo(x, Y(0.44) + (r() - 0.5) * 22); g.fill();
  }
  // damp, mould and grease
  blotches(g, w, h * 0.42, r, 10, '#4c463c', [50, 160], 0.25);
  g.save(); g.translate(0, Y(0.72)); blotches(g, w, 0.72 * M, r, 26, '#17170f', [40, 170], 0.6); g.restore();
  g.save(); g.translate(0, Y(1.3)); blotches(g, w, 0.9 * M, r, 16, '#28301f', [30, 130], 0.35); g.restore();
  speckle(g, w, h, r, 1500, ['#12140f', '#cdd8c4'], [2, 5], 0.3);
  const corner = g.createLinearGradient(south ? 0 : w, 0, south ? 120 : w - 120, 0); corner.addColorStop(0, 'rgba(14,14,10,0.7)'); corner.addColorStop(1, 'rgba(14,14,10,0)');
  g.fillStyle = corner; g.fillRect(0, 0, w, h);
});

// Grey-green embossed wallpaper: mirrored scrolls between small lozenges.
export const scrollPaper = () => make(512, 512, (g, w, h) => {
  const r = rng(575), s = 256;
  fill(g, '#a3a78f', w, h);
  blotches(g, w, h, r, 14, '#8a8d74', [40, 130], 0.3);
  g.lineCap = 'round';
  const motif = (x, y) => {
    for (const [dx, dy, c, lw] of [[2, 3, 'rgba(70,76,58,0.75)', 11], [0, 0, 'rgba(203,206,182,0.9)', 7]]) {
      g.strokeStyle = c; g.fillStyle = c; g.lineWidth = lw;
      for (const k of [-1, 1]) for (const m of [-1, 1]) { g.beginPath(); for (let a = 0; a < 8.2; a += 0.3) { const q = 5 + a * 4.4; g.lineTo(x + dx + k * (46 - Math.cos(a) * q), y + dy + m * (50 + Math.sin(a) * q * 0.9)); } g.stroke(); }
      g.beginPath(); g.ellipse(x + dx, y + dy, 9, 20, 0, 0, 7); g.fill();
      g.beginPath(); g.moveTo(x + dx + s / 2, y + dy + s / 2 - 24); g.lineTo(x + dx + s / 2 + 15, y + dy + s / 2); g.lineTo(x + dx + s / 2, y + dy + s / 2 + 24); g.lineTo(x + dx + s / 2 - 15, y + dy + s / 2); g.fill();
    }
  };
  for (let y = -s / 2; y <= h; y += s) for (let x = -s / 2; x <= w; x += s) motif(x, y);
  speckle(g, w, h, r, 900, ['#5d5f49', '#c9cbb4'], [1, 4], 0.3);
}, { repeat: true });

// Soft white blot with see-through edges, tinted by its material.
export const smudge = () => make(128, 256, (g, w, h) => {
  const r = rng(577);
  for (let i = 0; i < 44; i++) {
    const x = w * (0.34 + r() * 0.32), y = h * (0.2 + r() * 0.6), q = 20 + r() * 30, k = g.createRadialGradient(x, y, 0, x, y, q);
    k.addColorStop(0, 'rgba(255,255,255,0.2)'); k.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = k; g.fillRect(x - q, y - q, q * 2, q * 2);
  }
});

// ------------------------------------------------- entrance: porch and hall

// 2.4 m x 2.5 m of mahogany-stained hardboard, worn orange at hand height.
export const mahogany = (seed = 1) => make(1024, 1024, (g, w, h) => {
  const r = rng(601 + seed);
  fill(g, '#95503a', w, h);
  blotches(g, w, h, r, 16, '#c67a4c', [140, 330], 0.42);
  blotches(g, w, h, r, 12, '#5c2822', [90, 260], 0.34);
  grain(g, w, h, r, 380, '#3d1713', 0.2);
  grain(g, w, h, r, 160, '#d08a5e', 0.16);
  const k = g.createLinearGradient(0, h, 0, h * 0.7);
  k.addColorStop(0, 'rgba(34,14,10,.6)'); k.addColorStop(1, 'rgba(34,14,10,0)');
  g.fillStyle = k; g.fillRect(0, 0, w, h);
  for (const x of [0, w / 2]) { g.fillStyle = 'rgba(28,10,8,.7)'; g.fillRect(x, 0, 3, h); g.fillStyle = 'rgba(206,140,110,.22)'; g.fillRect(x + 3, 0, 2, h); }
  g.strokeStyle = 'rgba(206,160,130,.2)';
  for (let i = 0; i < 26; i++) { const x = r() * w, y = h * (0.3 + r() * 0.7); g.lineWidth = 0.6 + r() * 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 80, y + (r() - 0.5) * 30); g.stroke(); }
}, { repeat: true });

// Lino trodden through to darker patches.
export const wornLino = (base, light, dark, seed) => make(768, 768, (g, w, h) => {
  const r = rng(seed);
  fill(g, base, w, h);
  blotches(g, w, h, r, 34, light, [30, 150], 0.4);
  blotches(g, w, h, r, 34, dark, [16, 110], 0.42);
  speckle(g, w, h, r, 11000, [light, dark], [1, 3], 0.16);
  g.strokeStyle = dark;
  for (let i = 0; i < 50; i++) { g.globalAlpha = 0.1 + r() * 0.2; g.lineWidth = 0.8 + r() * 2; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 90, y + (r() - 0.5) * 90); g.stroke(); }
}, { repeat: true });

export const hallWall = () => make(1024, 1024, (g, w, h) => {
  const r = rng(611);
  fill(g, '#5d4531', w, h);
  blotches(g, w, h, r, 40, '#8a6c4b', [30, 190], 0.32);
  blotches(g, w, h, r, 40, '#2a1c13', [30, 170], 0.36);
  g.fillStyle = 'rgba(150,120,84,.1)';
  for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 22, h);
  speckle(g, w, h, r, 9000, ['#a58761', '#241810'], [1, 4], 0.14);
  const k = g.createLinearGradient(0, h, 0, h * 0.55);
  k.addColorStop(0, 'rgba(18,12,8,.55)'); k.addColorStop(1, 'rgba(18,12,8,0)');
  g.fillStyle = k; g.fillRect(0, 0, w, h);
}, { repeat: true });

export const oldPaint = (base = '#d9cfae') => make(512, 1024, (g, w, h) => {
  const r = rng(613);
  fill(g, base, w, h);
  blotches(g, w, h, r, 20, '#f1e9cc', [50, 200], 0.4);
  blotches(g, w, h, r, 22, '#8f7d55', [30, 170], 0.24);
  grain(g, w, h, r, 90, '#8d7c58', 0.16);
  speckle(g, w, h, r, 700, ['#6a5636', '#f6f0da'], [1, 4], 0.25);
}, { repeat: true });

export const ribbedMat = (base, line, step = 12) => make(256, 256, (g, w, h) => {
  const r = rng(617);
  fill(g, base, w, h);
  g.fillStyle = line;
  for (let y = 0; y < h; y += step) g.fillRect(0, y, w, step * 0.4);
  blotches(g, w, h, r, 14, '#8d8674', [20, 90], 0.16);
  speckle(g, w, h, r, 1400, ['#9a927f', '#0d0c0b'], [1, 3], 0.2);
}, { repeat: true });

export const concrete = () => make(512, 512, (g, w, h) => {
  const r = rng(619);
  fill(g, '#8c908e', w, h);
  blotches(g, w, h, r, 26, '#b9bcb6', [30, 130], 0.35);
  blotches(g, w, h, r, 26, '#474c45', [20, 110], 0.32);
  speckle(g, w, h, r, 9000, ['#c6c8c2', '#3c3f3b'], [1, 3], 0.2);
}, { repeat: true });

// Metre of oxblood tongue-and-groove, ten boards.
export const siding = () => make(512, 512, (g, w, h) => {
  const r = rng(621), n = 10, b = w / n;
  for (let i = 0; i < n; i++) { const v = r() * 18; g.fillStyle = `rgb(${120 + v},${44 + v * 0.5},${40 + v * 0.4})`; g.fillRect(i * b, 0, b + 1, h); }
  grain(g, w, h, r, 120, '#3a1210', 0.22);
  blotches(g, w, h, r, 10, '#c0705c', [40, 140], 0.14);
  for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(24,6,6,.8)'; g.fillRect(i * b, 0, 4, h); g.fillStyle = 'rgba(214,128,112,.35)'; g.fillRect(i * b + 4, 0, 3, h); }
}, { repeat: true });

// Shrinks a canvas and draws it back up, for backdrops that should sit out of focus.
export function soften(g, w, h, k) {
  const c = document.createElement('canvas');
  c.width = w / k; c.height = h / k;
  c.getContext('2d').drawImage(g.canvas, 0, 0, c.width, c.height);
  g.imageSmoothingQuality = 'high';
  g.drawImage(c, 0, 0, w, h);
}

// What stands across the drive: trees with light coming through and a green van half
// behind them. The bottom twentieth is ground, meeting yardGround.
export const yard = () => make(2048, 1024, (g, w, h) => {
  const r = rng(623), ground = h * 0.95;
  const leaves = (n, colors, size, y0, y1) => { for (let i = 0; i < n; i++) { g.globalAlpha = 0.3 + r() * 0.5; g.fillStyle = colors[(r() * colors.length) | 0]; const s = size * (0.4 + r()); g.beginPath(); g.ellipse(r() * w, y0 + r() * (y1 - y0), s, s * 0.6, r() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; };
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#9db38a'); sky.addColorStop(0.5, '#4c6040'); sky.addColorStop(1, '#2a3222');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  blotches(g, w, ground, r, 60, '#c3d6a4', [40, 170], 0.35);
  blotches(g, w, ground, r, 120, '#141c10', [40, 200], 0.5);
  leaves(5200, ['#6f8f4a', '#4d6a36', '#22301a', '#32481f', '#8fa968'], 13, 0, ground);
  g.fillStyle = '#241c17';
  for (let i = 0; i < 8; i++) g.fillRect(r() * w, h * 0.35, 8 + r() * 16, ground - h * 0.35);
  const v = w * 0.56, top = ground - 176;
  g.fillStyle = '#1f5148'; g.beginPath(); g.roundRect(v, top + 58, 340, 100, 14); g.roundRect(v + 62, top, 278, 90, 16); g.fill();
  g.fillStyle = '#17302c'; g.fillRect(v, top + 118, 340, 34);
  g.fillStyle = '#0f1716'; g.fillRect(v + 82, top + 14, 80, 44); g.fillRect(v + 182, top + 14, 130, 44);
  for (const x of [72, 264]) { g.fillStyle = '#0d0d0d'; g.beginPath(); g.arc(v + x, ground - 24, 28, 0, 7); g.fill(); g.fillStyle = '#4b4e4c'; g.beginPath(); g.arc(v + x, ground - 24, 12, 0, 7); g.fill(); }
  for (let i = 0; i < 46; i++) { g.fillStyle = ['#5b4a38', '#4b2a22', '#8b8676', '#33414c', '#2a2a26'][(r() * 5) | 0]; const q = 10 + r() * 34; g.fillRect(w * 0.22 + r() * w * 0.32, ground - q * 0.8, q * (0.6 + r()), q); }
  leaves(1500, ['#3f5a2b', '#59773a', '#20301a'], 15, ground - 90, ground);
  leaves(1300, ['#7f9f58', '#28381c', '#4c6a34'], 11, 0, ground * 0.8);
  soften(g, w, h, 7);
  leaves(420, ['#d8e6b8', '#eef5dc', '#b5cc8a'], 5, 0, ground * 0.9);
  soften(g, w, h, 3);
  g.fillStyle = '#7d7a72'; g.fillRect(0, ground, w, h - ground);
});

// The drive, 16 m by 8: packed dirt and slabs under broken sunlight.
export const yardGround = () => make(1024, 512, (g, w, h) => {
  const r = rng(625);
  fill(g, '#7d7a72', w, h);
  blotches(g, w, h, r, 40, '#565149', [30, 130], 0.5);
  blotches(g, w, h, r, 26, '#4a5636', [16, 70], 0.4);
  for (let i = 0; i < 260; i++) { g.globalAlpha = 0.25 + r() * 0.45; g.fillStyle = '#d2cdbd'; const q = 3 + r() * 13; g.beginPath(); g.ellipse(r() * w, r() * h, q, q * 0.5, r() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  soften(g, w, h, 3);
  speckle(g, w, h, r, 5000, ['#a9a698', '#3f3b34'], [1, 2], 0.3);
});

// Rust-red curtain with pale paisley scrolls.
export const rustCurtain = () => make(512, 512, (g, w, h) => {
  const r = rng(627);
  fill(g, '#8a3d26', w, h);
  blotches(g, w, h, r, 20, '#b8643c', [30, 110], 0.4);
  for (let i = 0; i < 26; i++) {
    const x = ((i % 5) + 0.5 + (((i / 5) | 0) % 2) * 0.5) * (w / 5), y = (((i / 5) | 0) + 0.5) * (h / 5);
    g.save(); g.translate(x, y); g.rotate(r() * 6.3);
    for (const [s, c] of [[42, '#4d1c14'], [33, '#d6a27c'], [22, '#7a2f1f'], [11, '#e6c6a4']]) { g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, s * 0.62, s, 0, 0, 7); g.fill(); }
    g.restore();
  }
}, { repeat: true });

// ---------------------------------------------------------------- bathroom

// Glazed wall, w by h metres, 440 px to the metre. `bands` are heights sprayed over in
// green, `soot` how black the foot of the wall is, `corner` darkens one end of it, and
// `smears` are where a pipe was painted without much care.
const PITCH = 0.155;
export const bathTiles = (wide, high, { seed, base, tints, bands = [], soot = 0.5, corner = 0, chips = 90, smears = [] }) => make(Math.round(wide * 440), Math.round(high * 440), (g, w, h) => {
  const r = rng(seed), t = PITCH * 440, rows = Math.ceil(h / t), cols = Math.ceil(w / t);
  fill(g, base, w, h);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { g.globalAlpha = r() * 0.4; g.fillStyle = tints[(r() * tints.length) | 0]; g.fillRect(i * t, h - (j + 1) * t, t, t); }
  g.globalAlpha = 1;
  blotches(g, w, h, r, 30, tints[0], [50, 220], 0.3);
  // can-sprayed stripes: soft, wandering, darker along the lower edge
  for (const y of bands) {
    const p = r() * 6;
    for (let x = 0; x < w; x += 4) {
      const c = h - y * 440 + Math.sin(x * 0.006 + p) * 9 + Math.sin(x * 0.021 + p) * 4, a = 0.72 + 0.2 * Math.sin(x * 0.011 + p * 2), k = g.createLinearGradient(0, c - 62, 0, c + 46);
      k.addColorStop(0, 'rgba(84,116,62,0)'); k.addColorStop(0.35, `rgba(74,106,54,${a * 0.45})`); k.addColorStop(0.68, `rgba(42,76,40,${a * 0.9})`); k.addColorStop(1, 'rgba(66,96,48,0)');
      g.fillStyle = k; g.fillRect(x, c - 62, 4, 108);
    }
  }
  // joints, wavering and half painted over
  g.strokeStyle = '#33332a';
  const joint = (x0, y0, x1, y1) => { const n = 24; for (let i = 0; i < n; i++) { g.globalAlpha = 0.25 + r() * 0.5; g.lineWidth = 1 + r() * 1.8; g.beginPath(); g.moveTo(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n); g.lineTo(x0 + ((x1 - x0) * (i + 1)) / n, y0 + ((y1 - y0) * (i + 1)) / n); g.stroke(); } };
  for (let j = 1; j < rows; j++) joint(0, h - j * t + (r() - 0.5) * 3, w, h - j * t + (r() - 0.5) * 3);
  for (let i = 1; i < cols; i++) joint(i * t + (r() - 0.5) * 3, 0, i * t + (r() - 0.5) * 3, h);
  g.globalAlpha = 1;
  // runs, flaked spots, fly specks, then the black damp from the floor up
  for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * h * 0.7; g.globalAlpha = 0.1 + r() * 0.2; g.fillStyle = '#5a5636'; g.fillRect(x, y, 1 + r() * 2, 30 + r() * 120); }
  for (let i = 0; i < chips; i++) { g.globalAlpha = 0.5 + r() * 0.5; g.fillStyle = r() < 0.6 ? '#e9e6d8' : '#23382a'; const x = r() * w, y = r() * h, q = 1 + r() ** 3 * 5; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(x + Math.cos(k * 1.05) * q * (0.4 + r()), y + Math.sin(k * 1.05) * q * (0.6 + r() * 1.4)); g.fill(); }
  for (const at of smears) for (let i = 0; i < 90; i++) { const y = r() * h, q = 2 + r() * 8; g.globalAlpha = 0.5 + r() * 0.5; g.fillStyle = r() < 0.7 ? '#17382c' : '#c9c4ae'; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(at * 440 + (r() - 0.35) * 16 + Math.cos(k * 1.05) * q * (0.3 + r()), y + Math.sin(k * 1.05) * q * (0.5 + r())); g.fill(); }
  g.globalAlpha = 1;
  speckle(g, w, h, r, 1500, ['#1c1a12', '#574b2c'], [1, 4], 0.3);
  if (soot > 0.9) for (let i = 0; i < 700; i++) { g.globalAlpha = 0.3 + r() * 0.5; g.fillStyle = '#171410'; const q = 1 + r() * 3; g.fillRect(r() * w, h - r() ** 1.7 * 420, q, q); }
  g.globalAlpha = 1;
  const f = g.createLinearGradient(0, h, 0, h - 270);
  f.addColorStop(0, `rgba(16,12,7,${soot})`); f.addColorStop(0.4, `rgba(44,34,18,${soot * 0.55})`); f.addColorStop(1, 'rgba(50,40,20,0)');
  g.fillStyle = f; g.fillRect(0, 0, w, h);
  if (corner) { const x = corner > 0 ? 0 : w, k = g.createLinearGradient(x, 0, x + Math.sign(corner) * 330, 0); k.addColorStop(0, `rgba(40,30,14,${Math.abs(corner)})`); k.addColorStop(1, 'rgba(40,30,14,0)'); g.fillStyle = k; g.fillRect(0, 0, w, h); }
});

// Metre of five-centimetre mosaic, brick brown under the dirt with stray cream pieces.
export const mosaic = () => make(1024, 1024, (g, w, h) => {
  const r = rng(631), n = 20, t = w / n;
  fill(g, '#2a1610', w, h);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    g.fillStyle = r() < 0.05 ? ['#cdb98e', '#b9a67c', '#d8c9a4'][(r() * 3) | 0] : ['#7d3f22', '#6d331b', '#8a4a2a', '#5b2a18', '#75391d'][(r() * 5) | 0];
    g.fillRect(i * t + 2, j * t + 2, t - 4, t - 4);
  }
  blotches(g, w, h, r, 60, '#150c08', [40, 220], 0.55);
  speckle(g, w, h, r, 2600, ['#160c08', '#c9bda2'], [1, 4], 0.28);
}, { repeat: true });

export const dampCeiling = () => make(1024, 1024, (g, w, h) => {
  const r = rng(633);
  fill(g, '#ddd5c8', w, h);
  blotches(g, w, h, r, 26, '#efe8da', [60, 260], 0.4);
  blotches(g, w, h, r, 46, '#7d7c70', [16, 120], 0.28);
  speckle(g, w, h, r, 1500, ['#54564a', '#e2dacb'], [1, 5], 0.2);
});

// Old bath enamel seen from above, tap end on the left: rust runs and a grey tide.
export const bathEnamel = () => make(1024, 512, (g, w, h) => {
  const r = rng(635);
  fill(g, '#dbd0b9', w, h);
  blotches(g, w, h, r, 26, '#efe8d8', [50, 180], 0.4);
  blotches(g, w, h, r, 20, '#a08d6c', [30, 150], 0.3);
  blotches(g, w * 0.5, h, r, 12, '#8d6a3e', [14, 60], 0.36);
  for (let i = 0; i < 26; i++) { g.globalAlpha = 0.06 + r() * 0.14; g.fillStyle = '#7f5a30'; g.fillRect(r() * w * 0.45, h * (0.25 + r() * 0.5), 30 + r() * 130, 2 + r() * 5); }
  g.globalAlpha = 1;
  speckle(g, w, h, r, 500, ['#6d5531', '#4c4334'], [1, 5], 0.3);
});

// Underside of the lavatory lid, mark of the seat baked into it.
export const grimyLid = () => make(512, 580, (g, w, h) => {
  const r = rng(637);
  fill(g, '#cfc3ab', w, h);
  blotches(g, w, h, r, 20, '#e9e1ce', [40, 140], 0.5);
  for (let i = 0; i < 90; i++) { const s = (r() * 4) | 0, k = r() * 46, x = s === 0 ? k : s === 1 ? w - k : r() * w, y = s === 2 ? k : s === 3 ? h - k : r() * h, q = 8 + r() * 34, c = g.createRadialGradient(x, y, 0, x, y, q); c.addColorStop(0, `rgba(104,62,24,${0.3 + r() * 0.4})`); c.addColorStop(1, 'rgba(104,62,24,0)'); g.fillStyle = c; g.fillRect(x - q, y - q, q * 2, q * 2); }
  g.lineWidth = 9; g.strokeStyle = 'rgba(92,58,28,.8)'; g.beginPath(); g.ellipse(w / 2, h * 0.44, w * 0.37, h * 0.35, 0, 0, 7); g.stroke();
  g.lineWidth = 26; g.strokeStyle = 'rgba(120,84,44,.25)'; g.stroke();
  speckle(g, w, h, r, 380, ['#3d2a16', '#6f4c26', '#8b8066'], [2, 7], 0.5);
});

// Out of the bathroom window: white sky, bluish growth, the neighbour's lean-to and its strut.
export const bathView = () => make(1024, 700, (g, w, h) => {
  const r = rng(639);
  fill(g, '#ffffff', w, h);
  g.fillStyle = '#a9c4dc'; g.beginPath(); g.moveTo(0, h * 0.68); g.lineTo(w * 0.2, h * 0.73); g.lineTo(w * 0.42, h * 0.52); g.lineTo(w * 0.62, h * 0.24); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  for (let i = 0; i < 900; i++) { g.globalAlpha = 0.25 + r() * 0.4; g.fillStyle = ['#7f9fbe', '#6c8cab', '#dbeaf7', '#8fb0cb'][(r() * 4) | 0]; const x = r() * w * 0.7, q = 5 + r() * 20; g.beginPath(); g.ellipse(x, h * (x > w * 0.35 ? 0.36 : 0.7) + r() * h * 0.55, q, q * 0.6, r() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  g.fillStyle = '#8ea9c6'; g.beginPath(); g.moveTo(w * 0.7, 0); g.lineTo(w * 0.77, 0); g.lineTo(w * 0.72, h); g.lineTo(w * 0.64, h); g.fill();
  g.fillStyle = '#5b6f74'; g.beginPath(); g.moveTo(w * 0.77, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(w * 0.72, h); g.fill();
  g.fillStyle = '#34434a'; g.fillRect(w * 0.84, h * 0.5, w * 0.16, h * 0.07); g.fillRect(w * 0.9, h * 0.5, w * 0.022, h * 0.4); g.fillRect(w * 0.76, h * 0.84, w * 0.24, h * 0.05);
  g.strokeStyle = '#a08f96'; g.lineWidth = 24; g.beginPath(); g.moveTo(w * 0.76, h * 0.86); g.lineTo(w * 0.98, h * 0.02); g.stroke();
  for (const k of [3, 6, 10]) soften(g, w, h, k);
});

// Pane of a door with daylight behind it, papered over from below; the paper is torn along
// the top and lets the light through above that.
export const tornPane = () => make(256, 192, (g, w, h) => {
  const r = rng(671), d = g.createLinearGradient(0, 0, w, h);
  d.addColorStop(0, '#5fa6e6'); d.addColorStop(0.5, '#8cc6f4'); d.addColorStop(1, '#559cdc');
  g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h * 0.86);
  for (let x = w; x >= 0; x -= 9) g.lineTo(x, h * (0.87 + Math.sin(x * 0.05) * 0.035 + (r() - 0.5) * 0.06));
  g.fillStyle = d; g.fill();
  g.fillStyle = 'rgba(30,24,36,.85)'; g.beginPath(); g.moveTo(w * 0.4, 0); g.lineTo(w * 0.52, h * 0.1); g.lineTo(w * 0.7, h * 0.07); g.lineTo(w * 0.86, 0); g.fill();
});
