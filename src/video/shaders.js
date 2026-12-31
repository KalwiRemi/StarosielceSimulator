// GLSL for the camcorder and for a small but real block codec.
//
// The codec works on an I420 atlas of 432x360 texels: the 432x240 luma plane at
// the bottom, the 216x120 U and V planes side by side above it. Everything is
// aligned to the 8x8 transform blocks and 16x16 macroblocks.

const HEAD = /* glsl */ `
precision highp float;
precision highp int;
precision highp sampler2D;
layout(location = 0) out vec4 o;
`;

export const VERT = /* glsl */ `
in vec3 position;
void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

// ------------------------------------------------------------------ camera

export const AO = HEAD + /* glsl */ `
uniform sampler2D tDepth;
uniform mat4 uInvProj;
uniform vec2 uSize;
uniform float uProjY;
vec3 viewPos(vec2 uv) {
  float d = texture(tDepth, uv).r;
  vec4 p = uInvProj * vec4(vec3(uv, d) * 2.0 - 1.0, 1.0);
  return p.xyz / p.w;
}
float hash(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main() {
  vec2 uv = gl_FragCoord.xy / uSize, px = 1.0 / uSize;
  vec3 p = viewPos(uv);
  vec3 dx1 = viewPos(uv + vec2(px.x, 0.0)) - p, dx2 = p - viewPos(uv - vec2(px.x, 0.0));
  vec3 dy1 = viewPos(uv + vec2(0.0, px.y)) - p, dy2 = p - viewPos(uv - vec2(0.0, px.y));
  vec3 dx = abs(dx1.z) < abs(dx2.z) ? dx1 : dx2, dy = abs(dy1.z) < abs(dy2.z) ? dy1 : dy2;
  vec3 n = normalize(cross(dx, dy));
  float occ = 0.0, rot = hash(gl_FragCoord.xy) * 6.2831853;
  const int N = 20;
  for (int i = 0; i < N; i++) {
    float t = (float(i) + 0.5) / float(N), a = float(i) * 2.399963 + rot;
    float r = mix(0.02, 0.42, t * t);
    vec2 off = vec2(cos(a), sin(a)) * r * uProjY * 0.5 / max(0.2, -p.z);
    off.x *= uSize.y / uSize.x;
    vec3 v = viewPos(uv + off) - p;
    float l = length(v) + 1e-4;
    occ += max(0.0, dot(v / l, n) - 0.12) * smoothstep(0.75, 0.1, l);
  }
  o = vec4(clamp(1.0 - 1.9 * occ / float(N), 0.0, 1.0));
}`;

export const EXPOSURE = HEAD + /* glsl */ `
uniform sampler2D tScene, tPrev;
uniform float uDt, uKeyLevel;
uniform bool uReset;
void main() {
  float s = 0.0, w = 0.0;
  for (int y = 0; y < 14; y++) for (int x = 0; x < 24; x++) {
    vec2 uv = (vec2(x, y) + 0.5) / vec2(24.0, 14.0);
    float k = mix(1.0, 0.35, length(uv - 0.5) * 1.6);
    vec3 c = min(texture(tScene, uv).rgb, vec3(6.0));
    s += log(dot(c, vec3(0.25, 0.6, 0.15)) + 0.004) * k; w += k;
  }
  // only partly compensate, so dark corners stay dark
  float target = clamp(uKeyLevel * pow(exp(s / w), -0.8), 0.2, 10.0);
  float prev = texelFetch(tPrev, ivec2(0), 0).r;
  o = vec4(uReset ? target : mix(prev, target, 1.0 - exp(-uDt * 1.7)));
}`;

// Quarter-size highlights, then a separable blur.
export const BRIGHT = HEAD + /* glsl */ `
uniform sampler2D tSrc;
uniform vec2 uSize;
void main() {
  vec3 s = vec3(0.0);
  for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) s += max(vec3(0.0), min(texture(tSrc, (floor(gl_FragCoord.xy) + (vec2(x, y) + 0.5) / 4.0) / uSize).rgb, vec3(14.0)) - 0.9);
  o = vec4(s / 16.0, 1.0);
}`;

export const BLUR = HEAD + /* glsl */ `
uniform sampler2D tSrc;
uniform vec2 uSize, uAxis;
void main() {
  vec3 s = vec3(0.0); float w = 0.0;
  for (int i = -10; i <= 10; i++) { float k = exp(-float(i * i) / 24.0) + 0.12 * exp(-float(i * i) / 90.0); s += texture(tSrc, (gl_FragCoord.xy + uAxis * float(i)) / uSize).rgb * k; w += k; }
  o = vec4(s / w, 1.0);
}`;

export const LENS = HEAD + /* glsl */ `
uniform sampler2D tScene, tDepth, tAO, tExposure, tBloom;
uniform mat4 uReproject; // current NDC -> previous NDC
uniform vec2 uSize;
uniform vec3 uBalance;
uniform float uTime, uNoise, uShutter;
float hash(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float gauss(vec2 p, float s) { return hash(vec3(p, s)) + hash(vec3(p + 17.3, s + 3.1)) + hash(vec3(p - 9.7, s + 7.7)) - 1.5; }
float aoAt(vec2 uv) {
  vec2 e = 1.0 / uSize; float s = 0.0;
  for (int y = -1; y <= 2; y++) for (int x = -1; x <= 2; x++) s += texture(tAO, uv + (vec2(x, y) - 0.5) * e).r;
  return s / 16.0;
}
vec3 curve(vec3 x) { // cheap sensor: quick shoulder, slightly lifted blacks
  x = max(vec3(0.0), x - 0.002);
  x = (x * (2.1 * x + 0.12)) / (x * (1.85 * x + 0.62) + 0.13);
  return clamp(x, 0.0, 1.0);
}
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  vec2 c = uv - 0.5; float r2 = dot(c, c);
  uv = 0.5 + c * (0.955 + 0.09 * r2);
  float d = texture(tDepth, uv).r;
  vec4 q = uReproject * vec4(vec3(uv, d) * 2.0 - 1.0, 1.0);
  vec2 vel = (uv - (q.xy / q.w * 0.5 + 0.5)) * uShutter;
  float len = length(vel); vel *= min(1.0, 0.09 / max(len, 1e-5));
  vec3 s = vec3(0.0); float j = hash(vec3(gl_FragCoord.xy, uTime)) - 0.5;
  const int N = 14;
  vec2 px = 0.5 / uSize;
  for (int i = 0; i < N; i++) {
    vec2 u = uv + vel * ((float(i) + 0.5 + j) / float(N) - 0.5);
    float a = float(i) * 2.399963; u += vec2(cos(a), sin(a)) * px * 1.35;
    s += min(texture(tScene, u).rgb, vec3(9.0));
  }
  s /= float(N);
  s *= mix(1.0, aoAt(uv), 0.85);
  // veiling flare from bright areas
  s += texture(tBloom, uv).rgb * 0.16;
  float ev = texelFetch(tExposure, ivec2(0), 0).r;
  s *= ev * uBalance * (1.0 - 0.75 * r2);
  s = curve(s);
  s = pow(s, vec3(1.0 / 2.2));
  float l = dot(s, vec3(0.299, 0.587, 0.114));
  s = mix(vec3(l), s, 0.86);
  s = mix(s, s * s * (3.0 - 2.0 * s), 0.22);
  float amp = uNoise * (0.6 + 0.35 * ev) * mix(1.25, 0.5, l);
  vec2 cell = floor(gl_FragCoord.xy), blotch = floor(gl_FragCoord.xy / 3.0);
  s += gauss(cell, uTime) * amp;
  s += (vec3(gauss(blotch, uTime + 1.0), gauss(blotch, uTime + 2.0), gauss(blotch, uTime + 3.0))) * amp * 0.55;
  o = vec4(clamp(s, 0.0, 1.0), 1.0);
}`;

// ------------------------------------------------------------------- codec

const CODEC = HEAD + /* glsl */ `
const ivec2 LUMA = ivec2(432, 240);
const ivec2 ATLAS = ivec2(432, 360);
const float PI = 3.14159265359;
// Macroblock that owns an atlas texel.
ivec2 mbOf(ivec2 p) { return p.y < 240 ? p / 16 : ivec2(p.x % 216, p.y - 240) / 8; }
bool isChroma(ivec2 p) { return p.y >= 240; }
float basis(int x, int u) { return (u == 0 ? 0.35355339 : 0.5) * cos(float(2 * x + 1) * float(u) * PI / 16.0); }
`;

export const TO_I420 = CODEC + /* glsl */ `
uniform sampler2D tRGB;
uniform float uSharpen;
vec3 px(ivec2 p) { return texelFetch(tRGB, clamp(p, ivec2(0), LUMA - 1), 0).rgb; }
float Y(ivec2 p) { return dot(px(p), vec3(0.299, 0.587, 0.114)); }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  if (p.y < 240) {
    float y = Y(p), b = 0.25 * (Y(p + ivec2(1, 0)) + Y(p - ivec2(1, 0)) + Y(p + ivec2(0, 1)) + Y(p - ivec2(0, 1)));
    o = vec4(clamp(y + clamp((y - b) * uSharpen, -0.09, 0.09), 0.0, 1.0));
  } else {
    bool v = p.x >= 216; ivec2 c = ivec2(p.x % 216, p.y - 240) * 2;
    vec3 a = 0.25 * (px(c) + px(c + ivec2(1, 0)) + px(c + ivec2(0, 1)) + px(c + ivec2(1, 1)));
    float y = dot(a, vec3(0.299, 0.587, 0.114));
    o = vec4(clamp(0.5 + (v ? (a.r - y) * 0.713 : (a.b - y) * 0.564), 0.0, 1.0));
  }
}`;

// One texel per macroblock: motion vector in luma pixels and coding mode.
export const MOTION = CODEC + /* glsl */ `
uniform sampler2D tCur, tRef;
uniform bool uKey;
uniform vec2 uHint;
float C(ivec2 p) { return texelFetch(tCur, clamp(p, ivec2(0), LUMA - 1), 0).r; }
float R(ivec2 p) { return texelFetch(tRef, clamp(p, ivec2(0), LUMA - 1), 0).r; }
float Rs(vec2 p) { return texture(tRef, clamp(p + 0.5, vec2(0.5), vec2(LUMA) - 0.5) / vec2(ATLAS)).r; }
float sad(ivec2 b, ivec2 mv, int st) {
  float s = 0.0; int o0 = st / 2;
  for (int y = o0; y < 16; y += st) for (int x = o0; x < 16; x += st) { ivec2 p = b + ivec2(x, y); s += abs(C(p) - R(p + mv)); }
  return s * float(st * st) / 256.0;
}
float sadHalf(ivec2 b, vec2 mv) {
  float s = 0.0;
  for (int y = 0; y < 16; y += 2) for (int x = (y / 2) % 2; x < 16; x += 2) { ivec2 p = b + ivec2(x, y); s += abs(C(p) - Rs(vec2(p) + mv)); }
  return s / 64.0;
}
void main() {
  ivec2 b = ivec2(gl_FragCoord.xy) * 16;
  if (uKey) { o = vec4(0.0, 0.0, 1.0, 0.0); return; }
  const float LAMBDA = 0.0006;
  ivec2 hint = ivec2(round(uHint)), best = ivec2(0);
  float zero = sad(b, ivec2(0), 2), cost = zero - 0.006;
  for (int y = -7; y <= 7; y++) for (int x = -7; x <= 7; x++) {
    ivec2 mv = hint + ivec2(x, y) * 3;
    float c = sad(b, mv, 4) + LAMBDA * length(vec2(mv - hint));
    if (c < cost) { cost = c; best = mv; }
  }
  if (best != ivec2(0)) {
    ivec2 c0 = best; cost = sad(b, best, 2);
    for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { float c = sad(b, c0 + ivec2(x, y), 2); if (c < cost) { cost = c; best = c0 + ivec2(x, y); } }
  }
  vec2 fine = vec2(best); cost = sadHalf(b, fine) - 0.002;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 m = vec2(best) + vec2(x, y) * 0.5; float c = sadHalf(b, m); if (c < cost) { cost = c; fine = m; } }
  // fall back to intra when nothing in the reference looks like this block
  float mean = 0.0, dev = 0.0;
  for (int y = 0; y < 16; y += 2) for (int x = 0; x < 16; x += 2) mean += C(b + ivec2(x, y));
  mean /= 64.0;
  for (int y = 0; y < 16; y += 2) for (int x = 0; x < 16; x += 2) dev += abs(C(b + ivec2(x, y)) - mean);
  dev /= 64.0;
  o = vec4(fine, cost > dev + 0.012 ? 1.0 : 0.0, cost);
}`;

// r: residual, g: prediction
export const RESIDUAL = CODEC + /* glsl */ `
uniform sampler2D tCur, tRef, tMotion;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec4 m = texelFetch(tMotion, mbOf(p), 0);
  float pred = 0.0;
  if (m.z < 0.5) {
    vec2 lo, hi, q = vec2(p) + 0.5;
    if (!isChroma(p)) { lo = vec2(0.0); hi = vec2(LUMA); q += m.xy; }
    else { float x = p.x >= 216 ? 216.0 : 0.0; lo = vec2(x, 240.0); hi = lo + vec2(216.0, 120.0); q += m.xy * 0.5; }
    pred = texture(tRef, clamp(q, lo + 0.5, hi - 0.5) / vec2(ATLAS)).r;
  }
  o = vec4(texelFetch(tCur, p, 0).r - pred, pred, 0.0, 1.0);
}`;

export const DCT_X = CODEC + /* glsl */ `
uniform sampler2D tSrc;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy); int u = p.x % 8; p.x -= u;
  float s = 0.0;
  for (int x = 0; x < 8; x++) s += texelFetch(tSrc, p + ivec2(x, 0), 0).r * basis(x, u);
  o = vec4(s);
}`;

// Vertical transform followed by H.263-style quantisation.
// r: dequantised coefficient, g: estimated bits spent on it
export const DCT_Y_QUANT = CODEC + /* glsl */ `
uniform sampler2D tSrc, tMotion, tRate;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy), b = p; int v = p.y % 8, u = p.x % 8; b.y -= v;
  float c = 0.0;
  for (int y = 0; y < 8; y++) c += texelFetch(tSrc, b + ivec2(0, y), 0).r * basis(y, v);
  c *= 255.0;
  bool intra = texelFetch(tMotion, mbOf(p), 0).z > 0.5;
  float qp = texelFetch(tRate, ivec2(0), 0).r * (isChroma(p) ? 1.15 : 1.0);
  float a = abs(c), l, rec;
  if (intra && u + v == 0) { l = floor(a / 8.0 + 0.5); rec = l * 8.0; }
  else {
    float q = qp * (1.0 + 0.075 * float(u + v));
    l = floor(max(0.0, a - (intra ? 0.0 : 0.5 * q)) / (2.0 * q));
    rec = l > 0.0 ? (2.0 * l + 1.0) * q : 0.0;
  }
  o = vec4(sign(c) * rec / 255.0, l > 0.0 ? 3.6 + 2.0 * log2(l) : 0.0, 0.0, 1.0);
}`;

export const IDCT_Y = CODEC + /* glsl */ `
uniform sampler2D tSrc;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy); int y = p.y % 8; p.y -= y;
  float s = 0.0;
  for (int v = 0; v < 8; v++) s += texelFetch(tSrc, p + ivec2(0, v), 0).r * basis(y, v);
  o = vec4(s);
}`;

export const IDCT_X_ADD = CODEC + /* glsl */ `
uniform sampler2D tSrc, tResidual;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy), b = p; int x = p.x % 8; b.x -= x;
  float s = 0.0;
  for (int u = 0; u < 8; u++) s += texelFetch(tSrc, b + ivec2(u, 0), 0).r * basis(x, u);
  o = vec4(clamp(s + texelFetch(tResidual, p, 0).g, 0.0, 1.0));
}`;

// In-loop deblocking: smooths small steps on 8x8 edges and leaves real edges.
export const DEBLOCK = CODEC + /* glsl */ `
uniform sampler2D tSrc, tRate;
uniform float uStrength;
float at(ivec2 p, ivec2 lo, ivec2 hi) { return texelFetch(tSrc, clamp(p, lo, hi - 1), 0).r; }
float edge(ivec2 p, ivec2 d, int k, ivec2 lo, ivec2 hi, float qp) {
  // k is the position inside the block along direction d
  if (k > 1 && k < 6) return 0.0;
  int side = k > 5 ? 1 : -1, dist = k > 5 ? 7 - k : k;
  ivec2 e = p + d * side * dist; // texel touching the edge on our side
  float p0 = at(e, lo, hi), p1 = at(e - d * side, lo, hi), q0 = at(e + d * side, lo, hi), q1 = at(e + 2 * d * side, lo, hi);
  float alpha = qp * 2.0 / 255.0, beta = qp * 0.7 / 255.0;
  if (abs(p0 - q0) > alpha || abs(p1 - p0) > beta || abs(q1 - q0) > beta) return 0.0;
  float t = (q0 - p0) * (dist == 0 ? 0.375 : 0.16);
  return t * uStrength;
}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy), lo = ivec2(0), hi = LUMA;
  if (isChroma(p)) { lo = ivec2(p.x >= 216 ? 216 : 0, 240); hi = lo + ivec2(216, 120); }
  float qp = texelFetch(tRate, ivec2(0), 0).r;
  o = vec4(clamp(texelFetch(tSrc, p, 0).r + edge(p, ivec2(1, 0), p.x % 8, lo, hi, qp) + edge(p, ivec2(0, 1), p.y % 8, lo, hi, qp), 0.0, 1.0));
}`;

export const BLOCK_BITS = CODEC + /* glsl */ `
uniform sampler2D tCoef;
void main() {
  ivec2 b = ivec2(gl_FragCoord.xy) * 8; float s = 1.0;
  for (int y = 0; y < 8; y++) for (int x = 0; x < 8; x++) s += texelFetch(tCoef, b + ivec2(x, y), 0).g;
  o = vec4(s / 1000.0);
}`;

// Leaky-bucket rate control. r: QP for the next frame, g: buffer (frames of
// budget owed), b: kilobits spent on the last frame.
export const RATE = CODEC + /* glsl */ `
uniform sampler2D tBits, tPrev;
uniform float uBudget; // kilobits per frame
uniform vec2 uQP;
uniform bool uReset;
void main() {
  if (uReset) { o = vec4(uQP.x + 5.0, 4.0, 0.0, 1.0); return; }
  float s = 0.0;
  for (int y = 0; y < 45; y++) for (int x = 0; x < 54; x++) s += texelFetch(tBits, ivec2(x, y), 0).r;
  vec4 prev = texelFetch(tPrev, ivec2(0), 0);
  float buf = clamp(prev.g + s / uBudget - 1.0, 0.0, 30.0);
  float want = clamp(uQP.x + buf * 1.05, uQP.x, uQP.y);
  o = vec4(mix(prev.r, want, 0.45), buf, s, 1.0);
}`;

// Final decode to RGB with the player's plain bilinear upscale.
export const DISPLAY = CODEC + /* glsl */ `
uniform sampler2D tFrame, tRGB;
uniform vec2 uCanvas;
uniform bool uRaw;
float plane(vec2 uv, vec2 lo, vec2 size) { return texture(tFrame, (lo + clamp(uv * size, vec2(0.5), size - 0.5)) / vec2(ATLAS)).r; }
void main() {
  vec2 uv = gl_FragCoord.xy / uCanvas;
  uv.x = (uv.x * 426.0 + 3.0) / 432.0; // 426 visible columns of the 432 coded ones
  if (uRaw) { o = vec4(texture(tRGB, uv).rgb, 1.0); return; }
  float y = plane(uv, vec2(0.0), vec2(432.0, 240.0));
  float u = plane(uv, vec2(0.0, 240.0), vec2(216.0, 120.0)) - 0.5, v = plane(uv, vec2(216.0, 240.0), vec2(216.0, 120.0)) - 0.5;
  o = vec4(y + 1.402 * v, y - 0.344 * u - 0.714 * v, y + 1.772 * u, 1.0);
}`;
