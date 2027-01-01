// Surfaces of the yard, painted on canvases like those indoors.
import * as THREE from 'three';
import { rng, make, fill, speckle, blotches, grain, soften } from '../room/textures.js';
import { HAZE } from '../daylight.js';
import { sward } from './season.js';

// Canvas that is painted over again, with texture.userData.paint(...), as things change.
function painted(w, h, draw, options) {
  let g;
  const texture = make(w, h, (c) => { g = c; }, options);
  texture.userData.paint = (...now) => { g.clearRect(0, 0, w, h); draw(g, w, h, ...now); texture.needsUpdate = true; };
  return texture;
}

// The patch of land that groundTint covers: x0, x1, z0, z1.
export const LAND = [-14, 32, -34, 26];

// What the ground is made of, seen from above: the grey concrete path past the steps, the
// gravel drive along the house, dry grass and trodden earth. To be painted for the season.
export const groundTint = () => painted(1380, 1800, (g, w, h, season) => {
  const G = sward(season), r = rng(801), [x0, x1, z0, z1] = LAND, X = (x) => ((x - x0) / (x1 - x0)) * w, Z = (z) => ((z - z0) / (z1 - z0)) * h, m = w / (x1 - x0);
  fill(g, '#756c5c', w, h);
  const patch = (color, pts, blur) => { g.save(); g.filter = `blur(${blur}px)`; g.fillStyle = color; g.beginPath(); for (const [x, z] of pts) g.lineTo(X(x), Z(z)); g.fill(); g.restore(); };
  const dabs = (n, colors, [a, b, c, d], size, alpha) => { for (let i = 0; i < n; i++) { g.globalAlpha = alpha * (0.3 + r() * 0.7); g.fillStyle = colors[(r() * colors.length) | 0]; const s = size * m * (0.3 + r()); g.beginPath(); g.ellipse(X(a + r() * (b - a)), Z(c + r() * (d - c)), s, s * (0.4 + r() * 0.6), r() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; };
  patch(G('#8a7f58'), [[-14, -34], [10, -34], [9.4, -11.5], [6.6, -10.2], [-14, -8]], 12);
  dabs(900, ['#a39669', '#7d7747', '#5f6f35', '#6b5d42', '#b5a77d'].map(G), [-14, 9.4, -34, -10], 0.35, 0.5);
  dabs(60, ['#54702c', '#4d6a2a'].map(G), [5, 11, -21, -14], 0.4, 0.6);
  patch(G('#6d7045'), [[-14, 4.8], [10.8, 4.8], [10.8, 14], [-14, 14]], 10);
  dabs(700, ['#7f7f4a', '#5c6a34', '#8b7f58', '#6d6038'].map(G), [-14, 11, 4.8, 14], 0.3, 0.5);
  patch('#7a7a7b', [[7.2, -9.2], [12.6, -8.6], [12.3, -14], [11.6, -21], [9.9, -21], [9.8, -12], [7.2, -10.8]], 7);
  patch('#5d564c', [[12.4, -14], [19.2, -14], [19.2, -4], [13.4, -4], [12.2, -9]], 12);
  patch('#a99c86', [[11.1, -8.2], [13.4, -7.4], [14, -3.5], [19.2, -2], [19.2, 14.6], [11, 14.6], [11, 5]], 14);
  dabs(500, ['#c0b39c', '#93866f', '#b7aa93', '#7f745f'], [11, 19.2, -8, 14.4], 0.35, 0.35);
  for (const x of [14.6, 16.2]) patch('rgba(196,184,162,.8)', [[x - 0.3, -2], [x + 0.3, -2], [x + 0.5, 14.4], [x - 0.1, 14.4]], 9);
  dabs(260, ['#7f7e48', '#6a6f3a', '#857a52'].map(G), [13.1, 14.3, -1, 12], 0.22, 0.6);
  dabs(200, ['#7f7e48', '#6a6f3a'].map(G), [15.1, 15.7, 0, 12], 0.2, 0.5);
  dabs(900, ['#4b4338', '#8d7f69', '#3b352d', '#a08f74'], [6.5, 19, -21, -8], 0.06, 0.7);
  dabs(1500, ['#4b4338', '#8d7f69', '#c8bda8'], [11, 19, -8, 14], 0.045, 0.6);
  patch(G('#8c8259'), [[-14, 20.8], [32, 20.8], [32, 26], [-14, 26]], 4);
  dabs(500, ['#a79a6c', '#6f6d3c', '#74694b'].map(G), [-14, 32, 20.8, 26], 0.4, 0.5);
  // the strip west of the house: rank green, dark and damp at the foot of the wall
  patch(G('#5c5c38'), [[-3, -13.5], [1, -12.5], [4.2, -9.4], [3.6, -7.2], [0, -7.2], [-3, -9]], 16);
  patch(G('#48562a'), [[-3, -11.5], [-0.4, -10.8], [0.6, -7.6], [-0.1, -6.9], [0.05, 4.6], [0.8, 14], [-3, 14]], 9);
  dabs(800, ['#3d5a22', '#5a7a30', '#37431f', '#6b6a3a', '#4c4630'].map(G), [-3, 0.1, -12, 14], 0.16, 0.6);
  patch('#322d24', [[-3.1, -28], [-2.72, -28], [-2.62, 14], [-3.1, 14]], 4);
  soften(g, w, h, 1.4);
});

// Close-up grit to multiply that with: mid grey stands for no change.
export const grit = () => make(1024, 1024, (g, w, h) => {
  const r = rng(803);
  fill(g, '#828282', w, h);
  blotches(g, w, h, r, 40, '#a0a0a0', [40, 160], 0.4); blotches(g, w, h, r, 40, '#5c5c5c', [30, 140], 0.4);
  speckle(g, w, h, r, 9000, ['#3c3c3c', '#c8c8c8', '#6a6a6a', '#e6e6e6'], [1, 4], 0.4);
  for (let i = 0; i < 900; i++) { const x = r() * w, y = r() * h, s = 2 + r() ** 3 * 12, v = 90 + r() * 120; g.fillStyle = 'rgba(30,30,30,.5)'; g.beginPath(); g.ellipse(x + 1.5, y + 1.5, s, s * 0.75, i, 0, 7); g.fill(); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(x, y, s, s * 0.7, i, 0, 7); g.fill(); }
}, { repeat: true, data: true });

export const cobbles = () => make(1024, 1024, (g, w, h) => {
  const r = rng(805), n = 16, s = w / n;
  fill(g, '#5a5148', w, h);
  for (let j = 0; j < n; j++) for (let i = 0; i <= n; i++) {
    const x = (i + (j % 2) * 0.5) * s, y = (j + 0.5) * s, v = r() * 46, d = 3 + r() * 5;
    g.fillStyle = `rgb(${142 + v},${130 + v * 0.95},${120 + v * 0.9})`;
    for (const k of [0, -w]) { g.beginPath(); g.roundRect(x - s / 2 + d + k, y - s / 2 + d, s - d * 2, s - d * 2, 12); g.fill(); }
  }
  speckle(g, w, h, r, 5000, ['#3d372f', '#d8ccba'], [1, 3], 0.25);
  blotches(g, w, h, r, 14, '#3f382e', [60, 240], 0.3);
}, { repeat: true });

export const plaster = (base, stain, seed) => make(1024, 512, (g, w, h) => {
  const r = rng(seed);
  fill(g, base, w, h);
  blotches(g, w, h, r, 34, stain, [40, 220], 0.35); blotches(g, w, h, r, 20, '#ffffff', [30, 150], 0.12);
  for (let i = 0; i < 50; i++) { g.strokeStyle = `rgba(40,36,34,${0.1 + r() * 0.25})`; g.lineWidth = 0.6 + r(); g.beginPath(); let x = r() * w, y = r() * h; for (let k = 0; k < 9; k++) { g.lineTo(x, y); x += (r() - 0.5) * 34; y += r() * 26; } g.stroke(); }
  const d = g.createLinearGradient(0, h * 0.6, 0, h); d.addColorStop(0, 'rgba(50,46,40,0)'); d.addColorStop(1, 'rgba(50,46,40,.55)'); g.fillStyle = d; g.fillRect(0, 0, w, h);
  speckle(g, w, h, r, 1800, ['#3a3632', '#f3f0e8'], [1, 3], 0.18);
}, { repeat: true });

// Half a metre of painted sheet iron, ribs upright.
export const ribs = (light, mid, dark, seed) => make(512, 512, (g, w, h) => {
  const r = rng(seed), n = 6, b = w / n;
  for (let i = 0; i < n; i++) { const d = g.createLinearGradient(i * b, 0, (i + 1) * b, 0); d.addColorStop(0, dark); d.addColorStop(0.18, mid); d.addColorStop(0.45, light); d.addColorStop(0.8, mid); d.addColorStop(1, dark); g.fillStyle = d; g.fillRect(i * b, 0, b + 1, h); }
  blotches(g, w, h, r, 8, dark, [50, 200], 0.3);
}, { repeat: true });

// Lapped boards lying level, eight to the metre.
export const lapBoards = () => make(1024, 1024, (g, w, h) => {
  const r = rng(807), n = 8, b = h / n;
  for (let i = 0; i < n; i++) { const v = r() * 20; g.fillStyle = `rgb(${134 + v},${50 + v * 0.6},${46 + v * 0.5})`; g.fillRect(0, i * b, w, b + 1); }
  grain(g, w, h, r, 160, '#4a1614', 0.25, false);
  blotches(g, w, h, r, 14, '#c98270', [50, 190], 0.18); blotches(g, w, h, r, 10, '#4c1a18', [50, 190], 0.25);
  for (let i = 0; i < n; i++) { const d = g.createLinearGradient(0, i * b, 0, i * b + 22); d.addColorStop(0, 'rgba(22,6,6,.85)'); d.addColorStop(1, 'rgba(22,6,6,0)'); g.fillStyle = d; g.fillRect(0, i * b, w, 22); g.fillStyle = 'rgba(232,150,134,.35)'; g.fillRect(0, (i + 1) * b - 5, w, 4); }
}, { repeat: true });

export const roofing = () => make(512, 512, (g, w, h) => {
  const r = rng(809);
  fill(g, '#57524d', w, h);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 9; i++) { const v = r() * 26; g.fillStyle = `rgb(${76 + v},${71 + v},${66 + v})`; g.fillRect((i - (j % 2) * 0.5) * 64 + 2, j * 64, 60, 58); }
  blotches(g, w, h, r, 14, '#6c7048', [30, 110], 0.35);
}, { repeat: true });

export const tarpaulin = () => make(1024, 512, (g, w, h) => {
  const r = rng(811);
  fill(g, '#2f8375', w, h);
  blotches(g, w, h, r, 26, '#62b3a2', [40, 220], 0.35); blotches(g, w, h, r, 26, '#124c44', [40, 200], 0.4);
  for (let i = 0; i < 60; i++) { g.strokeStyle = r() < 0.5 ? 'rgba(160,220,206,.13)' : 'rgba(8,44,40,.22)'; g.lineWidth = 2 + r() * 7; g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.quadraticCurveTo(x + (r() - 0.5) * 90, y + 70, x + (r() - 0.5) * 140, y + 100 + r() * 170); g.stroke(); }
  for (const x of [0.33, 0.66]) { g.fillStyle = 'rgba(10,50,44,.5)'; g.fillRect(w * x, 0, 4, h); }
  soften(g, w, h, 1.6);
});

// One frond of yew or thuja on a clear ground.
export const sprig = () => make(256, 256, (g, w, h) => {
  const r = rng(813);
  g.lineCap = 'round';
  const shoot = (x, y, a, len, level) => {
    const n = level ? 8 : 8;
    for (let i = 0; i < n; i++) {
      const q = len / n, nx = x + Math.cos(a) * q, ny = y + Math.sin(a) * q;
      g.strokeStyle = level ? '#8f8f8f' : '#5c5548'; g.lineWidth = level ? 2.5 : 4; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
      if (!level) for (const s of [-1, 1]) shoot(nx, ny, a + s * (0.7 + r() * 0.3), len * (0.46 - i * 0.03), 1);
      else for (const s of [-1, 1]) { const v = 120 + r() * 135; g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 4; g.beginPath(); g.moveTo(nx, ny); g.lineTo(nx + Math.cos(a + s * 0.9) * 10, ny + Math.sin(a + s * 0.9) * 10); g.stroke(); }
      x = nx; y = ny; a += (r() - 0.5) * 0.12;
    }
  };
  shoot(w / 2, h - 8, -Math.PI / 2, h * 0.86, 0);
});

export const blades = () => make(256, 256, (g, w, h) => {
  const r = rng(815);
  g.lineCap = 'round';
  for (let i = 0; i < 30; i++) { const x = w * (0.2 + r() * 0.6), v = 130 + r() * 125, l = (r() - 0.5) * 200; g.strokeStyle = `rgb(${v},${v},${v * 0.92})`; g.lineWidth = 2 + r() * 3.5; g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + l * 0.2, h * 0.5, x + l, h * (0.05 + r() * 0.55)); g.stroke(); }
});

export const wire = (color = '#8d918f', width = 5) => make(256, 256, (g, w, h) => {
  g.strokeStyle = color; g.lineWidth = width;
  for (let i = -8; i < 16; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + h, h); g.moveTo(i * 32, 0); g.lineTo(i * 32 - h, h); g.stroke(); }
}, { repeat: true });

// Dark blue fleece blanket: pale swirls and a red border along its hanging edge.
export const blanket = () => make(512, 512, (g, w, h) => {
  const r = rng(817);
  fill(g, '#1f3054', w, h);
  blotches(g, w, h, r, 14, '#0c1226', [40, 140], 0.7);
  for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(${130 + r() * 90},${150 + r() * 80},${190 + r() * 60},${0.25 + r() * 0.4})`; g.lineWidth = 3 + r() * 10; g.beginPath(); g.arc(w * (0.25 + r() * 0.5), h * (0.1 + r() * 0.5), 40 + r() * 170, r() * 6, r() * 6 + 1.6); g.stroke(); }
  g.fillStyle = '#c8261f'; g.fillRect(0, h * 0.87, w, h * 0.13);
  soften(g, w, h, 2);
}, { repeat: true });

// Label on the waste bins.
export const binLabel = (bio) => make(256, 512, (g, w, h) => {
  fill(g, bio ? '#8a4b22' : '#3c4045', w, h);
  g.fillStyle = '#2f74c4'; g.fillRect(0, 0, w, h * 0.36);
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = '600 62px Helvetica'; g.fillText('KOMA', w / 2, h * 0.23);
  g.font = '600 32px Helvetica'; g.fillText(bio ? 'BIO' : 'ZMIESZANE', w / 2, h * 0.46);
  g.font = '18px Helvetica'; g.fillText(bio ? 'ODPADY KUCHENNE' : 'ODPADY KOMUNALNE', w / 2, h * 0.53);
  g.beginPath(); g.arc(w / 2, h * 0.75, 52, 0, 7); g.fill();
  g.fillStyle = bio ? '#8a4b22' : '#3c4045'; g.beginPath(); g.ellipse(w / 2, h * 0.76, 18, 30, 0, 0, 7); g.fill();
});

// Glass seen from outside: sky in the upper panes, a net curtain behind.
export const streetGlass = (seed) => make(256, 256, (g, w, h) => {
  const r = rng(seed), d = g.createLinearGradient(0, 0, w * 0.4, h);
  d.addColorStop(0, '#9fb4cc'); d.addColorStop(0.45, '#64748a'); d.addColorStop(1, '#2d343d');
  g.fillStyle = d; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(226,230,232,${r() * 0.3})`; g.fillRect(r() * w, 0, 4 + r() * 12, h * (0.7 + r() * 0.3)); }
});

// White at the skyline, blue overhead, whitest around the sun or the moon. Towards evening
// it goes orange where the sun is going down and a deeper blue above. Painted over again
// with paint(sky) as the day goes on, with the clouds there are.
const CLEAR = ['#6d9ce6', '#a9c6f3', '#e2ecfb', '#f7f9fc'], EVENING = ['#2b4784', '#5d7bb4', '#a3a2bd', '#d3ab9c'];
// Clouds, as seen from below on a flat ceiling: 0 to 1 over the upper part of the picture,
// each value as likely as any other.
const CLOUD = { w: 512, h: 133 };
function clouds() {
  const { w, h } = CLOUD, r = rng(839), grid = Float32Array.from({ length: 65536 }, r), out = new Float32Array(w * h), at = (x, y) => grid[((y & 255) << 8) | (x & 255)];
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, k = y - j, a = f * f * (3 - 2 * f), b = k * k * (3 - 2 * k); return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; };
  let sum = 0, square = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const down = ((y + 0.5) / h) * 0.5 * Math.PI, far = (Math.sin(down) / (Math.cos(down) + 0.14)) * 2.6, a = (x / w) * Math.PI * 2, px = Math.cos(a) * far + 90, py = Math.sin(a) * far + 90;
    let v = 0; for (let o = 0, s = 1; o < 5; o++, s *= 2.07) v += noise(px * s, py * s) / (1.35 * s ** 0.85);
    out[y * w + x] = v; sum += v; square += v * v;
  }
  const mean = sum / out.length, wide = Math.sqrt(square / out.length - mean * mean);
  return out.map((v) => 1 / (1 + Math.exp((-1.702 * (v - mean)) / wide)));
}

export function sky() {
  const w = 1024, h = 512; let g;
  const texture = make(w, h, (c) => { g = c; });
  const glow = (dir, [red, green, blue], much, reach, flat = 1) => {
    if (much <= 0) return;
    const u = Math.atan2(dir.z, -dir.x) / (Math.PI * 2), y = (Math.acos(dir.y) / Math.PI) * h, c = (a) => `rgba(${red},${green},${blue},${a * much})`;
    g.save(); g.beginPath(); g.rect(0, 0, w, h * 0.52); g.clip();
    for (const k of [-w, 0, w]) { const s = g.createRadialGradient(0, 0, 0, 0, 0, w * reach); s.addColorStop(0, c(1)); s.addColorStop(0.3, c(0.7)); s.addColorStop(1, c(0)); g.setTransform(1, 0, 0, flat, u * w + k, y); g.fillStyle = s; g.fillRect(-w * reach, -w * reach, w * reach * 2, w * reach * 2); }
    g.restore();
  };
  let field;
  const veil = new OffscreenCanvas(CLOUD.w, CLOUD.h), ink = veil.getContext('2d');
  texture.userData.paint = ({ glow: bright, low, night, clear, weather: { cloud, fog, cover } }) => {
    const late = low * (1 - night), d = g.createLinearGradient(0, 0, 0, h * 0.52), day = [255, 253, 246], at = (t) => day.map((v, i) => Math.round(v + ([255, 176, 92][i] - v) * t));
    [0, 0.45, 0.8, 1].forEach((stop, i) => d.addColorStop(stop, `#${new THREE.Color(CLEAR[i]).lerp(new THREE.Color(EVENING[i]), late).getHexString()}`));
    fill(g, `#${new THREE.Color('#9a958a').lerp(new THREE.Color('#dfe5ee'), cover).getHexString()}`, w, h);
    g.fillStyle = d; g.fillRect(0, 0, w, h * 0.52);
    glow(bright, [255, 158, 78], late * 0.95, 0.4, 0.3);
    glow(bright, at(late * 0.7), (1 - night) * (0.25 + 0.75 * clear), 0.3 - 0.14 * late);
    glow(HAZE, day, night * clear, 0.3);
    if (cloud > 0.02) {
      field ??= clouds();
      // thin edges white, or orange at sundown, and what is thick grey underneath
      const thin = [246, 247, 249].map((v, i) => v + ([255, 176, 120][i] - v) * late * 0.8), thick = [158, 165, 175].map((v, i) => v + ([150, 118, 122][i] - v) * late * 0.6), dim = 1 - 0.35 * night, img = ink.createImageData(CLOUD.w, CLOUD.h);
      for (let i = 0; i < field.length; i++) {
        const over = field[i] - 1 + cloud * 1.25, a = Math.min(1, Math.max(0, over * 4.5)), t = Math.min(1, Math.max(0, over * 1.1 + 0.1 * cloud)) * (1 - 0.25 * cloud);
        for (let k = 0; k < 3; k++) img.data[i * 4 + k] = (thin[k] + (thick[k] - thin[k]) * t) * dim;
        img.data[i * 4 + 3] = 255 * a * a * (3 - 2 * a);
      }
      ink.putImageData(img, 0, 0);
      g.imageSmoothingQuality = 'high'; g.drawImage(veil, 0, 0, w, h * 0.5); g.drawImage(veil, 0, CLOUD.h - 1, CLOUD.w, 1, 0, h * 0.5, w, h * 0.02);
    }
    if (fog > 0.02) { g.fillStyle = `rgba(222,226,230,${0.96 * Math.min(1, fog * 1.2)})`; g.fillRect(0, 0, w, h * 0.52); }
    texture.needsUpdate = true;
  };
  return texture;
}

// Woods and low hills along the horizon, all the way round: leafless, or as full as the
// trees are on the day, and with `cover` snow on the fields below.
export const skyline = () => painted(4096, 256, (g, w, h, season, cover = 0) => {
  const r = rng(819), full = season?.tree ?? 0, turn = season && season.day > 200 ? season.turn : 0, leafy = [78, 96, 62].map((v, i) => v + ([148, 108, 52][i] - v) * turn * 0.8);
  const mixed = (rgb, to, t) => rgb.map((v, i) => Math.round(v + (to[i] - v) * t)), white = [222, 228, 236];
  g.beginPath(); g.moveTo(0, h);
  for (let x = 0; x <= w; x += 8) { const a = (x / w) * Math.PI * 2; g.lineTo(x, h * (0.72 + Math.sin(a * 3) * 0.07 + Math.sin(a * 7 + 1) * 0.04) - r() * 5); }
  g.lineTo(w, h); g.fillStyle = `rgb(${mixed(mixed([141, 146, 154], [118, 134, 128], full), white, cover * 0.35)})`; g.fill();
  for (let i = 0; i < 2600; i++) {
    const x = r() * w, t = h * (0.2 + r() * 0.5), v = 70 + r() * 50, tint = mixed([v + 14, v + 4, v - 4], leafy.map((c) => c * (0.55 + v / 190)), full);
    g.strokeStyle = `rgba(${tint},.55)`; g.lineWidth = 0.8 + r() * 1.4; g.beginPath(); g.moveTo(x, h); g.lineTo(x + (r() - 0.5) * 10, t); g.stroke();
    for (let k = 0; k < 4; k++) { const y = t + (h - t) * r() * 0.6; g.beginPath(); g.moveTo(x, y + 14); g.lineTo(x + (r() - 0.5) * 34, y - 12); g.stroke(); }
    if (full > 0.05 && i % 2) { g.fillStyle = `rgba(${tint},${0.75 * full})`; g.beginPath(); g.ellipse(x, t + (h - t) * 0.35, 14 + (v - 70) * 0.3, (h - t) * 0.42, 0, 0, 7); g.fill(); }
  }
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${mixed([50 + r() * 30, 62 + r() * 30, 44 + r() * 16], white, cover * 0.3)},.8)`; const x = r() * w, s = 8 + r() * 22; g.beginPath(); g.ellipse(x, h * 0.86, s, s * 1.5, 0, 0, 7); g.fill(); }
  g.fillStyle = `rgb(${mixed([111, 106, 88], [104, 122, 74], season ? season.green * 0.8 : 0).map((v, i) => Math.round(v + (white[i] - v) * cover))})`; g.fillRect(0, h * 0.93, w, h);
}, { repeat: true });

// Cracked bark, near white so that a tint gives it its colour. One metre square.
export const bark = () => make(512, 512, (g, w, h) => {
  const r = rng(821);
  fill(g, '#cfc8bf', w, h);
  blotches(g, w, h, r, 30, '#8d867c', [30, 120], 0.5);
  g.lineCap = 'round';
  for (let i = 0; i < 420; i++) { let x = r() * w, y = r() * h; const v = r() < 0.7; g.strokeStyle = v ? `rgba(58,50,44,${0.15 + r() * 0.35})` : `rgba(255,250,240,${0.2 + r() * 0.3})`; g.lineWidth = 2 + r() * 6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (r() - 0.5) * 22; y += 12 + r() * 26; g.lineTo(x, y); } g.stroke(); }
}, { repeat: true });

// Rough field stones bedded in mortar.
export const stones = () => make(1024, 512, (g, w, h) => {
  const r = rng(823);
  fill(g, '#8b8272', w, h);
  for (let j = 0; j < 4; j++) for (let x = -40, y = j * h / 4; x < w;) { const l = 90 + r() * 110, v = r() * 50, q = h / 4; g.fillStyle = `rgb(${120 + v},${110 + v * 0.95},${94 + v * 0.85})`; g.beginPath(); g.roundRect(x + 6, y + 6 + r() * 5, l - 12, q - 14, 26); g.fill(); g.fillStyle = 'rgba(40,34,28,.35)'; g.fillRect(x + 16, y + q - 14, l - 34, 5); x += l; }
  speckle(g, w, h, r, 5000, ['#4f483d', '#d5cbb6'], [1, 4], 0.25);
}, { repeat: true });

// Fence slabs of cast concrete, 2 m by 0.5 m, one above the other: the top one new and pale,
// those below it stained and damp. Daylight shows here and there through the joints.
export const slabs = () => make(1024, 1024, (g, w, h) => {
  const r = rng(825), q = h / 4;
  for (let j = 0; j < 4; j++) {
    const y = j * q, low = j > 0;
    g.save(); g.beginPath(); g.rect(0, y, w, q); g.clip(); g.translate(0, y);
    fill(g, ['#bcb19e', '#aaa08e', '#a29886', '#988e7d'][j], w, q);
    blotches(g, w, q, r, low ? 30 : 12, low ? '#c2b9a6' : '#cdc4b2', [30, 150], low ? 0.4 : 0.25);
    blotches(g, w, q, r, low ? 34 : 12, low ? '#645e52' : '#978e7f', [30, 160], low ? 0.34 : 0.3);
    speckle(g, w, q, r, 2600, ['#c9c9c6', '#4a4b49'], [1, 3], 0.18);
    for (let i = 0; i < (low ? 26 : 12); i++) { const x = r() * w, l = q * (0.15 + r() * 0.7), d = g.createLinearGradient(0, 0, 0, l); d.addColorStop(0, `rgba(52,52,50,${low ? 0.45 : 0.22})`); d.addColorStop(1, 'rgba(52,52,50,0)'); g.fillStyle = d; g.fillRect(x, 0, 3 + r() * 16, l); }
    for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(38,37,36,.6)'; g.beginPath(); g.ellipse(r() * w, r() * q, 2 + r() * 5, 2 + r() * 4, 0, 0, 7); g.fill(); }
    const d = g.createLinearGradient(0, q * 0.55, 0, q); d.addColorStop(0, 'rgba(48,48,46,0)'); d.addColorStop(1, `rgba(48,46,42,${low ? 0.34 : 0.2})`); g.fillStyle = d; g.fillRect(0, 0, w, q);
    if (low) {
      // joint: a ragged dark line with slits of light
      g.lineCap = 'round'; g.strokeStyle = '#232322'; g.lineWidth = 7; g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, 3 + Math.sin((x / w) * 6.283 * 2 + j) * 2 + r() * 3); g.stroke();
      for (let i = 0; i < 4; i++) { const x = r() * w * 0.85, l = 30 + r() * 110; g.strokeStyle = '#ffffff'; g.lineWidth = 3 + r() * 3; g.beginPath(); g.moveTo(x, 4); g.lineTo(x + l, 5 + r() * 3); g.stroke(); }
    }
    g.restore();
  }
}, { repeat: true });

// One leaf from (x, y) in direction a, l long and w wide, its halves unequally lit.
function leaf(g, x, y, a, l, w, v) {
  g.save(); g.translate(x, y); g.rotate(a);
  for (const s of [-1, 1]) { const k = v * (s < 0 ? 1 : 0.78); g.fillStyle = `rgb(${k},${k},${k})`; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * 0.25, s * w * 0.75, l * 0.7, s * w * 0.6, l, 0); g.closePath(); g.fill(); }
  g.restore();
}

// Twig of a fruit tree with a dozen narrow leaves, pale so that a tint gives the colour.
export const foliage = () => make(256, 256, (g, w, h) => {
  const r = rng(827);
  g.lineCap = 'round'; g.strokeStyle = '#4c453c'; g.lineWidth = 4;
  for (const [x0, x1, bend] of [[0.5, 0.42, -22], [0.52, 0.72, 20]]) {
    const at = (t) => [w * (x0 + (x1 - x0) * t) + Math.sin(t * 3.1) * bend, h * (0.97 - 0.82 * t)];
    g.beginPath(); for (let t = 0; t <= 1.01; t += 0.1) g.lineTo(...at(t)); g.stroke();
    for (let i = 0; i < 9; i++) { const t = 0.14 + i * 0.1, [x, y] = at(t), s = i % 2 ? 1 : -1; leaf(g, x, y, -Math.PI / 2 + s * (0.75 + r() * 0.7), 50 + r() * 26, 15 + r() * 7, 150 + r() * 105); }
    leaf(g, ...at(1), -Math.PI / 2 + (r() - 0.5), 42, 15, 235);
  }
});

// Vine leaf: five lobes, curled and torn at the edge.
function lobed(g, r, x, y, a, s, v) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(1, 0.72 + r() * 0.4); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath();
  for (let i = 0; i <= 40; i++) { const t = (i / 40) * 6.283, k = s * (0.76 + 0.15 * Math.cos(t * 5) + r() * 0.1) * (1 - 0.35 * Math.exp(-((t - 3.14) ** 2) * 6)); g.lineTo(Math.cos(t) * k, Math.sin(t) * k); }
  g.fill();
  g.strokeStyle = `rgba(40,34,26,.45)`; g.lineWidth = Math.max(1, s * 0.05); for (const t of [-1.25, -0.6, 0, 0.6, 1.25]) { g.beginPath(); g.moveTo(-s * 0.5, 0); g.lineTo(Math.cos(t) * s * 0.7, Math.sin(t) * s * 0.7); g.stroke(); }
  g.fillStyle = 'rgba(30,24,18,.35)'; g.beginPath(); g.ellipse(s * 0.1, s * 0.3, s * 0.45, s * 0.2, 0.4, 0, 7); g.fill();
  g.restore();
}
export const vineLeaf = () => make(128, 128, (g, w, h) => lobed(g, rng(829), w * 0.52, h * 0.5, Math.PI / 2, w * 0.5, 235));
// Withered vine leaves hanging from a bit of cane.
export const withered = () => make(256, 256, (g, w, h) => {
  const r = rng(831);
  g.lineCap = 'round'; g.strokeStyle = '#8c7a68'; g.lineWidth = 4;
  for (const k of [0.3, 0.62]) { g.beginPath(); g.moveTo(w * k, 0); g.quadraticCurveTo(w * (k + 0.16), h * 0.4, w * (k - 0.04), h * 0.95); g.stroke(); }
  for (let i = 0; i < 13; i++) lobed(g, r, w * (0.16 + r() * 0.68), h * (0.14 + r() * 0.72), Math.PI / 2 + (r() - 0.5) * 1.1, 22 + r() * 16, 110 + r() * 145);
});

// Varnished softwood boards lying level, eight in 1.1 m.
export const varnished = () => make(1024, 1024, (g, w, h) => {
  const r = rng(833), n = 8, b = h / n;
  for (let i = 0; i < n; i++) { const v = r() * 22; g.fillStyle = `rgb(${158 + v},${74 + v * 0.8},${35 + v * 0.5})`; g.fillRect(0, i * b, w, b + 1); }
  grain(g, w, h, r, 150, '#7a3c12', 0.28, false);
  for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(112,56,22,${0.35 + r() * 0.4})`; g.beginPath(); g.ellipse(r() * w, r() * h, 3 + r() * 6, 3 + r() * 3, 0, 0, 7); g.fill(); }
  for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(46,16,4,.95)'; g.fillRect(0, i * b, w, 17); g.fillStyle = 'rgba(255,222,170,.3)'; g.fillRect(0, i * b + 17, w, 5); }
}, { repeat: true });

// Pressed metal roof tiles, two by two to the repeat.
export const metalTile = () => make(256, 256, (g, w, h) => {
  const n = 2, a = w / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const d = g.createLinearGradient(i * a, 0, (i + 1) * a, 0); d.addColorStop(0, '#8d2c34'); d.addColorStop(0.35, '#cf5a60'); d.addColorStop(0.7, '#b8434b'); d.addColorStop(1, '#8d2c34'); g.fillStyle = d; g.fillRect(i * a, j * a, a + 1, a + 1);
    g.fillStyle = 'rgba(74,14,20,.6)'; g.fillRect(i * a, (j + 1) * a - 16, a, 16);
  }
}, { repeat: true });

// --- the street gate ---

// Ribbed bar: slanting ribs, to go round and up it many times over.
export const ribbed = () => {
  const t = make(64, 64, (g, w, h) => {
    fill(g, '#b4b4b4', w, h);
    for (let k = -4; k < 8; k++) { const y = (k * h) / 4; g.lineWidth = 7; g.strokeStyle = '#ffffff'; g.beginPath(); g.moveTo(-2, y); g.lineTo(w + 2, y + h / 4); g.stroke(); g.lineWidth = 3; g.strokeStyle = '#5c5c5c'; g.beginPath(); g.moveTo(-2, y + 6); g.lineTo(w + 2, y + h / 4 + 6); g.stroke(); }
  }, { repeat: true });
  t.repeat.set(24, 30);
  return t;
};

// Green paint coming off a steel post in flakes.
export const flaking = (base) => make(128, 1024, (g, w, h) => {
  const r = rng(1103);
  fill(g, base, w, h);
  blotches(g, w, h, r, 16, '#0b4a3a', [20, 90], 0.35); blotches(g, w, h, r, 10, '#3b9a7c', [14, 60], 0.25);
  for (let i = 0; i < 64; i++) {
    const x = r() < 0.55 ? w * (0.6 + r() * 0.36) : r() * w, y = r() * h, s = 2.5 + r() ** 3 * 17, n = 13, out = Array.from({ length: n }, () => 0.45 + r() * 0.75), tall = 0.8 + r() * 1.1;
    for (const [grow, color] of [[1.35, '#9fb3a0'], [1.15, '#3a1d17'], [1, r() < 0.6 ? '#4a2c25' : '#64402f']]) { g.fillStyle = color; g.globalAlpha = grow > 1.3 ? 0.35 : 0.9; g.beginPath(); for (let k = 0; k < n; k++) { const q = (k / n) * 6.283, d = s * grow * out[k]; g.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d * tall); } g.fill(); }
  }
  g.globalAlpha = 1;
  const d = g.createLinearGradient(0, h * 0.88, 0, h); d.addColorStop(0, 'rgba(64,44,34,0)'); d.addColorStop(1, 'rgba(64,44,34,.8)'); g.fillStyle = d; g.fillRect(0, h * 0.88, w, h * 0.12);
});

// Sheet steel across the foot of a leaf: clean paint above, splashed and mouldy at the bottom.
export const footSheet = (base) => make(1024, 256, (g, w, h) => {
  const r = rng(1105);
  fill(g, base, w, h);
  blotches(g, w, h, r, 12, '#2c8f74', [80, 260], 0.22); blotches(g, w, h, r, 10, '#0c5542', [60, 220], 0.25);
  const d = g.createLinearGradient(0, h * 0.5, 0, h); d.addColorStop(0, 'rgba(120,112,100,0)'); d.addColorStop(0.75, 'rgba(112,104,92,.6)'); d.addColorStop(1, 'rgba(104,98,88,.8)'); g.fillStyle = d; g.fillRect(0, h * 0.5, w, h * 0.5);
  for (let i = 0; i < 130; i++) { const x = r() * w, s = 6 + r() * 26; g.globalAlpha = 0.12 + r() * 0.25; g.fillStyle = r() < 0.6 ? '#3c4a3e' : '#4a3a30'; g.beginPath(); g.ellipse(x, h * (0.9 - r() ** 2 * 0.14), s, s * 0.35, 0, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  for (let i = 0; i < 36; i++) { g.fillStyle = `rgba(70,46,34,${0.3 + r() * 0.5})`; g.fillRect(r() * w, h - 2 - r() * 7, 6 + r() * 40, 8); }
  for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(190,215,200,.5)'; g.fillRect(r() * w, r() * h * 0.8, 1 + r() * 4, 1 + r() * 3); }
});

// Small white plate, a few lines of something on it.
export const plateLines = () => make(128, 200, (g, w, h) => {
  const r = rng(1107);
  fill(g, '#e9ebe8', w, h);
  blotches(g, w, h, r, 6, '#b9beb8', [20, 60], 0.4);
  g.strokeStyle = '#3a4250'; g.lineWidth = 5; g.strokeRect(w * 0.5, 14, w * 0.34, 44);
  g.fillStyle = '#4a505c'; for (const y of [78, 96, 128, 146, 164]) for (let x = 12; x < w - 24;) { const l = 6 + r() * 22; g.fillRect(x, y + r() * 2, Math.min(l, w - 12 - x), 5); x += l + 6; }
  g.fillStyle = '#6d7480'; g.fillRect(8, 68, w - 16, 3); g.fillRect(8, 114, w - 16, 3);
});

// Red pavers, 20 by 10 cm, half a brick over from row to row: 1.6 by 0.8 m of them.
export const pavers = () => make(1024, 512, (g, w, h) => {
  const r = rng(1109), a = w / 8, c = h / 8;
  fill(g, '#8f7f70', w, h);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
    const x = (i + (j % 2) * 0.5) * a, y = j * c, v = r() * 20 - 10, d = r() < 0.14 ? -18 : 0;
    g.fillStyle = `rgb(${158 + v + d},${112 + v * 0.9 + d},${102 + v * 0.8 + d})`;
    for (const k of [0, -w]) { g.beginPath(); g.roundRect(x + 2.5 + k, y + 2, a - 5, c - 4, 5); g.fill(); }
  }
  blotches(g, w, h, r, 26, '#6d4038', [14, 60], 0.3); blotches(g, w, h, r, 16, '#cbb4a8', [30, 120], 0.25);
  speckle(g, w, h, r, 3600, ['#5c3a33', '#d9c4b8', '#8a5b50'], [1, 3], 0.25);
}, { repeat: true });

// Slabs of old concrete inside the gate, cracked and worn away into the earth.
export const oldConcrete = () => make(1024, 208, (g, w, h) => {
  const r = rng(1111), edge = (x) => h * 0.16 + Math.sin(x * 0.011) * 9 + Math.sin(x * 0.047 + 2) * 6 + r() * 7;
  g.beginPath(); g.moveTo(8 + r() * 10, h); for (let x = 6; x <= w - 6; x += 9) g.lineTo(x, edge(x)); g.lineTo(w - 6, h); g.closePath(); g.save(); g.clip();
  fill(g, '#96918a', w, h);
  blotches(g, w, h, r, 30, '#b5b0a6', [24, 120], 0.35); blotches(g, w, h, r, 26, '#6c675e', [20, 110], 0.35); blotches(g, w, h, r, 9, '#6d7446', [8, 34], 0.5);
  speckle(g, w, h, r, 5200, ['#5f5a52', '#c9c4ba', '#7d776d'], [1, 3], 0.35);
  const line = (pts, width, color) => { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); for (const [x, y] of pts) g.lineTo(x, y); g.stroke(); };
  for (const x of [176, 402, 610, 822]) line([[x, 0], [x + 3, h * 0.5], [x - 3, h]], 4, 'rgba(58,50,40,.8)');
  line([[0, h * 0.66], [300, h * 0.645], [700, h * 0.67], [w, h * 0.65]], 3.5, 'rgba(58,50,40,.7)');
  for (let i = 0; i < 9; i++) { let x = r() * w, y = r() * h; const pts = []; for (let k = 0; k < 8; k++) { pts.push([x, y]); x += (r() - 0.35) * 32; y += (r() - 0.5) * 30; } line(pts, 1.5, 'rgba(50,44,36,.7)'); }
  g.restore();
});

// --- the back of the truck ---

// White tailgate, 2.1 by 0.46 m: a groove with slots along it, a pressed panel below, scuffs,
// what is left of some lettering, a pale sticker and rust creeping up from the hinges.
export const tailgate = () => make(1344, 296, (g, w, h) => {
  const r = rng(1211);
  fill(g, '#aeb1b6', w, h);
  const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, 'rgba(255,255,255,.2)'); d.addColorStop(0.36, 'rgba(190,196,206,.25)'); d.addColorStop(1, 'rgba(150,156,168,.35)'); g.fillStyle = d; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2f3236'; g.fillRect(56, 92, w - 112, 5); g.fillStyle = '#6d7278'; g.fillRect(56, 103, w - 112, 3); g.fillStyle = '#f2f4f6'; g.fillRect(56, 98, w - 112, 4);
  for (const x of [180, 480, 830, 1140]) { g.fillStyle = '#26282b'; g.beginPath(); g.roundRect(x, 78, 38, 11, 4); g.fill(); }
  const p = g.createLinearGradient(0, 122, 0, 180); p.addColorStop(0, 'rgba(120,126,138,.5)'); p.addColorStop(0.5, 'rgba(245,247,250,.7)'); p.addColorStop(1, 'rgba(160,166,176,.25)'); g.fillStyle = p; g.fillRect(70, 122, w - 140, 58);
  g.strokeStyle = 'rgba(90,96,106,.55)'; g.lineWidth = 2; g.strokeRect(66, 118, w - 132, 142); g.beginPath(); g.moveTo(860, 130); g.lineTo(864, 258); g.stroke();
  g.fillStyle = '#dcdee0'; g.fillRect(400, 196, 270, 34);
  for (const [x, y, n, s] of [[190, 236, 9, 12], [1150, 156, 7, 13]]) for (let i = 0; i < n; i++) { g.fillStyle = `rgba(50,54,62,${0.3 + r() * 0.45})`; g.fillRect(x + i * s, y + r() * 5, s * (0.3 + r() * 0.5), 6 + r() * 10); }
  for (const x of [16, 30, w - 18]) for (const y of [20, 80, 150, 215, 270]) { g.fillStyle = 'rgba(40,42,46,.8)'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
  for (let i = 0; i < 34; i++) { g.strokeStyle = `rgba(70,72,80,${0.12 + r() * 0.25})`; g.lineWidth = 1 + r() * 1.6; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 70, y + r() * 26); g.stroke(); }
  for (const x of [140, w - 140]) for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${120 + r() * 50},${66 + r() * 24},36,${0.15 + r() * 0.3})`; g.beginPath(); g.ellipse(x + (r() - 0.5) * 90, h - r() ** 2 * 70, 3 + r() * 12, 3 + r() * 9, 0, 0, 7); g.fill(); }
  blotches(g, w, h, r, 18, '#8d9096', [20, 110], 0.16);
  g.fillStyle = 'rgba(60,54,48,.55)'; for (let i = 0; i < 60; i++) g.fillRect(r() * w, h - 2 - r() * 8, 8 + r() * 40, 10);
});

// Long rear lamp from its outer end: amber, red, white, red, ribbed from end to end.
export const tailLamp = () => make(390, 115, (g, w, h) => {
  for (const [x0, x1, c] of [[0, 0.33, '#e2622a'], [0.33, 0.6, '#c4231f'], [0.6, 0.77, '#dcd8d4'], [0.77, 1, '#b81d1e']]) { g.fillStyle = c; g.fillRect(x0 * w, 0, (x1 - x0) * w + 1, h); }
  for (let y = 12; y < h; y += 19) { g.fillStyle = 'rgba(60,8,6,.5)'; g.fillRect(0, y, w * 0.48, 5); g.fillRect(w * 0.77, y, w * 0.23, 5); g.fillStyle = 'rgba(255,190,150,.3)'; g.fillRect(0, y + 6, w * 0.48, 3); g.fillRect(w * 0.77, y + 6, w * 0.23, 3); }
  g.strokeStyle = '#1c1413'; g.lineWidth = 7; g.strokeRect(0, 0, w, h);
  g.fillStyle = 'rgba(40,10,8,.7)'; for (const x of [0.6, 0.77]) g.fillRect(w * x - 2, 0, 4, h);
});

// Registration plate, 520 by 114 mm: blue band with its ring of stars, black on white.
export const numberPlate = (place, number) => make(1040, 228, (g, w, h) => {
  const r = rng(1213);
  g.fillStyle = '#17181a'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#9c9d9b'; g.beginPath(); g.roundRect(7, 7, w - 14, h - 14, 14); g.fill();
  g.fillStyle = '#1f4a9c'; g.beginPath(); g.roundRect(7, 7, 84, h - 14, [14, 0, 0, 14]); g.fill();
  g.fillStyle = '#f0cf3a'; for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.beginPath(); g.arc(49 + Math.cos(a) * 27, 76 + Math.sin(a) * 27, 4.6, 0, 7); g.fill(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.font = '700 48px Arial'; g.fillText('PL', 49, 172);
  g.fillStyle = '#121315'; g.font = '400 214px "DIN Alternate", "Arial Narrow", Arial'; g.strokeStyle = '#121315'; g.lineWidth = 8; g.lineJoin = 'round';
  // every character in a slot of its own, tall and narrow as on such plates
  const k = 92 / g.measureText('3').width, put = (c, x) => { g.save(); g.translate(x, h / 2 + 8); g.scale(k, 1.02); g.fillText(c, 0, 0); g.strokeText(c, 0, 0); g.restore(); };
  [...place].forEach((c, i) => put(c, 158 + i * 98)); [...number].forEach((c, i) => put(c, 420 + i * 126));
  blotches(g, w, h, r, 12, '#8b8377', [14, 90], 0.22); speckle(g, w, h, r, 260, ['#6e675c', '#4a453e'], [1, 4], 0.35);
});
