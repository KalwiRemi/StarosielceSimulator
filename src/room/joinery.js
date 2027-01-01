// The house's old joiner-made doors: panels inside a bead, panes side by side above them,
// and the moulded boards round the opening.
import * as THREE from 'three';
import * as T from './textures.js';
import { box, rbox, cable, mesh, mat, group, at, weld } from './shapes.js';

const pane = mat('#15181b', 0.07), brass = mat('#8f8264', 0.3, { metalness: 0.65 }), iron = mat('#3a342c', 0.5, { metalness: 0.4 }), chrome = mat('#cfd0ce', 0.2, { metalness: 0.8 });

// One face of a leaf, towards +z, the handle on its left. Rows from the bottom up are
// [y0, y1] for a panel and [y0, y1, n] for n panes side by side; `inset` narrows a row.
export function face(rows, { paint, edge = paint, w = 0.86, h = 2.04, stile = 0.12, lit = '#fff6dc', shade = '#3a2f20', grime = 0.5, slot = 0, bolt = false, lock = false, lever = 1.0, bar = 0.026, metal = brass }) {
  const g = new THREE.Group(), hi = mat(lit, 0.3), lo = mat(shade, 0.8), pw = w - stile * 2;
  g.add(box(w, h, 0.02, paint, 0, 0, 0.01), box(stile, h, 0.026, edge, (stile - w) / 2, 0, 0.03), box(stile, h, 0.026, paint, (w - stile) / 2, 0, 0.03));
  let y = 0;
  for (const [a, b, n, inset = 0] of [...rows, [h, h]]) {
    if (a > y) g.add(box(pw, a - y, 0.026, paint, 0, y, 0.03));
    y = b;
    if (b <= a) continue;
    const q = pw - inset * 2, c = (a + b) / 2;
    for (const s of inset ? [-1, 1] : []) g.add(box(inset, b - a, 0.026, paint, s * (q + inset) / 2, a, 0.03));
    // bead: its top edge catches the light, the foot of it throws a line of shadow
    for (const [by, d] of [[b - 0.012, 1], [a, -1]]) g.add(box(q, 0.012, 0.036, paint, 0, by, 0.03), box(q, 0.004, 0.003, d > 0 ? hi : lo, 0, by + (d > 0 ? 0.009 : -0.004), 0.0485));
    for (const s of [-1, 1]) g.add(box(0.012, b - a, 0.034, paint, s * (q - 0.012) / 2, a, 0.03), box(0.004, b - a, 0.003, s > 0 ? lo : hi, s * (q - 0.028) / 2, a, 0.0225));
    if (!n) { g.add(box(q - 0.03, 0.005, 0.003, lo, 0, b - 0.018, 0.0225)); continue; }
    g.add(box(q, b - a, 0.004, pane, 0, a, 0.0215));
    for (let i = 1; i < n; i++) { const x = -q / 2 + (q * i) / n; g.add(box(bar, b - a, 0.03, paint, x, a, 0.03), box(0.004, b - a - 0.03, 0.003, hi, x - bar / 2 + 0.002, a + 0.015, 0.046), box(0.005, b - a - 0.03, 0.003, lo, x + bar / 2 + 0.003, a + 0.015, 0.025)); }
  }
  // lever on a long plate, and what is left of a bolt and a lock above it
  const hx = (stile - w) / 2 - 0.005;
  g.add(rbox(0.034, 0.2, 0.008, 0.003, metal, hx, lever - 0.14, 0.046), cable([[hx, lever, 0.046], [hx, lever, 0.085], [hx + 0.03, lever - 0.002, 0.092], [hx + 0.115, lever - 0.01, 0.09]], 0.008, metal, 20), box(0.008, 0.02, 0.003, lo, hx, lever - 0.1, 0.0495));
  if (bolt) g.add(box(0.03, 0.05, 0.004, iron, hx - 0.022, 1.3, 0.044, [0, 0, 0.1]), box(0.022, 0.06, 0.005, iron, hx - 0.024, 1.14, 0.044, [0, 0, -0.14]), box(0.028, 0.03, 0.006, iron, hx, lever - 0.22, 0.045));
  // keys left in the lock, a padlock hanging from its staple
  if (lock) g.add(rbox(0.036, 0.034, 0.014, 0.005, brass, hx + 0.004, lever - 0.235, 0.058), mesh(new THREE.TorusGeometry(0.013, 0.003, 8, 18), chrome, hx + 0.004, lever - 0.196, 0.058), mesh(new THREE.TorusGeometry(0.012, 0.0018, 6, 18), chrome, hx + 0.006, lever - 0.115, 0.07, [0, 0.6, 0]), box(0.01, 0.045, 0.002, chrome, hx + 0.012, lever - 0.172, 0.07, [0, 0.5, 0.2]), box(0.009, 0.04, 0.002, brass, hx, lever - 0.168, 0.068, [0, -0.4, -0.15]));
  if (slot) g.add(box(0.026, 0.008, 0.004, lo, -0.02, slot, 0.043));
  if (grime) {
    const m = mesh(new THREE.PlaneGeometry(0.15, 0.62), new THREE.MeshStandardMaterial({ map: T.smudge(), color: '#4b3a22', transparent: true, opacity: grime, roughness: 0.9, depthWrite: false }), hx + 0.012, lever - 0.02, 0.0445);
    m.userData.noShadow = true; g.add(m);
  }
  return g;
}

// A whole leaf hinged at x = 0 and reaching along +x, with that face on both sides; `behind`
// is what differs on the +z one.
export function leaf(rows, look, behind) {
  const w = look.w ?? 0.86, front = at(face(rows, look), w / 2, 0, 0, Math.PI), back = at(face(rows, { ...look, ...behind }), w / 2, 0, 0);
  back.scale.x = -1;
  return weld(group(front, back));
}

// Boards round an opening w by h, towards +z: [width, depth] of each moulding outwards.
export function casing(w, h, layers, board, shade = mat('#3b2f1f', 0.8)) {
  const g = new THREE.Group();
  layers.reduce((q, [t, d]) => {
    for (const s of [-1, 1]) g.add(box(t, h + q + t, d, board, s * (w / 2 + q + t / 2), 0, d / 2), box(0.004, h + q, d + 0.002, shade, s * (w / 2 + q + t), 0, d / 2));
    g.add(box(w + 2 * (q + t), t, d, board, 0, h + q, d / 2), box(w + 2 * (q + t), 0.004, d + 0.002, shade, 0, h + q + t, d / 2));
    return q + t;
  }, 0);
  return g;
}
