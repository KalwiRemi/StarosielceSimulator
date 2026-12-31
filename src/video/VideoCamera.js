// Renders a scene the way a cheap camera and an old 240p upload would:
// lens and sensor first, then an actual motion-compensated DCT codec on the GPU.
import * as THREE from 'three';
import * as S from './shaders.js';

export const CODED = { w: 432, h: 240 }; // 426x240 padded to whole macroblocks
const SS = 2; // scene supersampling before the lens pass

const target = (w, h, { type = THREE.HalfFloatType, format = THREE.RGBAFormat, filter = THREE.NearestFilter, ...rest } = {}) =>
  new THREE.WebGLRenderTarget(w, h, { type, format, minFilter: filter, magFilter: filter, depthBuffer: false, generateMipmaps: false, ...rest });
const pair = (...a) => [target(...a), target(...a)];

export class VideoCamera {
  constructor(renderer, { fps = 25, kbps = 256, keyInterval = 100, qp = [11, 31] } = {}) {
    this.renderer = renderer;
    this.keyInterval = keyInterval;
    this.frame = 0;
    this.cut = true;
    this.raw = false;
    const { w, h } = CODED, aw = 432, ah = 360;
    const byte = { type: THREE.UnsignedByteType, format: THREE.RedFormat, filter: THREE.LinearFilter };

    this.scene = target(w * SS, h * SS, { depthBuffer: true, samples: 4, filter: THREE.LinearFilter });
    this.scene.depthTexture = new THREE.DepthTexture(w * SS, h * SS, THREE.UnsignedIntType);
    this.ao = target(w, h, byte);
    this.bloom = pair(w / 4, h / 4, { filter: THREE.LinearFilter });
    this.exposure = pair(1, 1);
    this.rgb = target(w, h, { type: THREE.UnsignedByteType, filter: THREE.LinearFilter });
    this.cur = target(aw, ah, byte);
    this.ref = pair(aw, ah, byte);
    this.motion = target(27, 15);
    this.residual = target(aw, ah, { format: THREE.RGFormat });
    this.work = pair(aw, ah, { format: THREE.RGFormat });
    this.recon = target(aw, ah, byte);
    this.bits = target(54, 45);
    this.rate = pair(1, 1);

    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;
    this.quadCam = new THREE.Camera();
    const pass = (fragmentShader, uniforms) => new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: S.VERT, fragmentShader, depthTest: false, depthWrite: false, blending: THREE.NoBlending,
      uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])),
    });
    const size = new THREE.Vector2(w, h);
    this.pass = {
      ao: pass(S.AO, { tDepth: this.scene.depthTexture, uInvProj: new THREE.Matrix4(), uSize: size, uProjY: 1 }),
      exposure: pass(S.EXPOSURE, { tScene: this.scene.texture, tPrev: null, uDt: 1 / fps, uKeyLevel: 0.15, uReset: true }),
      bright: pass(S.BRIGHT, { tSrc: this.scene.texture, uSize: new THREE.Vector2(w / 4, h / 4) }),
      blur: pass(S.BLUR, { tSrc: null, uSize: new THREE.Vector2(w / 4, h / 4), uAxis: new THREE.Vector2() }),
      lens: pass(S.LENS, {
        tBloom: this.bloom[0].texture, tScene: this.scene.texture, tDepth: this.scene.depthTexture, tAO: this.ao.texture, tExposure: null, uReproject: new THREE.Matrix4(), uSize: size, uBalance: new THREE.Vector3(1, 1, 1), uTime: 0, uNoise: 0.03, uShutter: 0.75 }),
      i420: pass(S.TO_I420, { tRGB: this.rgb.texture, uSharpen: 0.55 }),
      motion: pass(S.MOTION, { tCur: this.cur.texture, tRef: null, uKey: true, uHint: new THREE.Vector2() }),
      residual: pass(S.RESIDUAL, { tCur: this.cur.texture, tRef: null, tMotion: this.motion.texture }),
      dctX: pass(S.DCT_X, { tSrc: this.residual.texture }),
      dctY: pass(S.DCT_Y_QUANT, { tSrc: this.work[0].texture, tMotion: this.motion.texture, tRate: null }),
      idctY: pass(S.IDCT_Y, { tSrc: this.work[1].texture }),
      idctX: pass(S.IDCT_X_ADD, { tSrc: this.work[0].texture, tResidual: this.residual.texture }),
      deblock: pass(S.DEBLOCK, { tSrc: this.recon.texture, tRate: null, uStrength: 0.6 }),
      bits: pass(S.BLOCK_BITS, { tCoef: this.work[1].texture }),
      rate: pass(S.RATE, { tBits: this.bits.texture, tPrev: null, uBudget: kbps / fps, uQP: new THREE.Vector2(...qp), uReset: true }),
      display: pass(S.DISPLAY, { tFrame: null, tRGB: this.rgb.texture, uCanvas: new THREE.Vector2(1, 1), uRaw: false }),
    };
    this.prevViewProj = new THREE.Matrix4();
    this.viewProj = new THREE.Matrix4();
  }

  // Have every pass's shader compiled, without drawing a frame.
  rehearse(ahead, camera) {
    ahead.rehearse(() => { this.capture([], camera); this.present(); });
    this.frame = 0;
    this.reset();
  }

  // Forget history, as a scene cut would. The next frame is a keyframe.
  reset() { this.cut = true; }

  run(name, out, uniforms = {}) {
    const m = this.pass[name];
    for (const k in uniforms) m.uniforms[k].value = uniforms[k];
    this.quad.material = m;
    this.renderer.setRenderTarget(out);
    this.renderer.render(this.quad, this.quadCam);
  }

  // Render and encode one video frame. Several scenes share the picture and its depth.
  capture(scenes, camera) {
    const { renderer: r, pass: P } = this;
    r.setRenderTarget(this.scene);
    this.film(scenes, camera);

    this.viewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (this.cut) this.prevViewProj.copy(this.viewProj);
    const inv = this.viewProj.clone().invert();
    P.lens.uniforms.uReproject.value.multiplyMatrices(this.prevViewProj, inv);
    P.ao.uniforms.uInvProj.value.copy(camera.projectionMatrixInverse);

    this.run('ao', this.ao, { uProjY: camera.projectionMatrix.elements[5] });
    const [a, b] = this.bloom, axis = P.blur.uniforms.uAxis.value;
    this.run('bright', a);
    axis.set(1, 0); this.run('blur', b, { tSrc: a.texture });
    axis.set(0, 1); this.run('blur', a, { tSrc: b.texture });
    this.exposure.reverse();
    this.run('exposure', this.exposure[0], { tPrev: this.exposure[1].texture, uReset: this.cut });
    this.run('lens', this.rgb, { tExposure: this.exposure[0].texture, uTime: this.frame % 997 });

    const key = this.cut || this.frame % this.keyInterval === 0;
    if (this.cut) { this.rate.reverse(); this.run('rate', this.rate[0], { tPrev: this.rate[1].texture, uReset: true }); }
    const ref = this.ref[0].texture, rate = this.rate[0].texture;
    this.run('i420', this.cur);
    this.run('motion', this.motion, { tRef: ref, uKey: key, uHint: this.globalMotion(inv) });
    this.run('residual', this.residual, { tRef: ref });
    this.run('dctX', this.work[0]);
    this.run('dctY', this.work[1], { tRate: rate });
    this.run('bits', this.bits);
    this.run('idctY', this.work[0]);
    this.run('idctX', this.recon);
    this.run('deblock', this.ref[1], { tRate: rate });
    this.ref.reverse();
    this.rate.reverse();
    this.run('rate', this.rate[0], { tPrev: this.rate[1].texture, uReset: false });

    this.prevViewProj.copy(this.viewProj);
    this.cut = false;
    this.frame++;
  }

  film(scenes, camera) {
    const { renderer: r } = this, stale = r.shadowMap.needsUpdate;
    r.clear();
    r.autoClear = false;
    for (const s of scenes) { r.shadowMap.needsUpdate = stale; r.render(s, camera); }
    r.autoClear = true;
  }

  // Dominant image shift, used to centre the motion search during fast pans.
  globalMotion(inv) {
    const p = new THREE.Vector3(0, 0, 0.97).applyMatrix4(inv).applyMatrix4(this.prevViewProj);
    const lim = 60;
    return new THREE.Vector2(THREE.MathUtils.clamp(p.x * CODED.w / 2, -lim, lim), THREE.MathUtils.clamp(p.y * CODED.h / 2, -lim, lim));
  }

  // Draw the decoded frame to the canvas.
  present() {
    const size = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    this.run('display', null, { tFrame: this.ref[0].texture, uCanvas: size, uRaw: this.raw });
  }

  // Codec state for debugging: { qp, buffer, kilobits }
  stats() {
    const buf = new Uint16Array(4);
    this.renderer.readRenderTargetPixels(this.rate[0], 0, 0, 1, 1, buf);
    const [qp, buffer, kilobits] = [...buf].map(THREE.DataUtils.fromHalfFloat);
    return { qp, buffer, kilobits };
  }
}
