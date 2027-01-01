// Handheld first-person camera: WASD plus mouse or touch, with collisions.
import * as THREE from 'three';
import { X0, W, D, H, K, DOOR } from './room/shell.js';
import { BACK_DOOR, RANGE } from './room/kitchenEast.js';
import { ANTE, HALL, PASSAGE, TO_ANTE, TO_BATH, TO_PASSAGE, TO_PORCH, TO_UNUSED } from './room/hall.js';
import { WARDROBE } from './room/hallThings.js';
import { FRONT, LANDING, PORCH } from './room/porch.js';
import { BATH } from './room/bathroom.js';
import { boilerOf } from './room/bathroomBoiler.js';
import { cupboardOf } from './room/bathroomCupboard.js';
import { NORTH_DOOR } from './room/kitchenCorner.js';
import { NOOK, STUDY } from './room/study.js';
import { UNUSED } from './room/unused.js';
import { BROWN, CORNER, STOVE } from './room/unusedWest.js';
import { CLOTHES, HEAP, UNIT } from './room/unusedEast.js';
import { GROUND, HOUSE } from './outside/house.js';
import { GATE } from './outside/street.js';
import { SHED } from './outside/yard.js';
import { WALL } from './outside/west.js';

const boiler = boilerOf(BATH), cupboard = cupboardOf(BATH);
// Solid boxes: x0, x1, y0, y1, z0, z1
const SOLIDS = [
  [HOUSE.x0, DOOR.x0, 0, H, -0.12, 0], [DOOR.x1, W + 1, 0, H, -0.12, 0], [DOOR.x0, DOOR.x1, DOOR.h, H, -0.12, 0], // kitchen wall
  [1.29, 2.88, 0, 1.18, K.z0, -1.79], [0.75, 3.12, 1.48, 2.2, K.z0, -2.06], [2.88, 3.24, 0, 0.82, K.z0, -1.93], // worktop, wall cupboards, buckets
  [K.x0, 0.87, 0, 1.0, -1.52, -0.44], [0.75, 1.1, 0, 0.55, -1.26, -0.9], [K.x0, 1.29, 0, 1.25, K.z0, -1.62], // window table, stool, corner heap and chair
  [1.27, 1.6, 0, 2.08, -0.5, -0.12], [1.6, 2.05, 0, 2.08, -0.36, -0.12], // open door
  [RANGE.x0, RANGE.x1, 0, 1.12, RANGE.z, K.z1], [RANGE.x0 + 0.05, RANGE.x1, RANGE.hood, H, RANGE.z, K.z1], [RANGE.x1, RANGE.x2, 0, H, RANGE.z, K.z1], // range, hood, chimney breast
  [4.58, K.x1, 0, 1.12, -0.76, K.z1], [4.7, K.x1, 1.08, H, -0.84, K.z1], [RANGE.x2, 4.62, 0, 1.45, -0.42, K.z1], // sink, cupboard over it, brooms
  [4.3, K.x1, 0, 1.56, K.z0, -2.0], [4.52, 4.94, 0, 0.8, -2.1, -1.7], [4.15, 4.56, 0, 0.27, -2.2, -1.77], // stacked boxes, buckets, small bucket and pot
  [1.45, 1.99, 0, 0.98, -0.86, -0.3], [1.78, 2.22, 0, 1.14, -1.26, -0.82], [1.76, 2.24, 0, 0.85, -1.79, -1.4], // pot chair, box chair, bags
  [2.86, 3.4, 0, 0.3, -1.9, -1.5], [2.25, 2.66, 0, 0.42, -1.79, -1.4], [RANGE.x2, K.x1, 0, 0.86, -0.82, -0.7], [0.75, 1.3, 0, 0.75, -0.6, K.z1], // crate, vacuum cleaner, partition by the sink, corner by the window
  [2.5, 3.3, 0, 0.95, 1.46, 2.9], [3.78, W, 0, 0.55, 1.3, 3.4], [4.4, W, 0, 1.2, 1.3, 3.4], // table, couch
  [3.9, W, 0, H, 0, 0.97], [3.68, 4.3, 0, 1.5, 0.9, 1.3], [3.85, 4.6, 0, 1.4, 1.3, 1.75], // stove, cartons, pile
  [3.05, 3.9, 0, 2.0, 0, 0.32], [2.78, 3.2, 0, 0.92, 0.9, 1.32], // coats, chair
  [X0, X0 + 0.96, 0, 2.35, 0, 0.6], [X0, X0 + 0.58, 0, H, 3.4, D], // wall unit, wardrobe
  [X0, X0 + 1.0, 0, 0.62, 0.74, 3.42], [X0, X0 + 1.0, 0, 1.18, 0.74, 0.92], // bed, headboard
  [2.02, 2.46, 0, 1.12, 0.66, 1.32], // clothes
  [3.85, W, 0, 1.3, 3.55, D], [2.2, 3.0, 0, 1.15, 3.4, D], // TV corner, armchair
  [10.06, 10.66, 0, 1.86, -3.72, PORCH.z1], [10.32, PORCH.x1, 0, 1.12, -5.97, -3.7], [9.78, 10.4, 0, 0.62, -6.2, -3.74], // porch: fridge, cupboards, heap on the floor
  [WARDROBE.x0, WARDROBE.x1, 0, WARDROBE.h + 0.3, WARDROBE.z, HALL.z1], [7.38, 7.7, 0, 1.85, -0.86, -0.45], [10.28, HALL.x1, 0, 0.95, -1.44, -0.8], // hall: wardrobe, ladder, board
  // unused room: stove, two wardrobes, crates, what is dumped by the door, clothes, heap, wall unit and bags before it
  [UNUSED.x0, STOVE.x + 0.07, 0, 1.8, 0.4, STOVE.z1], [UNUSED.x0, BROWN.x, 0, 2.15, BROWN.z0, BROWN.z1], [UNUSED.x0, CORNER.x1, 0, 2.15, CORNER.z, UNUSED.z1], [UNUSED.x0, 6.36, 0, 0.74, 3.34, 3.9], [6.4, 7.6, 0, 0.94, 3.7, UNUSED.z1],
  [UNUSED.x0, 5.9, 0, 1.32, 0.5, 1.2], [UNUSED.x0, 6.2, 0, 1.12, 1.15, 2.42], [6.64, CLOTHES.x1, 0, 1.6, UNUSED.z0, CLOTHES.z], [HEAP.x0 - 0.05, UNIT.x, 0, 1.42, HEAP.z0 + 0.05, HEAP.z1 + 0.1], [8.5, UNIT.x, 0, 0.66, 1.3, 2.1], [UNIT.x, UNUSED.x1, 0, H, UNIT.z0, UNIT.z1],
  [PORCH.x0, 8.63, 0, 1.2, -5.3, -4.0], [PORCH.x0, 8.52, 0, 1.94, -5.82, -5.3], [PORCH.x0, 8.6, 0, 0.88, -6.7, -5.82], // cream unit, tall cupboard, case and buckets
  // bathroom: bath, sink, washer, boiler, lavatory and lid, cistern, cupboard, what stands on it and past it
  [BATH.x0, BATH.x1, 0, 0.66, BATH.z0, -6.25], [BATH.x0, 6.87, 0, 1.06, -5.8, -5.11], [6.5, 6.99, 0, 0.78, -6.17, -5.68], [BATH.x0, boiler.x + boiler.r, boiler.y - boiler.r, H, BATH.z0, boiler.z1 + boiler.dome],
  [BATH.x0, 7.05, 0, 0.42, -5.12, -4.75], [BATH.x0, 6.6, 0, 0.88, -5.13, -4.74], [BATH.x0, BATH.x0 + 0.24, 1.5, H, -5.21, BATH.z1],
  [cupboard.x0, BATH.x1, 0, cupboard.top, cupboard.z0, cupboard.z1], [cupboard.x0 + 0.05, BATH.x1, 0, 1.13, cupboard.z0, cupboard.z1], [7.45, BATH.x1, 0, 0.86, BATH.z0, cupboard.z0], [7.8, BATH.x1, 0.9, 1.82, BATH.z0, -6.4],
  // gabinet: wardrobe and crate, bench and jacket, all that is stacked to the west, table and chest,
  // stool and coats in the corner, cabinet, chair, tube, cupboard and bin, cartons and coat by the door
  [1.78, 3.02, 0, 2.5, -4.85, STUDY.z1], [1.75, 2.52, 0, 0.9, -5.33, -4.83], [STUDY.x0, 2.72, 0, 0.75, -6.5, -5.33], [2.6, 3.12, 0, 0.58, -6.4, -5.7], [STUDY.x0, 2.0, 0, 1.35, -6.7, STUDY.z1], [1.95, 2.55, 0, 1.15, -6.5, -6.15],
  [1.5, 3.46, 0, 0.98, STUDY.z0, -6.4], [2.62, 3.38, 1.68, 1.84, STUDY.z0, -6.72], [3.08, 3.5, 0, 0.75, -6.2, -5.78], [3.46, 4.4, 0, 1.02, STUDY.z0, -5.62], [4.36, STUDY.x1, 0, 1.55, STUDY.z0, -4.43],
  [3.86, 4.38, 0, 0.9, -5.1, -4.62], [3.42, 3.58, 0, 0.9, -5.8, -5.4], [4.4, STUDY.x1, 0, 1.05, -4.45, -2.9], [4.1, 4.42, 0, 0.5, -4.1, -3.5], [4.24, 4.42, 0, 0.66, -3.4, -3.0], [NOOK.x0, 3.55, 0, 0.32, -3.54, -3.06],
  // out of doors: boards against the wall, junk by the landing, the evergreens, bins and gate
  [HOUSE.x1, 12.2, GROUND, 0.5, -4.4, -1.85], [HOUSE.x1, 11.9, GROUND, 1.6, -1.95, 0.1], [HOUSE.x1, 12.3, GROUND, 0.2, -0.3, 1.9], [HOUSE.x1, 12.0, GROUND, -0.1, -7.5, -5.9], [10.05, 11.1, GROUND, 0.3, -8.9, -7.07],
  [11.45, 13.5, GROUND, 3, 4.4, 6.3], [11.05, 12.5, GROUND, 3, 6.2, 7.55], [9.0, 11.1, GROUND, 3, 8.6, 10.6], [7.4, 9.2, GROUND, 3, 6.5, 8.3],
  [9.5, 11.1, GROUND, 0.5, 11.9, 13.4], [11.2, 11.85, GROUND, 0.4, 12.4, 13.1], [17.0, 19.2, GROUND, 0.6, 4.4, 8.7], [18.3, 19.2, GROUND, 1.4, 9.3, 13.3],
  // timber, line posts, truck, trunks, bench, posts, rubbish
  [7.3, 10.4, GROUND, 0.5, -14.0, -11.6], [4.4, 8.6, GROUND, 0.2, -15.7, -13.9], [5.2, 9.4, GROUND, 0.9, -21, -17.6], [8.65, 8.9, GROUND, 1.4, -17.35, -17.1], [9.7, 10.6, 0.3, 1.7, -16.5, -15.7], [10.4, 11.4, 0.3, 1.7, -15.9, -15.1],
  [14.5, 16.85, GROUND, 2.4, -10.4, -3.9], [12.4, 13.1, GROUND, 3, -10.6, -9.85], [13.05, 13.65, GROUND, 3, -5.75, -5.0], [11.68, 12.15, GROUND, 0.12, -10.25, -9.75], [12.2, 13.35, GROUND, -0.2, -8.6, -6.9], [13.9, 14.1, GROUND, 2.4, -11.3, -4.9],
  [11.7, 12.6, GROUND, 0.8, -12.2, -10.9], [11.7, 12.6, GROUND, 0.5, -19.2, -14.1],
  // west side: the vine, stumps, trees, bench
  [WALL.x, -1.95, GROUND, 1.5, -13.5, -8.3], [-2.0, -1.45, GROUND, -0.2, -8.35, -7.85], [-1.3, -1.1, GROUND, -0.3, -7.65, -7.45], [-0.65, -0.35, GROUND, 3, -10.55, -10.2],
  [-2.2, -1.95, GROUND, 3, -4.65, -4.4], [-2.35, -2.0, GROUND, 3, -0.25, 0.45], [-1.85, -1.65, GROUND, 3, 4.8, 5.0], [-2.4, -2.2, GROUND, 3, 8.7, 8.9], [-0.3, -0.1, GROUND, 3, 11.8, 12.0], [0.25, 2.5, GROUND, -0.15, -7.55, HOUSE.z0],
];
const R = 0.1;

// Where the camera may be: x0, x1, z0, z1 of each room less a margin, and of the
// doorways between them.
const inner = ({ x0, x1, z0, z1 }) => [x0 + R, x1 - R, z0 + R, z1 - R];
const ZONES = [
  [X0 + R, W - R, -0.06, D - 0.42], [K.x0 + R, K.x1 - R, K.z0 + R, -0.06],
  inner(HALL), inner(PASSAGE), inner(PORCH), inner({ ...LANDING, z0: LANDING.z0 - 0.1 }), inner(ANTE), inner(BATH), inner(STUDY), inner(NOOK), inner(UNUSED),
  [NOOK.x0 + R, NOOK.x1 - R, NOOK.z0 - R, NOOK.z0 + R], [NORTH_DOOR.x0 + R, NORTH_DOOR.x1 - R, NOOK.z1 - R, K.z0 + R],
  [K.x1 - R, HALL.x0 + R, BACK_DOOR.gap[0] + R, BACK_DOOR.gap[1] - R],
  [TO_PASSAGE.gap[0] + R, TO_PASSAGE.gap[1] - R, PASSAGE.z1 - R, HALL.z0 + R],
  [TO_PORCH.gap[0] + R, TO_PORCH.gap[1] - R, PORCH.z1 - R, PASSAGE.z0 + R],
  [TO_ANTE.gap[0] + R, TO_ANTE.gap[1] - R, ANTE.z1 - R, HALL.z0 + R],
  [TO_BATH.gap[0] + R, TO_BATH.gap[1] - R, BATH.z1 - R, ANTE.z0 + R],
  [TO_UNUSED.gap[0] + R, TO_UNUSED.gap[1] - R, HALL.z1 - R, UNUSED.z0 + R],
  [FRONT.gap[0] + R, FRONT.gap[1] - R, FRONT.out - R, PORCH.z0 + R],
];
// The bathroom's ceiling is lower; the camera comes down for it in the doorway.
const LOW = [[BATH.x0, BATH.x1, BATH.z0, ANTE.z0 + R]];
// Out of doors: the steps, the garden, both sides of the landing, the drive, the south side,
// then past the corner of the house and down the strip along the neighbours' wall.
const STRIP = WALL.x + 0.5;
const YARD = [
  [8.1, 9.6, -9.6, LANDING.z0 + R], [4, SHED.x0 - R, -20.2, -9.5], [4, LANDING.x0 - R, -9.6, FRONT.out - 0.2], [LANDING.x1 + R, 13.85, -9.6, FRONT.out - 0.2],
  [12.3, 13.85, -10.6, -9.4], [HOUSE.x1 + 0.2, 13.85, -7.4, -4.7], [HOUSE.x1 + 0.2, 19, -4.8, GATE - 0.25], [STRIP, 11.4, HOUSE.z1 + 0.2, GATE - 0.25],
  [STRIP, 4.2, -11.4, HOUSE.z0 - 0.22], [STRIP, HOUSE.x0 - 0.2, -9.6, GATE - 0.25],
];
const within = (p, zones) => zones.some(([a, b, c, d]) => p.x >= a && p.x <= b && p.z >= c && p.z <= d);

// Height of whatever is underfoot: floors, the four steps, the ground.
function underfoot(p) {
  if (within(p, ZONES)) return 0;
  if (p.x < 8 || p.x > 9.7 || p.z > LANDING.z0 + 0.2) return GROUND;
  return Math.max(GROUND, -0.185 - 0.165 * Math.floor(Math.max(0, LANDING.z0 - p.z) / 0.33));
}
const inSolid = (p) => SOLIDS.some(([a, b, c, d, e, f]) => p.x > a - R && p.x < b + R && p.y > c - R && p.y < d + R && p.z > e - R && p.z < f + R);

// Viewpoints lined up with the reference stills, in order.
export const VIEWS = [
  { p: [2.72, 1.5, 1.15], yaw: 190, pitch: -8, fov: 45, roll: 1 },
  { p: [3.0, 1.2, 2.75], yaw: 226, pitch: 21, fov: 46, roll: -5 },
  { p: [3.3, 1.35, 2.5], yaw: -64, pitch: 4, fov: 50, roll: 0 },
  { p: [3.42, 1.35, 3.33], yaw: 1, pitch: -15, fov: 40, roll: 1 },
  { p: [3.43, 0.98, 3.2], yaw: 61, pitch: 8, fov: 43, roll: -7 },
  { p: [2.5, 1.7, 3.42], yaw: -36, pitch: -19, fov: 46, roll: -5 },
  { p: [2.4, 1.95, 3.35], yaw: -33, pitch: -31, fov: 46, roll: -3 },
  { p: [2.42, 1.18, 2.4], yaw: 36, pitch: -16, fov: 38, roll: 0 },
  { p: [2.5, 1.55, 2.4], yaw: 46, pitch: -33, fov: 40, roll: -10 },
  { p: [2.8, 2.0, 0.65], yaw: 178, pitch: -24, fov: 62, roll: 0 },
  { p: [2.24, 1.4, 0.72], yaw: 143, pitch: -23, fov: 52, roll: 0 },
  { p: [3.42, 1.0, 2.04], yaw: 90, pitch: 11, fov: 31, roll: -8 },
  // kitchen panorama: the whole of it, then its left, middle and right
  { p: [3.3, 1.5, -1.2], yaw: 88, pitch: -6, fov: 72, roll: 0 },
  { p: [3.0, 1.5, -1.3], yaw: 128, pitch: -6, fov: 62, roll: 0 },
  { p: [2.75, 1.5, -1.3], yaw: 86, pitch: -10, fov: 56, roll: 0 },
  { p: [2.75, 1.5, -1.0], yaw: 42, pitch: -9, fov: 60, roll: 0 },
  // the other end: from the window, the range, the sink behind it
  { p: [1.55, 1.5, -1.6], yaw: -97, pitch: -8, fov: 50, roll: 0 },
  { p: [1.4, 1.4, -1.86], yaw: -108, pitch: -12, fov: 38, roll: 0 },
  { p: [4.4, 1.5, -1.28], yaw: -161, pitch: -29, fov: 46, roll: -4 },
  // over the cooktop to the two brown doors and the pile between them
  { p: [3.35, 1.55, -0.45], yaw: -43.5, pitch: -27, fov: 34, roll: 0 },
  // the recording: up to the front door, porch right, ahead and left, hall both ways
  { p: [9.0, 1.5, -8.3], yaw: 176, pitch: -20, fov: 58, roll: 0 },
  { p: [9.02, 1.5, -6.75], yaw: 150, pitch: -32, fov: 58, roll: 0 },
  { p: [9.05, 1.55, -6.3], yaw: -174, pitch: -20, fov: 58, roll: 0 },
  { p: [8.85, 1.5, -5.9], yaw: -136, pitch: -15, fov: 52, roll: 0 },
  { p: [8.65, 1.5, -1.0], yaw: 72, pitch: -17, fov: 50, roll: 0 },
  { p: [6.0, 1.5, -1.3], yaw: -104, pitch: -8, fov: 58, roll: 0 },
  // bathroom: from the door, then the stills of sink, bath, lavatory and window, door wall;
  // cupboard, its shelves, and the boiler and cistern across from it
  { p: [7.42, 1.55, -4.1], yaw: 3, pitch: -17, fov: 62, roll: 0 },
  { p: [7.2, 1.42, -5.2], yaw: 58, pitch: -27, fov: 56, roll: 0 },
  { p: [6.98, 1.55, -5.98], yaw: 6, pitch: -50, fov: 62, roll: 4 },
  { p: [7.18, 1.3, -5.5], yaw: 138, pitch: -42, fov: 56, roll: 0 },
  { p: [7.12, 1.52, -5.5], yaw: 12, pitch: 8, fov: 62, roll: 0 },
  { p: [7.1, 1.4, -6.1], yaw: 172, pitch: 6, fov: 66, roll: 0 },
  { p: [7.1, 1.35, -5.72], yaw: -96, pitch: -24, fov: 60, roll: 0 },
  { p: [7.06, 0.92, -5.86], yaw: -98, pitch: -22, fov: 56, roll: 0 },
  { p: [7.36, 1.5, -5.42], yaw: 84, pitch: 11, fov: 66, roll: 0 },
  // out of doors: from the landing ahead and right, the truck, round the corner, the drive,
  // gate and bins, back up the path, the washing, the house
  { p: [8.9, 1.5, -7.3], yaw: -11, pitch: -11, fov: 60, roll: 0 },
  { p: [9.05, 1.4, -8.45], yaw: -50, pitch: -20, fov: 56, roll: 0 },
  { p: [9.75, 1.0, -8.95], yaw: -95, pitch: -7, fov: 52, roll: 0 },
  { p: [12.0, 0.95, -7.7], yaw: -176, pitch: -10, fov: 56, roll: 0 },
  { p: [13.0, 0.9, -1.6], yaw: 172, pitch: -8, fov: 56, roll: 0 },
  { p: [13.7, 0.95, 8.6], yaw: 150, pitch: -10, fov: 56, roll: 0 },
  { p: [12.5, 1.1, -4.9], yaw: 26, pitch: -13, fov: 56, roll: 0 },
  { p: [10.9, 0.95, -10.4], yaw: 52, pitch: -10, fov: 58, roll: 0 },
  { p: [17.6, 0.9, 3.4], yaw: 62, pitch: 3, fov: 66, roll: 0 },
  // to the left on leaving the house: up to the corner, the wall, down the strip, the vine,
  // and back from the street end
  { p: [2.95, 0.68, -8.95], yaw: 96.5, pitch: -2, fov: 38, roll: 0 },
  { p: [-0.2, 0.85, -7.35], yaw: 92, pitch: 4, fov: 38, roll: 0 },
  { p: [-0.25, 0.85, -7.2], yaw: 138, pitch: 5, fov: 40, roll: 0 },
  { p: [-0.25, 0.85, -7.6], yaw: 58, pitch: 4, fov: 40, roll: 0 },
  { p: [-1.3, 0.95, 3.4], yaw: 12, pitch: 1, fov: 56, roll: 0 },
  // gabinet: in from the kitchen, then the recording: baubles and cartons, printer, the
  // corner heap, the long cabinet, and back to the door
  { p: [4.0, 1.5, -2.8], yaw: 2, pitch: -17, fov: 58, roll: 0 },
  { p: [3.55, 1.5, -5.45], yaw: 88, pitch: -12, fov: 40, roll: 0 },
  { p: [3.3, 1.2, -5.55], yaw: 14, pitch: -13.5, fov: 40, roll: 0 },
  { p: [3.42, 1.24, -5.5], yaw: -7, pitch: -17, fov: 42, roll: 0 },
  { p: [3.87, 1.2, -3.6], yaw: -27, pitch: -5, fov: 40, roll: 0 },
  { p: [3.75, 1.45, -3.5], yaw: -172, pitch: -12, fov: 56, roll: 0 },
  // unused room: its door from the hall, in through it, then the recording: the heap with the
  // ladder, the wall unit, the stores and stove, the wardrobes, and back to the door
  { p: [6.35, 1.5, -1.62], yaw: 169, pitch: -12, fov: 56, roll: 0 },
  { p: [6.08, 1.5, -0.3], yaw: -174, pitch: -10, fov: 62, roll: 0 },
  { p: [6.2, 1.5, 0.75], yaw: -157, pitch: -15, fov: 38, roll: 0 },
  { p: [6.5, 1.62, 1.2], yaw: -106, pitch: -16, fov: 41, roll: 0 },
  { p: [6.35, 1.55, 0.5], yaw: 156, pitch: -18, fov: 44, roll: 0 },
  { p: [6.75, 1.5, 1.3], yaw: 158, pitch: -4, fov: 44, roll: 0 },
  { p: [6.75, 1.5, 2.6], yaw: 4, pitch: -12, fov: 60, roll: 0 },
];
// Keys that step through a run of those views.
export const TOURS = { KeyK: [12, 20], KeyP: [20, 26], KeyB: [26, 35], KeyO: [35, 49], KeyG: [49, 55], KeyU: [55, 62] };
const rad = THREE.MathUtils.degToRad;

export class HandheldCamera {
  constructor(camera, dom, doors) {
    this.camera = camera;
    this.doors = doors;
    this.dom = dom;
    this.pos = new THREE.Vector3();
    this.vel = new THREE.Vector3();
    this.look = new THREE.Vector2(); // yaw, pitch as filmed
    this.aim = new THREE.Vector2(); // yaw, pitch as requested
    this.keys = new Set();
    this.walk = new THREE.Vector2();
    this.t = 0;
    this.go(3);
    this.listen();
  }

  go(i) {
    const v = VIEWS[i];
    this.pos.fromArray(v.p);
    this.vel.set(0, 0, 0);
    this.aim.set(rad(v.yaw), rad(v.pitch));
    this.look.copy(this.aim);
    this.floor = underfoot(this.pos);
    this.roll = rad(v.roll);
    this.fov = this.zoom = v.fov;
  }

  turn(dx, dy) {
    const k = 0.0022 * (this.zoom / 50);
    this.aim.x -= dx * k;
    this.aim.y = THREE.MathUtils.clamp(this.aim.y - dy * k, -1.45, 1.45);
    this.touched?.();
  }

  listen() {
    const { dom, keys } = this;
    const typing = (e) => e.metaKey || e.ctrlKey || e.altKey;
    addEventListener('keydown', (e) => { if (!typing(e)) { keys.add(e.code); if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); this.touched?.(); } });
    addEventListener('keyup', (e) => keys.delete(e.code));
    addEventListener('blur', () => keys.clear());
    dom.addEventListener('wheel', (e) => { e.preventDefault(); this.zoom = THREE.MathUtils.clamp(this.zoom * Math.exp(e.deltaY * 0.0012), 14, 75); }, { passive: false });
    // mouse: click captures the pointer, dragging works without capture
    const touches = new Map();
    let moved = 0;
    dom.addEventListener('pointerdown', (e) => { if (document.pointerLockElement === dom) return; moved = 0; touches.set(e.pointerId, [e.clientX, e.clientY]); dom.setPointerCapture(e.pointerId); });
    dom.addEventListener('pointermove', (e) => {
      if (document.pointerLockElement === dom) { this.turn(e.movementX, e.movementY); return; }
      const last = touches.get(e.pointerId);
      if (!last) return;
      const dx = e.clientX - last[0], dy = e.clientY - last[1];
      touches.set(e.pointerId, [e.clientX, e.clientY]);
      moved += Math.abs(dx) + Math.abs(dy);
      if (touches.size > 1) this.walk.set(THREE.MathUtils.clamp(this.walk.x + dx * 0.012, -1, 1), THREE.MathUtils.clamp(this.walk.y - dy * 0.012, -1, 1));
      else this.turn(-dx * 1.6, -dy * 1.6);
    });
    const up = (e) => { if (touches.delete(e.pointerId) && e.type === 'pointerup' && e.pointerType === 'mouse' && moved < 4) dom.requestPointerLock?.()?.catch?.(() => {}); if (touches.size < 2) this.walk.set(0, 0); };
    dom.addEventListener('pointerup', up);
    dom.addEventListener('pointercancel', up);
  }

  update(dt) {
    const k = (...c) => (c.some((x) => this.keys.has(x)) ? 1 : 0);
    const fwd = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown') + this.walk.y, side = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + this.walk.x;
    const lift = k('KeyE', 'Space') - k('KeyQ', 'KeyC');
    const speed = k('ShiftLeft', 'ShiftRight') ? 2.6 : 1.25;
    const s = Math.sin(this.look.x), c = Math.cos(this.look.x);
    const want = new THREE.Vector3(-s * fwd + c * side, 0, -c * fwd - s * side);
    if (want.lengthSq() > 1) want.normalize();
    want.y = lift * 0.6;
    this.vel.lerp(want.multiplyScalar(speed), 1 - Math.exp(-dt * 7));
    // slide along obstacles one axis at a time; if a preset starts inside one, or a
    // door swings onto the camera, let it out
    const roof = (within(this.pos, LOW) ? BATH.h : H) - 0.14;
    if (within(this.pos, ZONES) && this.pos.y > roof) this.pos.y += (roof - this.pos.y) * (1 - Math.exp(-dt * 12));
    const low = this.floor + 0.2, high = within(this.pos, ZONES) ? Math.max(this.floor + roof, this.pos.y) : this.floor + 3.4;
    const astray = (p) => p.y < low || p.y > high || !(within(p, ZONES) || within(p, YARD));
    const checks = [astray, inSolid, ...this.doors.map((d) => (p) => d.hit(p, R))].filter((f) => !f(this.pos));
    for (const a of ['x', 'y', 'z']) {
      const old = this.pos[a];
      this.pos[a] += this.vel[a] * dt;
      if (checks.some((f) => f(this.pos))) { this.pos[a] = old; this.vel[a] = 0; }
    }

    // up and down steps
    const rise = (underfoot(this.pos) - this.floor) * (1 - Math.exp(-dt * 8));
    this.floor += rise; this.pos.y += rise;

    // the hand lags behind and never holds quite still
    this.look.lerp(this.aim, 1 - Math.exp(-dt * 13));
    this.fov += (this.zoom - this.fov) * (1 - Math.exp(-dt * 6));
    const pace = Math.hypot(this.vel.x, this.vel.z);
    if (pace > 0.05 || Math.abs(this.roll) < 1e-4) this.roll *= Math.exp(-dt * 0.8);
    this.t += dt;
    this.step = (this.step ?? 0) + pace * dt * 5.4;
    const t = this.t, w = (a, b, d) => Math.sin(t * a) * 0.5 + Math.sin(t * b + 1.3) * 0.32 + Math.sin(t * d + 4.1) * 0.18;
    const shake = 0.0042 * (this.fov / 45) + pace * 0.004;
    const cam = this.camera, bob = Math.min(1, pace);
    cam.position.set(this.pos.x + w(0.7, 1.9, 3.3) * 0.006, this.pos.y + w(0.9, 1.7, 4.1) * 0.006 + Math.abs(Math.sin(this.step)) * 0.022 * bob, this.pos.z);
    cam.rotation.set(this.look.y + w(1.1, 2.7, 6.3) * shake + Math.sin(this.step * 2) * 0.006 * bob, this.look.x + w(0.8, 2.3, 5.7) * shake, this.roll + w(0.6, 1.3, 3.9) * 0.007 + Math.sin(this.step) * 0.008 * bob, 'YXZ');
    if (Math.abs(cam.fov - this.fov) > 1e-3) { cam.fov = this.fov; cam.updateProjectionMatrix(); }
    cam.updateMatrixWorld();
  }
}
