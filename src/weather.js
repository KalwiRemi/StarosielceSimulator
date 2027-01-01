// The weather to expect at the house at any date and hour, and how far the year has got in
// the garden. Nothing is looked up: it is made from the averages for Białystok, 1991-2020,
// with the usual ups and downs about them, and comes out the same for everyone each time.
import { onTheWall } from './daylight.js';

// Month by month: temperature at night and in the afternoon, share of the time the sun could
// shine that it does, and rain or melted snow in millimetres. Then estimates, for want of
// figures: how much of that falls in an hour when it does, and how often there is fog.
const LOW = [-5.4, -4.9, -2.4, 2.2, 6.8, 10.3, 12.6, 11.6, 7.7, 3.6, 0.2, -3.6];
const HIGH = [-0.4, 1.1, 6.1, 13.6, 19.2, 22.2, 24.3, 23.7, 18.1, 11.7, 5.2, 1.0];
const SUNNY = [0.15, 0.21, 0.33, 0.44, 0.51, 0.51, 0.51, 0.55, 0.43, 0.31, 0.15, 0.12];
const FALL = [34, 31, 35, 38, 69, 65, 87, 69, 56, 47, 39, 40];
const RATE = [0.35, 0.35, 0.45, 0.65, 1.1, 1.4, 1.7, 1.6, 0.9, 0.65, 0.45, 0.38];
const MIST = [0.06, 0.06, 0.05, 0.03, 0.03, 0.02, 0.03, 0.05, 0.08, 0.12, 0.11, 0.09];

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
export const ease = (x, a, b) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// Chance that is the same every time: bell-shaped noise drifting with t, a new turn of events
// at each whole number.
function dice(i, stream) {
  let h = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(stream + 1, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39); h ^= h >>> 15;
  return ((h >>> 0) + 0.5) / 4294967296;
}
const bell = (i, stream) => Math.sqrt(-2 * Math.log(dice(i, stream))) * Math.cos(Math.PI * 2 * dice(i, stream + 50));
function drift(t, stream) {
  const i = Math.floor(t), f = t - i, a = (Math.PI / 2) * f * f * (3 - 2 * f);
  return bell(i, stream) * Math.cos(a) + bell(i + 1, stream) * Math.sin(a);
}
const evenly = (x) => 1 / (1 + Math.exp(-1.702 * x)); // from bell-shaped to 0 to 1, each as likely

// What is going on overhead t hours into the calendar.
function air(t) {
  const date = new Date(t * 36e5), hour = date.getUTCHours() + date.getUTCMinutes() / 60, along = date.getUTCMonth() + (date.getUTCDate() - 15.5) / 30.5, m = Math.floor(along);
  const month = (list) => lerp(list[(m + 12) % 12], list[(m + 13) % 12], along - m);
  const sunny = month(SUNNY), rate = month(RATE), winter = ease(12 - month(HIGH), 0, 11), noon = Math.cos(((hour - 15) / 24) * Math.PI * 2);
  const front = evenly(0.8 * drift(t / 31, 1) + 0.6 * drift(t / 9, 2) + 0.18 * (1 - winter) * noon), cloud = ease(front, sunny - 0.24, sunny + 0.26);
  const often = month(FALL) / rate / 730, pour = clamp((front - 1 + often) / often), mm = pour * rate * 2;
  const low = month(LOW), high = month(HIGH), spell = 0.85 * drift(t / 110, 3) + 0.53 * drift(t / 40, 4);
  const warmth = (low + high) / 2 + ((high - low) / 2) * noon * (1.4 - 0.65 * cloud) + spell * lerp(2.6, 4, winter) + winter * (front - 0.5) * 3;
  const mist = month(MIST) * (1 - 0.75 * noon), fog = ease(evenly(drift(t / 7, 5)), 1 - mist * 1.3, 1 - mist * 0.5) * (1 - clamp(pour * 3));
  return { warmth, cloud, fog, mm, ice: 1 - ease(warmth, 0, 2), pour };
}

// What lies on the ground depends on the last three months: snow builds up in frost and melts,
// rain dries. Both in millimetres of water.
const STEP = 3, BACK = 90 * 24;
function settle(ground, a, hours) {
  const melt = Math.min(ground.snow, (Math.max(0, a.warmth - 0.2) * 0.13 + a.mm * (1 - a.ice) * 0.15) * hours);
  const dry = Math.exp(-hours / (3 + 9 * ease(18 - a.warmth, 0, 18)) / (1 + 1.2 * (1 - a.cloud)));
  return { snow: ground.snow + a.mm * a.ice * hours - melt, damp: Math.min(3, (ground.damp + (a.mm * (1 - a.ice)) * hours + melt * 0.6) * dry) };
}
let known = null;
function groundAt(t) {
  const step = Math.floor(t / STEP);
  if (known?.step !== step) {
    let ground = { snow: 0, damp: 0 };
    for (let k = step - BACK / STEP; k < step; k++) ground = settle(ground, air((k + 0.5) * STEP), STEP);
    known = { step, ground };
  }
  return settle(known.ground, air((t + step * STEP) / 2), t - step * STEP);
}

// Everything from 0 to 1, but for the temperature in degrees:
//   cloud, fog    over the sky, about the house
//   rain, snow    how hard each is coming down
//   cover, wet    how much of what is out in the open has snow on it, or is wet
export function weatherAt(date) {
  const t = onTheWall(date) / 36e5, a = air(t), { snow, damp } = groundAt(t), hard = a.pour && 0.15 + 0.85 * a.pour;
  return { warmth: a.warmth, cloud: a.cloud, fog: a.fog, rain: hard * (1 - a.ice), snow: hard * a.ice, cover: 1 - Math.exp(-snow / 2.5), wet: 1 - Math.exp(-damp / 0.35) };
}
// A fine day, as in the footage.
export const FINE = { warmth: 12, cloud: 0, fog: 0, rain: 0, snow: 0, cover: 0, wet: 0 };

// The garden on that day of the year, 0 to 1. Dates are estimates for the north-east of
// Poland, where things come out late and drop early.
//   tree, fruit, vine, herb   how much of its leaves each has
//   fresh, turn               how light they are still in spring, how far they have turned
//   bloom                     blossom on the fruit trees
//   green, tall               the grass
//   litter                    fallen leaves
export function seasonOf(date) {
  const wall = new Date(onTheWall(date)), day = (Date.UTC(wall.getUTCFullYear(), wall.getUTCMonth(), wall.getUTCDate()) - Date.UTC(wall.getUTCFullYear(), 0, 1)) / 864e5;
  const on = (m, d) => (Date.UTC(2027, m - 1, d) - Date.UTC(2027, 0, 1)) / 864e5, from = (a, b) => ease(day, on(...a), on(...b)), between = (a, b, c, d) => from(a, b) * (1 - from(c, d));
  return {
    day,
    tree: between([4, 20], [5, 20], [10, 2], [11, 3]), fruit: between([4, 22], [5, 22], [10, 10], [11, 16]), vine: between([5, 2], [6, 8], [9, 28], [10, 30]), herb: 0.1 + 0.9 * between([3, 25], [5, 5], [10, 18], [11, 28]),
    fresh: 1 - from([5, 8], [6, 15]), turn: from([9, 10], [10, 22]), bloom: between([5, 1], [5, 7], [5, 11], [5, 19]),
    green: 0.22 + 0.78 * between([3, 22], [4, 30], [10, 20], [12, 5]) * (1 - 0.3 * between([6, 25], [7, 25], [8, 25], [9, 25])), tall: 0.7 + 0.75 * between([4, 20], [6, 5], [6, 25], [7, 15]) + 0.25 * between([6, 20], [7, 10], [9, 25], [11, 5]),
    litter: day < 200 ? 0.5 * (1 - from([2, 15], [5, 1])) : from([9, 25], [11, 3]) * (1 - 0.4 * from([11, 20], [12, 25])),
  };
}
