/**
 * Ambrel Grid — WebGL2 GLSL 300 es Shaders
 * Linear-space gold palette (#f7e6c4 / #e7bd64 / #a56e36),
 * Fan integration, Particle Walls, Beam -> Hourglass -> Catmull-Rom Satin Tube,
 * Radial Iris, Bokeh, 9-tap Separable Gaussian Bloom, and Tone-Mapped Composite.
 */

export const FULLSCREEN_VS = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 pos = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = pos;
  gl_Position = vec4(pos * 2.0 - 1.0, 0.0, 1.0);
}
`;

export const BLUR_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uDir; // texelSize * direction
out vec4 fragColor;

void main() {
  // Separable 9-tap Gaussian blur
  const float w0 = 0.2270270270;
  const float w1 = 0.1945945946;
  const float w2 = 0.1216216216;
  const float w3 = 0.0540540541;
  const float w4 = 0.0162162162;

  vec3 sum = texture(uTex, vUv).rgb * w0;
  sum += texture(uTex, vUv + uDir * 1.0).rgb * w1;
  sum += texture(uTex, vUv - uDir * 1.0).rgb * w1;
  sum += texture(uTex, vUv + uDir * 2.0).rgb * w2;
  sum += texture(uTex, vUv - uDir * 2.0).rgb * w2;
  sum += texture(uTex, vUv + uDir * 3.0).rgb * w3;
  sum += texture(uTex, vUv - uDir * 3.0).rgb * w3;
  sum += texture(uTex, vUv + uDir * 4.0).rgb * w4;
  sum += texture(uTex, vUv - uDir * 4.0).rgb * w4;

  fragColor = vec4(sum, 1.0);
}
`;

export const COMPOSITE_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uSharp;
uniform sampler2D uBlurQuarter;
uniform sampler2D uBlurEighth;
out vec4 fragColor;

void main() {
  vec3 sharp = texture(uSharp, vUv).rgb;
  vec3 b14   = texture(uBlurQuarter, vUv).rgb;
  vec3 b18   = texture(uBlurEighth, vUv).rgb;

  // Brief: sharp + blur1/4 * 0.26 + blur1/8 * 0.34
  vec3 c = sharp + b14 * 0.26 + b18 * 0.34;

  // Tone curve: 1 - exp(-c * 0.95) composited over warm near-black stage #0e0904 (linear)
  vec3 mapped = 1.0 - exp(-c * 0.95);
  vec3 stageLin = vec3(0.0549, 0.0353, 0.0157);
  stageLin *= stageLin;

  vec3 lin = stageLin + mapped * (1.0 - stageLin * 0.5);
  vec3 srgb = sqrt(max(lin, 0.0));
  fragColor = vec4(clamp(srgb, 0.0, 1.0), 1.0);
}
`;

/**
 * Shared GLSL curve evaluation snippet for Fan strands (20-step arc-length integration)
 * used by BOTH the Strand ribbon shader and the Particle Wall bead shader.
 */
const FAN_EVAL_GLSL = `
// Linear-space palette (each sRGB channel squared)
const vec3 COL_HIGHLIGHT = vec3(0.9383, 0.8135, 0.5906); // #f7e6c4^2
const vec3 COL_GOLD      = vec3(0.8206, 0.5494, 0.1538); // #e7bd64^2
const vec3 COL_DEEP      = vec3(0.4187, 0.1860, 0.0448); // #a56e36^2

vec2 screenToWorld(vec2 s, float hw, float hh) {
  return vec2((s.x - 0.5) * 2.0 * hw, (0.5 - s.y) * 2.0 * hh);
}

mat3 rotY(float a) {
  float c = cos(a), s = sin(a);
  return mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c);
}

mat3 rotX(float a) {
  float c = cos(a), s = sin(a);
  return mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c);
}

mat3 rotZ(float a) {
  float c = cos(a), s = sin(a);
  return mat3(c, -s, 0.0, s, c, 0.0, 0.0, 0.0, 1.0);
}

// Evaluates a Fan strand at arc-length fraction u in [0, 1] in world space.
vec3 evalFanPoint(
  float u,
  vec4 p1,
  vec4 p2,
  vec2 originScreen,
  float totalLen,
  float spread,
  float droop,
  float waveAmp,
  float curlAmt,
  float time,
  float hw,
  float hh,
  float stemFrac,
  float fanType // 0 = hero fan, 1 = brush
) {
  vec2 orig = screenToWorld(originScreen, hw, hh);
  // Target angle distribution: denser at outer bands, 55% snapped to 7 loose layers for hero fan
  float rawAng = p1.x * 2.0 - 1.0;
  float biased = sign(rawAng) * pow(abs(rawAng), 0.72);
  if (fanType < 0.5 && p1.y < 0.55) {
    float layer = floor((biased * 0.5 + 0.5) * 7.0) / 6.0 * 2.0 - 1.0;
    biased = mix(biased, layer, 0.68);
  }
  float theta0 = biased * spread * 0.62;

  float freq = mix(1.6, 3.6, p2.x);
  float phase = p2.y * 6.2831853;
  float speed = mix(0.65, 1.35, p2.w);
  float lenScale = mix(0.84, 1.12, p1.z);
  float L = totalLen * lenScale;

  // 3D depth azimuth so bundle has volume; ~3.5% pass close to lens
  float az = (p2.z - 0.5) * 1.4;
  if (p1.y > 0.965) {
    az *= 2.3;
  }

  float s0 = mix(0.22, 0.58, p1.w);
  float trumpetMix = p2.z;
  float curlFactor = p1.w * (1.0 - p2.z) * theta0 * 0.55 * (0.4 + 0.6 * p1.z);

  const int STEPS = 20;
  float ds = (u * L) / float(STEPS);
  vec3 pos = vec3(orig.x, orig.y, 0.0);

  for (int i = 0; i < STEPS; i++) {
    float f = (float(i) + 0.5) / float(STEPS);
    float s = f * u;

    // Shared stem for brush before splitting at the node
    float splitMask = stemFrac > 0.001 ? smoothstep(stemFrac * 0.6, stemFrac + 0.12, s) : 1.0;

    // Early bend: blend between trumpet 1-exp(-s/s0) and late bend 1-exp(-(s/s0)^2)
    float r = s / max(s0, 0.05);
    float bend = mix(1.0 - exp(-r), 1.0 - exp(-r * r), trumpetMix);
    float ang = theta0 * bend * splitMask;

    // Travelling wave fading in over first 35% of strand
    float waveFade = smoothstep(0.0, 0.35, s);
    float wAmp = mix(0.06, 0.20, p1.w) * (waveAmp / 0.14);
    ang += sin(s * freq * 3.2 + phase - time * speed * 1.4) * wAmp * waveFade * splitMask;

    // Extra curl softening fan into flowing wing
    ang += curlFactor * s * (1.0 + curlAmt * 2.2) * splitMask;

    // Gravity droop capped at straight down (-1.62 rad)
    ang = max(ang - droop * s * s * 0.85 * splitMask, -1.62);

    // Mirrored scene: fans point left (-cos(ang), sin(ang))
    vec3 dir = vec3(-cos(ang) * cos(az), sin(ang), sin(az) * cos(ang));
    pos += dir * ds;
  }

  return pos;
}
`;

export const STRAND_VS = `#version 300 es
precision highp float;

// Per-vertex ribbon attributes: x = segment u in [0, 1], y = side (-1 or +1)
layout(location = 0) in vec2 aStrip;
// Per-instance seeds
layout(location = 1) in vec4 aP1;
layout(location = 2) in vec4 aP2;
layout(location = 3) in float aIndexNorm;

uniform int uMode;          // 0 = Fan/Brush, 1 = Beam/Hourglass/Tube, 2 = Iris, 3 = Single Line
uniform vec2 uRes;
uniform float uDpr;
uniform float uHalfW;
uniform float uHalfH;
uniform float uTime;
uniform float uWidth;
uniform float uAlpha;
uniform float uReveal;
uniform float uDensity;

// Camera
uniform float uCamDolly;
uniform float uCamYaw;
uniform float uFocusDist;
uniform float uDofStrength;

// Fan / Wall params
uniform vec2 uOrigin;       // screen space [0..1]
uniform float uLength;
uniform float uSpread;
uniform float uDroop;
uniform float uWaveAmp;
uniform float uCurl;
uniform float uStemFrac;
uniform float uFanType;     // 0 = hero, 1 = brush
uniform float uWallX;
uniform float uWallDim;     // 0..1 dimming left of ragged wall

// Beam / Hourglass / Tube params
uniform float uBeamAnchorX;
uniform float uHornRadius;
uniform float uRoll;
uniform float uHourglassMorph;
uniform float uRingRadius;
uniform float uTwist;
uniform float uTubeMorph;
uniform float uTubeRadius;
uniform float uTubeScale;
uniform float uTubeZ;
uniform float uTubeDriftX;
uniform float uTubeTiltX;
uniform vec3 uCurvePts[16];

// Iris params
uniform float uIrisInnerR;
uniform float uIrisOuterR;
uniform float uIrisTilt;
uniform float uIrisY;

out float vSide;
out float vU;
out float vAlpha;
out vec3 vColor;

${FAN_EVAL_GLSL}

// Catmull-Rom spline over 16 control points
vec3 evalCatmullRom(float t, out vec3 tangent) {
  float scaled = clamp(t, 0.0, 0.9999) * 15.0;
  int i1 = int(floor(scaled));
  float f = fract(scaled);

  int i0 = max(i1 - 1, 0);
  int i2 = min(i1 + 1, 15);
  int i3 = min(i1 + 2, 15);

  vec3 p0 = uCurvePts[i0];
  vec3 p1 = uCurvePts[i1];
  vec3 p2 = uCurvePts[i2];
  vec3 p3 = uCurvePts[i3];

  float f2 = f * f;
  float f3 = f2 * f;

  vec3 pos = 0.5 * (
    (2.0 * p1) +
    (-p0 + p2) * f +
    (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * f2 +
    (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * f3
  );

  tangent = normalize(0.5 * (
    (-p0 + p2) +
    2.0 * (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * f +
    3.0 * (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * f2
  ) + vec3(0.0001));

  return pos;
}

vec3 evalBeamPoint(float u, vec4 p1, vec4 p2, float idxNorm) {
  // Snap to 72 evenly ordered angles for clean woven hourglass waist
  float angleIdx = floor(idxNorm * 72.0) / 72.0;
  float basePhi = mix(p1.x, angleIdx, uHourglassMorph) * 6.2831853;
  float rJitter = mix(0.88, 1.08, p1.z);

  // 1) Horn / Beam starting from W2 anchor going left
  vec2 anchor = screenToWorld(vec2(uBeamAnchorX, 0.5), uHalfW, uHalfH);
  float hornLen = uHalfW * 1.45;
  float hornR = mix(0.025, uHornRadius, pow(u, 1.25)) * rJitter;
  float hornWave = sin(u * 6.0 + p2.y * 6.283 - uTime * 1.5) * 0.04 * u;
  vec3 pHorn = vec3(
    anchor.x - u * hornLen,
    anchor.y + sin(basePhi) * hornR + hornWave,
    cos(basePhi) * hornR
  );

  // 2) Ruled Hourglass: straight strands between two rings offset by uTwist
  float halfSpan = uHalfH * 1.18;
  float phiA = basePhi;
  float phiB = basePhi + uTwist;
  float rRing = uRingRadius * rJitter;
  vec3 endA = vec3(cos(phiA) * rRing, -halfSpan, sin(phiA) * rRing);
  vec3 endB = vec3(cos(phiB) * rRing,  halfSpan, sin(phiB) * rRing);
  vec3 pHourglass = mix(endA, endB, u);

  vec3 pos = mix(pHorn, pHourglass, uHourglassMorph);
  pos = rotZ(uRoll) * pos;

  // 3) Catmull-Rom looping satin tube flying past camera
  if (uTubeMorph > 0.001) {
    vec3 tang;
    vec3 center = evalCatmullRom(u, tang);
    vec3 upRef = abs(tang.y) > 0.92 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
    vec3 nrm = normalize(cross(tang, upRef));
    vec3 binrm = cross(tang, nrm);
    float ph = p1.x * 6.2831853 + u * 2.2;
    vec3 offset = (cos(ph) * nrm + sin(ph) * binrm) * (uTubeRadius * rJitter);
    vec3 pTube = (center + offset) * uTubeScale;
    pTube = rotX(uTubeTiltX) * pTube;
    pTube.x -= uTubeDriftX * uHalfW;
    pTube.y -= uTubeDriftX * uHalfH * 0.28;
    pTube.z += uTubeZ;
    pos = mix(pos, pTube, uTubeMorph);
  }

  return pos;
}

vec3 evalIrisPoint(float u, vec4 p1, vec4 p2, float idxNorm) {
  float phi = (idxNorm + (p1.x - 0.5) * 0.004) * 6.2831853;
  float rOut = uIrisOuterR * mix(0.86, 1.10, p1.z);
  float r = mix(uIrisInnerR, rOut, u);
  float wave = sin(u * 4.5 + p2.y * 6.283 - uTime * 1.1) * 0.015 * u;
  vec3 local = vec3(cos(phi + wave) * r, sin(phi + wave) * r, -u * 0.18);
  local = rotX(uIrisTilt) * local;
  vec2 cWorld = screenToWorld(vec2(0.5, uIrisY), uHalfW, uHalfH);
  return local + vec3(cWorld.x, cWorld.y, 0.0);
}

vec3 evalLinePoint(float u) {
  vec2 a = screenToWorld(vec2(1.02, 0.50), uHalfW, uHalfH);
  vec2 b = screenToWorld(vec2(uWallX + 0.055, 0.50), uHalfW, uHalfH);
  vec2 p = mix(a, b, u);
  float wave = sin(u * 5.0 - uTime * 2.2) * 0.012 * sin(u * 3.14159);
  return vec3(p.x, p.y + wave, 0.0);
}

vec3 evalWorld(float u) {
  if (uMode == 0) {
    return evalFanPoint(u, aP1, aP2, uOrigin, uLength, uSpread, uDroop, uWaveAmp, uCurl, uTime, uHalfW, uHalfH, uStemFrac, uFanType);
  } else if (uMode == 1) {
    return evalBeamPoint(u, aP1, aP2, aIndexNorm);
  } else if (uMode == 2) {
    return evalIrisPoint(u, aP1, aP2, aIndexNorm);
  }
  return evalLinePoint(u);
}

vec4 projectWorld(vec3 wp, out float viewDepth) {
  // Camera at z = 6 - uCamDolly with yaw
  vec3 rel = wp - vec3(0.0, 0.0, 6.0 - uCamDolly);
  rel = rotY(uCamYaw) * rel;
  float z = -rel.z;
  viewDepth = max(z, 0.15);

  // Vertical FOV 30 deg -> tan(15 deg) = 0.26794919
  float f = 1.0 / 0.26794919;
  float aspect = uRes.x / max(uRes.y, 1.0);
  float ndcX = (rel.x * f / aspect) / viewDepth;
  float ndcY = (rel.y * f) / viewDepth;
  float ndcZ = (viewDepth - 0.1) / 30.0 * 2.0 - 1.0;
  return vec4(ndcX, ndcY, ndcZ, 1.0);
}

void main() {
  if (uAlpha <= 0.001 || aIndexNorm > uDensity) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    vAlpha = 0.0;
    return;
  }

  float u = aStrip.x * uReveal;
  float du = 0.012 * max(uReveal, 0.05);

  vec3 wp = evalWorld(u);
  vec3 wpPrev = evalWorld(max(u - du, 0.0));
  vec3 wpNext = evalWorld(min(u + du, max(uReveal, 0.001)));

  float wDepth, d1, d2;
  vec4 cCur  = projectWorld(wp, wDepth);
  vec4 cPrev = projectWorld(wpPrev, d1);
  vec4 cNext = projectWorld(wpNext, d2);

  vec2 sCur  = cCur.xy * uRes * 0.5;
  vec2 sPrev = cPrev.xy * uRes * 0.5;
  vec2 sNext = cNext.xy * uRes * 0.5;

  vec2 dir = sNext - sPrev;
  float len = length(dir);
  vec2 nrm = len > 0.0001 ? vec2(-dir.y, dir.x) / len : vec2(0.0, 1.0);

  // Width + Depth-of-Field blur width & proportional alpha reduction
  float basePx = uWidth * uDpr * (6.0 / wDepth) * (0.55 + 0.9 * aP1.w);
  float dofPx = abs(wDepth - uFocusDist) * uDofStrength * uDpr;
  float totalPx = min(basePx + dofPx, 48.0 * uDpr);
  float dofAlpha = basePx / max(totalPx, 0.001);

  vec2 offsetNdc = (nrm * aStrip.y * totalPx * 0.5) / (uRes * 0.5);
  gl_Position = vec4(cCur.xy + offsetNdc, cCur.z, 1.0);

  // Soft 6% tip fade + gentle origin fade
  float tipFade = 1.0 - smoothstep(max(uReveal - 0.06, 0.0), max(uReveal, 0.001), u);
  float startFade = smoothstep(0.0, 0.04, aStrip.x);

  // Wall dimming (ragged edge +/- 1.75% per strand)
  float wallFactor = 1.0;
  if (uMode == 0 && uWallDim > 0.001) {
    float sx = cCur.x * 0.5 + 0.5;
    float edge = uWallX + (aP2.x - 0.5) * 0.035;
    float leftMask = smoothstep(edge + 0.015, edge - 0.025, sx);
    wallFactor = mix(1.0, mix(1.0, 0.30, leftMask), uWallDim);
  }

  // Satin tube shading (1.5x center -> 0.12x edges)
  float tubeShade = 1.0;
  if (uMode == 1 && uTubeMorph > 0.01) {
    float ph = aP1.x * 6.2831853;
    float rim = pow(abs(cos(ph)), 2.0);
    tubeShade = mix(1.0, mix(0.12, 1.5, rim), uTubeMorph);
  }

  // Color gradient along strand
  vec3 col = mix(COL_HIGHLIGHT, COL_GOLD, smoothstep(0.0, 0.45, aStrip.x));
  col = mix(col, COL_DEEP, smoothstep(0.45, 1.0, aStrip.x));

  if (uMode == 2) {
    // Iris: hot white center -> gold -> deep ends, brightness 1.1 -> 0.7
    col = mix(COL_HIGHLIGHT * 1.45, COL_GOLD, smoothstep(0.0, 0.35, aStrip.x));
    col = mix(col, COL_DEEP, smoothstep(0.45, 1.0, aStrip.x));
    tubeShade *= mix(1.1, 0.7, aStrip.x);
  } else if (uMode == 3) {
    col = COL_HIGHLIGHT * 1.6;
  }

  float brightness = mix(0.55, 1.35, aP1.z);
  vSide = aStrip.y;
  vU = aStrip.x;
  vColor = col * brightness * tubeShade;
  vAlpha = uAlpha * dofAlpha * tipFade * startFade * wallFactor;
}
`;

export const STRAND_FS = `#version 300 es
precision highp float;
in float vSide;
in float vU;
in float vAlpha;
in vec3 vColor;
out vec4 fragColor;

void main() {
  if (vAlpha <= 0.0005) discard;
  float x = vSide;
  // Cross-section: gaussian body exp(-x^2 * 2.4) + thin hot core exp(-x^2 * 14)
  float body = exp(-x * x * 2.4);
  float core = exp(-x * x * 14.0);
  vec3 col = vColor * (body * 0.55 + core * 0.65);
  float a = vAlpha * (body * 0.52 + core * 0.48);
  fragColor = vec4(col * a, a);
}
`;

export const BEAD_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec4 aP1;
layout(location = 1) in vec4 aP2;
layout(location = 2) in float aIndexNorm;

uniform vec2 uRes;
uniform float uDpr;
uniform float uHalfW;
uniform float uHalfH;
uniform float uTime;
uniform float uCamDolly;
uniform float uCamYaw;
uniform vec2 uOrigin;
uniform float uLength;
uniform float uSpread;
uniform float uDroop;
uniform float uWaveAmp;
uniform float uCurl;
uniform float uStemFrac;
uniform float uFanType;
uniform float uWallX;
uniform float uGlow;
uniform float uReveal;
uniform float uIsNarrow;

out float vAlpha;
out vec3 vColor;
out float vSoftDisc;

${FAN_EVAL_GLSL}

vec4 proj(vec3 wp, out float viewDepth) {
  vec3 rel = wp - vec3(0.0, 0.0, 6.0 - uCamDolly);
  rel = rotY(uCamYaw) * rel;
  viewDepth = max(-rel.z, 0.15);
  float f = 1.0 / 0.26794919;
  float aspect = uRes.x / max(uRes.y, 1.0);
  return vec4((rel.x * f / aspect) / viewDepth, (rel.y * f) / viewDepth, 0.0, 1.0);
}

void main() {
  if (uGlow <= 0.002) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vAlpha = 0.0;
    return;
  }

  float wallTarget = uWallX + (aP2.x - 0.5) * 0.035 - 0.008;
  vec3 bestPos = evalFanPoint(0.5 * uReveal, aP1, aP2, uOrigin, uLength, uSpread, uDroop, uWaveAmp, uCurl, uTime, uHalfW, uHalfH, uStemFrac, uFanType);

  if (aIndexNorm < 0.62) {
    // Walk strand in 28 steps to find exact wall crossing
    float bestDiff = 999.0;
    for (int i = 0; i < 28; i++) {
      float u = (float(i) / 27.0) * uReveal;
      vec3 p = evalFanPoint(u, aP1, aP2, uOrigin, uLength, uSpread, uDroop, uWaveAmp, uCurl, uTime, uHalfW, uHalfH, uStemFrac, uFanType);
      float d;
      vec4 clip = proj(p, d);
      float sx = clip.x * 0.5 + 0.5;
      float diff = abs(sx - wallTarget);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestPos = p;
      }
    }
    bestPos.x += (aP2.w - 0.5) * 0.04;
  } else {
    // Twinkling beads along visible strands near wall
    float u = fract(aP2.y + uTime * 0.04 * (0.5 + aP1.w)) * uReveal;
    bestPos = evalFanPoint(u, aP1, aP2, uOrigin, uLength, uSpread, uDroop, uWaveAmp, uCurl, uTime, uHalfW, uHalfH, uStemFrac, uFanType);
  }

  float wDepth;
  vec4 clip = proj(bestPos, wDepth);
  gl_Position = clip;

  float r = aP1.z;
  float sz = min((3.0 + r * r * 10.0) * (6.0 / wDepth), 13.0);
  if (uIsNarrow > 0.5) sz *= 0.72;

  float isBigDisc = (aIndexNorm < 0.62 && aP1.y > 0.93) ? 1.0 : 0.0;
  float alpha = uGlow * mix(0.7, 1.9, aP2.w);
  if (isBigDisc > 0.5) {
    sz = min(sz * 7.0, 110.0);
    alpha *= 0.16;
  }

  float twinkle = 0.78 + 0.22 * sin(uTime * (2.5 + aP2.x * 4.0) + aP2.y * 6.283);
  gl_PointSize = sz * uDpr;
  vSoftDisc = isBigDisc;
  vAlpha = alpha * twinkle;
  vColor = mix(COL_GOLD, COL_HIGHLIGHT, 0.72);
}
`;

export const BEAD_FS = `#version 300 es
precision highp float;
in float vAlpha;
in vec3 vColor;
in float vSoftDisc;
out vec4 fragColor;

void main() {
  if (vAlpha <= 0.001) discard;
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 > 1.0) discard;

  float falloff = vSoftDisc > 0.5
    ? pow(1.0 - r2, 1.8) * 0.85
    : exp(-r2 * 4.2) + exp(-r2 * 16.0) * 0.6;
  float a = vAlpha * falloff;
  fragColor = vec4(vColor * a, a);
}
`;

export const BOKEH_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec4 aSeed; // x, y, sizeRand, phase
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform float uScroll;
uniform float uAlpha;

out float vAlpha;
out vec3 vColor;

const vec3 COL_GOLD = vec3(0.8206, 0.5494, 0.1538);
const vec3 COL_HIGHLIGHT = vec3(0.9383, 0.8135, 0.5906);

void main() {
  if (uAlpha <= 0.001) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vAlpha = 0.0;
    return;
  }

  float sx = fract(aSeed.x - uTime * (0.006 + aSeed.z * 0.008) - uScroll * 0.012);
  float sy = aSeed.y + sin(uTime * 0.55 + aSeed.w * 6.283) * 0.035 + uScroll * (0.015 * (0.5 + aSeed.z));
  gl_Position = vec4(sx * 2.0 - 1.0, (0.5 - sy) * 2.0, 0.0, 1.0);

  // Brief: 10 + r^2 * 150 px, alpha 0.42
  float sz = 10.0 + aSeed.z * aSeed.z * 150.0;
  gl_PointSize = sz * uDpr;
  vAlpha = uAlpha * 0.42 * mix(0.45, 1.0, 1.0 - aSeed.z * 0.5);
  vColor = mix(COL_GOLD, COL_HIGHLIGHT, aSeed.z * 0.5);
}
`;

export const BOKEH_FS = `#version 300 es
precision highp float;
in float vAlpha;
in vec3 vColor;
out vec4 fragColor;

void main() {
  if (vAlpha <= 0.001) discard;
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 > 1.0) discard;
  float soft = pow(1.0 - r2, 2.1);
  float a = vAlpha * soft;
  fragColor = vec4(vColor * a, a);
}
`;

export const NODE_VS = `#version 300 es
precision highp float;
uniform vec2 uPos; // screen space
uniform float uDpr;
uniform float uSize;
uniform float uAlpha;
out float vAlpha;
void main() {
  if (uAlpha <= 0.001) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vAlpha = 0.0;
    return;
  }
  gl_Position = vec4(uPos.x * 2.0 - 1.0, (0.5 - uPos.y) * 2.0, 0.0, 1.0);
  gl_PointSize = uSize * uDpr;
  vAlpha = uAlpha;
}
`;

export const NODE_FS = `#version 300 es
precision highp float;
in float vAlpha;
out vec4 fragColor;
const vec3 COL_HIGHLIGHT = vec3(0.9383, 0.8135, 0.5906);
const vec3 COL_GOLD      = vec3(0.8206, 0.5494, 0.1538);
void main() {
  if (vAlpha <= 0.001) discard;
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 > 1.0) discard;
  float halo = exp(-r2 * 3.2) * 0.75;
  float core = exp(-r2 * 18.0) * 1.4;
  vec3 col = COL_GOLD * halo + COL_HIGHLIGHT * core;
  float a = vAlpha * (halo + core);
  fragColor = vec4(col * a, a);
}
`;
