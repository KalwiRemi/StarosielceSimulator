// The street side: green gate, wall with the bins behind it, cobbles, railway land.
import * as THREE from 'three';
import * as T from '../room/textures.js';
import { box, rbox, cyl, mat, texMat, mesh, group, at } from '../room/shapes.js';
import { Batch, cards } from './kit.js';
import * as P from './paint.js';
import { bare, tree } from './plants.js';
import { crown } from './season.js';

export const GATE = 14.1;
const GREEN = '#12513e';

function gate() {
  const b = new Batch(), z = GATE;
  for (const x of [12.1, 13.42, 17.3]) b.box(0.13, 1.72, 0.13, GREEN, x, 0, z);
  // a leaf: solid foot, bars between rails, spikes and little hearts
  const leaf = (x0, x1) => {
    b.bar([x0, 0.12, z], [x1, 0.12, z], 0.05, 0.05, GREEN).bar([x0, 0.58, z], [x1, 0.58, z], 0.04, 0.04, GREEN).bar([x0, 1.18, z], [x1, 1.18, z], 0.035, 0.035, GREEN).bar([x0, 1.54, z], [x1, 1.54, z], 0.045, 0.045, GREEN).box(x1 - x0, 0.42, 0.012, GREEN, (x0 + x1) / 2, 0.14, z);
    for (const x of [x0 + 0.02, x1 - 0.02]) b.box(0.05, 1.46, 0.05, GREEN, x, 0.1, z);
    const n = Math.round((x1 - x0) / 0.115);
    for (let i = 1; i < n; i++) { const x = x0 + ((x1 - x0) * i) / n; b.rod([x, 0.58, z], [x, 1.64, z], 0.0075, 0.0075, '#17382e', 5); if (i % 2) b.rod([x, 0.72, z], [x + 0.05, 0.82, z], 0.006, 0.006, '#17382e', 4).rod([x, 0.72, z], [x - 0.05, 0.82, z], 0.006, 0.006, '#17382e', 4); }
  };
  leaf(12.2, 13.33); leaf(13.52, 15.33); leaf(15.37, 17.2);
  b.box(0.46, 0.33, 0.02, '#2c2927', 12.76, 1.2, z - 0.03).box(1.1, 0.03, 0.12, '#cfcfc6', 16.5, 0.06, z - 0.12);
  // bars on to the corner of the plot
  for (let x = 17.45; x < 19.2; x += 0.115) b.rod([x, 0.1, z], [x, 1.6, z], 0.0075, 0.0075, '#17382e', 5);
  b.bar([17.3, 0.5, z], [19.2, 0.5, z], 0.035, 0.035, GREEN).bar([17.3, 1.5, z], [19.2, 1.5, z], 0.035, 0.035, GREEN);
  return b.build(mat('#ffffff', 0.45));
}

function bins() {
  const g = new THREE.Group(), brown = mat('#8a4b22', 0.45), green = mat('#2f7a35', 0.4), pale = mat('#4f9a45', 0.4), black = mat('#1b1b1b', 0.7);
  // bio bin
  const bio = new THREE.Group(), body = cyl(0.36, 0.3, 0.88, brown, 0, 0.08, 0, 4); body.rotation.y = Math.PI / 4;
  bio.add(body, rbox(0.57, 0.05, 0.62, 0.02, brown, 0, 0.95, 0.01), rbox(0.5, 0.05, 0.5, 0.02, brown, 0, 0.99, 0.02), box(0.5, 0.03, 0.06, brown, 0, 0.98, -0.33), mesh(new THREE.PlaneGeometry(0.24, 0.48), texMat(P.binLabel(true), 0.5), 0, 0.6, 0.247, [0.047, 0, 0]));
  bio.children.at(-1).rotation.x = 0.048;
  for (const s of [-1, 1]) { const w = cyl(0.1, 0.1, 0.05, black, 0, 0, 0, 18); w.rotation.z = Math.PI / 2; w.position.set(s * 0.24, 0.1, -0.22); bio.add(w); }
  g.add(at(bio, 11.5, 0, 12.75, Math.PI * 0.8));
  // container, its lid thrown back
  const big = new THREE.Group(), side = (w, h, x, z, ry, m) => { const o = mesh(new THREE.PlaneGeometry(w, h), m, x, 0.66, z, [0, ry, 0]); return o; }, inside = mat('#8f8c80', 0.7, { side: THREE.BackSide });
  for (const m of [green, inside]) big.add(side(1.3, 0.9, 0, 0.5, 0, m), side(1.3, 0.9, 0, -0.5, Math.PI, m), side(1.0, 0.9, 0.65, 0, Math.PI / 2, m), side(1.0, 0.9, -0.65, 0, -Math.PI / 2, m));
  big.add(box(1.28, 0.02, 0.98, mat('#3a3833', 0.9), 0, 0.22, 0));
  for (const [w, d, x, z] of [[1.42, 0.07, 0, 0.52], [1.42, 0.07, 0, -0.52], [0.07, 1.08, 0.68, 0], [0.07, 1.08, -0.68, 0]]) big.add(box(w, 0.09, d, pale, x, 1.06, z), box(w - 0.02, 0.04, d - 0.01, green, x, 0.98, z));
  for (const s of [-1, 1]) for (const z of [-0.4, 0.4]) { const w = cyl(0.09, 0.09, 0.05, black, 0, 0, 0, 18); w.rotation.z = Math.PI / 2; w.position.set(s * 0.52, 0.09, z); big.add(w, box(0.07, 0.12, 0.09, black, s * 0.52, 0.11, z)); }
  big.add(box(0.36, 0.72, 0.004, texMat(P.binLabel(false), 0.5), -0.28, 0.28, 0.503));
  const lid = new THREE.Group(), grey = mat('#a5a194', 0.6);
  lid.add(rbox(1.38, 1.06, 0.03, 0.012, grey, 0, 0, 0), rbox(1.42, 0.06, 0.08, 0.02, pale, 0, 1.03, 0), box(0.03, 1.0, 0.05, pale, -0.69, 0.03, 0), box(0.03, 1.0, 0.05, pale, 0.69, 0.03, 0), box(0.02, 0.7, 0.012, mat('#7f7b6e', 0.7), 0.05, 0.2, 0.02), box(0.9, 0.02, 0.012, mat('#7f7b6e', 0.7), 0, 0.22, 0.02));
  lid.position.set(0, 1.2, -0.62); lid.rotation.x = -0.3; big.add(lid);
  for (const s of [-1, 1]) big.add(box(0.05, 0.2, 0.05, black, s * 0.42, 1.06, -0.58));
  g.add(at(big, 10.3, 0, 12.6, Math.PI * 0.8));
  return g;
}

// Stone footing with wire mesh over it, the meter cabinet, and the fence across the road.
function boundary() {
  const g = new THREE.Group(), b = new Batch(), stone = texMat(P.stones(), 0.95), netting = (map) => new THREE.MeshStandardMaterial({ map, alphaTest: 0.3, transparent: false, side: THREE.DoubleSide, roughness: 0.6 }), mesh_ = netting(P.wire());
  const wall = box(15, 0.42, 0.3, stone, 4.5, 0, GATE + 0.05), uv = wall.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 9); g.add(wall, box(15.05, 0.05, 0.36, mat('#a39c8d', 0.9), 4.5, 0.42, GATE + 0.05));
  const net = (x0, x1, y0, y1, z, material = mesh_) => { const m = mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), material, (x0 + x1) / 2, (y0 + y1) / 2, z), u = m.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * (x1 - x0) * 2, u.getY(i) * (y1 - y0) * 2); m.userData.noShadow = true; g.add(m); };
  net(2.4, 12.0, 0.47, 1.6, GATE + 0.05); net(-3, 2.4, 0.47, 1.6, GATE + 0.05, netting(P.wire('#6d7370', 2.6))); net(-14, 32, 0.1, 1.7, 21.6); net(-40, -14, 0.1, 1.7, 21.6);
  for (let x = -3.2; x < 12; x += 2.4) b.box(0.05, 1.7, 0.05, '#2b2a28', x + 0.8, 0, GATE + 0.05);
  for (let x = -40; x < 32; x += 2.6) b.box(0.11, 1.95, 0.11, '#9b978c', x, 0, 21.65);
  b.box(0.5, 1.35, 0.3, '#dcdcd4', 10.95, 0.1, GATE - 0.3).box(0.54, 0.04, 0.34, '#bdbdb4', 10.95, 1.45, GATE - 0.3);
  g.add(b.build(mat('#ffffff', 0.85)));
  const road = mesh(new THREE.PlaneGeometry(90, 5.2), texMat(P.cobbles(), 0.85), 4, 0.012, 18.0, [-Math.PI / 2, 0, 0]); road.material.map.repeat.set(45, 2.6); g.add(road);
  const apron = mesh(new THREE.PlaneGeometry(6.4, 2.1), texMat(P.cobbles(), 0.85), 15.2, 0.01, 14.4, [-Math.PI / 2, 0, 0]); apron.material.map.repeat.set(3.2, 1.05); g.add(apron, box(90, 0.1, 0.15, mat('#a8a294', 0.9), 4, 0, 20.7));
  return g;
}

function distance() {
  const g = new THREE.Group(), b = new Batch(), wood = new Batch(), hall = (x, z, w, d, h, wall, roof, ry = 0) => { const o = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(0, h + w * 0.13); s.lineTo(-w / 2, h); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), mat(wall, 0.9)); const r = mat(roof, 0.7), l = Math.hypot(w / 2, w * 0.13) + 0.5, a = Math.atan2(w * 0.13, w / 2); for (const q of [-1, 1]) { const p = box(l, 0.12, d + 0.8, r, (q * w) / 4, h + w * 0.065, d / 2); p.rotation.z = -q * a; o.add(p); } o.add(m); g.add(at(o, x, 0, z, ry)); };
  hall(36, 24, 20, 26, 4.6, '#cfd3d8', '#7f97b8', 0.35); hall(20, 62, 16, 18, 4.6, '#c9ccc9', '#6f9f92', 0.1); hall(2, 70, 22, 16, 3.8, '#bfb9ae', '#8d9aa3', -0.15); hall(50, 60, 26, 20, 5.2, '#d3d5d6', '#8aa0ad', 0.2);
  // overhead line gantries along the railway
  const steel = '#6a7076', truss = (x0, x1, y, z, h) => { for (const x of [x0, x1]) b.box(0.25, y + h, 0.25, steel, x, 0, z); b.bar([x0, y, z], [x1, y, z], 0.1, 0.1, steel).bar([x0, y + h, z], [x1, y + h, z], 0.1, 0.1, steel); const n = Math.round((x1 - x0) / h); for (let i = 0; i < n; i++) { const q = x0 + ((x1 - x0) * i) / n, e = (x1 - x0) / n; b.bar([q, y, z], [q + e / 2, y + h, z], 0.06, 0.06, steel).bar([q + e / 2, y + h, z], [q + e, y, z], 0.06, 0.06, steel); } };
  truss(-14, 13, 7.5, 44, 0.9); truss(17, 34, 7.8, 40, 0.9); truss(-30, -4, 7.5, 58, 0.9);
  for (const [x, z, h] of [[14.6, 30, 10], [22, 36, 9], [3, 34, 9], [-8, 30, 9], [29, 30, 10]]) { b.rod([x, 0, z], [x, h, z], 0.09, 0.06, steel, 6); if (h < 10) b.bar([x, h - 0.1, z], [x + 1.4, h + 0.1, z], 0.08, 0.05, steel); }
  for (const y of [6.6, 7.4]) for (const z of [41, 43.5]) b.rod([-40, y, z], [60, y, z], 0.02, 0.02, steel, 3);
  g.add(b.build(mat('#ffffff', 0.7)));
  const leaves = [], near = crown(leaves, 1030, 0.3, 0.6), far = crown(leaves, 1032, 0.6, 1.1);
  // trees on the verge, limewashed and hard pruned, and scrub along the line
  tree(wood, 1001, 11.35, 14.95, { h: 4.6, girth: 0.17, lean: [0.12, 0.05], limbs: 7, from: 0.3, reach: 0.65, cut: true, lime: 1.2, onTwig: near }); wood.rod([11.45, 1.15, 14.98], [12.2, 2.75, 14.8], 0.1, 0.09, '#5b5046', 9);
  tree(wood, 1002, 9.1, 15.1, { h: 6.5, girth: 0.16, limbs: 10, lime: 1.2, onTwig: near }); tree(wood, 1003, 6.4, 15.0, { h: 6, girth: 0.17, lean: [0.18, 0], limbs: 10, lime: 1.2, onTwig: near }); tree(wood, 1004, 3.2, 15.1, { h: 6.5, girth: 0.17, limbs: 10, lime: 1.2, onTwig: near }); tree(wood, 1005, -1, 15.1, { h: 6, girth: 0.17, limbs: 9, lime: 1.2, onTwig: near }); tree(wood, 1006, 20.8, 15.2, { h: 7, girth: 0.17, limbs: 10, lime: 1.2, onTwig: near });
  const r = T.rng(1007);
  for (let i = 0; i < 16; i++) tree(wood, 1010 + i, -20 + i * 3.4 + r() * 2, 25 + r() * 10, { h: 3 + r() * 3.5, girth: 0.08, limbs: 7, levels: 2, reach: 0.6, onTwig: far });
  g.add(bare(wood, texMat(P.bark(), 0.95)), cards(leaves, new THREE.MeshStandardMaterial({ map: P.foliage(), roughness: 1, alphaTest: 0.45, side: THREE.DoubleSide }), { fan: 3, seed: 1031 }));
  return g;
}

export const STREET = [gate, bins, boundary, distance];
