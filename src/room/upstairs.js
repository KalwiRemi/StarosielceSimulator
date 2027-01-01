// Somebody singing in the room above, faintly, for whoever stands at the bed by the poster
// wall and looks up into the corner of the ceiling over the wall unit.
import * as THREE from 'three';
import { BED } from './bed.js';
import { D, H, W, X0 } from './shell.js';
import songUrl from './singing.m4a?url';

// The recording is already as the ceiling lets it through, with the echo of the room upstairs.
// It is a loop with a little of its end before it and of its beginning after it, so that the
// silence a decoder puts in front makes no gap.
const LEAD = 0.25, LOOP = 36.9;
const LOUDEST = 0.55; // right under the corner, where 1 is as loud as an ordinary video
const CORNER = new THREE.Vector3(X0, H, 0), ABOVE = new THREE.Vector3(X0 + 0.2, H + 0.6, 0.2);
const NEAREST = 0.75; // as close to the corner as one can get
const { smoothstep, radToDeg } = THREE.MathUtils;
const ahead = new THREE.Vector3(), toCorner = new THREE.Vector3();

// How loud it is from where the camera is and looks, 0 to 1.
export function heard(camera) {
  const { x, y, z } = camera.position;
  if (x < X0 || x > W || z < 0 || z > D || y > H) return 0;
  const aside = Math.hypot(Math.max(0, X0 + BED.x0 - x, x - X0 - BED.x1), Math.max(0, BED.z0 - z, z - BED.z1));
  const atBed = (1 - smoothstep(aside, 0.8, 1.6)) * smoothstep(z, 0.2, 0.7); // the doorway is near it, but not at it
  const far = toCorner.subVectors(CORNER, camera.position).length();
  const off = radToDeg(ahead.set(0, 0, -1).applyQuaternion(camera.quaternion).angleTo(toCorner));
  const sight = Math.max(10, radToDeg(Math.atan(0.35 / far))); // from close by the corner takes up more of the view
  const looking = (1 - smoothstep(off, sight, sight + 15)) * smoothstep(radToDeg(Math.asin(ahead.y)), 4, 12);
  return (atBed * looking * NEAREST) / Math.max(NEAREST, far);
}

export class Upstairs {
  constructor() {
    this.level = 0;
    this.still = 0; // seconds since it was last heard
    // a page may only make a sound once it has been clicked or a key was pressed
    const gestures = ['pointerdown', 'pointerup', 'keydown'];
    const wake = () => {
      this.context ??= new AudioContext();
      this.context.resume().then(() => gestures.forEach((e) => removeEventListener(e, wake)), () => {});
    };
    gestures.forEach((e) => addEventListener(e, wake));
    document.addEventListener('visibilitychange', () => { if (document.hidden) { this.context?.suspend(); this.still = Infinity; this.level = 0; } });
  }

  // Fetched the first time it is to be heard.
  async load() {
    const { context } = this, song = context.createBufferSource(), from = context.createPanner(), gain = context.createGain();
    song.buffer = await context.decodeAudioData(await (await fetch(songUrl)).arrayBuffer());
    Object.assign(song, { loop: true, loopStart: LEAD, loopEnd: LEAD + LOOP });
    Object.assign(from, { panningModel: 'HRTF', rolloffFactor: 0 }); // only the direction; `heard` sees to the distance
    gain.gain.value = 0;
    song.connect(from).connect(gain).connect(context.destination);
    song.start(0, LEAD);
    Object.assign(this, { from, gain });
  }

  update(camera, dt) {
    const { context } = this;
    if (!context) return;
    const want = heard(camera);
    // it takes a moment to make out, and dies away slowly
    this.level += (want - this.level) * (1 - Math.exp(-dt / (want > this.level ? 0.7 : 1.1)));
    if (want === 0 && this.level < 1e-3) this.level = 0;
    this.still = this.level > 0 ? 0 : this.still + dt;
    if (this.still > 1) { if (context.state === 'running') context.suspend(); return; }
    if (want > 0 && context.state !== 'running') context.resume().catch(() => {});
    if (want > 0) this.loading ??= this.load().catch((e) => console.warn('No singing:', e));
    if (!this.gain) return;
    const now = context.currentTime, p = ahead.copy(ABOVE).applyMatrix4(camera.matrixWorldInverse).normalize();
    this.gain.gain.setTargetAtTime(this.level * LOUDEST, now, 0.05);
    for (const a of ['x', 'y', 'z']) this.from[`position${a.toUpperCase()}`].setTargetAtTime(p[a], now, 0.05);
  }
}
