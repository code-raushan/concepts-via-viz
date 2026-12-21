// Copyright (c) 2026 Raushan Kumar. Non-commercial use only. See LICENSE.
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const T = 120;
  const K = 8;
  const RADIUS = 2.0;
  const DATA_STD = 0.12;
  const LAB_RANGE = 3.8;

  const COLORS = {
    blue: '#2f6690',
    blueDark: '#214c6c',
    amber: '#c96a16',
    amberDark: '#a8500e',
    green: '#256a52',
    greenBright: '#2f7d62',
    ink: '#1c2732',
    muted: '#586472',
    surface: '#fffdf8',
    axis: 'rgba(88, 100, 114, 0.20)'
  };

  // Shared schedule and cluster centers for the 2D ring toy.
  const TOY = (() => {
    const centers = Array.from({ length: K }, (_, k) => [
      RADIUS * Math.cos((TAU * k) / K),
      RADIUS * Math.sin((TAU * k) / K)
    ]);
    const betas = [];
    const alphas = [];
    const alphaBars = [];
    let product = 1;
    for (let i = 0; i < T; i += 1) {
      const beta = 1e-4 + ((0.07 - 1e-4) * i) / (T - 1);
      betas.push(beta);
      alphas.push(1 - beta);
      product *= 1 - beta;
      alphaBars.push(product);
    }
    function abAt(stage) {
      return stage <= 0 ? 1 : alphaBars[stage - 1];
    }
    return {
      centers,
      betas,
      alphas,
      alphaBars,
      abAt,
      all: centers.map((_, k) => k)
    };
  })();

  // ---------- Small utilities ----------

  function clamp(value, low, high) {
    return Math.max(low, Math.min(high, value));
  }

  function fmt(value, digits = 2) {
    const clean = Math.abs(value) < 0.5 * Math.pow(10, -digits) ? 0 : value;
    return clean.toFixed(digits);
  }

  function nextSeed(seed) {
    return (Math.imul(seed >>> 0, 1664525) + 1013904223) >>> 0;
  }

  function makeRng(seed) {
    let state = seed >>> 0;
    let spare = null;

    function uniform() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }

    function normal() {
      if (spare !== null) {
        const value = spare;
        spare = null;
        return value;
      }
      let u = 0;
      let v = 0;
      while (u === 0) u = uniform();
      while (v === 0) v = uniform();
      const magnitude = Math.sqrt(-2 * Math.log(u));
      spare = magnitude * Math.sin(TAU * v);
      return magnitude * Math.cos(TAU * v);
    }

    return { uniform, normal };
  }

  function fitCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return null;
    const pixelWidth = Math.round(width * dpr);
    const pixelHeight = Math.round(height * dpr);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return { ctx, width, height };
  }

  function makePlot(width, height, range) {
    const pad = Math.round(Math.min(width, height) * 0.055);
    const size = Math.max(10, Math.min(width, height) - 2 * pad);
    const x = (width - size) / 2;
    const y = (height - size) / 2;
    return {
      range,
      x,
      y,
      size,
      px(worldX) {
        return x + ((worldX + range) / (2 * range)) * size;
      },
      py(worldY) {
        return y + ((range - worldY) / (2 * range)) * size;
      },
      unit(worldLength) {
        return (worldLength / (2 * range)) * size;
      }
    };
  }

  function drawAxes(ctx, plot) {
    const cx = plot.px(0);
    const cy = plot.py(0);
    ctx.save();
    ctx.strokeStyle = COLORS.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(plot.x, cy);
    ctx.lineTo(plot.x + plot.size, cy);
    ctx.moveTo(cx, plot.y);
    ctx.lineTo(cx, plot.y + plot.size);
    ctx.stroke();
    ctx.restore();
  }

  function clipPlot(ctx, plot) {
    ctx.beginPath();
    ctx.rect(plot.x, plot.y, plot.size, plot.size);
    ctx.clip();
  }

  function drawDot(ctx, px, py, radius, color, alpha = 1) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, TAU);
    ctx.fill();
  }

  // ---------- Toy mixture helpers ----------

  function idealEpsFor(x, y, tIdx, indices, centers, sigma) {
    const ab = TOY.alphaBars[tIdx];
    const s = Math.sqrt(ab);
    const oneMinus = 1 - ab;
    const variance = oneMinus + ab * sigma * sigma;
    const count = indices.length;
    const logits = new Array(count);
    let maxLogit = -Infinity;

    for (let j = 0; j < count; j += 1) {
      const center = centers[indices[j]];
      const dx = x - s * center[0];
      const dy = y - s * center[1];
      const logit = -(dx * dx + dy * dy) / (2 * variance);
      logits[j] = logit;
      if (logit > maxLogit) maxLogit = logit;
    }

    let sumWeights = 0;
    const weights = new Array(count);
    for (let j = 0; j < count; j += 1) {
      const weight = Math.exp(logits[j] - maxLogit);
      weights[j] = weight;
      sumWeights += weight;
    }

    const gain = (s * sigma * sigma) / variance;
    let x0x = 0;
    let x0y = 0;
    for (let j = 0; j < count; j += 1) {
      const center = centers[indices[j]];
      const rx = x - s * center[0];
      const ry = y - s * center[1];
      const responsibility = weights[j] / sumWeights;
      x0x += responsibility * (center[0] + gain * rx);
      x0y += responsibility * (center[1] + gain * ry);
    }

    const scale = Math.sqrt(oneMinus);
    return [(x - s * x0x) / scale, (y - s * x0y) / scale];
  }

  // ---------- Copy buttons ----------

  function legacyCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.focus();
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (error) {
      ok = false;
    }
    area.remove();
    return ok;
  }

  function initCopyButtons() {
    document.querySelectorAll('.copy-btn').forEach((button) => {
      button.addEventListener('click', async () => {
        const target = document.getElementById(button.dataset.copyTarget || '');
        if (!target) return;
        const text = target.textContent;
        const original = button.textContent;
        let ok = false;
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            ok = true;
          } else {
            ok = legacyCopy(text);
          }
        } catch (error) {
          ok = legacyCopy(text);
        }
        button.textContent = ok ? 'Copied' : 'Copy failed';
        button.classList.toggle('copied', ok);
        window.setTimeout(() => {
          button.textContent = original;
          button.classList.remove('copied');
        }, 1600);
      });
    });
  }

  // ---------- Table of contents highlight ----------

  function initTocHighlight() {
    const links = new Map();
    document.querySelectorAll('.toc a').forEach((link) => {
      const target = (link.getAttribute('href') || '').replace(/^#/, '');
      if (target) links.set(target, link);
    });
    if (!links.size || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((link) => link.removeAttribute('aria-current'));
          const active = links.get(entry.target.id);
          if (active) active.setAttribute('aria-current', 'true');
        });
      },
      { rootMargin: '-12% 0px -78% 0px', threshold: 0 }
    );
    document.querySelectorAll('section.topic[id]').forEach((section) => observer.observe(section));
  }

  function observeResize(canvas, callback) {
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(callback);
      observer.observe(canvas);
    }
    window.addEventListener('resize', callback);
  }

  // ============================================================
  // Primer lab: Gaussian explorer
  // ============================================================

  function initGaussianLab() {
    const canvas = document.getElementById('gauss-canvas');
    if (!canvas) return;
    const muSlider = document.getElementById('gauss-mu');
    const sigmaSlider = document.getElementById('gauss-sigma');
    const muValue = document.getElementById('gauss-mu-value');
    const sigmaValue = document.getElementById('gauss-sigma-value');
    const drawButton = document.getElementById('gauss-draw');
    const resetButton = document.getElementById('gauss-reset');
    const varianceEl = document.getElementById('gauss-var');
    const peakEl = document.getElementById('gauss-peak');
    const bandEl = document.getElementById('gauss-band');
    const insideEl = document.getElementById('gauss-inside');
    const noteEl = document.getElementById('gauss-note');
    const summaryEl = document.getElementById('gauss-summary');

    const X_MIN = -5.5;
    const X_MAX = 5.5;
    const Y_MAX = 1.08;
    const INITIAL_SEED = 2024;
    let mu = 0;
    let sigma = 1;
    let seed = INITIAL_SEED;
    let standardDraws = [];
    let samples = [];

    function normalPdf(x, m, s) {
      const z = (x - m) / s;
      return Math.exp(-0.5 * z * z) / (s * Math.sqrt(TAU));
    }

    function refreshSamples() {
      samples = standardDraws.map((z) => mu + sigma * z);
    }

    function draw() {
      const fitted = fitCanvas(canvas);
      if (!fitted) return;
      const { ctx, width, height } = fitted;
      const left = 26;
      const right = 18;
      const top = 16;
      const bottom = 34;
      const plotW = width - left - right;
      const plotH = height - top - bottom;
      const px = (x) => left + ((x - X_MIN) / (X_MAX - X_MIN)) * plotW;
      const py = (y) => top + (1 - y / Y_MAX) * plotH;

      // Baseline and vertical tick marks.
      ctx.save();
      ctx.strokeStyle = 'rgba(88, 100, 114, 0.30)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px(X_MIN), py(0));
      ctx.lineTo(px(X_MAX), py(0));
      ctx.stroke();
      ctx.fillStyle = COLORS.muted;
      ctx.font = '11px "SFMono-Regular", Menlo, Consolas, monospace';
      ctx.textAlign = 'center';
      for (let tick = -4; tick <= 4; tick += 2) {
        ctx.beginPath();
        ctx.moveTo(px(tick), py(0));
        ctx.lineTo(px(tick), py(0) + 4);
        ctx.stroke();
        ctx.fillText(String(tick), px(tick), py(0) + 17);
      }
      ctx.restore();

      // Shaded band mu - sigma to mu + sigma.
      const steps = 240;
      const lo = mu - sigma;
      const hi = mu + sigma;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(px(Math.max(lo, X_MIN)), py(0));
      for (let i = 0; i <= steps; i += 1) {
        const x = lo + ((hi - lo) * i) / steps;
        if (x < X_MIN || x > X_MAX) continue;
        ctx.lineTo(px(x), py(normalPdf(x, mu, sigma)));
      }
      ctx.lineTo(px(Math.min(hi, X_MAX)), py(0));
      ctx.closePath();
      ctx.fillStyle = 'rgba(47, 102, 144, 0.18)';
      ctx.fill();
      ctx.restore();

      // Density curve.
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= 360; i += 1) {
        const x = X_MIN + ((X_MAX - X_MIN) * i) / 360;
        const y = normalPdf(x, mu, sigma);
        if (i === 0) ctx.moveTo(px(x), py(y));
        else ctx.lineTo(px(x), py(y));
      }
      ctx.strokeStyle = COLORS.blue;
      ctx.lineWidth = 2.6;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();

      // Mean line.
      ctx.save();
      ctx.strokeStyle = 'rgba(28, 39, 50, 0.42)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(px(mu), py(0));
      ctx.lineTo(px(mu), py(normalPdf(mu, mu, sigma)));
      ctx.stroke();
      ctx.restore();

      // Sample dots near the baseline.
      samples.forEach((value, index) => {
        if (value < X_MIN || value > X_MAX) return;
        const level = index % 3;
        const dotY = py(0) - 6 - level * 5;
        drawDot(ctx, px(value), dotY, 3, COLORS.amber, 0.85);
      });
    }

    function update() {
      mu = clamp(parseFloat(muSlider.value) || 0, -2, 2);
      sigma = clamp(parseFloat(sigmaSlider.value) || 1, 0.4, 2);
      refreshSamples();

      const variance = sigma * sigma;
      const peak = 1 / (sigma * Math.sqrt(TAU));
      const lo = mu - sigma;
      const hi = mu + sigma;
      const insideCount = samples.reduce((total, value) => total + (value >= lo && value <= hi ? 1 : 0), 0);

      muValue.textContent = `μ = ${mu.toFixed(1)}`;
      sigmaValue.textContent = `σ = ${sigma.toFixed(2)}`;
      varianceEl.textContent = variance.toFixed(2);
      peakEl.textContent = peak.toFixed(3);
      bandEl.textContent = `${lo.toFixed(2)} to ${hi.toFixed(2)}`;
      if (samples.length === 0) {
        insideEl.textContent = 'none yet';
      } else {
        const percent = Math.round((insideCount / samples.length) * 100);
        insideEl.textContent = `${insideCount} of ${samples.length} (${percent}%)`;
      }
      summaryEl.textContent = `For N(${mu.toFixed(1)}, ${sigma.toFixed(2)}²), the peak density is ${peak.toFixed(3)} and the band μ ± σ runs from ${lo.toFixed(2)} to ${hi.toFixed(2)}. About 68.3% of draws land inside it.`;

      if (sigma < 0.7) {
        noteEl.textContent = `Small σ gives a narrow, tall bell. The peak is ${peak.toFixed(3)}, because the same area 1 is squeezed into a thin strip.`;
      } else if (sigma > 1.5) {
        noteEl.textContent = `Large σ gives a wide, low bell. The peak is ${peak.toFixed(3)}, because the same area 1 is spread over a broad interval.`;
      } else if (samples.length > 0) {
        noteEl.textContent = 'The dots are 20 draws from this Gaussian. With only 20 samples, the fraction inside μ ± σ jumps around the theoretical 68.3%.';
      } else {
        noteEl.textContent = 'The total area under the curve is always 1. Doubling σ halves the peak height and spreads the same probability over twice the width.';
      }
      draw();
    }

    drawButton.addEventListener('click', () => {
      seed = nextSeed(seed);
      const rng = makeRng(seed);
      standardDraws = Array.from({ length: 20 }, () => rng.normal());
      refreshSamples();
      update();
    });

    resetButton.addEventListener('click', () => {
      muSlider.value = '0';
      sigmaSlider.value = '1';
      seed = INITIAL_SEED;
      standardDraws = [];
      samples = [];
      update();
    });

    muSlider.addEventListener('input', update);
    sigmaSlider.addEventListener('input', update);
    observeResize(canvas, draw);
    update();
  }

  // ============================================================
  // Primer lab: Gradient descent walker
  // ============================================================

  function initGradientLab() {
    const canvas = document.getElementById('grad-canvas');
    if (!canvas) return;
    const startSlider = document.getElementById('grad-x0');
    const lrSlider = document.getElementById('grad-lr');
    const startValue = document.getElementById('grad-x0-value');
    const lrValue = document.getElementById('grad-lr-value');
    const stepButton = document.getElementById('grad-step');
    const resetButton = document.getElementById('grad-reset');
    const countEl = document.getElementById('grad-count');
    const xEl = document.getElementById('grad-x');
    const fEl = document.getElementById('grad-f');
    const slopeEl = document.getElementById('grad-slope');
    const eqEl = document.getElementById('grad-eq');
    const noteEl = document.getElementById('grad-note');
    const summaryEl = document.getElementById('grad-summary');

    const X_MIN = -2.7;
    const X_MAX = 2.7;
    const Y_MAX = 5.4;
    const DEFAULT_START = 1.8;
    const DEFAULT_LR = 0.1;
    const MAX_STEPS = 100;

    let startX = DEFAULT_START;
    let lr = DEFAULT_LR;
    let x = startX;
    let trail = [x];
    let steps = 0;
    let diverged = false;

    function fn(v) {
      return 0.25 * Math.pow(v, 4) - 0.5 * v * v + 0.2 * v + 1;
    }

    function grad(v) {
      return Math.pow(v, 3) - v + 0.2;
    }

    function resetRun(nextStart, nextLr) {
      startX = clamp(nextStart, -2.2, 2.2);
      lr = clamp(nextLr, 0.01, 0.9);
      x = startX;
      trail = [x];
      steps = 0;
      diverged = false;
      update();
    }

    function draw() {
      const fitted = fitCanvas(canvas);
      if (!fitted) return;
      const { ctx, width, height } = fitted;
      const left = 34;
      const right = 16;
      const top = 16;
      const bottom = 32;
      const plotW = width - left - right;
      const plotH = height - top - bottom;
      const px = (v) => left + ((v - X_MIN) / (X_MAX - X_MIN)) * plotW;
      const py = (v) => top + (1 - v / Y_MAX) * plotH;

      // Frame, grid, and tick labels.
      ctx.save();
      ctx.strokeStyle = 'rgba(88, 100, 114, 0.16)';
      ctx.lineWidth = 1;
      for (let tick = 1; tick <= 5; tick += 1) {
        ctx.beginPath();
        ctx.moveTo(px(X_MIN), py(tick));
        ctx.lineTo(px(X_MAX), py(tick));
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(88, 100, 114, 0.38)';
      ctx.beginPath();
      ctx.moveTo(px(X_MIN), py(0));
      ctx.lineTo(px(X_MAX), py(0));
      ctx.moveTo(px(0), py(0));
      ctx.lineTo(px(0), py(Y_MAX));
      ctx.stroke();
      ctx.fillStyle = COLORS.muted;
      ctx.font = '11px "SFMono-Regular", Menlo, Consolas, monospace';
      ctx.textAlign = 'center';
      for (let tick = -2; tick <= 2; tick += 1) {
        ctx.fillText(String(tick), px(tick), py(0) + 16);
      }
      ctx.textAlign = 'right';
      for (let tick = 1; tick <= 5; tick += 1) {
        ctx.fillText(String(tick), px(X_MIN) - 5, py(tick) + 4);
      }
      ctx.restore();

      // Function curve and clipped overlays.
      ctx.save();
      ctx.beginPath();
      ctx.rect(left, top, plotW, plotH);
      ctx.clip();

      ctx.beginPath();
      for (let i = 0; i <= 300; i += 1) {
        const v = X_MIN + ((X_MAX - X_MIN) * i) / 300;
        if (i === 0) ctx.moveTo(px(v), py(fn(v)));
        else ctx.lineTo(px(v), py(fn(v)));
      }
      ctx.strokeStyle = COLORS.blue;
      ctx.lineWidth = 2.6;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Trail of visited points.
      trail.forEach((point, index) => {
        if (!Number.isFinite(point) || point < X_MIN || point > X_MAX) return;
        drawDot(ctx, px(point), py(fn(point)), index === trail.length - 1 ? 3.6 : 2.7, COLORS.amber, index === trail.length - 1 ? 0.95 : 0.7);
      });

      // Tangent at the current point.
      if (!diverged && Number.isFinite(x) && x >= X_MIN && x <= X_MAX) {
        const slope = grad(x);
        const halfWidth = 0.65;
        ctx.save();
        ctx.strokeStyle = 'rgba(88, 100, 114, 0.62)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px(x - halfWidth), py(fn(x) - halfWidth * slope));
        ctx.lineTo(px(x + halfWidth), py(fn(x) + halfWidth * slope));
        ctx.stroke();
        ctx.restore();

        const cx = px(x);
        const cy = py(fn(x));
        const radius = 7;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radius + 3, 0, TAU);
        ctx.fillStyle = COLORS.surface;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, TAU);
        ctx.fillStyle = COLORS.greenBright;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#1f5c47';
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    }

    function update() {
      startValue.textContent = startX.toFixed(2);
      lrValue.textContent = lr.toFixed(2);
      countEl.textContent = String(steps);
      xEl.textContent = Number.isFinite(x) ? fmt(x, 3) : 'not finite';
      fEl.textContent = Number.isFinite(fn(x)) ? fmt(fn(x), 3) : 'not finite';
      slopeEl.textContent = Number.isFinite(grad(x)) ? fmt(grad(x), 3) : 'not finite';

      if (diverged) {
        eqEl.textContent = `x left the plotted range at step ${steps}`;
        noteEl.textContent = `Diverged: x reached ${fmt(x, 2)}, outside the range [${X_MIN}, ${X_MAX}]. The learning rate η = ${lr.toFixed(2)} made the step too large. Reset and lower η.`;
        summaryEl.textContent = `The run diverged at step ${steps}: x jumped to ${fmt(x, 2)}, outside the plotted window. Smaller learning rates keep the walker inside the landscape.`;
      } else {
        const g = grad(x);
        const nextX = x - lr * g;
        eqEl.textContent = `next x = ${fmt(x, 3)} - ${lr.toFixed(2)} * (${fmt(g, 3)}) = ${fmt(nextX, 3)}`;
        if (Math.abs(g) < 0.005) {
          noteEl.textContent = `The slope is close to zero, so x is near a valley at x = ${fmt(x, 3)}. Pressing Step again makes only a tiny move. Reset to try another start or learning rate.`;
        } else if (g > 0) {
          noteEl.textContent = 'The slope is positive, so the update subtracts a positive number and moves left, downhill (toward smaller x).';
        } else {
          noteEl.textContent = 'The slope is negative, so subtracting a negative number moves right, downhill (toward larger x).';
        }
        summaryEl.textContent = `At step ${steps}, x = ${fmt(x, 3)}, f(x) = ${fmt(fn(x), 3)}, and the slope f′(x) = ${fmt(g, 3)}. The next step will be ${fmt(nextX, 3)}.`;
      }
      draw();
    }

    startSlider.addEventListener('input', () => {
      resetRun(parseFloat(startSlider.value) || 0, parseFloat(lrSlider.value) || 0.1);
    });
    lrSlider.addEventListener('input', () => {
      resetRun(parseFloat(startSlider.value) || 0, parseFloat(lrSlider.value) || 0.1);
    });

    stepButton.addEventListener('click', () => {
      if (diverged || steps >= MAX_STEPS) return;
      const g = grad(x);
      const nextX = x - lr * g;
      steps += 1;
      x = nextX;
      trail.push(x);
      if (!Number.isFinite(x) || Math.abs(x) > X_MAX) {
        diverged = true;
      }
      update();
    });

    resetButton.addEventListener('click', () => {
      startSlider.value = String(DEFAULT_START);
      lrSlider.value = String(DEFAULT_LR);
      resetRun(DEFAULT_START, DEFAULT_LR);
    });

    observeResize(canvas, draw);
    resetRun(DEFAULT_START, DEFAULT_LR);
  }

  // ============================================================
  // Lab 1: Autoencoder
  // ============================================================

  function initAutoencoderLab() {
    const canvas = document.getElementById('ae-canvas');
    if (!canvas) return;
    const slider = document.getElementById('ae-slider');
    const zValue = document.getElementById('ae-z-value');
    const marker = document.getElementById('ae-marker');
    const strip = document.getElementById('ae-strip');
    const sampleButton = document.getElementById('ae-sample');
    const resetButton = document.getElementById('ae-reset');
    const pointEl = document.getElementById('ae-point');
    const statusEl = document.getElementById('ae-status');
    const outsideEl = document.getElementById('ae-outside');
    const noteEl = document.getElementById('ae-note');
    const summaryEl = document.getElementById('ae-summary');

    const RANGE = 2.2;
    const Z_MIN = -1.4;
    const Z_MAX = 1.4;
    const SEED = 31;
    const TANGENT = 0.85 * 1.8 * Math.PI * Math.cos(1.8 * Math.PI);

    let rng = makeRng(SEED);
    let z = 0;
    let samples = [];

    function curveX(s) {
      return 1.55 * s;
    }

    function curveY(s) {
      return 0.85 * Math.sin(1.8 * Math.PI * s);
    }

    function decode(s) {
      if (s > 1) {
        const d = s - 1;
        return [1.55 + 1.55 * d, curveY(1) + TANGENT * d];
      }
      if (s < -1) {
        const d = s + 1;
        return [-1.55 + 1.55 * d, curveY(-1) + TANGENT * d];
      }
      return [curveX(s), curveY(s)];
    }

    function drawCurve(ctx, plot, a, b, steps) {
      ctx.beginPath();
      for (let i = 0; i <= steps; i += 1) {
        const s = a + ((b - a) * i) / steps;
        const point = decode(s);
        const px = plot.px(point[0]);
        const py = plot.py(point[1]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    function draw() {
      const fitted = fitCanvas(canvas);
      if (!fitted) return;
      const { ctx, width, height } = fitted;
      const plot = makePlot(width, height, RANGE);
      const inside = Math.abs(z) <= 1 + 1e-9;
      drawAxes(ctx, plot);

      // Untrained extensions.
      ctx.save();
      ctx.strokeStyle = '#b9ad9a';
      ctx.lineWidth = 2.3;
      ctx.setLineDash([6, 5]);
      drawCurve(ctx, plot, Z_MIN, -1, 30);
      drawCurve(ctx, plot, 1, Z_MAX, 30);
      ctx.restore();

      // Trained curve.
      ctx.save();
      ctx.strokeStyle = COLORS.blue;
      ctx.lineWidth = Math.max(3.5, plot.unit(0.085));
      ctx.lineCap = 'round';
      drawCurve(ctx, plot, -1, 1, 130);
      ctx.restore();

      // Data points along the trained curve.
      const dataRadius = Math.max(2.3, plot.unit(0.036));
      ctx.save();
      for (let i = 0; i < 21; i += 1) {
        const s = -0.95 + (1.9 * i) / 20;
        const point = decode(s);
        drawDot(ctx, plot.px(point[0]), plot.py(point[1]), dataRadius, COLORS.blueDark, 0.92);
      }
      ctx.restore();

      // Endpoints of the trained band.
      ctx.save();
      ctx.strokeStyle = COLORS.blue;
      ctx.lineWidth = 1.6;
      ctx.fillStyle = COLORS.surface;
      [-1, 1].forEach((s) => {
        const point = decode(s);
        ctx.beginPath();
        ctx.arc(plot.px(point[0]), plot.py(point[1]), Math.max(4, plot.unit(0.055)), 0, TAU);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();

      // Current decoded point.
      const decoded = decode(z);
      const px = plot.px(decoded[0]);
      const py = plot.py(decoded[1]);
      const radius = Math.max(7, plot.unit(0.125));
      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, radius + 3, 0, TAU);
      ctx.fillStyle = COLORS.surface;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, TAU);
      ctx.fillStyle = inside ? COLORS.greenBright : COLORS.amber;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = inside ? '#1f5c47' : '#8a430a';
      ctx.stroke();
      if (!inside) {
        ctx.strokeStyle = '#fffdf8';
        ctx.lineWidth = 2.2;
        const arm = radius * 0.42;
        ctx.beginPath();
        ctx.moveTo(px - arm, py);
        ctx.lineTo(px + arm, py);
        ctx.moveTo(px, py - arm);
        ctx.lineTo(px, py + arm);
        ctx.stroke();
      }
      ctx.restore();
    }

    function update() {
      const inside = Math.abs(z) <= 1 + 1e-9;
      const decoded = decode(z);
      const outsideCount = samples.reduce((total, sample) => total + (sample.out ? 1 : 0), 0);

      slider.value = String(z);
      zValue.textContent = `z = ${fmt(z)}`;
      pointEl.textContent = `(${fmt(decoded[0])}, ${fmt(decoded[1])})`;
      statusEl.textContent = inside ? 'inside trained band' : 'outside: extrapolating';
      outsideEl.textContent = `${outsideCount} of ${samples.length}`;
      marker.style.left = `${((z - Z_MIN) / (Z_MAX - Z_MIN)) * 100}%`;
      marker.classList.toggle('out', !inside);

      strip.querySelectorAll('.latent-sample').forEach((node) => node.remove());
      samples.forEach((sample) => {
        const dot = document.createElement('span');
        dot.className = 'latent-sample' + (sample.out ? ' out' : '');
        dot.style.left = `${((sample.z - Z_MIN) / (Z_MAX - Z_MIN)) * 100}%`;
        strip.appendChild(dot);
      });

      if (inside) {
        noteEl.textContent = 'Inside the trained band, decoding z returns a point on the blue curve. Every z in this range is backed by training data.';
        summaryEl.textContent = `The decoded point at z = ${fmt(z)} sits on the trained curve. Press "Sample z" several times to see where random codes land.`;
      } else {
        noteEl.textContent = 'This z lies in a latent hole. The decoder was never trained here, so it extends the curve along its last tangent. A real autoencoder can produce nonsense in such gaps.';
        summaryEl.textContent = `The decoded point at z = ${fmt(z)} lies outside the trained band. The decoder is extrapolating beyond the part of latent space it saw in training.`;
      }
      draw();
    }

    slider.addEventListener('input', () => {
      z = clamp(parseFloat(slider.value) || 0, Z_MIN, Z_MAX);
      update();
    });

    sampleButton.addEventListener('click', () => {
      const raw = rng.normal();
      const stored = clamp(raw, Z_MIN, Z_MAX);
      samples.push({ z: stored, out: Math.abs(raw) > 1 });
      if (samples.length > 16) samples.shift();
      z = stored;
      update();
    });

    resetButton.addEventListener('click', () => {
      rng = makeRng(SEED);
      z = 0;
      samples = [];
      update();
    });

    observeResize(canvas, draw);
    update();
  }

  // ============================================================
  // Lab 2: Diffusion playground
  // ============================================================

  function initDiffusionLab() {
    const canvas = document.getElementById('lab-canvas');
    if (!canvas) return;

    const modeForwardButton = document.getElementById('lab-mode-forward');
    const modeReverseButton = document.getElementById('lab-mode-reverse');
    const forwardControls = document.getElementById('lab-forward-controls');
    const reverseControls = document.getElementById('lab-reverse-controls');
    const slider = document.getElementById('lab-slider');
    const sliderValue = document.getElementById('lab-slider-value');
    const newNoiseButton = document.getElementById('lab-new-noise');
    const stepButton = document.getElementById('lab-step');
    const playButton = document.getElementById('lab-play');
    const resetButton = document.getElementById('lab-reset');
    const newStartButton = document.getElementById('lab-new-start');
    const overlayCheckbox = document.getElementById('lab-overlay');
    const speedButtons = Array.from(reverseControls.querySelectorAll('[data-speed]'));
    const speedValue = document.getElementById('lab-speed-value');
    const r1Label = document.getElementById('lab-r1-label');
    const r1Value = document.getElementById('lab-r1-value');
    const r2Label = document.getElementById('lab-r2-label');
    const r2Value = document.getElementById('lab-r2-value');
    const r3Label = document.getElementById('lab-r3-label');
    const r3Value = document.getElementById('lab-r3-value');
    const formulaEl = document.getElementById('lab-formula');
    const legendForward = document.getElementById('lab-legend-forward');
    const legendReverse = document.getElementById('lab-legend-reverse');
    const tryForward = document.getElementById('lab-try-forward');
    const tryReverse = document.getElementById('lab-try-reverse');
    const summaryEl = document.getElementById('lab-summary');

    const N_PARTICLES = 360;
    const densityCache = new Map();

    // Tiny MLP from ring_model.js.
    const modelData = window.RING_MODEL;
    if (!modelData || !modelData.state) {
      summaryEl.textContent = 'The local model file ring_model.js did not load, so the diffusion lab cannot run. The lesson text still explains every step.';
      return;
    }
    const STATE = modelData.state;
    const META = modelData.meta;
    const T_DIM = META.tdim;
    const HALF = T_DIM / 2;
    const FREQS = Array.from({ length: HALF }, (_, j) => {
      const lo = Math.log(1);
      const hi = Math.log(400);
      return Math.exp(lo + ((hi - lo) * j) / (HALF - 1));
    });

    function dense(input, weight, bias, activate) {
      const rows = weight.length;
      const cols = input.length;
      const out = new Float64Array(rows);
      for (let r = 0; r < rows; r += 1) {
        let sum = bias[r];
        const row = weight[r];
        for (let c = 0; c < cols; c += 1) sum += row[c] * input[c];
        out[r] = activate ? sum / (1 + Math.exp(-sum)) : sum;
      }
      return out;
    }

    function ringEps(x, y, tIdx) {
      const t = tIdx / META.T;
      const input = new Float64Array(2 + T_DIM);
      input[0] = x;
      input[1] = y;
      for (let j = 0; j < HALF; j += 1) {
        const angle = t * FREQS[j] * TAU;
        input[2 + j] = Math.sin(angle);
        input[2 + HALF + j] = Math.cos(angle);
      }
      let h = dense(input, STATE['net.0.weight'], STATE['net.0.bias'], true);
      h = dense(h, STATE['net.2.weight'], STATE['net.2.bias'], true);
      h = dense(h, STATE['net.4.weight'], STATE['net.4.bias'], true);
      return dense(h, STATE['net.6.weight'], STATE['net.6.bias'], false);
    }

    function densityLayer(stage) {
      if (densityCache.has(stage)) return densityCache.get(stage);
      const ab = TOY.abAt(stage);
      const s = Math.sqrt(ab);
      const variance = 1 - ab + ab * DATA_STD * DATA_STD;
      const grid = 132;
      const off = document.createElement('canvas');
      off.width = grid;
      off.height = grid;
      const offCtx = off.getContext('2d');
      const image = offCtx.createImageData(grid, grid);
      const values = new Float32Array(grid * grid);
      let maxValue = 0;

      for (let j = 0; j < grid; j += 1) {
        const wy = LAB_RANGE - (2 * LAB_RANGE * (j + 0.5)) / grid;
        for (let i = 0; i < grid; i += 1) {
          const wx = -LAB_RANGE + (2 * LAB_RANGE * (i + 0.5)) / grid;
          let density = 0;
          for (let k = 0; k < K; k += 1) {
            const dx = wx - s * TOY.centers[k][0];
            const dy = wy - s * TOY.centers[k][1];
            density += Math.exp(-(dx * dx + dy * dy) / (2 * variance));
          }
          values[j * grid + i] = density;
          if (density > maxValue) maxValue = density;
        }
      }

      for (let p = 0; p < grid * grid; p += 1) {
        const idx = p * 4;
        const normalized = values[p] / maxValue;
        image.data[idx] = 47;
        image.data[idx + 1] = 102;
        image.data[idx + 2] = 144;
        image.data[idx + 3] = Math.round(76 * Math.pow(normalized, 0.82));
      }
      offCtx.putImageData(image, 0, 0);
      densityCache.set(stage, off);
      return off;
    }

    const lab = {
      mode: 'forward',
      overlay: false,
      forward: { seed: 2024, rng: makeRng(2024), x0: [], eps: [], t: 0 },
      reverse: { seed: 1009, rng: makeRng(1009), t: T, calls: 0, particles: [], speed: 2 },
      play: { running: false, raf: 0, last: 0, acc: 0 }
    };

    function initForward(seed) {
      const fwd = lab.forward;
      fwd.seed = seed;
      fwd.rng = makeRng(seed);
      fwd.x0 = [];
      fwd.eps = [];
      for (let i = 0; i < N_PARTICLES; i += 1) {
        const center = TOY.centers[i % K];
        fwd.x0.push({
          x: center[0] + DATA_STD * fwd.rng.normal(),
          y: center[1] + DATA_STD * fwd.rng.normal()
        });
        fwd.eps.push({ x: fwd.rng.normal(), y: fwd.rng.normal() });
      }
    }

    function initReverse(seed) {
      stopPlay();
      const rev = lab.reverse;
      rev.seed = seed;
      rev.rng = makeRng(seed);
      rev.t = T;
      rev.calls = 0;
      rev.particles = [];
      for (let i = 0; i < N_PARTICLES; i += 1) {
        rev.particles.push({
          x: rev.rng.normal(),
          y: rev.rng.normal(),
          gx: null,
          gy: null
        });
      }
      lab.overlay = false;
      overlayCheckbox.checked = false;
    }

    function reverseStep() {
      const rev = lab.reverse;
      if (rev.t <= 0) return;
      const tIdx = rev.t - 1;
      const ab = TOY.alphaBars[tIdx];
      const abPrev = tIdx === 0 ? 1 : TOY.alphaBars[tIdx - 1];
      const beta = TOY.betas[tIdx];
      const alpha = TOY.alphas[tIdx];
      const sqrtAb = Math.sqrt(ab);
      const sqrtOneMinus = Math.sqrt(1 - ab);
      const cEps = beta / sqrtOneMinus;
      const invSqrtAlpha = 1 / Math.sqrt(alpha);
      const sigma = Math.sqrt((beta * (1 - abPrev)) / (1 - ab));

      for (let i = 0; i < rev.particles.length; i += 1) {
        const p = rev.particles[i];
        const epsHat = ringEps(p.x, p.y, tIdx);
        p.gx = (p.x - sqrtOneMinus * epsHat[0]) / sqrtAb;
        p.gy = (p.y - sqrtOneMinus * epsHat[1]) / sqrtAb;
        let nx = invSqrtAlpha * (p.x - cEps * epsHat[0]);
        let ny = invSqrtAlpha * (p.y - cEps * epsHat[1]);
        if (tIdx > 0) {
          nx += sigma * rev.rng.normal();
          ny += sigma * rev.rng.normal();
        }
        p.x = nx;
        p.y = ny;
      }
      rev.t = tIdx;
      rev.calls += 1;
    }

    function stopPlay() {
      lab.play.running = false;
      if (lab.play.raf) cancelAnimationFrame(lab.play.raf);
      lab.play.raf = 0;
      lab.play.last = 0;
      lab.play.acc = 0;
    }

    function playTick(timestamp) {
      if (!lab.play.running) return;
      const rev = lab.reverse;
      if (!lab.play.last) lab.play.last = timestamp;
      lab.play.acc += Math.min(100, timestamp - lab.play.last);
      lab.play.last = timestamp;
      const interval = 70 / rev.speed;
      let ran = 0;
      while (lab.play.acc >= interval && ran < 6 && rev.t > 0) {
        reverseStep();
        lab.play.acc -= interval;
        ran += 1;
      }
      draw();
      updateUI();
      if (lab.play.running && rev.t > 0) {
        lab.play.raf = requestAnimationFrame(playTick);
      } else {
        stopPlay();
        updateUI();
      }
    }

    function startPlay() {
      const rev = lab.reverse;
      if (lab.play.running || rev.t <= 0) return;
      lab.play.running = true;
      lab.play.last = 0;
      lab.play.acc = 0;
      updateUI();
      lab.play.raf = requestAnimationFrame(playTick);
    }

    function draw() {
      const fitted = fitCanvas(canvas);
      if (!fitted) return;
      const { ctx, width, height } = fitted;
      const plot = makePlot(width, height, LAB_RANGE);
      const stage = lab.mode === 'forward' ? lab.forward.t : lab.reverse.t;
      const layer = densityLayer(stage);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(layer, plot.x, plot.y, plot.size, plot.size);
      drawAxes(ctx, plot);

      ctx.save();
      clipPlot(ctx, plot);

      if (lab.mode === 'forward') {
        const fwd = lab.forward;
        const ab = TOY.abAt(fwd.t);
        const signal = Math.sqrt(ab);
        const noise = Math.sqrt(1 - ab);
        const radius = Math.max(2.1, plot.unit(0.045));
        for (let i = 0; i < fwd.x0.length; i += 1) {
          const px = plot.px(signal * fwd.x0[i].x + noise * fwd.eps[i].x);
          const py = plot.py(signal * fwd.x0[i].y + noise * fwd.eps[i].y);
          drawDot(ctx, px, py, radius, COLORS.blue, 0.76);
        }
      } else {
        const rev = lab.reverse;
        if (lab.overlay && rev.calls > 0) {
          ctx.lineWidth = 1.1;
          ctx.strokeStyle = COLORS.amber;
          ctx.globalAlpha = 0.22;
          ctx.beginPath();
          for (let i = 0; i < rev.particles.length; i += 1) {
            const p = rev.particles[i];
            if (p.gx === null) continue;
            ctx.moveTo(plot.px(p.x), plot.py(p.y));
            ctx.lineTo(plot.px(p.gx), plot.py(p.gy));
          }
          ctx.stroke();

          ctx.lineWidth = 1.5;
          ctx.globalAlpha = 0.55;
          for (let i = 0; i < rev.particles.length; i += 1) {
            const p = rev.particles[i];
            if (p.gx === null) continue;
            ctx.beginPath();
            ctx.arc(plot.px(p.gx), plot.py(p.gy), Math.max(2.6, plot.unit(0.055)), 0, TAU);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }

        const radius = Math.max(2.1, plot.unit(0.047));
        for (let i = 0; i < rev.particles.length; i += 1) {
          const p = rev.particles[i];
          drawDot(ctx, plot.px(p.x), plot.py(p.y), radius, COLORS.greenBright, 0.84);
        }
      }

      ctx.restore();
    }

    function updateUI() {
      const isForward = lab.mode === 'forward';
      modeForwardButton.setAttribute('aria-pressed', String(isForward));
      modeReverseButton.setAttribute('aria-pressed', String(!isForward));
      forwardControls.hidden = !isForward;
      reverseControls.hidden = isForward;
      legendForward.hidden = !isForward;
      legendReverse.hidden = isForward;
      tryForward.hidden = !isForward;
      tryReverse.hidden = isForward;

      if (isForward) {
        const fwd = lab.forward;
        const ab = TOY.abAt(fwd.t);
        const signal = Math.sqrt(ab);
        const noise = Math.sqrt(1 - ab);
        slider.value = String(fwd.t);
        sliderValue.textContent = `t = ${fwd.t} / ${T}`;
        r1Label.textContent = 'Noise step t';
        r1Value.textContent = `${fwd.t} / ${T}`;
        r2Label.textContent = 'Signal weight √(ᾱ_t)';
        r2Value.textContent = signal.toFixed(3);
        r3Label.textContent = 'Noise weight √(1 − ᾱ_t)';
        r3Value.textContent = noise.toFixed(3);
        formulaEl.textContent = `x[t] = ${signal.toFixed(3)} * x[0] + ${noise.toFixed(3)} * eps`;
        if (fwd.t === 0) {
          summaryEl.textContent = 'At t = 0 every dot is clean data. Move the noise slider to mix in noise, or switch to Reverse to generate from pure noise.';
        } else if (fwd.t === T) {
          summaryEl.textContent = 'At t = 120 the signal weight is near zero. The dots form a diffuse cloud that nearly matches a standard Gaussian, with a faint trace of the ring.';
        } else {
          summaryEl.textContent = `At t = ${fwd.t}, each dot is ${Math.round(signal * 100)}% original signal and ${Math.round(noise * 100)}% Gaussian noise by weight. The blue field shows the exact density of noised data at this step.`;
        }
      } else {
        const rev = lab.reverse;
        r1Label.textContent = 'Denoising step t';
        r1Value.textContent = `${rev.t} / ${T}`;
        r2Label.textContent = 'Network calls';
        r2Value.textContent = `${rev.calls} / ${T}`;
        if (rev.t > 0) {
          const tIdx = rev.t - 1;
          const ab = TOY.alphaBars[tIdx];
          const abPrev = tIdx === 0 ? 1 : TOY.alphaBars[tIdx - 1];
          const beta = TOY.betas[tIdx];
          const alpha = TOY.alphas[tIdx];
          const inv = 1 / Math.sqrt(alpha);
          const cEps = beta / Math.sqrt(1 - ab);
          const sigma = Math.sqrt((beta * (1 - abPrev)) / (1 - ab));
          r3Label.textContent = 'Step multiplier 1/√α_t';
          r3Value.textContent = inv.toFixed(3);
          formulaEl.textContent = `x[t-1] = ${inv.toFixed(3)} * (x[t] - ${cEps.toFixed(3)} * eps_hat)\n        + ${sigma.toFixed(3)} * z`;
          if (rev.calls === 0) {
            summaryEl.textContent = 'Pure noise at t = 120. Press Step once to apply the trained denoiser, or press Play to run the whole reverse chain.';
          } else {
            summaryEl.textContent = `${rev.calls} reverse ${rev.calls === 1 ? 'step has' : 'steps have'} run. The next step uses t = ${rev.t}; ${rev.t} steps remain until clean data.`;
          }
        } else {
          r3Label.textContent = 'Status';
          r3Value.textContent = 'clean samples';
          formulaEl.textContent = 'x[0]  (generated samples)';
          summaryEl.textContent = `Finished after ${rev.calls} network calls. The model started from pure noise and produced these samples. Compare the green dots with the blue density islands.`;
        }

        stepButton.disabled = rev.t === 0 || lab.play.running;
        newStartButton.disabled = lab.play.running;
        newNoiseButton.disabled = lab.play.running;
        if (rev.t === 0) {
          playButton.textContent = 'Finished';
          playButton.disabled = true;
        } else if (lab.play.running) {
          playButton.textContent = 'Pause';
          playButton.disabled = false;
        } else {
          playButton.textContent = 'Play';
          playButton.disabled = false;
        }
        speedButtons.forEach((button) => {
          button.setAttribute('aria-pressed', String(Number(button.dataset.speed) === rev.speed));
        });
        speedValue.textContent = `${rev.speed}×`;
      }
    }

    function render() {
      draw();
      updateUI();
    }

    function setMode(mode) {
      if (lab.mode === mode) return;
      stopPlay();
      lab.mode = mode;
      lab.overlay = overlayCheckbox.checked;
      render();
    }

    modeForwardButton.addEventListener('click', () => setMode('forward'));
    modeReverseButton.addEventListener('click', () => setMode('reverse'));

    slider.addEventListener('input', () => {
      const fwd = lab.forward;
      fwd.t = clamp(Math.round(parseFloat(slider.value) || 0), 0, T);
      render();
    });

    newNoiseButton.addEventListener('click', () => {
      const fwd = lab.forward;
      initForward(nextSeed(fwd.seed));
      render();
    });

    stepButton.addEventListener('click', () => {
      if (lab.play.running) return;
      reverseStep();
      render();
    });

    playButton.addEventListener('click', () => {
      const rev = lab.reverse;
      if (lab.play.running) {
        stopPlay();
        updateUI();
      } else if (rev.t > 0) {
        startPlay();
      }
    });

    resetButton.addEventListener('click', () => {
      initReverse(1009);
      render();
    });

    newStartButton.addEventListener('click', () => {
      initReverse(nextSeed(lab.reverse.seed));
      render();
    });

    overlayCheckbox.addEventListener('change', () => {
      lab.overlay = overlayCheckbox.checked;
      draw();
    });

    speedButtons.forEach((button) => {
      button.addEventListener('click', () => {
        lab.reverse.speed = Number(button.dataset.speed) || 2;
        updateUI();
      });
    });

    initForward(2024);
    initReverse(1009);
    observeResize(canvas, draw);
    render();
  }

  // ============================================================
  // Pipeline explorer
  // ============================================================

  function initPipelineExplorer() {
    const list = document.getElementById('pipeline-list');
    const detail = document.getElementById('pipeline-detail');
    if (!list || !detail) return;
    const modeTrain = document.getElementById('pipe-mode-train');
    const modeGenerate = document.getElementById('pipe-mode-generate');

    const PIPELINE = {
      train: [
        {
          short: 'Compress',
          title: 'Freeze an autoencoder',
          shape: 'x: (3, 512, 512) → z₀: (4, 64, 64)',
          body: [
            'The autoencoder has already been trained to rebuild images. During diffusion training it stays frozen. Each training image is encoded once into a latent z₀.',
            'The diffusion model never sees the RGB pixels directly. It sees a 64 by 64 grid of 4 dimensional latent vectors.'
          ],
          key: '16,384 latent numbers replace 786,432 pixel values. That is 48 times fewer numbers per example.'
        },
        {
          short: 'Add noise',
          title: 'Mix the latent with noise',
          shape: 't ~ Uniform{1, …, T},  ε: (4, 64, 64) → z_t: (4, 64, 64)',
          body: [
            'Pick a random step t and draw Gaussian noise ε with the same shape as z₀. Build z_t = √ᾱ_t z₀ + √(1 − ᾱ_t) ε.',
            'This is the closed form from Section 04, applied to latents. No loop over forward steps is needed.'
          ],
          key: 'The model sees many noise levels for every training image across different training steps.'
        },
        {
          short: 'Read prompt',
          title: 'Turn the caption into vectors',
          shape: 'tokens: 77 → c: (77, 768)   [Stable Diffusion 1.x example]',
          body: [
            'The caption is tokenized and passed through a text encoder such as CLIP. The result is a sequence of vectors c that describes the prompt.',
            'During training the caption is sometimes replaced by an empty prompt. The same denoiser then learns both a conditional and an unconditional prediction, which classifier-free guidance will later combine.'
          ],
          key: 'The text encoder is trained separately and usually stays frozen during diffusion training.'
        },
        {
          short: 'Predict',
          title: 'The denoiser makes a guess',
          shape: 'z_t: (4, 64, 64), t, c → ε̂ or v̂: (4, 64, 64)',
          body: [
            'A U-Net or Transformer denoiser receives the noisy latent z_t, the step t, and prompt vectors c. It outputs a prediction with the same shape as z_t.',
            'In a DDPM-style model the prediction is the noise ε. In a rectified flow model it is the velocity v = ε − z₀. The architecture does not change the output shape, only what the target means.'
          ],
          key: 'One forward pass predicts one quantity per latent coordinate. It does not produce an image.'
        },
        {
          short: 'Update',
          title: 'Compare with the target and backpropagate',
          shape: 'loss = mean((target − prediction)²)',
          body: [
            'Compare the prediction with the known target: the noise that was added, or the velocity of the chosen path. Backpropagate the squared error.',
            'Only the denoiser weights change. The autoencoder and text encoder are frozen. After training, the denoiser can be paired with any sampler that follows the same objective.'
          ],
          key: 'Training is supervised regression on a target the pipeline creates for free.'
        }
      ],
      generate: [
        {
          short: 'Read prompt',
          title: 'Encode the prompt once',
          shape: 'prompt → tokens: 77 → c: (77, 768),  c_null',
          body: [
            'The text encoder turns the prompt into vectors c. Classifier-free guidance also needs a null prompt embedding c_null, which represents an empty prompt.',
            'These vectors are computed once and reused at every denoising step. The text encoder is not called again inside the loop.'
          ],
          key: 'Two conditioning vectors, one set of denoiser weights.'
        },
        {
          short: 'Start from noise',
          title: 'Draw a fresh latent from the prior',
          shape: 'z_T ~ N(0, I),  shape (4, 64, 64)',
          body: [
            'Sample independent standard Gaussian numbers with the same shape as a training latent. This random draw is the seed of the generated image.',
            'Nothing about the prompt has entered the latent yet. Conditioning will steer the denoising steps that follow.'
          ],
          key: 'Changing z_T changes the generated image while keeping the prompt fixed.'
        },
        {
          short: 'Guide & step',
          title: 'Predict twice, combine, and update z',
          shape: 'z_t → ε̂(z_t, t, c) and ε̂(z_t, t, c_null) → guided step → z_{t−1}',
          body: [
            'Ask the denoiser for a prediction with the prompt and without it. Combine them with the guidance weight w: guided = unconditional + w × (conditional − unconditional).',
            'Apply one reverse step from the sampler. For DDPM this subtracts scaled guided noise and adds back uncertainty noise. For a flow model it takes an Euler step along the guided velocity.'
          ],
          key: 'Prompt following enters through the direction from the unconditional to the conditional prediction.'
        },
        {
          short: 'Repeat',
          title: 'Loop over noise levels',
          shape: 'z_T → z_{T−1} → … → z₀',
          body: [
            'Repeat the conditional prediction and update for every step. The basic DDPM loop calls the denoiser T times. Faster samplers such as DDIM or flow ODE solvers need fewer calls, and distillation can reduce the count further.',
            'The output of the loop is a clean latent z₀. All of the diffusion happened in this small latent grid, not in pixel space.'
          ],
          key: 'Cost is one denoiser call per step for unconditional sampling, and two per step with classifier-free guidance.'
        },
        {
          short: 'Decode',
          title: 'Turn the clean latent into pixels',
          shape: 'z₀: (4, 64, 64) → x̂: (3, 512, 512)',
          body: [
            'The frozen VAE decoder D maps the finished latent back to an image. This is the only place where RGB pixels appear in the generation pipeline.',
            'The latent is not a thumbnail. Its four channels are learned features. The decoder knows how to turn those features into colors, edges, and textures.'
          ],
          key: 'The autoencoder sets the detail ceiling for the final image.'
        },
        {
          short: 'Result',
          title: 'Read the result as a chain of limits',
          shape: 'data → autoencoder → text encoder → denoiser → sampler → guidance → pixels',
          body: [
            'The final image inherits limits from every stage. The training data shapes what concepts exist. The autoencoder limits fine detail. The text encoder limits language understanding. The denoiser and sampler limit composition and fidelity.',
            'A diffusion model samples from patterns in its training data. A realistic or fluent result is not evidence that the content is true, original, or logically derived.'
          ],
          key: 'Better prompts and more guidance help only inside the region the model learned.'
        }
      ]
    };

    let mode = 'train';
    let index = 0;
    let buttons = [];

    function selectStage(nextIndex) {
      index = nextIndex;
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      const stage = PIPELINE[mode][index];
      detail.replaceChildren();

      const heading = document.createElement('h4');
      heading.textContent = stage.title;
      const shape = document.createElement('div');
      shape.className = 'shape';
      shape.textContent = stage.shape;
      detail.append(heading, shape);

      stage.body.forEach((text) => {
        const paragraph = document.createElement('p');
        paragraph.textContent = text;
        detail.appendChild(paragraph);
      });

      const key = document.createElement('p');
      key.className = 'stage-key';
      const keyLabel = document.createElement('strong');
      keyLabel.textContent = 'Key point: ';
      key.append(keyLabel, document.createTextNode(stage.key));
      detail.appendChild(key);
    }

    function build() {
      list.replaceChildren();
      list.className = 'pipeline-list' + (PIPELINE[mode].length === 6 ? ' six' : '');
      buttons = PIPELINE[mode].map((stage, i) => {
        const item = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'stage-btn';
        button.setAttribute('aria-pressed', 'false');

        const num = document.createElement('span');
        num.className = 'stage-num';
        num.textContent = String(i + 1).padStart(2, '0');
        const name = document.createElement('span');
        name.className = 'stage-name';
        name.textContent = stage.short;

        button.append(num, name);
        button.addEventListener('click', () => selectStage(i));
        item.appendChild(button);
        list.appendChild(item);
        return button;
      });
      modeTrain.setAttribute('aria-pressed', String(mode === 'train'));
      modeGenerate.setAttribute('aria-pressed', String(mode === 'generate'));
      selectStage(0);
    }

    modeTrain.addEventListener('click', () => {
      if (mode === 'train') return;
      mode = 'train';
      build();
    });
    modeGenerate.addEventListener('click', () => {
      if (mode === 'generate') return;
      mode = 'generate';
      build();
    });

    build();
  }

  // ============================================================
  // Lab 3: Classifier-free guidance
  // ============================================================

  function initCfgLab() {
    const canvas = document.getElementById('cfg-canvas');
    if (!canvas) return;
    const slider = document.getElementById('cfg-slider');
    const wValue = document.getElementById('cfg-w-value');
    const resetButton = document.getElementById('cfg-reset');
    const resampleButton = document.getElementById('cfg-resample');
    const meanXEl = document.getElementById('cfg-mean-x');
    const stdXEl = document.getElementById('cfg-std-x');
    const shareEl = document.getElementById('cfg-share');
    const noteEl = document.getElementById('cfg-note');
    const summaryEl = document.getElementById('cfg-summary');

    const CFG = {
      centers: [
        [-1.6, 0.6],
        [0.0, -1.3],
        [1.6, 0.4]
      ],
      sigma: 0.5,
      all: [0, 1, 2],
      prompt: [2],
      count: 360,
      initialSeed: 11
    };

    let weight = 0;
    let seed = CFG.initialSeed;
    let points = new Float64Array(0);

    function sampleGuided(w, startSeed) {
      const rng = makeRng(startSeed);
      const n = CFG.count;
      const pts = new Float64Array(n * 2);
      for (let i = 0; i < n * 2; i += 1) pts[i] = rng.normal();

      for (let tIdx = T - 1; tIdx >= 0; tIdx -= 1) {
        const ab = TOY.alphaBars[tIdx];
        const abPrev = tIdx === 0 ? 1 : TOY.alphaBars[tIdx - 1];
        const beta = TOY.betas[tIdx];
        const alpha = TOY.alphas[tIdx];
        const inv = 1 / Math.sqrt(alpha);
        const cEps = beta / Math.sqrt(1 - ab);
        const sigmaT = Math.sqrt((beta * (1 - abPrev)) / (1 - ab));

        for (let i = 0; i < n; i += 1) {
          const x = pts[2 * i];
          const y = pts[2 * i + 1];
          const epsUncond = idealEpsFor(x, y, tIdx, CFG.all, CFG.centers, CFG.sigma);
          const epsCond = idealEpsFor(x, y, tIdx, CFG.prompt, CFG.centers, CFG.sigma);
          const ex = epsUncond[0] + w * (epsCond[0] - epsUncond[0]);
          const ey = epsUncond[1] + w * (epsCond[1] - epsUncond[1]);

          let nx = inv * (x - cEps * ex);
          let ny = inv * (y - cEps * ey);
          if (tIdx > 0) {
            nx += sigmaT * rng.normal();
            ny += sigmaT * rng.normal();
          }
          pts[2 * i] = nx;
          pts[2 * i + 1] = ny;
        }
      }
      return pts;
    }

    function draw() {
      const fitted = fitCanvas(canvas);
      if (!fitted) return;
      const { ctx, width, height } = fitted;
      const plot = makePlot(width, height, LAB_RANGE);

      // Unconditional cluster regions.
      const region = plot.unit(0.58);
      CFG.centers.forEach((center, i) => {
        const px = plot.px(center[0]);
        const py = plot.py(center[1]);
        const isPrompt = i === 2;
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, region, 0, TAU);
        ctx.fillStyle = isPrompt ? 'rgba(37, 106, 82, 0.055)' : 'rgba(47, 102, 144, 0.04)';
        ctx.fill();
        ctx.lineWidth = isPrompt ? 2.6 : 1.5;
        ctx.strokeStyle = isPrompt ? 'rgba(37, 106, 82, 0.85)' : 'rgba(88, 100, 114, 0.48)';
        ctx.stroke();
        ctx.restore();
      });

      drawAxes(ctx, plot);

      ctx.save();
      clipPlot(ctx, plot);
      const radius = Math.max(2.1, plot.unit(0.046));
      for (let i = 0; i < CFG.count; i += 1) {
        drawDot(ctx, plot.px(points[2 * i]), plot.py(points[2 * i + 1]), radius, COLORS.amber, 0.76);
      }
      ctx.restore();
    }

    function update() {
      weight = clamp(parseFloat(slider.value) || 0, 0, 5);
      points = sampleGuided(weight, seed);

      let sumX = 0;
      let beyond = 0;
      for (let i = 0; i < CFG.count; i += 1) {
        const x = points[2 * i];
        sumX += x;
        if (x > 2) beyond += 1;
      }
      const meanX = sumX / CFG.count;
      let variance = 0;
      for (let i = 0; i < CFG.count; i += 1) {
        const d = points[2 * i] - meanX;
        variance += d * d;
      }
      const stdX = Math.sqrt(variance / CFG.count);
      const share = beyond / CFG.count;

      wValue.textContent = `w = ${weight.toFixed(1)}`;
      meanXEl.textContent = fmt(meanX, 2);
      stdXEl.textContent = fmt(stdX, 2);
      shareEl.textContent = `${Math.round(share * 100)}%`;

      if (weight < 0.05) {
        summaryEl.textContent = 'At w = 0 the prompt is switched off. Samples land in all three clusters, exactly as unconditional sampling would.';
        noteEl.textContent = 'w = 0: the unconditional guess is used, so the prompt has no effect.';
      } else if (weight < 0.95) {
        summaryEl.textContent = `At w = ${weight.toFixed(1)}, the prediction is pulled partway from the unconditional guess toward the prompted one. Many samples still sit outside the prompted cluster.`;
        noteEl.textContent = 'Below w = 1: the prompt pulls the unconditional prediction partway toward the target.';
      } else if (Math.abs(weight - 1) < 0.051) {
        summaryEl.textContent = 'At w = 1 the sampler uses the conditional prediction directly. Samples gather around the prompted cluster and no extrapolation happens.';
        noteEl.textContent = 'w = 1: plain conditional generation, with no extrapolation past the model prediction.';
      } else if (weight < 3.5) {
        summaryEl.textContent = `At w = ${weight.toFixed(1)}, guidance extrapolates past the conditional prediction. Compare mean x with 1.60, the center of the prompted cluster.`;
        noteEl.textContent = 'Above w = 1: each step moves w times along the conditional direction, so samples drift beyond the prompted cluster.';
      } else {
        summaryEl.textContent = `At w = ${weight.toFixed(1)}, samples are pushed well past the prompted cluster, whose center is at x = 1.60. The toy stays stable, but the samples are far from the original data.`;
        noteEl.textContent = 'Very strong guidance: prompt alignment is bought by leaving the data distribution. In a full model this is where artifacts and reduced variety tend to appear.';
      }
      draw();
    }

    slider.addEventListener('input', update);
    resetButton.addEventListener('click', () => {
      slider.value = '0';
      seed = CFG.initialSeed;
      update();
    });
    resampleButton.addEventListener('click', () => {
      seed = nextSeed(seed);
      update();
    });

    observeResize(canvas, draw);
    update();
  }

  // ============================================================
  // Lab 4: Flow matching
  // ============================================================

  function initFlowLab() {
    const canvas = document.getElementById('flow-canvas');
    if (!canvas) return;
    const stepButtons = Array.from(document.querySelectorAll('[data-flow-steps]'));
    const resampleButton = document.getElementById('flow-resample');
    const stepsOut = document.getElementById('flow-steps-out');
    const callsOut = document.getElementById('flow-calls-out');
    const rmsOut = document.getElementById('flow-rms-out');
    const eqEl = document.getElementById('flow-eq');
    const noteEl = document.getElementById('flow-note');
    const summaryEl = document.getElementById('flow-summary');

    const COUNT = 420;
    const INITIAL_SEED = 5;
    const INITIAL_STEPS = 8;
    let steps = INITIAL_STEPS;
    let seed = INITIAL_SEED;
    let particles = [];
    let tracked = [];
    let rmsValue = 0;

    function flowVelocity(x, y, tau) {
      const s = 1 - tau;
      const variance = s * s * DATA_STD * DATA_STD + tau * tau;
      const logits = new Array(K);
      let maxLogit = -Infinity;

      for (let k = 0; k < K; k += 1) {
        const dx = x - s * TOY.centers[k][0];
        const dy = y - s * TOY.centers[k][1];
        const logit = -(dx * dx + dy * dy) / (2 * variance);
        logits[k] = logit;
        if (logit > maxLogit) maxLogit = logit;
      }

      const weights = new Array(K);
      let total = 0;
      for (let k = 0; k < K; k += 1) {
        const value = Math.exp(logits[k] - maxLogit);
        weights[k] = value;
        total += value;
      }

      const gainX0 = (s * DATA_STD * DATA_STD) / variance;
      const gainEps = tau / variance;
      let ex0x = 0;
      let ex0y = 0;
      let eepsx = 0;
      let eepsy = 0;
      for (let k = 0; k < K; k += 1) {
        const r = weights[k] / total;
        const cx = TOY.centers[k][0];
        const cy = TOY.centers[k][1];
        const dx = x - s * cx;
        const dy = y - s * cy;
        ex0x += r * (cx + gainX0 * dx);
        ex0y += r * (cy + gainX0 * dy);
        eepsx += r * gainEps * dx;
        eepsy += r * gainEps * dy;
      }
      return [eepsx - ex0x, eepsy - ex0y];
    }

    function runFlow() {
      const rng = makeRng(seed);
      particles = [];
      for (let i = 0; i < COUNT; i += 1) {
        particles.push({ x: rng.normal(), y: rng.normal() });
      }
      tracked = particles.slice(0, 3).map((p) => ({ ref: p, trail: [[p.x, p.y]] }));

      for (let i = 0; i < steps; i += 1) {
        const tau = 1 - i / steps;
        for (let j = 0; j < particles.length; j += 1) {
          const p = particles[j];
          const velocity = flowVelocity(p.x, p.y, tau);
          p.x -= velocity[0] / steps;
          p.y -= velocity[1] / steps;
        }
        tracked.forEach((track) => track.trail.push([track.ref.x, track.ref.y]));
      }

      let sumSq = 0;
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        let bestSq = Infinity;
        for (let k = 0; k < K; k += 1) {
          const dx = p.x - TOY.centers[k][0];
          const dy = p.y - TOY.centers[k][1];
          const distSq = dx * dx + dy * dy;
          if (distSq < bestSq) bestSq = distSq;
        }
        sumSq += bestSq;
      }
      rmsValue = Math.sqrt(sumSq / particles.length);

      stepsOut.textContent = String(steps);
      callsOut.textContent = String(steps);
      rmsOut.textContent = rmsValue.toFixed(2);
      eqEl.textContent = `z ← z − (1/${steps}) * v(z, τ)   for ${steps} ${steps === 1 ? 'step' : 'steps'}`;
      summaryEl.textContent = `With ${steps} Euler ${steps === 1 ? 'step' : 'steps'}, the RMS distance from a sample to its nearest cluster center is ${rmsValue.toFixed(2)}. Real data points sit at about 0.17 on this scale.`;

      if (steps === 1) {
        noteEl.textContent = 'One giant step collapses every sample to the center. The velocity at pure noise points toward the average data point, which is the origin.';
      } else if (steps === 2) {
        noteEl.textContent = 'The ring is forming, but samples are pulled inward. Two coarse Euler steps still miss most of the curvature in the averaged velocity field.';
      } else if (steps <= 4) {
        noteEl.textContent = 'The eight clusters are visible. The Euler path is still coarse, so many samples sit between clusters or closer to the center than real data.';
      } else if (steps <= 12) {
        noteEl.textContent = 'The eight clusters are easy to see, and the RMS distance is close to the level of real data. A few more steps tighten the samples slightly.';
      } else {
        noteEl.textContent = 'Extra steps change very little in this toy. The flow has essentially converged; the remaining spread comes from the width of the real clusters, not from solver error.';
      }
      draw();
    }

    function draw() {
      const fitted = fitCanvas(canvas);
      if (!fitted) return;
      const { ctx, width, height } = fitted;
      const plot = makePlot(width, height, LAB_RANGE);

      // Target cluster rings.
      const region = plot.unit(0.25);
      ctx.save();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = 'rgba(88, 100, 114, 0.52)';
      ctx.fillStyle = 'rgba(47, 102, 144, 0.035)';
      TOY.centers.forEach((center) => {
        ctx.beginPath();
        ctx.arc(plot.px(center[0]), plot.py(center[1]), region, 0, TAU);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();

      drawAxes(ctx, plot);

      ctx.save();
      clipPlot(ctx, plot);

      // Trajectories of the first three particles.
      ctx.lineWidth = Math.max(1.4, plot.unit(0.022));
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = COLORS.amber;
      tracked.forEach((track) => {
        ctx.globalAlpha = 0.58;
        ctx.beginPath();
        track.trail.forEach((point, i) => {
          const px = plot.px(point[0]);
          const py = plot.py(point[1]);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
        if (steps <= 16) {
          ctx.globalAlpha = 0.72;
          ctx.fillStyle = COLORS.amber;
          track.trail.forEach((point) => {
            ctx.beginPath();
            ctx.arc(plot.px(point[0]), plot.py(point[1]), Math.max(1.8, plot.unit(0.032)), 0, TAU);
            ctx.fill();
          });
        }
      });
      ctx.globalAlpha = 1;

      // Flow samples.
      const radius = Math.max(2.1, plot.unit(0.045));
      particles.forEach((p) => {
        drawDot(ctx, plot.px(p.x), plot.py(p.y), radius, COLORS.greenBright, 0.82);
      });

      ctx.restore();
    }

    stepButtons.forEach((button) => {
      button.addEventListener('click', () => {
        steps = Number(button.dataset.flowSteps) || 8;
        stepButtons.forEach((other) => {
          other.setAttribute('aria-pressed', String(other === button));
        });
        runFlow();
      });
    });

    resampleButton.addEventListener('click', () => {
      seed = nextSeed(seed);
      runFlow();
    });

    observeResize(canvas, draw);
    stepButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.flowSteps) === steps));
    });
    runFlow();
  }

  // ---------- Boot ----------

  function renderMath() {
    if (typeof window.renderMathInElement !== 'function') return;
    window.renderMathInElement(document.body, {
      delimiters: [
        { left: '\\(', right: '\\)', display: false },
        { left: '\\[', right: '\\]', display: true }
      ],
      ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option'],
      throwOnError: false
    });
  }

  function start() {
    renderMath();
    initCopyButtons();
    initTocHighlight();
    initGaussianLab();
    initGradientLab();
    initAutoencoderLab();
    initDiffusionLab();
    initPipelineExplorer();
    initCfgLab();
    initFlowLab();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
