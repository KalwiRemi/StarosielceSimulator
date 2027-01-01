// Flag, pictures, posters, coats and wiring.
import * as THREE from 'three';
import * as T from './textures.js';
import * as P from './prints.js';
import { box, cable, mesh, mat, texMat, group, at, surface, garment, framed, paper, n3, rbox } from './shapes.js';
import { W, D, H, X0 } from './shell.js';

// Paper cut to an outline given in fractions from its top left corner.
const cutout = (outline) => {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d'); g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff'; g.beginPath();
  outline(g); g.fill();
  return new THREE.CanvasTexture(c);
};
const polygon = (points) => cutout((g) => points.forEach(([x, y]) => g.lineTo(x * 512, y * 512)));
const print = (map, roughness, alphaMap) => texMat(map, roughness, alphaMap ? { alphaMap, alphaTest: 0.5 } : {});

// Strips of brown parcel tape, as corner points on the wall (u, y).
const TAPE = [
  [[0.654, 1.572], [0.714, 1.568], [0.599, 1.387], [0.546, 1.408]], // campaign poster, clockwise from top left
  [[1.244, 1.585], [1.371, 1.424], [1.331, 1.385], [1.214, 1.552]],
  [[1.41, 0.676], [1.43, 0.641], [1.186, 0.467], [1.155, 0.503]],
  [[0.596, 0.695], [0.688, 0.534], [0.644, 0.502], [0.549, 0.669]],
  [[1.305, 1.411], [1.341, 1.406], [1.343, 1.288], [1.312, 1.283]], // where the banner meets the poster
  [[1.322, 0.982], [1.366, 0.982], [1.354, 0.859], [1.314, 0.862]],
  [[1.866, 1.449], [1.974, 1.352], [1.954, 1.316], [1.841, 1.419]], // banner's free corners
  [[1.931, 1.004], [1.961, 0.971], [1.91, 0.924], [1.881, 0.96]],
];
function tapes() {
  const pos = [], idx = [];
  TAPE.forEach((q, i) => {
    for (const [u, y] of q) pos.push(u, y, 0.019 + i * 0.0003);
    idx.push(i * 4, i * 4 + 3, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 1);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return mesh(g, mat('#8a6a52', 0.4, { transparent: true, opacity: 0.93 }));
}

// Poster wall: u runs right from the wardrobe, y is height. Sizes, positions and
// tilts were solved from the reference stills.
function posterWall() {
  const g = new THREE.Group();
  g.position.set(X0 + 0.012, 0, 3.38); g.rotation.y = Math.PI / 2;
  const put = (o, u, y, tilt = 0) => { o.position.set(u, y, 0); o.rotation.z = tilt; g.add(o); };
  const oak = texMat(T.wood('#5a3a22', '#26150a', 241), 0.4), dark = mat('#2a1d15', 0.4), gilt = mat('#7d5a2a', 0.35, { metalness: 0.4 }), black = mat('#141215', 0.35);
  put(framed(0.281, 0.364, print(P.photo, 0.35), dark, 0.024), 0.402, 1.902, -0.016);
  put(paper(0.226, 0.318, print(P.bw, 0.55), 3, 0.002), 0.419, 1.5, -0.004);
  put(paper(0.246, 0.25, print(P.house, 0.4, cutout((c) => c.roundRect(4, 4, 504, 504, 118))), 4, 0.002), 0.402, 1.203, -0.008);
  // embossed icon in a deep stepped frame
  const relief = new THREE.MeshStandardMaterial({ map: P.icon, bumpMap: P.relief, bumpScale: 2, roughness: 0.42, metalness: 0.25 });
  const moulding = framed(0.51, 0.63, black, oak, 0.05, 0.05); moulding.remove(moulding.children[0]);
  put(group(framed(0.42, 0.54, relief, dark, 0.022, 0.03), moulding), 0.935, 1.881, 0.005);
  // octagonal clock, which goes
  const face = texMat(T.clockFace(), 0.25), clock = group(mesh(new THREE.CylinderGeometry(0.162, 0.172, 0.035, 8), oak, 0, 0, 0.018, [Math.PI / 2, Math.PI / 8, 0]), mesh(new THREE.CircleGeometry(0.12, 32), face, 0, 0, 0.037));
  put(clock, 1.5, 2.25);
  put(framed(0.239, 0.186, print(P.small, 0.5), gilt, 0.024), 1.538, 1.944, -0.038);
  put(framed(0.315, 0.228, print(P.certificate, 0.3), black, 0.011, 0.012), 1.547, 1.667, -0.005);
  put(framed(0.989, 0.618, print(P.landscape, 0.45), oak, 0.046, 0.035), 2.332, 1.789, 0.016);
  // campaign poster with calendar strip, held flat by a thin bar at either end
  const poster = polygon([[0, 0], [1, 0], [1, 0.93], [0.93, 1], [0.08, 1], [0, 0.9]]);
  put(group(paper(0.7, 0.973, print(P.poster, 0.4, poster), 7, 0.002), box(0.722, 0.006, 0.006, black, 0, 0.484, 0.014), box(0.7, 0.006, 0.006, black, 0.006, -0.49, 0.014)), 0.9635, 1.041, 0.025);
  const banner = polygon([[0, 0], [0.91, 0], [1, 0.1], [1, 0.875], [0.94, 1], [0, 1]]);
  put(paper(0.617, 0.447, print(P.banner, 0.42, banner), 9, 0.002), 1.623, 1.164, 0.026);
  g.add(tapes());
  let shown;
  g.userData.tell = (now) => {
    const minute = now.getMinutes(), hour = now.getHours() + minute / 60;
    if (shown === hour) return;
    shown = hour; face.map.dispose(); face.map = T.clockFace(hour, minute);
  };
  return g;
}

function couchWall() {
  const g = new THREE.Group();
  const put = (o, z, y, tilt = 0) => { o.position.set(W - 0.012, y, z); o.rotation.set(0, -Math.PI / 2, 0); o.rotateZ(tilt); g.add(o); };
  // Canadian flag pinned along its top edge
  const fw = 1.52, fh = 0.82;
  const flag = surface((u, v) => {
    const x = (u - 0.5) * fw, y = (v - 0.5) * fh, sag = (1 - v);
    return [x, y - Math.sin(u * Math.PI) * 0.02 * v, 0.018 + sag * (0.012 + 0.014 * Math.sin(u * 16 + sag * 2)) + n3(u * 4, v * 2, 6) * 0.008];
  }, 90, 40, texMat(T.canadaFlag(), 0.85, { side: THREE.DoubleSide, color: '#d8cec2' }));
  put(flag, 3.32, 1.62, -0.02);
  const dark = mat('#2f1f15', 0.4), oak = texMat(T.wood('#5b3821', '#26140a', 243), 0.4);
  // square plaque with a round brass dial
  put(group(rbox(0.24, 0.27, 0.03, 0.008, oak, 0, -0.135, 0.015), mesh(new THREE.CircleGeometry(0.085, 30), mat('#8d8672', 0.25, { metalness: 0.6 }), 0, 0.01, 0.032), mesh(new THREE.TorusGeometry(0.087, 0.009, 10, 32), mat('#a58d56', 0.3, { metalness: 0.7 }), 0, 0.01, 0.032)), 3.24, 2.24);
  put(framed(0.33, 0.46, texMat(T.oldPhoto(157, 12), 0.35, { color: '#8a5f37' }), dark, 0.04, 0.03), 3.82, 2.2, 0.02);
  put(paper(0.34, 0.27, texMat(T.smallCalendar(), 0.6), 5, 0.006), 2.28, 1.36, 0.01);
  // light switch and surface-mounted cable
  const cream = mat('#d6c9a4', 0.45);
  put(group(rbox(0.075, 0.075, 0.03, 0.008, cream, 0, -0.037, 0.012), box(0.034, 0.05, 0.012, mat('#efe6cb', 0.4), 0, -0.025, 0.03)), 2.31, 1.72);
  g.add(cable([[W - 0.012, H - 0.04, 2.315], [W - 0.012, 2.1, 2.31], [W - 0.012, 1.76, 2.312]], 0.005, cream), cable([[W - 0.012, 1.68, 2.31], [W - 0.012, 1.3, 2.318], [W - 0.012, 0.9, 2.31]], 0.005, cream));
  return g;
}

function windowWallPicture() {
  const p = framed(0.42, 0.52, texMat(T.oldPhoto(163, 92), 0.35), mat('#4a3222', 0.4), 0.028);
  return at(p, 4.3, 1.93, D - 0.012, Math.PI);
}

function coats() {
  const g = new THREE.Group();
  const black = mat('#15151a', 0.88), olive = mat('#4a4536', 0.9), rail = texMat(T.wood('#7b5130', '#3c2210', 247), 0.5);
  g.add(box(0.8, 0.09, 0.02, rail, 3.48, 1.93, 0.035));
  for (let i = 0; i < 5; i++) g.add(cable([[3.14 + i * 0.17, 1.98, 0.05], [3.14 + i * 0.17, 1.96, 0.1], [3.14 + i * 0.17, 2.0, 0.12]], 0.006, mat('#8d8a80', 0.3, { metalness: 0.8 }), 10));
  g.add(at(garment(0.46, 1.12, 0.24, black, 21), 3.31, 1.98, 0.18, 0.12), at(garment(0.4, 1.02, 0.2, olive, 25), 3.7, 1.98, 0.17, -0.1));
  g.add(box(0.03, 0.03, 0.004, mat('#c43038', 0.6), 3.35, 1.72, 0.315));
  return g;
}

export function buildWallItems() {
  const root = new THREE.Group();
  const posters = posterWall(); root.userData.tell = posters.userData.tell;
  root.add(posters, couchWall(), windowWallPicture(), coats());
  // cable tacked to the wall unit beside the doorway
  const cream = mat('#c9b98f', 0.5);
  root.add(cable([[X0 + 0.92, 2.17, 0.45], [X0 + 0.922, 1.7, 0.45], [X0 + 0.918, 1.1, 0.45], [X0 + 0.92, 0.3, 0.45]], 0.005, cream));
  return root;
}
