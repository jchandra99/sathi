/**
 * Ambrel Grid — Scroll-to-Story Time Mapping, Fritsch-Carlson Monotone Cubic Tracks,
 * and Deterministic Glyph Scramble Engine.
 */

export const STORY_S_MAX = 18.0;

// Piecewise-linear mapping from smoothed scroll s (0..18) to story time tau (3.2..22.6)
const S_KNOTS = [0.0, 2.5, 3.0, 10.5, 11.1, 18.0];
const TAU_KNOTS = [3.2, 5.7, 7.0, 14.5, 15.7, 22.6];

export function scrollToTau(s) {
  if (s <= S_KNOTS[0]) return TAU_KNOTS[0];
  const last = S_KNOTS.length - 1;
  if (s >= S_KNOTS[last]) return TAU_KNOTS[last];
  for (let i = 0; i < last; i++) {
    if (s <= S_KNOTS[i + 1]) {
      const t = (s - S_KNOTS[i]) / (S_KNOTS[i + 1] - S_KNOTS[i]);
      return TAU_KNOTS[i] + t * (TAU_KNOTS[i + 1] - TAU_KNOTS[i]);
    }
  }
  return TAU_KNOTS[last];
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function easeOutCubic(t) {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u;
}

/**
 * Fritsch–Carlson monotone cubic Hermite spline with flat tangents at both ends.
 * Guarantees zero overshoot and smooth reversible interpolation.
 * @param {Array<[number, number]>} points Sorted [t, value] pairs
 */
export function createTrack(points) {
  const n = points.length;
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);

  if (n === 1) {
    return () => ys[0];
  }

  const dx = new Float64Array(n - 1);
  const dy = new Float64Array(n - 1);
  const slope = new Float64Array(n - 1);

  for (let i = 0; i < n - 1; i++) {
    dx[i] = xs[i + 1] - xs[i];
    dy[i] = ys[i + 1] - ys[i];
    slope[i] = dx[i] > 0 ? dy[i] / dx[i] : 0;
  }

  // Flat tangents at both ends (m[0] = m[n-1] = 0)
  const m = new Float64Array(n);
  m[0] = 0;
  m[n - 1] = 0;

  for (let i = 1; i < n - 1; i++) {
    if (slope[i - 1] * slope[i] <= 0) {
      m[i] = 0;
    } else {
      const w1 = 2 * dx[i] + dx[i - 1];
      const w2 = dx[i] + 2 * dx[i - 1];
      m[i] = (w1 + w2) / (w1 / slope[i - 1] + w2 / slope[i]);
    }
  }

  // Fritsch–Carlson monotonicity clamp
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
    } else {
      const a = m[i] / slope[i];
      const b = m[i + 1] / slope[i];
      const h = Math.hypot(a, b);
      if (h > 3) {
        const s = 3 / h;
        m[i] = s * a * slope[i];
        m[i + 1] = s * b * slope[i];
      }
    }
  }

  return function evalTrack(t) {
    if (t <= xs[0]) return ys[0];
    if (t >= xs[n - 1]) return ys[n - 1];

    let lo = 0;
    let hi = n - 2;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (t < xs[mid]) hi = mid - 1;
      else if (t > xs[mid + 1]) lo = mid + 1;
      else {
        lo = mid;
        break;
      }
    }
    const i = lo;
    const h = dx[i];
    const u = (t - xs[i]) / h;
    const u2 = u * u;
    const u3 = u2 * u;

    const h00 = 2 * u3 - 3 * u2 + 1;
    const h10 = u3 - 2 * u2 + u;
    const h01 = -2 * u3 + 3 * u2;
    const h11 = u3 - u2;

    return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1];
  };
}

// --- Load Intro Time Tracks (seconds) ---
export const introFanReveal = createTrack([
  [0.2, 0.0],
  [0.4, 0.26],
  [0.6, 0.43],
  [1.0, 0.72],
  [1.5, 0.90],
  [2.1, 1.0],
]);

export const introFanDensity = createTrack([
  [0.3, 0.30],
  [2.0, 1.0],
]);

export const introWallSettle = createTrack([
  [1.9, 0.0],
  [3.0, 1.0],
]);

export const introBokehFade = createTrack([
  [0.9, 0.0],
  [1.8, 1.0],
]);

// --- Story Tracks over tau (3.2 .. 22.6) ---
export const TRACKS = {
  // Camera
  camDolly: createTrack([
    [3.2, 0.0],
    [3.6, 0.5],
    [4.0, 2.4],
    [4.4, 3.2],
    [5.4, 3.5],
    [7.0, 3.5],
    [8.6, 1.2],
    [9.8, 0.0],
    [22.6, 0.0],
  ]),
  camYaw: createTrack([
    [3.2, 0.0],
    [4.5, 0.18],
    [6.8, 0.18],
    [8.8, 0.0],
    [22.6, 0.0],
  ]),

  // Bokeh scroll fade out
  bokehScrollAlpha: createTrack([
    [3.3, 1.0],
    [4.6, 0.0],
  ]),

  // Hero Fan (curtain)
  heroOriginDrop: createTrack([
    [3.2, 0.0],
    [4.6, 0.25],
    [7.0, 0.25],
    [9.4, 0.16],
  ]),
  heroShiftX: createTrack([
    [3.2, 0.0],
    [9.2, 0.0],
    [11.6, 0.55],
  ]),
  heroWaveAmp: createTrack([
    [3.2, 0.012],
    [4.5, 0.23],
    [7.0, 0.23],
    [8.4, 0.08],
  ]),
  heroCurl: createTrack([
    [3.2, 0.0],
    [4.5, 0.35],
    [7.0, 0.35],
    [8.4, 0.12],
  ]),
  heroSpreadMul: createTrack([
    [3.2, 1.0],
    [7.0, 1.0],
    [8.4, 0.38],
  ]),
  heroDensityMul: createTrack([
    [3.2, 1.0],
    [7.0, 1.0],
    [8.4, 0.30],
  ]),
  heroAlpha: createTrack([
    [3.2, 1.0],
    [7.0, 1.0],
    [8.4, 0.75],
    [9.4, 0.60],
    [11.6, 0.0],
  ]),

  // Wall 1 (Hero wall)
  wall1X: createTrack([
    [3.2, 0.47],
    [3.6, 0.48],
    [4.6, 0.53],
    [7.0, 0.55],
    [9.4, 0.58],
  ]),
  wall1BeadGlow: createTrack([
    [3.2, 0.25],
    [3.4, 1.0],
    [7.2, 1.0],
    [8.2, 0.0],
  ]),

  // Connecting Line & Node (beat 2)
  lineReveal: createTrack([
    [4.15, 0.0],
    [4.6, 1.0],
    [7.8, 1.0],
    [9.2, 0.0],
  ]),
  nodeGlow: createTrack([
    [4.35, 0.0],
    [4.65, 1.0],
    [7.2, 0.85],
    [9.0, 0.0],
  ]),

  // Brush Fan (beat 3 & 5)
  brushReveal: createTrack([
    [4.6, 0.0],
    [4.7, 0.20],
    [4.85, 0.38],
    [5.0, 0.52],
    [5.2, 0.68],
    [5.5, 0.86],
    [5.9, 1.0],
  ]),
  brushWidth: createTrack([
    [4.6, 2.8],
    [7.0, 2.8],
    [8.2, 1.9],
  ]),
  brushFocusOffset: createTrack([
    [4.6, 2.8],
    [7.0, 2.8],
    [8.0, 0.0],
  ]),
  brushDroop: createTrack([
    [4.6, 2.2],
    [7.0, 2.0],
    [7.6, 0.9],
    [8.2, 0.2],
    [9.2, 0.1],
  ]),
  brushSpread: createTrack([
    [4.6, 1.0],
    [7.0, 1.1],
    [8.2, 1.8],
    [9.4, 2.2],
  ]),
  brushOriginX: createTrack([
    [4.6, 0.605],
    [7.0, 0.60],
    [9.8, 1.08],
  ]),
  brushOriginY: createTrack([
    [4.6, 0.50],
    [7.0, 0.50],
    [9.8, 0.18],
  ]),
  brushAlpha: createTrack([
    [4.55, 0.0],
    [4.65, 1.0],
    [10.8, 1.0],
    [12.2, 0.0],
  ]),

  // Wall 2 (Brush wall)
  wall2DimStrength: createTrack([
    [8.5, 0.0],
    [9.05, 1.0],
  ]),
  wall2X: createTrack([
    [8.5, 0.38],
    [9.1, 0.49],
    [9.25, 0.52],
    [9.8, 0.58],
    [10.5, 0.62],
    [11.5, 0.70],
  ]),
  wall2BeadGlow: createTrack([
    [8.55, 0.0],
    [9.0, 1.0],
    [10.4, 1.0],
    [11.2, 0.0],
  ]),

  // Beam -> Horn -> Hourglass -> Tube (beats 6-10)
  beamReveal: createTrack([
    [9.0, 0.0],
    [9.3, 0.20],
    [9.6, 0.45],
    [10.0, 0.80],
    [10.4, 1.0],
  ]),
  beamAnchorX: createTrack([
    [9.0, 0.52],
    [9.8, 0.58],
    [10.5, 0.62],
    [11.2, 0.66],
    [12.2, 0.50],
  ]),
  beamHornRadius: createTrack([
    [9.0, 0.04],
    [10.6, 0.40],
    [12.0, 0.09],
  ]),
  beamRoll: createTrack([
    [9.5, 0.0],
    [12.0, -0.35],
    [12.4, -0.52],
    [12.8, -0.70],
    [13.1, -1.15],
    [13.4, -1.80],
    [13.7, -2.62],
    [14.0, -3.10],
    [14.5, -Math.PI],
  ]),
  beamHourglassMorph: createTrack([
    [12.8, 0.0],
    [13.4, 0.45],
    [14.1, 1.0],
  ]),
  beamRingRadius: createTrack([
    [12.8, 0.25],
    [13.4, 0.62],
    [14.0, 1.0],
    [14.8, 1.35],
    [15.65, 1.35],
    [16.15, 0.08],
    [16.4, 0.03],
  ]),
  beamTwist: createTrack([
    [13.1, 0.6],
    [14.5, 2.75],
    [15.7, 2.75],
    [16.3, 0.9],
  ]),
  beamFocusOffset: createTrack([
    [12.8, 0.0],
    [13.35, 9.0],
    [13.9, 0.0],
    [22.6, 0.0],
  ]),
  beamWidth: createTrack([
    [9.0, 2.0],
    [12.5, 2.3],
    [14.2, 2.88], // 3.6 * 0.8 for hourglass
    [16.2, 2.5],
    [18.4, 3.2],
  ]),
  beamTubeMorph: createTrack([
    [15.95, 0.0],
    [16.45, 1.0],
  ]),
  beamTubeRadius: createTrack([
    [16.0, 0.045],
    [18.4, 0.05],
  ]),
  beamTubeScale: createTrack([
    [16.0, 0.70],
    [16.4, 0.82],
    [16.8, 0.98],
    [17.2, 1.08],
    [17.6, 1.22],
    [18.0, 1.50],
    [18.4, 1.90],
  ]),
  beamTubeZ: createTrack([
    [16.0, 0.0],
    [16.6, 0.6],
    [17.0, 0.9],
    [17.4, 1.4],
    [17.9, 3.0],
    [18.4, 4.4],
  ]),
  beamTubeDriftX: createTrack([
    [16.0, 0.0],
    [18.4, 0.70],
  ]),
  beamTubeTiltX: createTrack([
    [16.0, 0.0],
    [18.4, 0.90],
  ]),
  beamAlpha: createTrack([
    [8.95, 0.0],
    [9.1, 1.0],
    [18.2, 1.0],
    [18.6, 0.0],
  ]),

  // Iris (beat 11)
  irisInnerR: createTrack([
    [18.6, 0.03],
    [18.8, 0.04],
    [19.2, 0.09],
    [19.6, 0.16],
    [20.2, 0.32],
  ]),
  irisOuterR: createTrack([
    [18.6, 0.05],
    [18.8, 0.09],
    [19.2, 0.19],
    [19.6, 0.45],
    [20.2, 0.95],
  ]),
  irisTilt: createTrack([
    [18.6, 0.80],
    [20.2, 0.50],
  ]),
  irisY: createTrack([
    [18.6, 0.50],
    [20.2, 0.40],
  ]),
  irisAlpha: createTrack([
    [18.55, 0.0],
    [18.8, 1.0],
    [22.6, 0.92],
  ]),

  // Dashboard rise & straighten (beat 12)
  dashProgress: createTrack([
    [19.3, 0.0],
    [20.2, 0.45],
    [21.4, 0.85],
    [22.6, 1.0],
  ]),
};

/**
 * Deterministic left-to-right glyph scramble renderer.
 * Unresolved glyphs show random uppercase letters at 45% opacity.
 */
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export function renderScramble(el, targetText, elapsedSec, reducedMotion = false) {
  if (!el) return;
  if (reducedMotion || elapsedSec >= targetText.length * 0.028 + 0.25) {
    if (el.dataset.resolved !== '1') {
      el.textContent = targetText;
      el.dataset.resolved = '1';
    }
    return;
  }

  el.dataset.resolved = '0';
  if (elapsedSec <= 0) {
    el.textContent = '';
    return;
  }

  const resolvedCount = Math.floor(elapsedSec / 0.028);
  const visibleCount = Math.min(targetText.length, resolvedCount + 6);
  const frameBucket = Math.floor(elapsedSec * 24);

  let html = '';
  for (let i = 0; i < visibleCount; i++) {
    const ch = targetText[i];
    if (ch === ' ' || i < resolvedCount) {
      html += ch === '<' ? '&lt;' : ch === '&' ? '&amp;' : ch;
    } else {
      const idx = (i * 31 + frameBucket * 17) % SCRAMBLE_CHARS.length;
      html += `<span class="sc-g">${SCRAMBLE_CHARS[idx]}</span>`;
    }
  }
  el.innerHTML = html;
}
