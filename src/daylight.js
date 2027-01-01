// The light for a moment in time: where the sun stands over the house, how much of it there
// is, and whether the lamps are on. The two sets of settings taken from the footage, one by
// day and one at night, are the ends of the scale; Lighting and Outside mix them by this.
import * as THREE from 'three';

const { lerp, clamp, smoothstep, degToRad, radToDeg } = THREE.MathUtils;
const PLACE = { lat: degToRad(53), lon: 23, zone: 'Europe/Warsaw' }; // north-eastern Poland, give or take
// Towards the sun in the daytime footage, low in the south-east; at night the moon is there.
export const REFERENCE = new THREE.Vector3(0.62, 0.6, 0.5).normalize();
// Where the sky was whitest then: away from the sun, behind the yard.
export const HAZE = new THREE.Vector3(-REFERENCE.x, REFERENCE.y, -REFERENCE.z);
export const SIDES = { n: new THREE.Vector3(0, 0, -1), e: new THREE.Vector3(1, 0, 0), s: new THREE.Vector3(0, 0, 1), w: new THREE.Vector3(-1, 0, 0) };
const LAMPS_ON = -3; // height of the sun, in degrees, at which someone goes round with the switches

// Daylight by the height of the sun, as a share of that in the footage: all of it, and what
// comes straight from the sun. Falls off more gently than it really does, as it looks to an eye.
const LIGHT = [[-10, 0], [-8, 0.0008], [-6, 0.004], [-4, 0.014], [-2, 0.04], [0, 0.09], [3, 0.18], [6, 0.3], [13, 0.55], [25, 0.85], [37, 1], [62, 1.12]];
const BEAM = [[-1.2, 0], [0, 0.03], [2, 0.12], [5, 0.3], [13, 0.65], [25, 0.9], [37, 1], [62, 1.06]];
function read(table, x) {
  const i = table.findIndex(([at]) => at > x);
  if (i <= 0) return table[i ? table.length - 1 : 0][1];
  const [[a, p], [b, q]] = [table[i - 1], table[i]];
  return lerp(p, q, (x - a) / (b - a));
}

// The visitor's clock is read as if it hung on the wall of the house.
export const onTheWall = (date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes(), date.getSeconds());
function moment(date) {
  const wall = onTheWall(date);
  const ahead = (t) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: PLACE.zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(t).map((q) => [q.type, +q.value])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(t / 6e4) * 6e4; };
  return wall - ahead(wall - 36e5);
}

// Direction of the sun, good to a fraction of a degree. East is +x, north -z.
export function sunAt(date) {
  const d = (moment(date) - Date.UTC(2000, 0, 1, 12)) / 864e5, rad = degToRad, g = rad(357.528 + 0.9856003 * d);
  const along = rad(280.46 + 0.9856474 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)), tilt = rad(23.439);
  const rise = Math.atan2(Math.cos(tilt) * Math.sin(along), Math.cos(along)), dec = Math.asin(Math.sin(tilt) * Math.sin(along));
  const hour = rad((18.697374558 + 24.06570982441908 * d) * 15 + PLACE.lon) - rise, { lat } = PLACE;
  return new THREE.Vector3(-Math.cos(dec) * Math.sin(hour), Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(hour), -(Math.cos(lat) * Math.sin(dec) - Math.sin(lat) * Math.cos(dec) * Math.cos(hour)));
}

// Under a sun in that direction, the sky brightest towards `glow`, in that weather and season:
//   light, beam   daylight and sunshine, 1 as in the footage
//   clear         how much of the sunshine gets through the clouds
//   overcast      how far the sky is one grey ceiling
//   low           0 to 1 as the sun nears the horizon and turns orange
//   soft          0 to 1 as the shade gets to be as bright as what the sun still reaches
//   dusk, night   0 to 1 as the rooms come to depend on their lamps, as the sky goes dark
//   mist          how much the air hides, be it fog or what is coming down
//   lamps         which of the two sets of lamps is on, sooner under dark clouds
function under(sun, glow, weather, season) {
  const height = radToDeg(Math.asin(clamp(sun.y, -1, 1))), { cloud, fog, rain, snow, cover } = weather;
  const overcast = smoothstep(cloud, 0.3, 0.9), clear = (1 - smoothstep(cloud, 0.35, 0.85)) * (1 - 0.9 * fog), gloom = (1 - 0.4 * overcast) * (1 - 0.25 * Math.max(rain, snow)) * (1 - 0.2 * fog) * (1 + 0.12 * cover), seen = height - 2 * overcast;
  return {
    sun, glow, height, weather, season, clear, overcast, light: read(LIGHT, height) * gloom, beam: read(BEAM, height) * clear,
    low: (1 - smoothstep(height, 0, 16)) * (1 - 0.85 * overcast), soft: Math.max(1 - smoothstep(height, 4, 30), overcast, fog), dusk: 1 - smoothstep(seen, -6, 5), night: 1 - smoothstep(height, -10, -3),
    mist: Math.max(fog, 0.5 * snow, 0.3 * rain), lamps: seen < LAMPS_ON ? 'night' : 'day',
  };
}
// The sky at that moment or, with `mood`, by the day or the night of the footage.
const FILMED = { day: [REFERENCE, HAZE], night: [new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, -1, 0)] };
export function skyAt(date, weather, season, mood) {
  const sun = mood ? FILMED[mood] : [sunAt(date)];
  return under(sun[0], sun[1] ?? sun[0], weather, season);
}

// Whether the light has changed enough from one to the other for it to show.
export const differs = (a, b) => a.lamps !== b.lamps || Math.abs(Math.log((a.light + 0.003) / (b.light + 0.003))) > 0.04 || Math.abs(a.dusk - b.dusk) > 0.02 || Math.abs(a.night - b.night) > 0.02 || Math.abs(a.clear - b.clear) > 0.04 || (Math.max(a.beam, b.beam) > 0 && a.sun.angleTo(b.sun) > 0.007);
// The same for what it looks like out of doors.
export const looksOther = (a, b) => differs(a, b) || ['cloud', 'fog', 'cover'].some((k) => Math.abs(a.weather[k] - b.weather[k]) > 0.04);

// Settings are numbers, colours or pairs of them: mix two lots, t of the way.
export function mix(a, b, t) {
  if (typeof a === 'number') return lerp(a, b, t);
  if (Array.isArray(a)) return a.map((v, i) => mix(v, b[i], t));
  return new THREE.Color(a).lerp(new THREE.Color(b), t);
}

// Something lit or seen by daylight, from its colour by day and at night.
export const daylit = (sky, day, night) => { const c = new THREE.Color(day).multiplyScalar(sky.light), n = new THREE.Color(night).multiplyScalar(1 - Math.min(1, sky.light)); return c.add(n); };

const SUNSET = [new THREE.Color('#ffe0b4'), new THREE.Color('#ff9650')], BLUE = new THREE.Color('#86a8ff');
export const sunColor = (sky) => SUNSET[0].clone().lerp(SUNSET[1], 1 - smoothstep(sky.height, 0, 10));

// What comes in on one side of the house, against what does in the footage: more where the
// sun is, orange there when it is low, blue once it has gone.
const facing = (dir, side) => Math.max(0, dir.dot(SIDES[side]));
export function through(sky, side) {
  const shine = facing(sky.sun, side) * smoothstep(sky.height, -1, 3) * sky.clear, much = (0.7 + 0.6 * shine) / (0.7 + 0.6 * facing(REFERENCE, side));
  const color = new THREE.Color('#ffffff').lerp(sunColor(sky), sky.low * smoothstep(sky.height, -4, 1) * (0.2 + 0.75 * shine)).lerp(BLUE, 0.8 * (1 - smoothstep(sky.height, -4, 2)));
  return color.multiplyScalar(much);
}
