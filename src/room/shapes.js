// Small geometry kit: boxes, soft cloth-like forms, pillows, garments, cables.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { SimplexNoise } from 'three/addons/math/SimplexNoise.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from './textures.js';

const noise = new SimplexNoise({ random: rng(1234) });
export const n3 = (x, y, z) => noise.noise3d(x, y, z);

export const mat = (color, roughness = 0.8, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, ...extra });
export const texMat = (map, roughness = 0.8, extra = {}) =>
  new THREE.MeshStandardMaterial({ map, roughness, metalness: 0, ...extra });
export const glassMat = (color, opacity = 0.3, roughness = 0.08) =>
  new THREE.MeshStandardMaterial({ color, opacity, roughness, transparent: true, depthWrite: false, side: THREE.DoubleSide });

export function mesh(geo, material, x = 0, y = 0, z = 0, rot) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  if (rot) m.rotation.set(...rot);
  return m;
}

// Box positioned by its bottom centre.
export const box = (w, h, d, material, x = 0, y = 0, z = 0, rot) =>
  mesh(new THREE.BoxGeometry(w, h, d), material, x, y + h / 2, z, rot);
export const rbox = (w, h, d, r, material, x = 0, y = 0, z = 0, rot) =>
  mesh(new RoundedBoxGeometry(w, h, d, 3, r), material, x, y + h / 2, z, rot);
export const cyl = (rt, rb, h, material, x = 0, y = 0, z = 0, seg = 24, open = false) =>
  mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), material, x, y + h / 2, z);
export const lathe = (pts, material, x = 0, y = 0, z = 0, seg = 28) =>
  mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg), material, x, y, z);
export const cable = (pts, r, material, seg = 40) =>
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, 6), material);

export function group(...children) {
  const g = new THREE.Group();
  g.add(...children.flat());
  return g;
}
export function at(obj, x, y, z, ry = 0) {
  obj.position.set(x, y, z);
  obj.rotation.y = ry;
  return obj;
}

// Parametric grid surface. f(u, v) -> [x, y, z]
export function surface(f, nu, nv, material, uvScale = [1, 1]) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv;
    pos.push(...f(u, v));
    uv.push(u * uvScale[0], v * uvScale[1]);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
    idx.push(a, b, d, a, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return new THREE.Mesh(g, material);
}

const ridge = (x) => 1 - Math.sqrt(x * x + 0.012);

// Heap of crumpled fabric with a flattened underside.
export function heap(rx, ry, rz, material, seed, { wrinkle = 0.2, freq = 1.5, detail = 5, floor = -0.55 } = {}) {
  let g = new THREE.IcosahedronGeometry(1, detail * 4);
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  g = mergeVertices(g, 1e-4);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const big = n3(v.x * 1.1 + seed, v.y * 1.1, v.z * 1.1) * 0.22;
    const warp = n3(v.x * 0.9, v.y * 0.9 + seed, v.z * 0.9);
    const band = Math.sin((v.x * Math.cos(seed) + v.z * Math.sin(seed)) * freq * 2.6 + v.y * 1.6 + warp * 3.4);
    const crease = ridge(n3(v.x * freq + warp * 0.6, v.y * freq * 0.7 + seed * 1.7, v.z * freq + warp * 0.6));
    v.multiplyScalar(1 + big + band * wrinkle * 0.22 + (crease - 0.7) * wrinkle);
    if (v.y < floor) v.y = floor + (v.y - floor) * 0.12;
    p.setXYZ(i, v.x * rx, v.y * ry, v.z * rz);
  }
  g.computeVertexNormals();
  return new THREE.Mesh(g, material);
}

// Stuffed plastic bag or packet: taut facets meeting in creases, flat underneath.
export function crumple(rx, ry, rz, material, seed, { detail = 5, floor = -0.6, faces = 30, rough = 0.07 } = {}) {
  let g = new THREE.IcosahedronGeometry(1, detail * 4);
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  g = mergeVertices(g, 1e-4);
  const r = rng(seed * 7 + 3), planes = Array.from({ length: faces }, () => {
    const y = r() * 2 - 1, a = r() * Math.PI * 2, k = Math.sqrt(1 - y * y);
    return [new THREE.Vector3(Math.cos(a) * k, y, Math.sin(a) * k), 0.7 + r() * 0.42];
  });
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let sum = 0;
    for (const [n, h] of planes) sum += Math.max(0, v.dot(n) / h) ** 18;
    const facet = Math.min(1.25, sum ** (-1 / 18));
    const dent = n3(v.x * 1.5 + seed, v.y * 1.5, v.z * 1.5) * 0.2, fine = Math.abs(n3(v.x * 4 + seed, v.y * 4, v.z * 4)) * rough;
    v.multiplyScalar(facet * (1 + dent) - fine);
    if (v.y < floor) v.y = floor + (v.y - floor) * 0.12;
    p.setXYZ(i, v.x * rx, v.y * ry, v.z * rz);
  }
  g.computeVertexNormals();
  return new THREE.Mesh(g, material);
}

// Pillow lying in the XY plane, thickness along Z.
export function pillow(w, h, t, material, seed = 1, uvScale = [1, 1]) {
  const side = (s) => surface((u, v) => {
    const a = (s > 0 ? u : 1 - u) * 2 - 1, b = v * 2 - 1;
    const f = Math.pow(Math.max(0, (1 - a ** 4) * (1 - b ** 4)), 0.42);
    const pinch = 0.09;
    const x = (w / 2) * a * (1 - pinch * (1 - b * b)), y = (h / 2) * b * (1 - pinch * (1 - a * a));
    const wr = n3(a * 2.4 + seed, b * 2.4, s) * 0.1 + ridge(n3(a * 3.4, b * 3.4 + seed, s * 2)) * 0.12;
    return [x, y, s * (t / 2) * f * (0.92 + wr)];
  }, 26, 26, material, uvScale);
  return group(side(1), side(-1));
}

// Coat or jacket on a hook. Origin at the collar.
export function garment(w, h, d, material, seed, { sleeves = true, flare = 1.12 } = {}) {
  material.side = THREE.DoubleSide;
  const tube = (W, H, D, sd, prof, bend = 0) => surface((u, v) => {
    const a = u * Math.PI * 2, k = prof(v);
    const fold = 1 + 0.15 * Math.sin(a * 5 + sd + v * 2.4 + n3(v * 2, sd, 1) * 2) * (0.25 + v) + n3(Math.cos(a) * 1.4 + sd, v * 3.2, Math.sin(a) * 1.4) * 0.2;
    return [Math.cos(a) * (W / 2) * k * fold + bend * v * v, -v * H, Math.sin(a) * (D / 2) * Math.sqrt(k) * fold];
  }, 40, 36, material);
  const body = tube(w, h, d, seed, (v) => 0.2 + 0.8 * Math.min(1, Math.pow(v / 0.17, 0.6)) * (1 + (flare - 1) * v));
  const g = group(body);
  if (sleeves) for (const s of [-1, 1]) {
    const arm = tube(w * 0.34, h * 0.78, d * 0.72, seed + s * 5, (v) => 0.55 + 0.45 * Math.min(1, v * 6) - v * 0.28, s * 0.03);
    arm.position.set(s * w * 0.46, -h * 0.09, d * 0.06);
    arm.rotation.z = s * 0.09;
    g.add(arm);
  }
  return g;
}

// Framed picture in the XY plane facing +Z, origin at its centre.
export function framed(w, h, picture, frame, fw = 0.03, depth = 0.025) {
  const g = group(
    mesh(new THREE.PlaneGeometry(w - fw, h - fw), picture, 0, 0, depth * 0.45),
    box(w, fw, depth, frame, 0, h / 2 - fw, depth / 2),
    box(w, fw, depth, frame, 0, -h / 2, depth / 2),
    box(fw, h, depth, frame, -w / 2 + fw / 2, -h / 2, depth / 2),
    box(fw, h, depth, frame, w / 2 - fw / 2, -h / 2, depth / 2),
  );
  return g;
}

// Sheet of paper taped to a wall, corners lifting slightly.
export const paper = (w, h, material, seed = 1, curl = 0.012) => surface((u, v) => {
  const a = u * 2 - 1, b = v * 2 - 1;
  return [a * w / 2, b * h / 2, 0.006 + curl * Math.abs(a * b) ** 2 + n3(a * 1.3 + seed, b * 1.3, seed) * 0.004 + 0.004];
}, 14, 18, material);

// Many copies of one shape: each item is [position, rotation, scale, colour].
export function many(geometry, material, items) {
  const im = new THREE.InstancedMesh(geometry, material, items.length), o = new THREE.Object3D(), c = new THREE.Color();
  items.forEach(([p, r, s, color], i) => {
    o.position.set(...p); o.rotation.set(...r); o.scale.set(...s); o.updateMatrix();
    im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.set(color));
  });
  im.frustumCulled = false;
  return im;
}

// The same things with all that shares a material fused into one mesh.
export function weld(root) {
  root.updateMatrixWorld(true);
  const back = root.matrixWorld.clone().invert(), lots = new Map(), out = new THREE.Group(), m = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3();
  root.traverse((o) => {
    if (!o.isMesh) return;
    m.multiplyMatrices(back, o.matrixWorld);
    if (o.isInstancedMesh) { m.decompose(o.position, o.quaternion, o.scale); lots.set(o, null); return; }
    const key = o.material.uuid + (o.userData.noShadow ? '-' : '+');
    if (!lots.has(key)) lots.set(key, { material: o.material, noShadow: o.userData.noShadow, parts: [], verts: 0, ends: 0 });
    const lot = lots.get(key), g = o.geometry, n = g.attributes.position.count;
    lot.parts.push([g, m.clone()]); lot.verts += n; lot.ends += g.index ? g.index.count : n;
  });
  for (const [key, lot] of lots) {
    if (!lot) { out.add(key); continue; }
    const pos = new Float32Array(lot.verts * 3), nor = new Float32Array(lot.verts * 3), uv = new Float32Array(lot.verts * 2), idx = new Uint32Array(lot.ends);
    let at0 = 0, e = 0;
    for (const [g, q] of lot.parts) {
      const { position: p, normal: k, uv: t } = g.attributes, flip = q.determinant() < 0, count = g.index ? g.index.count : p.count;
      nm.getNormalMatrix(q);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(q).toArray(pos, (at0 + i) * 3);
        v.fromBufferAttribute(k, i).applyMatrix3(nm).normalize().toArray(nor, (at0 + i) * 3);
        if (t) { uv[(at0 + i) * 2] = t.getX(i); uv[(at0 + i) * 2 + 1] = t.getY(i); }
      }
      for (let i = 0; i < count; i += 3) for (const j of flip ? [0, 2, 1] : [0, 1, 2]) idx[e++] = at0 + (g.index ? g.index.getX(i + j) : i + j);
      at0 += p.count;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    const fused = new THREE.Mesh(g, lot.material);
    fused.userData.noShadow = lot.noShadow;
    out.add(fused);
  }
  return out;
}
