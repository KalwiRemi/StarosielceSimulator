// Everything lying around: tabletop objects, couch pile, boxes, clothes, bags.
import * as THREE from 'three';
import * as T from './textures.js';
import { box, rbox, cyl, lathe, cable, mesh, mat, texMat, glassMat, group, at, surface, heap, pillow, garment, n3 } from './shapes.js';
import { TABLE, COUCH } from './furniture.js';
import { W } from './shell.js';
import { buildByTable } from './kitchenMore.js';

const Y = TABLE.y + 0.002;
const black = mat('#18181b', 0.5), dark = mat('#2b2d31', 0.7), white = mat('#e9e8e3', 0.35);

function speaker() {
  const cherry = texMat(T.wood('#ab5a4b', '#6d2a22', 251), 0.28), face = mat('#1a1a1d', 0.55), cone = mat('#0c0c0e', 0.35);
  const g = group(rbox(0.135, 0.215, 0.17, 0.008, cherry), box(0.125, 0.205, 0.006, face, 0, 0.005, 0.086), box(0.13, 0.21, 0.01, face, 0, 0.002, -0.086));
  g.add(cyl(0.017, 0.017, 0.012, cone, 0, 0, 0), mesh(new THREE.TorusGeometry(0.019, 0.004, 8, 20), mat('#55565a', 0.3, { metalness: 0.5 }), 0, 0.085, 0.09), mesh(new THREE.CircleGeometry(0.016, 20), cone, 0, 0.085, 0.0905), mesh(new THREE.SphereGeometry(0.01, 12, 10), mat('#a7a8ab', 0.3, { metalness: 0.6 }), 0, 0.04, 0.09), box(0.05, 0.006, 0.002, mat('#c3c4c6', 0.4), 0, 0.022, 0.09));
  return g;
}

const tumbler = (r, h, level, liquid) => {
  const g = group(lathe([[0, 0.006], [r * 0.86, 0.006], [r, h], [r * 0.95, h], [r * 0.8, 0.012], [0, 0.012]], glassMat('#b9c2bf', 0.42, 0.05)));
  if (level) g.add(cyl(r * 0.88, r * 0.8, h * level, liquid, 0, 0.012, 0));
  g.traverse((o) => { o.userData.noShadow = true; });
  return g;
};

function tabletop() {
  const g = new THREE.Group();
  const put = (o, x, z, ry = 0, y = Y) => { at(o, x, y, z, ry); g.add(o); return o; };
  // speakers with trailing leads
  put(speaker(), 2.99, 2.23, -0.75); put(speaker(), 3.03, 2.53, -0.7);
  g.add(cable([[3.05, Y + 0.1, 2.17], [3.12, Y + 0.16, 2.15], [3.15, Y + 0.05, 2.22], [3.13, Y + 0.006, 2.36], [3.2, Y + 0.006, 2.5], [3.12, Y + 0.006, 2.62], [3.0, Y + 0.006, 2.68]], 0.0035, black));
  g.add(cable([[3.09, Y + 0.08, 2.47], [3.16, Y + 0.1, 2.46], [3.18, Y + 0.006, 2.56], [3.1, Y + 0.006, 2.7], [3.24, Y + 0.006, 2.74], [3.27, Y + 0.006, 2.6]], 0.0035, black));
  g.add(cable([[2.93, Y + 0.05, 2.28], [2.86, Y + 0.008, 2.34], [2.88, Y + 0.006, 2.5], [2.8, Y + 0.006, 2.58], [2.92, Y + 0.012, 2.7], [2.91, Y + 0.018, 2.8], [2.9, Y - 0.005, 2.918], [2.9, 0.4, 2.93]], 0.0035, black));
  // bottles and drinks
  const green = new THREE.MeshStandardMaterial({ color: '#1f6b2a', roughness: 0.08, transparent: true, opacity: 0.86 });
  put(lathe([[0, 0], [0.031, 0], [0.033, 0.01], [0.033, 0.15], [0.026, 0.185], [0.0145, 0.215], [0.013, 0.27], [0.015, 0.272], [0.015, 0.285], [0.01, 0.285]], green), 2.83, 1.72);
  put(lathe([[0, 0], [0.028, 0], [0.03, 0.09], [0.022, 0.12], [0.012, 0.13], [0.012, 0.145]], new THREE.MeshStandardMaterial({ color: '#3b2a1c', roughness: 0.1, transparent: true, opacity: 0.85 })), 2.74, 1.69); g.add(cyl(0.014, 0.014, 0.025, black, 2.74, Y + 0.142, 1.69));
  const coffee = mat('#1c0f08', 0.15);
  const mug = tumbler(0.043, 0.115, 0.55, coffee); mug.children[0].material = glassMat('#5a4335', 0.6, 0.06);
  mug.add(mesh(new THREE.TorusGeometry(0.028, 0.006, 8, 20, Math.PI), glassMat('#5a4335', 0.7, 0.06), 0.041, 0.058, 0, [0, 0, -Math.PI / 2])); put(mug, 3.0, 1.62, 0.3);
  put(tumbler(0.03, 0.095, 0.08, mat('#b8b19c', 0.3)), 3.09, 1.75); put(tumbler(0.036, 0.09, 0.2, mat('#c9c6b6', 0.4)), 3.18, 1.84); put(tumbler(0.034, 0.088, 0), 3.13, 2.0);
  // enamel bowl
  put(lathe([[0, 0], [0.055, 0], [0.06, 0.008], [0.105, 0.062], [0.112, 0.066], [0.108, 0.068], [0.1, 0.062], [0.055, 0.014], [0, 0.014]], white, 0, 0, 0, 40), 2.95, 1.96);
  g.add(mesh(new THREE.TorusGeometry(0.1105, 0.0025, 6, 44), dark, 2.95, Y + 0.0675, 1.96, [Math.PI / 2, 0, 0]), cyl(0.076, 0.058, 0.022, mat('#4d2f22', 0.55), 2.95, Y + 0.012, 1.96), at(heap(0.042, 0.018, 0.034, mat('#3b2016', 0.7), 71), 2.955, Y + 0.04, 1.965));
  // plate-lidded jar with a spoon
  put(group(cyl(0.05, 0.046, 0.05, glassMat('#4d5a4d', 0.6, 0.1)), cyl(0.055, 0.055, 0.008, mat('#d6cfbf', 0.4), 0, 0.05, 0), at(heap(0.032, 0.012, 0.028, white, 72), 0, 0.064, 0), box(0.075, 0.008, 0.014, black, 0.045, 0.064, 0.01, [0, 0.4, 0.1])), 2.84, 1.86);
  // cut-glass ashtray
  put(group(lathe([[0, 0], [0.058, 0], [0.078, 0.034], [0.066, 0.034], [0.05, 0.01], [0, 0.01]], glassMat('#7f7a70', 0.62, 0.06), 0, 0, 0, 8), at(heap(0.036, 0.009, 0.034, mat('#89847a', 0.95), 73), 0, 0.016, 0)), 3.21, 2.1, 0.2);
  for (const [a, r] of [[0.3, 0.02], [1.6, 0.025], [2.9, 0.016], [4.4, 0.024]]) g.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.026, 8), mat(a > 2 ? '#d99a58' : '#e8e2d4', 0.8), 3.21 + Math.cos(a) * r, Y + 0.027, 2.1 + Math.sin(a) * r, [1.35, a, 0.4]));
  // cigarette packs and a loose battery
  const packTex = texMat(T.cigarettes(), 0.35), packSide = mat('#cfc9bb', 0.4), pack = () => mesh(new THREE.BoxGeometry(0.056, 0.024, 0.087), [packSide, packSide, packTex, packSide, mat('#1b1b1a', 0.4), packSide]);
  put(pack(), 3.19, 2.4, 0.12, Y + 0.012); const p2 = pack(); p2.rotation.set(Math.PI / 2, 0, 0); g.add(p2); p2.position.set(2.6, Y + 0.044, 1.6);
  const cell = mesh(new THREE.CylinderGeometry(0.0125, 0.0125, 0.062, 18), texMat(T.battery(), 0.35), 3.255, Y + 0.0125, 2.29, [Math.PI / 2, 0, 0.5]); cell.material.map.rotation = Math.PI / 2; cell.material.map.center.set(0.5, 0.5); g.add(cell);
  // half-eaten pastry
  put(heap(0.05, 0.026, 0.038, mat('#c08c4c', 0.8), 74), 2.66, 1.66, 0, Y + 0.02); put(heap(0.034, 0.014, 0.028, mat('#e6d9bd', 0.7), 75), 2.69, 1.63, 0, Y + 0.03);
  // headphones, straps, camcorder
  g.add(mesh(new THREE.TorusGeometry(0.062, 0.007, 8, 30, Math.PI * 1.25), black, 2.64, Y + 0.014, 1.84, [Math.PI / 2 - 0.12, 0, 0.5]), cyl(0.032, 0.032, 0.03, dark, 2.595, Y, 1.79), cyl(0.032, 0.032, 0.03, dark, 2.69, Y, 1.79));
  g.add(group(rbox(0.058, 0.055, 0.13, 0.014, black), mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.045, 20), dark, 0, 0.03, 0.08, [Math.PI / 2, 0, 0]), box(0.006, 0.048, 0.085, mat('#3c3e44', 0.3), 0.036, 0.004, -0.01)));
  at(g.children.at(-1), 2.76, Y, 1.97, 0.7);
  const strap = (pts, c, w = 0.03) => { const cv = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))); g.add(surface((u, v) => { const p = cv.getPoint(v); return [p.x + (u - 0.5) * w * 0.55, p.y + Math.sin(v * 13) * 0.008 + 0.012 + (u - 0.5) * w * 0.8, p.z + (u - 0.5) * w * 0.2]; }, 2, 50, mat(c, 0.85, { side: THREE.DoubleSide }))); };
  strap([[2.56, Y, 2.0], [2.62, Y + 0.02, 2.06], [2.7, Y + 0.008, 2.03], [2.74, Y + 0.03, 2.1], [2.68, Y + 0.01, 2.15], [2.6, Y + 0.02, 2.12]], '#2a3a37');
  strap([[2.7, Y, 2.18], [2.78, Y + 0.02, 2.13], [2.84, Y + 0.02, 2.08], [2.8, Y + 0.012, 2.03]], '#24262a');
  // tapes, scissors, glue, calculator
  put(group(mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.026, 28), mat('#25b56c', 0.35), 0, 0.013, 0), cyl(0.024, 0.024, 0.028, mat('#8fd6ae', 0.5), 0, 0, 0)), 2.66, 1.98);
  put(group(box(0.075, 0.016, 0.145, mat('#26282b', 0.5)), mesh(new THREE.PlaneGeometry(0.068, 0.136), texMat(T.calculatorFace(), 0.5), 0, 0.0165, 0, [-Math.PI / 2, 0, 0])), 2.59, 2.24, -0.45);
  const scissors = (c) => group(mesh(new THREE.TorusGeometry(0.021, 0.006, 8, 22), c, -0.02, 0.008, 0.04, [Math.PI / 2, 0, 0]), mesh(new THREE.TorusGeometry(0.021, 0.006, 8, 22), c, 0.024, 0.008, 0.036, [Math.PI / 2, 0, 0]), box(0.011, 0.003, 0.09, mat('#c4c7ca', 0.2, { metalness: 0.8 }), -0.005, 0.006, -0.03, [0, 0.1, 0]), box(0.011, 0.003, 0.09, mat('#c4c7ca', 0.2, { metalness: 0.8 }), 0.007, 0.009, -0.03, [0, -0.12, 0]));
  put(scissors(mat('#2e87ad', 0.35)), 2.62, 2.42, 2.7); put(scissors(mat('#d5cb1e', 0.35)), 2.72, 2.47, 2.2);
  put(group(cyl(0.013, 0.013, 0.05, mat('#22a08c', 0.4)), cyl(0.012, 0.013, 0.045, white, 0, 0.05, 0)), 2.86, 2.16);
  put(group(rbox(0.024, 0.045, 0.024, 0.005, white)), 2.8, 2.09, 0.3);
  // wrappers and paperwork
  const film = mat('#dfe5e8', 0.25), sheet = (s, w, h, x, z, r, y) => { const p = mesh(new THREE.PlaneGeometry(w, h), texMat(T.printedSheet(s), 0.55), x, Y + y, z, [-Math.PI / 2, 0, r]); g.add(p); };
  put(heap(0.075, 0.02, 0.045, film, 76), 2.74, 2.3, 0.5, Y + 0.014); put(heap(0.045, 0.018, 0.034, mat('#d9cfc2', 0.6), 77), 2.68, 2.33, 0, Y + 0.014); put(heap(0.03, 0.012, 0.022, mat('#3cb1a8', 0.5), 78), 2.77, 2.26, 0, Y + 0.02); put(heap(0.018, 0.01, 0.018, mat('#b53242', 0.5), 79), 2.815, 2.27, 0, Y + 0.012);
  put(heap(0.055, 0.014, 0.04, film, 80), 3.15, 1.6, 0, Y + 0.01);
  sheet(171, 0.21, 0.297, 2.68, 2.66, 0.2, 0.004); sheet(173, 0.21, 0.297, 2.8, 2.72, -0.3, 0.006); sheet(177, 0.148, 0.21, 2.86, 2.52, 0.5, 0.008);
  g.add(rbox(0.12, 0.012, 0.17, 0.003, mat('#23262a', 0.5), 2.9, Y, 2.82, [0, 0.3, 0]), rbox(0.05, 0.012, 0.08, 0.003, mat('#2c6a47', 0.55), 2.67, Y + 0.006, 2.84, [0, 0.4, 0]), rbox(0.05, 0.01, 0.07, 0.003, mat('#97383a', 0.55), 2.74, Y + 0.006, 2.85, [0, -0.2, 0]));
  // reading glasses
  const wire = mat('#3b3d42', 0.3, { metalness: 0.7 }), specs = new THREE.Group();
  for (const s of [-1, 1]) {
    specs.add(cable([[s * 0.008, 0.02, 0], [s * 0.014, 0.036, 0], [s * 0.05, 0.036, 0], [s * 0.058, 0.02, 0], [s * 0.048, 0.004, 0], [s * 0.018, 0.004, 0], [s * 0.008, 0.02, 0]], 0.0013, wire, 40), cable([[s * 0.058, 0.026, 0], [s * 0.064, 0.026, -0.02], [s * 0.066, 0.024, -0.1], [s * 0.064, 0.006, -0.135]], 0.0016, wire, 20));
    const lens = mesh(new THREE.CircleGeometry(0.021, 20), glassMat('#dfe8ea', 0.2, 0.04), s * 0.033, 0.02, 0); lens.userData.noShadow = true; lens.scale.y = 0.8; specs.add(lens);
  }
  specs.add(cable([[-0.008, 0.024, 0], [0, 0.028, 0.002], [0.008, 0.024, 0]], 0.0013, wire, 8));
  put(specs, 2.63, 2.76, 0.7, Y + 0.012);
  return g;
}

function couchPile() {
  const g = new THREE.Group();
  const z0 = COUCH.z0;
  // striped and brown cushions leaning on the pile at the stove end
  const striped = pillow(0.6, 0.5, 0.2, texMat(T.stripedPillow(), 0.92), 11); striped.position.set(3.93, 0.66, z0 + 0.34); striped.rotation.set(-0.35, -0.95, 0.16); g.add(striped);
  const bedding = pillow(0.62, 0.46, 0.17, texMat(T.whiteStripedBedding(), 0.92), 12); bedding.position.set(3.95, 0.52, z0 + 0.42); bedding.rotation.set(-1.32, 0, 0.3); g.add(bedding);
  const brown = pillow(0.5, 0.48, 0.17, mat('#38211f', 0.95), 13); brown.position.set(4.25, 0.8, z0 + 0.52); brown.rotation.set(-0.35, -0.9, -0.1); g.add(brown);
  // pink crate with a pale cloth, protein bag, cap, gift bag, headphones, kitchen roll
  const py = 0.47;
  g.add(box(0.42, 0.33, 0.34, mat('#b3154f', 0.55), 4.2, py, z0 + 0.12, [0, 0.1, 0]));
  g.add(at(heap(0.25, 0.05, 0.2, mat('#b9cbd2', 0.85), 81), 4.17, py + 0.35, z0 + 0.12));
  const top = py + 0.36;
  const bag = group(surface((u, v) => { const a = u * 2 - 1, b = v; return [a * 0.135 * (1 - 0.12 * b), b * 0.36, 0.055 * Math.sqrt(1 - a ** 4) * (1 - b * 0.7) + n3(a * 3, b * 4, 2) * 0.014]; }, 24, 30, texMat(T.hyperMass(), 0.28, { side: THREE.DoubleSide })), box(0.24, 0.33, 0.05, mat('#121115', 0.4), 0, 0, -0.01), at(heap(0.1, 0.045, 0.045, mat('#1d1c22', 0.25), 82), 0, 0.37, 0));
  bag.position.set(4.12, top + 0.02, z0 + 0.13); bag.rotation.set(-0.22, -0.55, -0.16); g.add(bag);
  g.add(at(heap(0.13, 0.055, 0.12, mat('#1b1b20', 0.9), 83), 4.02, top + 0.035, z0 + 0.28));
  g.add(box(0.2, 0.09, 0.13, mat('#491a1e', 0.5), 4.35, top - 0.02, z0 + 0.26, [0, -0.5, 0]), box(0.2, 0.03, 0.132, black, 4.35, top + 0.01, z0 + 0.262, [0, -0.5, 0]));
  const ear = [0, 0.09].map((o) => cyl(0.045, 0.045, 0.035, black, 4.36 + o * 0.6, top + 0.08, z0 + 0.24 + o)); ear.forEach((e) => { e.rotation.z = 1.2; }); g.add(...ear, mesh(new THREE.TorusGeometry(0.075, 0.011, 10, 28, Math.PI * 1.1), black, 4.39, top + 0.12, z0 + 0.28, [0, -0.9, 0]));
  g.add(cyl(0.05, 0.05, 0.23, white, 4.5, top - 0.03, z0 + 0.42));
  const gift = group(box(0.27, 0.33, 0.1, [1, 2, 3, 4, 5, 6].map((i) => (i > 4 ? texMat(T.giftBag(), 0.45) : mat('#dcd6d6', 0.5)))), cable([[-0.06, 0.33, 0.052], [-0.055, 0.24, 0.058], [0, 0.2, 0.06], [0.055, 0.24, 0.058], [0.06, 0.33, 0.052]], 0.004, dark, 24));
  gift.position.set(4.36, top + 0.1, z0 - 0.02); gift.rotation.y = -0.35; g.add(gift);
  // wall-bracket carton and a black wrapped panel along the backrest
  const fm = [mat('#c9c5bc', 0.6), mat('#c9c5bc', 0.6), mat('#d5d2ca', 0.6), mat('#b7b3aa', 0.6), texMat(T.freemount(), 0.4), mat('#b99a72', 0.9)];
  const carton = box(0.66, 0.31, 0.075, fm, W - 0.12, 0.88, 1.98, [0, -Math.PI / 2, 0]); carton.rotation.x = 0; carton.rotateX(-0.12); g.add(carton);
  g.add(at(rbox(0.09, 0.26, 0.56, 0.02, mat('#101013', 0.22), 0, 0, 0), W - 0.12, 1.02, 2.62), at(heap(0.05, 0.12, 0.27, mat('#141418', 0.2), 84), W - 0.16, 1.02, 2.62));
  const red = pillow(0.5, 0.42, 0.17, mat('#8f1a22', 0.85), 14); red.position.set(W - 0.2, 0.98, 3.12); red.rotation.set(0, -Math.PI / 2 + 0.1, 0.12); red.rotateX(-0.3); g.add(red);
  return g;
}

function boxes() {
  const g = new THREE.Group();
  const plain = texMat(T.cardboard(), 0.92), written = texMat(T.cardboard([['MAJOR', 250, 130], ['- SUCHODOL', 170, 205], ['ONE TE', 200, 280], ['XL', 370, 350]]), 0.92);
  g.add(box(0.5, 0.5, 0.36, plain, 3.95, 0, 1.12, [0, 0.05, 0]), box(0.46, 0.4, 0.34, plain, 3.94, 0.5, 1.13, [0, -0.06, 0]));
  g.add(box(0.44, 0.35, 0.33, [plain, plain, plain, plain, written, plain], 3.94, 0.9, 1.13, [0, -0.14, 0]));
  const tape = mat('#d8c7a6', 0.15); g.add(box(0.06, 0.4, 0.343, tape, 3.98, 0.5, 1.13, [0, -0.06, 0]));
  // clothes slung over the boxes
  const c = mat('#17181c', 0.9), gr = mat('#4a4d52', 0.9);
  g.add(at(heap(0.27, 0.13, 0.2, c, 91), 4.08, 1.33, 1.05), at(heap(0.13, 0.14, 0.11, c, 92), 4.27, 1.27, 1.12), at(heap(0.15, 0.1, 0.13, mat('#23242a', 0.9), 93), 3.93, 1.44, 1.0));
  const j = garment(0.4, 0.62, 0.2, c, 33, { sleeves: false }); j.position.set(4.15, 1.88, 1.02); g.add(j);
  g.add(cable([[4.0, 1.44, 1.24], [4.02, 1.3, 1.305], [4.01, 1.12, 1.31], [4.03, 1.02, 1.31]], 0.012, gr));
  g.add(at(heap(0.09, 0.08, 0.08, mat('#d8d6d2', 0.5), 94), 3.78, 1.31, 1.08));
  return g;
}

function clothesPile() {
  const g = new THREE.Group();
  const navy = mat('#20232f', 0.92), blackc = mat('#1b1b1f', 0.92), grey = mat('#64676b', 0.92), slate = mat('#2f4654', 0.9);
  const teal = mat('#0fa0aa', 0.55), pink = mat('#d9405f', 0.55);
  g.add(box(0.7, 0.42, 0.9, mat('#2a211c', 0.9), 1.62, 0, 1.62), box(0.5, 0.34, 0.34, texMat(T.cardboard(), 0.9, { color: '#e9ddcb' }), 1.68, 0.62, 1.8, [0, 0.12, 0]));
  g.add(at(heap(0.42, 0.3, 0.48, blackc, 101), 1.62, 0.58, 1.55), at(heap(0.42, 0.27, 0.36, navy, 102, { wrinkle: 0.12 }), 1.66, 1.06, 1.42), at(heap(0.32, 0.12, 0.28, blackc, 103), 1.45, 1.05, 1.72));
  g.add(at(heap(0.27, 0.11, 0.24, grey, 104, { wrinkle: 0.2 }), 1.78, 1.04, 1.67), at(heap(0.13, 0.17, 0.12, grey, 105), 1.96, 0.94, 1.68), at(heap(0.15, 0.09, 0.13, slate, 106), 1.8, 0.94, 1.86));
  g.add(at(heap(0.05, 0.03, 0.05, mat('#e8eaf0', 0.6), 107), 2.03, 1.07, 1.5));
  // teal and pink windbreaker spilling towards the floor
  g.add(at(heap(0.25, 0.17, 0.22, teal, 108, { wrinkle: 0.24 }), 1.88, 0.68, 1.98), at(heap(0.19, 0.24, 0.17, teal, 109, { wrinkle: 0.24 }), 1.62, 0.52, 2.12), at(heap(0.18, 0.08, 0.13, pink, 110, { wrinkle: 0.24 }), 1.76, 0.61, 2.13), at(heap(0.14, 0.2, 0.13, blackc, 111), 1.82, 0.44, 2.13), at(heap(0.09, 0.09, 0.08, pink, 112), 1.95, 0.4, 2.12));
  g.add(at(heap(0.28, 0.12, 0.22, blackc, 113), 1.8, 0.1, 2.05), at(heap(0.13, 0.08, 0.1, mat('#d5d7dc', 0.6), 114), 2.05, 0.28, 2.02));
  // squeezed between the headboard, the doorway chair and the table
  g.scale.set(0.52, 0.88, 0.56);
  g.position.set(2.24 - 1.68 * 0.52, 0, 0.99 - 1.66 * 0.56);
  return g;
}

function floorBags() {
  const g = new THREE.Group();
  const film = new THREE.MeshStandardMaterial({ color: '#dfe4e4', roughness: 0.22, transparent: true, opacity: 0.72 });
  const bag = (x, z, s, seed) => g.add(at(heap(s, s * 1.05, s * 0.85, film, seed, { wrinkle: 0.3, freq: 2.6 }), x, s * 0.55, z, seed));
  bag(2.74, 0.68, 0.15, 121); bag(2.6, 1.02, 0.15, 122); bag(2.54, 0.8, 0.12, 123);
  g.add(at(heap(0.08, 0.07, 0.04, mat('#2f9a62', 0.5), 124), 2.6, 0.19, 1.12));
  g.add(at(heap(0.2, 0.15, 0.17, mat('#26324a', 0.85), 125), 3.42, 0.08, 1.25), at(heap(0.1, 0.05, 0.14, black, 126), 3.5, 0.03, 2.5), at(heap(0.1, 0.05, 0.14, black, 127), 3.62, 0.03, 2.56));
  return g;
}

export function buildClutter() {
  return group(tabletop(), couchPile(), boxes(), clothesPile(), floorBags(), buildByTable());
}
