/**
 * Ambrel Grid — WebGL2 Fibre Engine
 * Manages RGBA16F/RGBA8 FBOs, 2-level separable 9-tap Gaussian bloom,
 * instanced 96-segment triangle-strip strands, particle walls, bokeh, and node glow.
 */

import {
  BEAD_FS,
  BEAD_VS,
  BLUR_FS,
  BOKEH_FS,
  BOKEH_VS,
  COMPOSITE_FS,
  FULLSCREEN_VS,
  NODE_FS,
  NODE_VS,
  STRAND_FS,
  STRAND_VS,
} from './shaders.js';
import {
  TRACKS,
  clamp,
  introBokehFade,
  introFanDensity,
  introFanReveal,
  introWallSettle,
} from './tracks.js';

const SEGMENTS = 96;

// Deterministic Mulberry32 PRNG so fibre layout is consistent every load
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 16-point Catmull-Rom looping curve: enters low left, loops up, curls down, exits right
const TUBE_CURVE_16 = new Float32Array([
  -3.10, -1.15, -0.60,
  -2.20, -0.78, -0.20,
  -1.25, -0.10,  0.30,
  -0.55,  0.72,  0.65,
   0.15,  1.12,  0.55,
   0.78,  0.96,  0.10,
   1.02,  0.40, -0.45,
   0.76, -0.28, -0.65,
   0.15, -0.68, -0.35,
  -0.42, -0.58,  0.20,
  -0.65, -0.05,  0.55,
  -0.30,  0.42,  0.42,
   0.38,  0.36,  0.05,
   1.25, -0.08, -0.25,
   2.25, -0.35, -0.45,
   3.25, -0.48, -0.60,
]);

function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(`Shader compile error: ${log}`);
  }
  return sh;
}

function createProgram(gl, vsSrc, fsSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(`Program link error: ${gl.getProgramInfoLog(prog)}`);
  }
  return prog;
}

function createFbo(gl, width, height, useFloat) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const internalFormat = useFloat ? gl.RGBA16F : gl.RGBA8;
  const type = useFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, width, height, 0, gl.RGBA, type, null);

  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  return { fb, tex, width, height };
}

export class FibreEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });

    if (!this.gl) {
      this.available = false;
      return;
    }
    this.available = true;
    const gl = this.gl;

    this.useFloat = Boolean(gl.getExtension('EXT_color_buffer_float'));
    this.dpr = 1;
    this.width = 1;
    this.height = 1;
    this.halfW = 1.6;
    this.halfH = 1.0;
    this.isPortrait = false;

    this.initPrograms();
    this.initGeometry();
    this.fbos = null;
    this.resize();
  }

  initPrograms() {
    const gl = this.gl;
    this.progStrand = createProgram(gl, STRAND_VS, STRAND_FS);
    this.progBead = createProgram(gl, BEAD_VS, BEAD_FS);
    this.progBokeh = createProgram(gl, BOKEH_VS, BOKEH_FS);
    this.progNode = createProgram(gl, NODE_VS, NODE_FS);
    this.progBlur = createProgram(gl, FULLSCREEN_VS, BLUR_FS);
    this.progComposite = createProgram(gl, FULLSCREEN_VS, COMPOSITE_FS);

    this.uStrand = this.cacheUniforms(this.progStrand, [
      'uMode', 'uRes', 'uDpr', 'uHalfW', 'uHalfH', 'uTime', 'uWidth', 'uAlpha', 'uReveal', 'uDensity',
      'uCamDolly', 'uCamYaw', 'uFocusDist', 'uDofStrength',
      'uOrigin', 'uLength', 'uSpread', 'uDroop', 'uWaveAmp', 'uCurl', 'uStemFrac', 'uFanType', 'uWallX', 'uWallDim',
      'uBeamAnchorX', 'uHornRadius', 'uRoll', 'uHourglassMorph', 'uRingRadius', 'uTwist',
      'uTubeMorph', 'uTubeRadius', 'uTubeScale', 'uTubeZ', 'uTubeDriftX', 'uTubeTiltX', 'uCurvePts',
      'uIrisInnerR', 'uIrisOuterR', 'uIrisTilt', 'uIrisY',
    ]);

    this.uBead = this.cacheUniforms(this.progBead, [
      'uRes', 'uDpr', 'uHalfW', 'uHalfH', 'uTime', 'uCamDolly', 'uCamYaw',
      'uOrigin', 'uLength', 'uSpread', 'uDroop', 'uWaveAmp', 'uCurl', 'uStemFrac', 'uFanType',
      'uWallX', 'uGlow', 'uReveal', 'uIsNarrow',
    ]);

    this.uBokeh = this.cacheUniforms(this.progBokeh, ['uRes', 'uDpr', 'uTime', 'uScroll', 'uAlpha']);
    this.uNode = this.cacheUniforms(this.progNode, ['uPos', 'uDpr', 'uSize', 'uAlpha']);
    this.uBlur = this.cacheUniforms(this.progBlur, ['uTex', 'uDir']);
    this.uComp = this.cacheUniforms(this.progComposite, ['uSharp', 'uBlurQuarter', 'uBlurEighth']);
  }

  cacheUniforms(prog, names) {
    const gl = this.gl;
    const map = {};
    for (const name of names) {
      map[name] = gl.getUniformLocation(prog, name);
    }
    return map;
  }

  initGeometry() {
    const gl = this.gl;

    // Shared 96-segment triangle strip (194 vertices)
    const stripData = new Float32Array((SEGMENTS + 1) * 2 * 2);
    let ptr = 0;
    for (let i = 0; i <= SEGMENTS; i++) {
      const u = i / SEGMENTS;
      stripData[ptr++] = u;
      stripData[ptr++] = -1.0;
      stripData[ptr++] = u;
      stripData[ptr++] = 1.0;
    }
    this.stripVbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.stripVbo);
    gl.bufferData(gl.ARRAY_BUFFER, stripData, gl.STATIC_DRAW);
    this.stripVertCount = (SEGMENTS + 1) * 2;

    // Create instanced strand pools
    this.poolHero = this.createStrandPool(300, 101);
    this.poolBrush = this.createStrandPool(460, 202);
    this.poolBeam = this.createStrandPool(250, 303);
    this.poolIris = this.createStrandPool(720, 404);
    this.poolLine = this.createStrandPool(1, 505);

    // Particle wall bead VAOs share the exact same seed buffers as Hero (W1) and Brush (W2)
    this.beadVaoHero = this.createBeadVao(this.poolHero.seedBuf, 300);
    this.beadVaoBrush = this.createBeadVao(this.poolBrush.seedBuf, 300);

    // 30 Bokeh discs
    const rng = mulberry32(909);
    const bokehData = new Float32Array(30 * 4);
    for (let i = 0; i < 30; i++) {
      bokehData[i * 4 + 0] = rng();
      bokehData[i * 4 + 1] = 0.08 + rng() * 0.84;
      bokehData[i * 4 + 2] = rng();
      bokehData[i * 4 + 3] = rng();
    }
    this.bokehVao = gl.createVertexArray();
    gl.bindVertexArray(this.bokehVao);
    const bBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bBuf);
    gl.bufferData(gl.ARRAY_BUFFER, bokehData, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);
    gl.bindVertexArray(null);

    // Empty VAO for fullscreen triangle passes and single node point
    this.emptyVao = gl.createVertexArray();
  }

  createStrandPool(count, seed) {
    const gl = this.gl;
    const rng = mulberry32(seed);
    // Stride: 9 floats per instance (p1:4, p2:4, indexNorm:1)
    const data = new Float32Array(count * 9);
    for (let i = 0; i < count; i++) {
      const off = i * 9;
      data[off + 0] = rng();
      data[off + 1] = rng();
      data[off + 2] = rng();
      data[off + 3] = rng();
      data[off + 4] = rng();
      data[off + 5] = rng();
      data[off + 6] = rng();
      data[off + 7] = rng();
      data[off + 8] = (i + 0.5) / count;
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.stripVbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);

    const seedBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

    const stride = 9 * 4;
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, stride, 0);
    gl.vertexAttribDivisor(1, 1);

    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, stride, 16);
    gl.vertexAttribDivisor(2, 1);

    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 1, gl.FLOAT, false, stride, 32);
    gl.vertexAttribDivisor(3, 1);

    gl.bindVertexArray(null);
    return { vao, seedBuf, count };
  }

  createBeadVao(seedBuf, count) {
    const gl = this.gl;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
    const stride = 9 * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, stride, 16);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, stride, 32);
    gl.bindVertexArray(null);
    return { vao, count };
  }

  resize() {
    if (!this.available) return;
    const gl = this.gl;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    const cssW = window.innerWidth;
    const cssH = window.innerHeight;
    this.width = Math.max(1, Math.floor(cssW * this.dpr));
    this.height = Math.max(1, Math.floor(cssH * this.dpr));
    this.isPortrait = cssW <= 820 || cssW / Math.max(cssH, 1) < 1;

    this.canvas.width = this.width;
    this.canvas.height = this.height;

    // Camera at z=6, vertical FOV 30 deg -> halfH = 6 * tan(15 deg) = 1.607695
    this.halfH = 6.0 * Math.tan((15 * Math.PI) / 180);
    this.halfW = this.halfH * (this.width / this.height);

    // Rebuild FBOs (full, 1/4 A+B, 1/8 A+B)
    if (this.fbos) {
      for (const f of Object.values(this.fbos)) {
        gl.deleteFramebuffer(f.fb);
        gl.deleteTexture(f.tex);
      }
    }
    const qW = Math.max(1, this.width >> 2);
    const qH = Math.max(1, this.height >> 2);
    const eW = Math.max(1, this.width >> 3);
    const eH = Math.max(1, this.height >> 3);

    this.fbos = {
      scene: createFbo(gl, this.width, this.height, this.useFloat),
      qA: createFbo(gl, qW, qH, this.useFloat),
      qB: createFbo(gl, qW, qH, this.useFloat),
      eA: createFbo(gl, eW, eH, this.useFloat),
      eB: createFbo(gl, eW, eH, this.useFloat),
    };
  }

  render({ time, introTime, tau, scrollS }) {
    if (!this.available) return;
    const gl = this.gl;

    const dolly = TRACKS.camDolly(tau);
    const yaw = TRACKS.camYaw(tau);
    const fanLenMul = this.isPortrait ? 1.5 : 1.0;
    const fanSpreadMul = this.isPortrait ? 0.85 : 1.0;
    const upperScale = this.isPortrait ? 0.68 : 1.0;

    // --- 1. Render additive linear-space scene into full-res FBO ---
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbos.scene.fb);
    gl.viewport(0, 0, this.width, this.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);

    // A) Bokeh discs
    const bokehAlpha = introBokehFade(introTime) * TRACKS.bokehScrollAlpha(tau);
    if (bokehAlpha > 0.002) {
      gl.useProgram(this.progBokeh);
      gl.bindVertexArray(this.bokehVao);
      gl.uniform2f(this.uBokeh.uRes, this.width, this.height);
      gl.uniform1f(this.uBokeh.uDpr, this.dpr);
      gl.uniform1f(this.uBokeh.uTime, time);
      gl.uniform1f(this.uBokeh.uScroll, scrollS);
      gl.uniform1f(this.uBokeh.uAlpha, bokehAlpha);
      gl.drawArrays(gl.POINTS, 0, 30);
    }

    // Prepare common Strand shader uniforms
    gl.useProgram(this.progStrand);
    gl.uniform2f(this.uStrand.uRes, this.width, this.height);
    gl.uniform1f(this.uStrand.uDpr, this.dpr);
    gl.uniform1f(this.uStrand.uHalfW, this.halfW);
    gl.uniform1f(this.uStrand.uHalfH, this.halfH);
    gl.uniform1f(this.uStrand.uTime, time);
    gl.uniform1f(this.uStrand.uCamDolly, dolly);
    gl.uniform1f(this.uStrand.uCamYaw, yaw);
    gl.uniform3fv(this.uStrand.uCurvePts, TUBE_CURVE_16);

    // B) Hero Fan (300 strands)
    const heroAlpha = TRACKS.heroAlpha(tau);
    const heroReveal = introFanReveal(introTime);
    const heroOriginY = (this.isPortrait ? 0.36 : 0.55) + TRACKS.heroOriginDrop(tau);
    const heroOriginX = 1.0 + TRACKS.heroShiftX(tau);
    const heroLen = this.halfW * 2.1 * fanLenMul;
    const heroSpread = 2.05 * fanSpreadMul * TRACKS.heroSpreadMul(tau);
    const heroWave = TRACKS.heroWaveAmp(tau);
    const heroCurl = TRACKS.heroCurl(tau);
    const wall1X = TRACKS.wall1X(tau);
    const wall1Dim = introWallSettle(introTime);

    if (heroAlpha > 0.002 && heroReveal > 0.002) {
      gl.bindVertexArray(this.poolHero.vao);
      gl.uniform1i(this.uStrand.uMode, 0);
      gl.uniform1f(this.uStrand.uWidth, 2.0);
      gl.uniform1f(this.uStrand.uAlpha, heroAlpha * 0.58);
      gl.uniform1f(this.uStrand.uReveal, heroReveal);
      gl.uniform1f(this.uStrand.uDensity, introFanDensity(introTime) * TRACKS.heroDensityMul(tau));
      gl.uniform1f(this.uStrand.uFocusDist, 6.0 - dolly * 0.9);
      gl.uniform1f(this.uStrand.uDofStrength, 2.2);
      gl.uniform2f(this.uStrand.uOrigin, heroOriginX, heroOriginY);
      gl.uniform1f(this.uStrand.uLength, heroLen);
      gl.uniform1f(this.uStrand.uSpread, heroSpread);
      gl.uniform1f(this.uStrand.uDroop, 0.14);
      gl.uniform1f(this.uStrand.uWaveAmp, heroWave);
      gl.uniform1f(this.uStrand.uCurl, heroCurl);
      gl.uniform1f(this.uStrand.uStemFrac, 0.0);
      gl.uniform1f(this.uStrand.uFanType, 0.0);
      gl.uniform1f(this.uStrand.uWallX, wall1X);
      gl.uniform1f(this.uStrand.uWallDim, wall1Dim);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, this.stripVertCount, this.poolHero.count);
    }

    // C) Single bright connecting line (beat 2)
    const lineReveal = TRACKS.lineReveal(tau);
    if (lineReveal > 0.002) {
      gl.bindVertexArray(this.poolLine.vao);
      gl.uniform1i(this.uStrand.uMode, 3);
      gl.uniform1f(this.uStrand.uWidth, 3.2);
      gl.uniform1f(this.uStrand.uAlpha, clamp(lineReveal * 1.4, 0, 1));
      gl.uniform1f(this.uStrand.uReveal, lineReveal);
      gl.uniform1f(this.uStrand.uDensity, 1.0);
      gl.uniform1f(this.uStrand.uFocusDist, 6.0 - dolly);
      gl.uniform1f(this.uStrand.uDofStrength, 0.4);
      gl.uniform1f(this.uStrand.uWallX, wall1X);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, this.stripVertCount, 1);
    }

    // D) Node Brush Fan (460 strands, beat 3 & 5)
    const brushAlpha = TRACKS.brushAlpha(tau);
    const brushReveal = TRACKS.brushReveal(tau);
    const brushOrigX = TRACKS.brushOriginX(tau);
    const brushOrigY = this.isPortrait ? Math.min(TRACKS.brushOriginY(tau), 0.38) : TRACKS.brushOriginY(tau);
    const brushLen = this.halfW * 1.3 * fanLenMul;
    const brushSpread = TRACKS.brushSpread(tau) * fanSpreadMul;
    const brushDroop = TRACKS.brushDroop(tau);
    const wall2X = TRACKS.wall2X(tau);
    const wall2Dim = TRACKS.wall2DimStrength(tau);

    if (brushAlpha > 0.002 && brushReveal > 0.002) {
      gl.bindVertexArray(this.poolBrush.vao);
      gl.uniform1i(this.uStrand.uMode, 0);
      gl.uniform1f(this.uStrand.uWidth, TRACKS.brushWidth(tau));
      gl.uniform1f(this.uStrand.uAlpha, brushAlpha * 0.44);
      gl.uniform1f(this.uStrand.uReveal, brushReveal);
      gl.uniform1f(this.uStrand.uDensity, 1.0);
      gl.uniform1f(this.uStrand.uFocusDist, 6.0 + TRACKS.brushFocusOffset(tau));
      gl.uniform1f(this.uStrand.uDofStrength, 1.8);
      gl.uniform2f(this.uStrand.uOrigin, brushOrigX, brushOrigY);
      gl.uniform1f(this.uStrand.uLength, brushLen);
      gl.uniform1f(this.uStrand.uSpread, brushSpread);
      gl.uniform1f(this.uStrand.uDroop, brushDroop);
      gl.uniform1f(this.uStrand.uWaveAmp, 0.14);
      gl.uniform1f(this.uStrand.uCurl, 0.18);
      gl.uniform1f(this.uStrand.uStemFrac, 0.16);
      gl.uniform1f(this.uStrand.uFanType, 1.0);
      gl.uniform1f(this.uStrand.uWallX, wall2X);
      gl.uniform1f(this.uStrand.uWallDim, wall2Dim);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, this.stripVertCount, this.poolBrush.count);
    }

    // E) Beam -> Horn -> Hourglass -> Catmull-Rom Tube (250 strands, beats 6-10)
    const beamAlpha = TRACKS.beamAlpha(tau);
    const beamReveal = TRACKS.beamReveal(tau);
    if (beamAlpha > 0.002 && beamReveal > 0.002) {
      gl.bindVertexArray(this.poolBeam.vao);
      gl.uniform1i(this.uStrand.uMode, 1);
      gl.uniform1f(this.uStrand.uWidth, TRACKS.beamWidth(tau));
      gl.uniform1f(this.uStrand.uAlpha, beamAlpha * 0.56);
      gl.uniform1f(this.uStrand.uReveal, beamReveal);
      gl.uniform1f(this.uStrand.uDensity, 1.0);
      gl.uniform1f(this.uStrand.uFocusDist, 6.0 + TRACKS.beamFocusOffset(tau));
      gl.uniform1f(this.uStrand.uDofStrength, 1.45);
      gl.uniform1f(this.uStrand.uBeamAnchorX, TRACKS.beamAnchorX(tau));
      gl.uniform1f(this.uStrand.uHornRadius, TRACKS.beamHornRadius(tau) * upperScale);
      gl.uniform1f(this.uStrand.uRoll, TRACKS.beamRoll(tau));
      gl.uniform1f(this.uStrand.uHourglassMorph, TRACKS.beamHourglassMorph(tau));
      gl.uniform1f(this.uStrand.uRingRadius, TRACKS.beamRingRadius(tau) * upperScale);
      gl.uniform1f(this.uStrand.uTwist, TRACKS.beamTwist(tau));
      gl.uniform1f(this.uStrand.uTubeMorph, TRACKS.beamTubeMorph(tau));
      gl.uniform1f(this.uStrand.uTubeRadius, TRACKS.beamTubeRadius(tau));
      gl.uniform1f(this.uStrand.uTubeScale, TRACKS.beamTubeScale(tau) * upperScale);
      gl.uniform1f(this.uStrand.uTubeZ, TRACKS.beamTubeZ(tau));
      gl.uniform1f(this.uStrand.uTubeDriftX, TRACKS.beamTubeDriftX(tau));
      gl.uniform1f(this.uStrand.uTubeTiltX, TRACKS.beamTubeTiltX(tau));
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, this.stripVertCount, this.poolBeam.count);
    }

    // F) Radial Iris (720 short radial fibres, beat 11)
    const irisAlpha = TRACKS.irisAlpha(tau);
    if (irisAlpha > 0.002) {
      gl.bindVertexArray(this.poolIris.vao);
      gl.uniform1i(this.uStrand.uMode, 2);
      gl.uniform1f(this.uStrand.uWidth, 1.75);
      gl.uniform1f(this.uStrand.uAlpha, irisAlpha * 0.42);
      gl.uniform1f(this.uStrand.uReveal, 1.0);
      gl.uniform1f(this.uStrand.uDensity, 1.0);
      gl.uniform1f(this.uStrand.uFocusDist, 6.0);
      gl.uniform1f(this.uStrand.uDofStrength, 0.7);
      gl.uniform1f(this.uStrand.uIrisInnerR, TRACKS.irisInnerR(tau) * upperScale);
      gl.uniform1f(this.uStrand.uIrisOuterR, TRACKS.irisOuterR(tau) * upperScale);
      gl.uniform1f(this.uStrand.uIrisTilt, TRACKS.irisTilt(tau));
      gl.uniform1f(this.uStrand.uIrisY, this.isPortrait ? 0.30 : TRACKS.irisY(tau));
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, this.stripVertCount, this.poolIris.count);
    }

    // G) Particle Walls (W1 on Hero Fan & W2 on Brush Fan)
    const w1Glow = wall1Dim * TRACKS.wall1BeadGlow(tau) * heroAlpha;
    if (w1Glow > 0.005) {
      this.drawBeadWall(this.beadVaoHero, {
        time, dolly, yaw,
        originX: heroOriginX, originY: heroOriginY,
        length: heroLen, spread: heroSpread, droop: 0.14, waveAmp: heroWave, curl: heroCurl,
        stemFrac: 0.0, fanType: 0.0, wallX: wall1X, glow: w1Glow, reveal: heroReveal,
      });
    }

    const w2Glow = TRACKS.wall2BeadGlow(tau) * brushAlpha;
    if (w2Glow > 0.005) {
      this.drawBeadWall(this.beadVaoBrush, {
        time, dolly, yaw,
        originX: brushOrigX, originY: brushOrigY,
        length: brushLen, spread: brushSpread, droop: brushDroop, waveAmp: 0.14, curl: 0.18,
        stemFrac: 0.16, fanType: 1.0, wallX: wall2X, glow: w2Glow, reveal: brushReveal,
      });
    }

    // H) Glowing Node where line meets W1 (x 0.545 + 0.06)
    const nodeGlow = TRACKS.nodeGlow(tau);
    if (nodeGlow > 0.005) {
      gl.useProgram(this.progNode);
      gl.bindVertexArray(this.emptyVao);
      gl.uniform2f(this.uNode.uPos, brushOrigX, brushOrigY);
      gl.uniform1f(this.uNode.uDpr, this.dpr);
      gl.uniform1f(this.uNode.uSize, 62.0);
      gl.uniform1f(this.uNode.uAlpha, nodeGlow);
      gl.drawArrays(gl.POINTS, 0, 1);
    }

    // --- 2. Two-level separable 9-tap Gaussian bloom (1/4 and 1/8 res, 2 passes each) ---
    gl.disable(gl.BLEND);
    gl.useProgram(this.progBlur);
    gl.bindVertexArray(this.emptyVao);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(this.uBlur.uTex, 0);

    // 1/4 res pass 1 (scene -> qA H -> qB V) and pass 2 (qB -> qA H -> qB V)
    this.blurPass(this.fbos.scene.tex, this.fbos.qA, 1 / this.fbos.qA.width, 0);
    this.blurPass(this.fbos.qA.tex, this.fbos.qB, 0, 1 / this.fbos.qB.height);
    this.blurPass(this.fbos.qB.tex, this.fbos.qA, 1 / this.fbos.qA.width, 0);
    this.blurPass(this.fbos.qA.tex, this.fbos.qB, 0, 1 / this.fbos.qB.height);

    // 1/8 res pass 1 (qB -> eA H -> eB V) and pass 2 (eB -> eA H -> eB V)
    this.blurPass(this.fbos.qB.tex, this.fbos.eA, 1 / this.fbos.eA.width, 0);
    this.blurPass(this.fbos.eA.tex, this.fbos.eB, 0, 1 / this.fbos.eB.height);
    this.blurPass(this.fbos.eB.tex, this.fbos.eA, 1 / this.fbos.eA.width, 0);
    this.blurPass(this.fbos.eA.tex, this.fbos.eB, 0, 1 / this.fbos.eB.height);

    // --- 3. Tone-mapped composite to screen ---
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.width, this.height);
    gl.useProgram(this.progComposite);
    gl.bindVertexArray(this.emptyVao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.fbos.scene.tex);
    gl.uniform1i(this.uComp.uSharp, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.fbos.qB.tex);
    gl.uniform1i(this.uComp.uBlurQuarter, 1);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.fbos.eB.tex);
    gl.uniform1i(this.uComp.uBlurEighth, 2);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  drawBeadWall(beadVao, p) {
    const gl = this.gl;
    gl.useProgram(this.progBead);
    gl.bindVertexArray(beadVao.vao);
    gl.uniform2f(this.uBead.uRes, this.width, this.height);
    gl.uniform1f(this.uBead.uDpr, this.dpr);
    gl.uniform1f(this.uBead.uHalfW, this.halfW);
    gl.uniform1f(this.uBead.uHalfH, this.halfH);
    gl.uniform1f(this.uBead.uTime, p.time);
    gl.uniform1f(this.uBead.uCamDolly, p.dolly);
    gl.uniform1f(this.uBead.uCamYaw, p.yaw);
    gl.uniform2f(this.uBead.uOrigin, p.originX, p.originY);
    gl.uniform1f(this.uBead.uLength, p.length);
    gl.uniform1f(this.uBead.uSpread, p.spread);
    gl.uniform1f(this.uBead.uDroop, p.droop);
    gl.uniform1f(this.uBead.uWaveAmp, p.waveAmp);
    gl.uniform1f(this.uBead.uCurl, p.curl);
    gl.uniform1f(this.uBead.uStemFrac, p.stemFrac);
    gl.uniform1f(this.uBead.uFanType, p.fanType);
    gl.uniform1f(this.uBead.uWallX, p.wallX);
    gl.uniform1f(this.uBead.uGlow, p.glow);
    gl.uniform1f(this.uBead.uReveal, p.reveal);
    gl.uniform1f(this.uBead.uIsNarrow, this.isPortrait ? 1.0 : 0.0);
    gl.drawArrays(gl.POINTS, 0, beadVao.count);
  }

  blurPass(srcTex, dstFbo, dirX, dirY) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, dstFbo.fb);
    gl.viewport(0, 0, dstFbo.width, dstFbo.height);
    gl.bindTexture(gl.TEXTURE_2D, srcTex);
    gl.uniform2f(this.uBlur.uDir, dirX, dirY);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
