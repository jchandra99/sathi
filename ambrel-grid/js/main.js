/**
 * Ambrel Grid — Single rAF Loop Controller
 * Drives scroll smoothing (exp(-dt/150ms)), load intro, glyph scrambles,
 * DOM transforms for all 4 text/dashboard moments, and the WebGL2 fibre engine.
 */

import { FibreEngine } from './engine.js';
import {
  STORY_S_MAX,
  TRACKS,
  clamp,
  easeOutCubic,
  renderScramble,
  scrollToTau,
  smoothstep,
} from './tracks.js';

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let reducedMotion = reducedMotionQuery.matches;
reducedMotionQuery.addEventListener?.('change', (e) => {
  reducedMotion = e.matches;
});

const trackEl = document.getElementById('track');
const canvas = document.getElementById('gl-canvas');
const navEl = document.getElementById('nav');
const heroEl = document.getElementById('sec-hero');
const heroEyebrow = document.getElementById('hero-eyebrow');
const heroL1 = document.getElementById('hero-l1');
const heroL2 = document.getElementById('hero-l2');
const heroPara = document.getElementById('hero-para');
const heroCtaPrimary = document.getElementById('hero-cta-primary');
const heroCtaSecondary = document.getElementById('hero-cta-secondary');

const secBEl = document.getElementById('sec-b');
const secBEyebrow = document.getElementById('b-eyebrow');
const secBL1 = document.getElementById('b-l1');
const secBL2 = document.getElementById('b-l2');
const secBPara = document.getElementById('b-para');

const secCEl = document.getElementById('sec-c');
const secCEyebrow = document.getElementById('c-eyebrow');
const secCL1 = document.getElementById('c-l1');
const secCL2 = document.getElementById('c-l2');

const dashWrapEl = document.getElementById('sec-dashboard');
const dashCardEl = document.getElementById('dashboard-card');

const engine = new FibreEngine(canvas);

function syncTrackHeight() {
  const vh = window.innerHeight;
  const k = 0.22 * vh;
  if (trackEl) {
    trackEl.style.height = `${Math.round(STORY_S_MAX * k + vh)}px`;
  }
}

window.addEventListener('resize', () => {
  syncTrackHeight();
  engine.resize();
});
syncTrackHeight();

let sSm = 0;
let lastNow = performance.now();
const loadStart = lastNow;
let secBTriggerAt = null;
let secCTriggerAt = null;

function tick(now) {
  const dt = Math.min((now - lastNow) / 1000, 0.1);
  lastNow = now;
  const elapsed = (now - loadStart) / 1000;
  const introTime = reducedMotion ? 10.0 : elapsed;

  // Scroll s in [0..18] with Lenis-like exponential smoothing (150ms tau)
  const k = Math.max(1, 0.22 * window.innerHeight);
  const sTarget = clamp(window.scrollY / k, 0, STORY_S_MAX);
  if (reducedMotion) {
    sSm = sTarget;
  } else {
    sSm = sTarget + (sSm - sTarget) * Math.exp(-dt / 0.15);
  }

  const tau = scrollToTau(sSm);

  // --- Load intro (plays once on initial load; skipped on reduced motion) ---
  const navAlpha = smoothstep(0.067, 0.13, introTime);
  if (navEl) navEl.style.opacity = String(navAlpha);

  renderScramble(heroEyebrow, 'GRID INTELLIGENCE', introTime - 0.13, reducedMotion);
  renderScramble(heroL1, 'Next-Generation', introTime - 0.13, reducedMotion);
  renderScramble(heroL2, 'Energy Networks', introTime - 0.40, reducedMotion);

  const wipeP = easeOutCubic(clamp((introTime - 0.83) / 0.30, 0, 1));
  if (heroCtaPrimary) {
    const rightClip = ((1 - wipeP) * 100).toFixed(2);
    heroCtaPrimary.style.clipPath = `inset(0 ${rightClip}% 0 0 round 999px)`;
    heroCtaPrimary.style.opacity = wipeP > 0.01 ? '1' : '0';
  }
  if (heroPara) heroPara.style.opacity = String(smoothstep(0.97, 1.30, introTime));
  if (heroCtaSecondary) heroCtaSecondary.style.opacity = String(smoothstep(1.17, 1.30, introTime));

  // --- Beat 1: Hero slide up & fade (tau 3.6 -> 3.95) ---
  const heroExit = smoothstep(3.6, 3.95, tau);
  if (heroEl) {
    const shiftVh = -heroExit * 75;
    heroEl.style.transform = `translate3d(0, ${shiftVh.toFixed(2)}vh, 0)`;
    heroEl.style.opacity = String(1 - heroExit);
    heroEl.style.pointerEvents = heroExit > 0.6 ? 'none' : 'auto';
  }

  // --- Beat 4: Section B scramble at tau 4.8, slide up & fade at tau 7.0 -> 7.9 ---
  if (tau >= 4.8 && tau < 7.95) {
    if (secBTriggerAt === null) secBTriggerAt = elapsed;
    const bElapsed = reducedMotion ? 10 : elapsed - secBTriggerAt;
    renderScramble(secBEyebrow, 'ABOUT THE PLATFORM', bElapsed, reducedMotion);
    renderScramble(secBL1, 'One Platform.', bElapsed, reducedMotion);
    renderScramble(secBL2, 'Endless Energy Possibilities.', bElapsed - 0.27, reducedMotion);
    if (secBPara) secBPara.style.opacity = String(smoothstep(0.18, 0.53, bElapsed));

    const bExit = smoothstep(7.0, 7.9, tau);
    if (secBEl) {
      secBEl.style.opacity = String(smoothstep(4.75, 4.95, tau) * (1 - bExit));
      secBEl.style.transform = `translate3d(0, ${(-bExit * 55).toFixed(2)}vh, 0)`;
    }
  } else {
    if (tau < 4.65) secBTriggerAt = null;
    if (secBEl) secBEl.style.opacity = '0';
  }

  // --- Beat 8: Section C scramble at tau 14.0, slide up & fade at tau 15.75 -> 16.45 ---
  if (tau >= 14.0 && tau < 16.55) {
    if (secCTriggerAt === null) secCTriggerAt = elapsed;
    const cElapsed = reducedMotion ? 10 : elapsed - secCTriggerAt;
    renderScramble(secCEyebrow, 'THE SOLUTION', cElapsed, reducedMotion);
    renderScramble(secCL1, 'The Future of Clean Power', cElapsed, reducedMotion);
    renderScramble(secCL2, 'Starts Here', cElapsed - 0.27, reducedMotion);

    const cExit = smoothstep(15.75, 16.45, tau);
    if (secCEl) {
      secCEl.style.opacity = String(smoothstep(13.95, 14.15, tau) * (1 - cExit));
      secCEl.style.transform = `translate3d(-50%, ${(-cExit * 50).toFixed(2)}vh, 0)`;
    }
  } else {
    if (tau < 13.85) secCTriggerAt = null;
    if (secCEl) secCEl.style.opacity = '0';
  }

  // --- Beat 12: Dashboard rises from 62vh below & tilts 48deg -> 0deg (tau 19.3 -> 22.6) ---
  const dp = TRACKS.dashProgress(tau);
  if (dashWrapEl && dashCardEl) {
    const dashOpacity = smoothstep(0.0, 0.25, dp);
    const yVh = (1 - dp) * 62;
    const tiltDeg = (1 - dp) * 48;
    dashWrapEl.style.opacity = String(dashOpacity);
    dashWrapEl.style.pointerEvents = dp > 0.35 ? 'auto' : 'none';
    dashCardEl.style.transform = `translate3d(0, ${yVh.toFixed(2)}vh, 0) rotateX(${tiltDeg.toFixed(2)}deg)`;
  }

  // --- Render WebGL2 Energy Fibres ---
  engine.render({
    time: reducedMotion ? 1.5 : elapsed,
    introTime,
    tau,
    scrollS: sSm,
  });

  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
