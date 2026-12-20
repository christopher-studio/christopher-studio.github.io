/* FourierCoreV2 - BN-605. Pure Fourier-theater core.
   No DOM, no storage, no coins, no clock, no random source.
   The core owns: the equal-arc-length resampler, the naive
   O(N^2) discrete Fourier transform (1/N normalisation,
   negative frequencies folded as k-N, coefficients sorted
   by descending amplitude - the count of circles always
   includes the DC term, freq 0), the epicycle point
   evaluator, the mean reconstruction error, the frozen
   preset ledger (raccoon / profile / skyline, registration
   order frozen), a Douglas-Peucker simplifier used only
   as a pre-step for hand-drawn input (never for presets),
   the kept-energy ratio and the largest-circle summary
   used by the education-mode displays.
   Frozen game design: N=240 samples, the DFT definition
   above, circle count 1..80 (default 24), speed 0.2..3.0
   (default 1.0), progression 0.45 rad/s, settlement stays
   shell-side (fourierDraw 15, key fourier:<preset>:<day>,
   draw excluded), save key arcade-fourier-paid-v1 and the
   public face __fourier.
   Section-4 inventory (STATUS-BN605): (1) two-layer
   rendering with the trajectory on its own offscreen
   layer; on a DPR change the layer is rebuilt by
   replaying the kept trail points; (2) simplification
   tolerance 0.002 in unit space (verified to keep the
   skyline corners in the probe); (3) chain order stays
   amplitude-descending, no frequency-order education
   view; (4) clean export is a fixed 1440x1440 render of
   the trajectory only; (5) the shell stops its rAF when
   the view closes and resets its timestamp on re-entry;
   (6) rules text (module 38) re-checked, unchanged - the
   clean export still matches its wording.
   Marker: bn605-core-1. */
(function (global) {
"use strict";
var N_SAMPLES = 240;
var SIMPLIFY_TOL = 0.002;
function resample(pts, n) {
    /* pts: [{x,y}] closed outline (not repeated). Walk the perimeter
       and take n equally spaced samples. Deterministic. */
    var P = pts.slice();
    if (!P.length) return [];
    var closed = P.concat([P[0]]);
    var seg = [], total = 0;
    for (var i = 0; i < closed.length - 1; i++) {
      var dx = closed[i + 1].x - closed[i].x, dy = closed[i + 1].y - closed[i].y;
      var len = Math.sqrt(dx * dx + dy * dy); seg.push(len); total += len;
    }
    if (total === 0) return P.map(function () { return { x: P[0].x, y: P[0].y }; });
    var out = [], step = total / n, acc = 0, si = 0, sacc = 0;
    for (var k = 0; k < n; k++) {
      var target = step * k;
      while (si < seg.length - 1 && sacc + seg[si] < target) { sacc += seg[si]; si++; }
      var f = seg[si] === 0 ? 0 : (target - sacc) / seg[si];
      out.push({ x: closed[si].x + (closed[si + 1].x - closed[si].x) * f, y: closed[si].y + (closed[si + 1].y - closed[si].y) * f });
      void acc;
    }
    return out;
  }

function dft(samples) {
    /* Returns coefficients sorted by descending amplitude:
       {freq, amp, phase}. Reconstruction: sum over k of
       amp * e^{i(freq * t + phase)}, t in [0, 2*pi). */
    var N = samples.length, coeffs = [];
    for (var k = 0; k < N; k++) {
      var re = 0, im = 0;
      for (var n = 0; n < N; n++) {
        var phi = -2 * Math.PI * k * n / N;
        var c = Math.cos(phi), s = Math.sin(phi);
        re += samples[n].x * c - samples[n].y * s;
        im += samples[n].x * s + samples[n].y * c;
      }
      re /= N; im /= N;
      var freq = k <= N / 2 ? k : k - N;
      coeffs.push({ freq: freq, amp: Math.sqrt(re * re + im * im), phase: Math.atan2(im, re) });
    }
    coeffs.sort(function (a, b) { return b.amp - a.amp; });
    return coeffs;
  }

function pointAt(coeffs, count, t) {
    var x = 0, y = 0, chain = [{ x: 0, y: 0 }];
    var m = Math.min(count, coeffs.length);
    for (var i = 0; i < m; i++) {
      var c = coeffs[i], a = c.freq * t + c.phase;
      x += c.amp * Math.cos(a); y += c.amp * Math.sin(a);
      chain.push({ x: x, y: y, r: c.amp });
    }
    return { x: x, y: y, chain: chain };
  }

function meanError(coeffs, count, samples) {
    var N = samples.length, err = 0;
    for (var n = 0; n < N; n++) {
      var p = pointAt(coeffs, count, 2 * Math.PI * n / N);
      var dx = p.x - samples[n].x, dy = p.y - samples[n].y;
      err += Math.sqrt(dx * dx + dy * dy);
    }
    return err / N;
  }


  /* Douglas-Peucker simplification (hand-drawn input only).
     Keeps both endpoints; drops points whose perpendicular
     distance to the segment stays within tol. */
  function simplify(pts, tol) {
    if (!pts || pts.length <= 2) return (pts || []).slice();
    var t = (typeof tol === "number" && tol > 0) ? tol : SIMPLIFY_TOL;
    var keep = new Array(pts.length).fill(false);
    keep[0] = true; keep[pts.length - 1] = true;
    var stack = [[0, pts.length - 1]];
    while (stack.length) {
      var seg = stack.pop(), a = pts[seg[0]], b = pts[seg[1]];
      var dx = b.x - a.x, dy = b.y - a.y, len2 = dx * dx + dy * dy;
      var worst = -1, worstD = t;
      for (var i = seg[0] + 1; i < seg[1]; i++) {
        var p = pts[i], d;
        if (len2 === 0) { var ex = p.x - a.x, ey = p.y - a.y; d = Math.sqrt(ex * ex + ey * ey); }
        else {
          var u = ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
          u = Math.max(0, Math.min(1, u));
          var qx = a.x + dx * u - p.x, qy = a.y + dy * u - p.y;
          d = Math.sqrt(qx * qx + qy * qy);
        }
        if (d > worstD) { worstD = d; worst = i; }
      }
      if (worst >= 0) { keep[worst] = true; stack.push([seg[0], worst]); stack.push([worst, seg[1]]); }
    }
    return pts.filter(function (_, i) { return keep[i]; });
  }
  function energyRatio(coeffs, count) {
    var tot = 0, kept = 0, m = Math.min(count, coeffs.length);
    for (var i = 0; i < coeffs.length; i++) tot += coeffs[i].amp * coeffs[i].amp;
    for (var j = 0; j < m; j++) kept += coeffs[j].amp * coeffs[j].amp;
    return tot === 0 ? 1 : kept / tot;
  }
  function topCircles(coeffs, n) {
    return coeffs.slice(0, n || 3).map(function (c) { return { freq: c.freq, amp: c.amp }; });
  }

  function poly(pts) { return pts.map(function (p) { return { x: p[0], y: p[1] }; }); }
function raccoonPts() {
    /* Face silhouette: two triangular ears on a round head. */
    var pts = [];
    pts.push({ x: -0.62, y: -0.18 }); pts.push({ x: -0.78, y: -0.72 }); pts.push({ x: -0.34, y: -0.52 });
    var i, a;
    for (i = 0; i <= 10; i++) { a = Math.PI * (1.08 + 0.84 * i / 10); pts.push({ x: 0.62 * Math.cos(a) * 1.0, y: -0.30 + 0.30 * Math.sin(a) }); }
    pts.push({ x: 0.34, y: -0.52 }); pts.push({ x: 0.78, y: -0.72 }); pts.push({ x: 0.62, y: -0.18 });
    for (i = 0; i <= 16; i++) { a = Math.PI * (-0.12 + 1.24 * i / 16); pts.push({ x: 0.66 * Math.cos(a), y: 0.05 + 0.62 * Math.sin(a) }); }
    return pts;
  }

function profilePts() {
    /* Stylised human profile silhouette (forehead, nose, lips, chin,
       neck, back of the head). A drawn silhouette, not photo data. */
    return poly([[-0.05, -0.85], [0.28, -0.78], [0.42, -0.55], [0.44, -0.34], [0.58, -0.16], [0.47, -0.08], [0.52, 0.02], [0.46, 0.08], [0.52, 0.16], [0.44, 0.26], [0.34, 0.38], [0.36, 0.52], [0.30, 0.86], [0.52, 0.86], [0.54, 0.98], [-0.30, 0.98], [-0.28, 0.60], [-0.42, 0.20], [-0.44, -0.30], [-0.30, -0.66]]);
  }

function skylinePts() {
    /* Vancouver skyline: tower blocks, a dome and a sail-like roof,
       closed along the waterline. */
    return poly([[-0.95, 0.55], [-0.95, -0.05], [-0.82, -0.05], [-0.82, -0.38], [-0.70, -0.38], [-0.70, -0.12], [-0.58, -0.12], [-0.58, -0.55], [-0.50, -0.62], [-0.42, -0.55], [-0.42, -0.20], [-0.30, -0.20], [-0.30, -0.44], [-0.18, -0.44], [-0.18, -0.10], [-0.06, -0.10], [-0.06, -0.30], [0.02, -0.48], [0.10, -0.30], [0.10, -0.10], [0.22, -0.10], [0.22, -0.36], [0.34, -0.36], [0.34, -0.14], [0.44, -0.30], [0.54, -0.46], [0.64, -0.30], [0.64, -0.08], [0.78, -0.08], [0.78, -0.28], [0.90, -0.28], [0.90, 0.55]]);
  }

  var PRESETS = {
    raccoon: { pts: raccoonPts },
    profile: { pts: profilePts },
    skyline: { pts: skylinePts }
  };
  function presetNames() { return Object.keys(PRESETS); }
  function coeffsFor(name, n) {
    var pts = PRESETS[name].pts();
    var samples = resample(pts, n || N_SAMPLES);
    return { samples: samples, coeffs: dft(samples) };
  }
  function fixedVector() {
    var sq = resample(poly([[0, 0], [1, 0], [1, 1], [0, 1]]), 64);
    var cf = dft(sq);
    var circ = [];
    for (var i = 0; i < 64; i++) { var a = 2 * Math.PI * i / 64; circ.push({ x: Math.cos(a), y: Math.sin(a) }); }
    var cc = dft(circ);
    function r6(x) { return Math.round(x * 1e6) / 1e6; }
    return {
      squareTop: cf.slice(0, 3).map(function (c) { return [c.freq, r6(c.amp), r6(c.phase)]; }),
      squareErr: [1, 2, 8].map(function (n) { return r6(meanError(cf, n, sq)); }),
      circleTop: [cc[0].freq, r6(cc[0].amp), r6(cc[0].phase)],
      circleErr1: r6(meanError(cc, 1, circ))
    };
  }
  function selfTest() {
    var checks = [];
    function ck(name, cond) { checks.push({ name: name, ok: !!cond }); }
    var v = fixedVector();
    ck("square top coefficient 1 is (0, 0.707107, 0.785398)", JSON.stringify(v.squareTop[0]) === "[0,0.707107,0.785398]");
    ck("square top coefficient 2 is (1, 0.573620, -2.356194)", JSON.stringify(v.squareTop[1]) === "[1,0.57362,-2.356194]");
    ck("square top coefficient 3 is (-3, 0.064147, -2.356194)", JSON.stringify(v.squareTop[2]) === "[-3,0.064147,-2.356194]");
    ck("square meanError 1/2/8 is 0.574357/0.066351/0.004525", JSON.stringify(v.squareErr) === "[0.574357,0.066351,0.004525]");
    ck("unit circle top coefficient is (1, 1, 0) with zero error", JSON.stringify(v.circleTop) === "[1,1,0]" && v.circleErr1 === 0);
    ck("P1 full reconstruction converges (meanError at N below 0.01)", (function () { var sq = resample(poly([[0, 0], [1, 0], [1, 1], [0, 1]]), 64); var cf = dft(sq); return meanError(cf, cf.length, sq) < 0.01; })());
    ck("P2 error is monotone non-increasing in circle count", (function () { var sq = resample(poly([[0, 0], [1, 0], [1, 1], [0, 1]]), 64); var cf = dft(sq); var prev = Infinity; for (var n = 1; n <= 16; n++) { var e = meanError(cf, n, sq); if (e > prev + 1e-12) return false; prev = e; } return true; })());
    ck("P3 Parseval: sum of squared amplitudes equals mean squared sample radius", (function () { var sq = resample(poly([[0, 0], [1, 0], [1, 1], [0, 1]]), 64); var cf = dft(sq); var sa = cf.reduce(function (a, c) { return a + c.amp * c.amp; }, 0); var ss = sq.reduce(function (a, p) { return a + p.x * p.x + p.y * p.y; }, 0) / sq.length; return Math.abs(sa - ss) < 1e-9; })());
    ck("P5 purity: same input gives byte-identical coefficients", (function () { var sq = resample(poly([[0, 0], [1, 0], [1, 1], [0, 1]]), 64); return JSON.stringify(dft(sq)) === JSON.stringify(dft(sq)); })());
    ck("presets are raccoon/profile/skyline in frozen order", JSON.stringify(presetNames()) === "[\"raccoon\",\"profile\",\"skyline\"]");
    ck("every preset yields 240 coefficients at N=240", presetNames().every(function (k) { return coeffsFor(k).coeffs.length === 240; }));
    ck("preset head coefficients match the shell ledger (raccoon first amp above 0.5)", coeffsFor("raccoon").coeffs[0].amp > 0.5);
    ck("simplify keeps skyline endpoints and never grows the point list", (function () { var pts = skylinePts(); var sm = simplify(pts, SIMPLIFY_TOL); return sm.length >= 10 && sm.length <= pts.length && sm[0] === pts[0] && sm[sm.length - 1] === pts[pts.length - 1]; })());
    ck("simplify actually removes near-collinear points", (function () { var line = []; for (var i = 0; i <= 20; i++) line.push({ x: i / 20, y: i / 40 }); return simplify(line, SIMPLIFY_TOL).length === 2; })());
    ck("energy ratio is within [0,1] and reaches 1 at full count", (function () { var r = coeffsFor("raccoon"); return energyRatio(r.coeffs, 24) > 0 && energyRatio(r.coeffs, 24) <= 1 && energyRatio(r.coeffs, 240) === 1; })());
    ck("topCircles returns the three largest in amplitude order", (function () { var r = coeffsFor("profile"); var t = topCircles(r.coeffs, 3); return t.length === 3 && t[0].amp >= t[1].amp && t[1].amp >= t[2].amp; })());
    var passed = checks.filter(function (c) { return c.ok; }).length;
    return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
  }
  global.FourierCoreV2 = {
    marker: "bn605-core-1",
    N_SAMPLES: N_SAMPLES, SIMPLIFY_TOL: SIMPLIFY_TOL,
    resample: resample, dft: dft, pointAt: pointAt, meanError: meanError,
    simplify: simplify, energyRatio: energyRatio, topCircles: topCircles,
    PRESETS: PRESETS, presetNames: presetNames, coeffsFor: coeffsFor,
    fixedVector: fixedVector, selfTest: selfTest
  };
})(typeof window !== "undefined" ? window : globalThis);
