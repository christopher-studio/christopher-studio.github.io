/* ===== BytebeatCoreV2 (BN-565) =====
   Pure logic core for the Bytebeat Lab, rebuilt from the
   BN-565 spec (bytebeat-03-rebuild-spec.md). No DOM, no
   WebAudio, no storage: the core decides sample values
   and mutation outcomes only. Playback (zero-order hold
   into the device rate) and visualisation stay in the
   shell (module 100).
   Frozen (unchanged from the legacy shell, module 100):
   SR 8000; the five presets (saw / fractal / classic /
   rhythm / fullband) with their parts and param
   overrides; the seven part formulas ported from the
   reel's bb.py (counter t&255; fractal t&(t>>fracShift);
   lead floor((((t*(K&(t>>leadShift)))&255)-128)*3/5);
   kick 4095 window / 700 length; bass BASS_MULTS
   [2,2,3,2,2,2,4,3] with 2047 window / 1500 length;
   hat 2047 window / 300 length with the 550/700 divisor
   switch; snare 4095 window / 1100 length with the beat
   condition); soft clip 127*tanh(x/130); parameter
   ranges leadK 1..63 (default 42), leadShift 6..14
   (default 10), fracShift 4..12 (default 8), volume
   0..100 (default 80 -- a listening setting, kept in
   the table but never mutated); structured controls
   only (no free-form code); settlement (one-time
   bytebeatExplore 10 for hearing every preset, key
   bytebeat:explore:v1, module 26 canonical -- the core
   never pays); the public face __bytebeat.
   Changed here, per spec section 4 inventory (frozen
   2026-12-05):
   (1) playback: the legacy ScriptProcessor stays. The
   core is playback-agnostic (it only evaluates the pure
   function), so an AudioWorklet migration can happen
   later without touching the core; the deprecated-API
   debt is recorded in STATUS-BN565 as a named gap, not
   silently carried;
   (2) the core rng is ARCADE_RNG's mulberry32 (module
   03 lineage, as in BN-561..563). Only the mutation
   column is seeded -- sample evaluation is a pure
   function of t and needs no seed (the asymmetry is
   the spec);
   (3) rng consumption order inside mutate() matches
   the legacy mutate evaluation order exactly: per
   iteration the key draw, then the sign draw, then
   (leadK only) the magnitude draw; after the loop the
   big-mutation gate draw, then the flip-target draw.
   The fixed vectors below were measured with
   createRng(410) against a verbatim replica of the
   legacy functions;
   (4) records: the lab module 211 reads only
   __bytebeat.debug(). There is no record connection
   to build; the connection form is the invariance
   guarantee -- the debug surface (version / presetId /
   params / parts / solo / formula / heard / paid /
   presetRms / mixRms) is unchanged, and presetRms /
   mixRms are reproducible from this core's mixAt()
   (the probe asserts both);
   (5) the save arcade-bytebeat-v1 keeps its shape; the
   shell adds one optional field, mutateSeed (the seed
   of the NEXT mutation). A save without it behaves
   exactly as before (the shell seeds from the clock);
   (6) the rules text (module 38, bytebeatView) was
   re-checked in the learning round and matches the
   implementation: no text change.
   Marker: bn565-core-1. */
(function (global) {
"use strict";
var SR = 8000;
var PART_DEFS = [
  { id: "saw", frag: "t & 255" },
  { id: "fractal", frag: "t & t>>S" },
  { id: "lead", frag: "t * (K & t>>S)" },
  { id: "kick", frag: "beat chirp" },
  { id: "bass", frag: "t * k (riff)" },
  { id: "hat", frag: "noise ticks" },
  { id: "snare", frag: "noise burst" }
];
var PART_IDS = PART_DEFS.map(function (p) { return p.id; });
var PRESETS = [
  { id: "saw", formula: "t & 255", parts: { saw: 1 }, params: {} },
  { id: "fractal", formula: "t & t>>8", parts: { fractal: 1 }, params: { fracShift: 8 } },
  { id: "classic", formula: "t * (42 & t>>10)", parts: { lead: 1 }, params: { leadK: 42, leadShift: 10 } },
  { id: "rhythm", formula: "kick + bass + hat + snare", parts: { kick: 1, bass: 1, hat: 1, snare: 1 }, params: {} },
  { id: "fullband", formula: "kick + bass + hat + snare + lead", parts: { kick: 1, bass: 1, hat: 1, snare: 1, lead: 1 }, params: { leadK: 42, leadShift: 10 } }
];
var DEFAULT_PARAMS = { leadK: 42, leadShift: 10, fracShift: 8, volume: 80 };
var PARAM_RANGES = { leadK: [1, 63], leadShift: [6, 14], fracShift: [4, 12], volume: [0, 100] };
var BASS_MULTS = [2, 2, 3, 2, 2, 2, 4, 3];
function createRng(seed) {
  var a = (typeof seed === "number" && isFinite(seed)) ? (seed >>> 0) : 0;
  function rng() {
    a = (a + 0x6d2b79f5) | 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  rng.state = function () { return a >>> 0; };
  return rng;
}
function fdiv(a, b) { return Math.floor(a / b); }
function noise(t, mul, shift) { return ((Math.imul(t, mul) + 12345) >> shift) & 255; }
function clampParam(k, v) {
  var r = PARAM_RANGES[k];
  if (!r || typeof v !== "number" || !isFinite(v)) return v;
  return Math.max(r[0], Math.min(r[1], v));
}
function normParams(p) {
  var out = {};
  Object.keys(DEFAULT_PARAMS).forEach(function (k) {
    var v = p && typeof p[k] === "number" && isFinite(p[k]) ? p[k] : DEFAULT_PARAMS[k];
    out[k] = clampParam(k, v);
  });
  return out;
}
/* --- the reel's parts, ported from bb.py (SR=8000),
   verbatim from module 100 --- */
function partValue(id, t, params) {
  var p = params || DEFAULT_PARAMS;
  if (id === "saw") return (t & 255) - 128;
  if (id === "fractal") return ((t & (t >> p.fracShift)) & 255) - 128;
  if (id === "lead") return fdiv((((t * (p.leadK & (t >> p.leadShift))) & 255) - 128) * 3, 5);
  if (id === "kick") {
    var ph = t & 4095;
    if (ph >= 700) return 0;
    return fdiv((700 - ph) * (((ph * (40 - (ph >> 5))) & 255) - 128), 900);
  }
  if (id === "snare") {
    var ph2 = t & 4095;
    var on = (((t >> 12) & 3) % 2 === 1) && ph2 < 1100;
    if (!on) return 0;
    return fdiv((noise(t, 1103515245, 13) - 128) * Math.max(0, 1100 - ph2), 1500);
  }
  if (id === "hat") {
    var p8 = t & 2047;
    if (p8 >= 300) return 0;
    var div = (((t >> 11) & 7) % 2 === 1) ? 550 : 700;
    return fdiv((noise(t, 22695477, 11) - 128) * Math.max(0, 300 - p8), div);
  }
  if (id === "bass") {
    if ((t & 2047) >= 1500) return 0;
    var k = BASS_MULTS[(t >> 11) & 7];
    return fdiv((((t * k) & 255) - 128) * 3, 4);
  }
  return 0;
}
function softClip(x) { return 127 * Math.tanh(x / 130); }
function activeParts(parts, solo) {
  if (solo) { var o = {}; o[solo] = 1; return o; }
  return parts || {};
}
function mixAt(t, params, parts, solo) {
  var act = activeParts(parts, solo), sum = 0;
  for (var id in act) if (act[id]) sum += partValue(id, t, params);
  return softClip(sum);
}
function formulaText(params, parts, solo) {
  var p = params || DEFAULT_PARAMS, act = activeParts(parts, solo), terms = [];
  PART_DEFS.forEach(function (pd) {
    if (!act[pd.id]) return;
    if (pd.id === "fractal") terms.push("t & t>>" + p.fracShift);
    else if (pd.id === "lead") terms.push("t * (" + p.leadK + " & t>>" + p.leadShift + ")");
    else if (pd.id === "saw") terms.push("t & 255");
    else terms.push(pd.id);
  });
  return terms.length ? terms.join(" + ") : "(silence)";
}
function presetState(id) {
  var pr = null;
  PRESETS.forEach(function (x) { if (x.id === id) pr = x; });
  if (!pr) return null;
  var params = normParams(null);
  Object.keys(pr.params).forEach(function (k) { params[k] = pr.params[k]; });
  var parts = {};
  Object.keys(pr.parts).forEach(function (k) { parts[k] = pr.parts[k]; });
  return { id: pr.id, params: params, parts: parts };
}
function rmsOf(fn, n) {
  var s = 0;
  for (var i = 0; i < n; i++) { var v = fn(i); s += v * v; }
  return Math.sqrt(s / n);
}
function presetRms(n) {
  var out = {};
  PRESETS.forEach(function (pr) {
    var st = presetState(pr.id);
    out[pr.id] = Math.round(rmsOf(function (t) { return mixAt(t, st.params, st.parts, null); }, n || 16384) * 10) / 10;
  });
  return out;
}
function partRms(params, n) {
  var out = {};
  PART_IDS.forEach(function (id) {
    out[id] = Math.round(rmsOf(function (t) { return softClip(partValue(id, t, params)); }, n || 16384) * 10) / 10;
  });
  return out;
}
/* Pure mutation: returns the next state plus the diff
   (param changes in consumption order, and the flipped
   part if any). Consumption order is the legacy order
   (spec section 4-3); the all-parts-off guard revives
   lead, exactly as the legacy shell did. */
function mutate(state, rng, amount) {
  var params = normParams(state && state.params);
  var parts = {};
  if (state && state.parts) Object.keys(state.parts).forEach(function (k) { if (state.parts[k]) parts[k] = 1; });
  var changes = [], keys = ["leadK", "leadShift", "fracShift"];
  var n = amount >= 1 ? 2 : 1, i, k;
  for (i = 0; i < n; i++) {
    k = keys[Math.floor(rng() * keys.length)];
    var from = params[k];
    if (k === "leadK") params.leadK = clampParam("leadK", params.leadK + (rng() < 0.5 ? -1 : 1) * (1 + Math.floor(rng() * (amount >= 1 ? 12 : 4))));
    if (k === "leadShift") params.leadShift = clampParam("leadShift", params.leadShift + (rng() < 0.5 ? -1 : 1));
    if (k === "fracShift") params.fracShift = clampParam("fracShift", params.fracShift + (rng() < 0.5 ? -1 : 1));
    changes.push({ key: k, from: from, to: params[k] });
  }
  var flipped = null;
  if (amount >= 1 && rng() < 0.6) {
    flipped = PART_IDS[Math.floor(rng() * PART_IDS.length)];
    if (parts[flipped]) delete parts[flipped]; else parts[flipped] = 1;
    if (!PART_IDS.some(function (p) { return parts[p]; })) parts.lead = 1;
  }
  return { params: params, parts: parts, changes: changes, flipped: flipped };
}
var VECTOR_RMS = { saw: 61.3, fractal: 88.4, classic: 48.7, rhythm: 43.9, fullband: 64.1 };
var VECTOR_TS = [0, 1, 2, 100, 1000, 4096, 8000, 12345];
var VECTOR_SAMPLES = {
  saw: [-95.892, -95.470, -95.042, -26.939, 84.333, -95.892, -57.918, -63.199],
  fractal: [-95.892, -95.892, -95.892, -95.892, -95.892, -95.892, -95.892, -69.584],
  classic: [-67.507, -67.507, -67.507, -67.507, -67.507, -67.507, 0.000, 40.540],
  rhythm: [-121.607, -113.060, -92.831, 62.461, 54.780, -122.147, 0.000, 114.228],
  fullband: [-125.326, -122.568, -115.473, -6.832, -16.514, -125.496, 0.000, 120.244]
};
var VECTOR_MUT_SMALL = [
  { leadK: 42, leadShift: 10, fracShift: 7, volume: 80 },
  { leadK: 41, leadShift: 10, fracShift: 7, volume: 80 },
  { leadK: 44, leadShift: 10, fracShift: 7, volume: 80 }
];
var VECTOR_MUT_BIG = [
  { params: { leadK: 41, leadShift: 10, fracShift: 7, volume: 80 }, parts: "bass,lead", flipped: "bass" },
  { params: { leadK: 41, leadShift: 11, fracShift: 6, volume: 80 }, parts: "bass,kick,lead", flipped: "kick" },
  { params: { leadK: 41, leadShift: 13, fracShift: 6, volume: 80 }, parts: "bass,kick,lead", flipped: null }
];
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  var r1 = createRng(410), r2 = createRng(410), r3 = createRng(411);
  var s1 = [r1(), r1(), r1()].join(","), s2 = [r2(), r2(), r2()].join(","), s3 = [r3(), r3(), r3()].join(",");
  t("rng reproducible and distinct", s1 === s2 && s1 !== s3);
  var rms = presetRms(16384), rmsOk = true;
  Object.keys(VECTOR_RMS).forEach(function (id) { if (rms[id] !== VECTOR_RMS[id]) rmsOk = false; });
  t("fixed vector preset RMS (16384 samples)", rmsOk);
  var sampOk = true;
  PRESETS.forEach(function (pr) {
    var st = presetState(pr.id);
    VECTOR_TS.forEach(function (tv, i) {
      if (Math.abs(mixAt(tv, st.params, st.parts, null) - VECTOR_SAMPLES[pr.id][i]) > 0.0015) sampOk = false;
    });
  });
  t("fixed vector samples (5 presets x 8 t values)", sampOk);
  var pure = true;
  for (var pi = 0; pi < 500; pi++) {
    var tv2 = pi * 37;
    if (mixAt(tv2, DEFAULT_PARAMS, { lead: 1, kick: 1 }, null) !== mixAt(tv2, DEFAULT_PARAMS, { lead: 1, kick: 1 }, null)) pure = false;
  }
  t("evaluation is a pure function of t (no seed needed)", pure);
  var rngS = createRng(410), stS = { params: normParams(null), parts: { lead: 1 } }, smallOk = true;
  for (var si = 0; si < 3; si++) {
    var rs = mutate(stS, rngS, 0); stS = { params: rs.params, parts: rs.parts };
    if (JSON.stringify(rs.params) !== JSON.stringify(VECTOR_MUT_SMALL[si])) smallOk = false;
  }
  t("fixed vector small-mutation column seed 410", smallOk);
  var rngB = createRng(410), stB = { params: normParams(null), parts: { lead: 1 } }, bigOk = true;
  for (var bi = 0; bi < 3; bi++) {
    var rb = mutate(stB, rngB, 1); stB = { params: rb.params, parts: rb.parts };
    var pk = Object.keys(rb.parts).sort().join(",");
    if (JSON.stringify(rb.params) !== JSON.stringify(VECTOR_MUT_BIG[bi].params) || pk !== VECTOR_MUT_BIG[bi].parts || rb.flipped !== VECTOR_MUT_BIG[bi].flipped) bigOk = false;
  }
  t("fixed vector big-mutation column seed 410 (params + parts + flips)", bigOk);
  var dA = JSON.stringify(mutate({ params: normParams(null), parts: { lead: 1 } }, createRng(7), 1));
  var dB = JSON.stringify(mutate({ params: normParams(null), parts: { lead: 1 } }, createRng(7), 1));
  var dC = JSON.stringify(mutate({ params: normParams(null), parts: { lead: 1 } }, createRng(8), 1));
  t("mutation determinism (same seed same outcome)", dA === dB && dA !== dC);
  var rangeOk = true;
  for (var di = 0; di < 400; di++) {
    var rd = mutate({ params: normParams(null), parts: { lead: 1 } }, createRng(di + 1), di % 2);
    ["leadK", "leadShift", "fracShift"].forEach(function (k) {
      var rr = PARAM_RANGES[k];
      if (rd.params[k] < rr[0] || rd.params[k] > rr[1]) rangeOk = false;
    });
    if (rd.params.volume !== 80) rangeOk = false;
  }
  t("mutation stays in range, volume never mutated (400 seeds)", rangeOk);
  var alive = true;
  for (var ai = 0; ai < 300; ai++) {
    var ra = mutate({ params: normParams(null), parts: { lead: 1 } }, createRng(ai + 5), 1);
    if (!PART_IDS.some(function (p) { return ra.parts[p]; })) alive = false;
  }
  t("all-parts-off guard revives a part (300 seeds, flip cannot silence)", alive);
  var clipOk = true;
  PRESETS.forEach(function (pr) {
    var st2 = presetState(pr.id);
    for (var ti = 0; ti < 4096; ti++) if (Math.abs(mixAt(ti, st2.params, st2.parts, null)) >= 127) clipOk = false;
  });
  t("mix stays inside the soft-clip range (|mix| < 127)", clipOk);
  t("solo semantics (solo hears only that part)",
    mixAt(1000, DEFAULT_PARAMS, { lead: 1, kick: 1 }, "kick") === softClip(partValue("kick", 1000, DEFAULT_PARAMS)) &&
    mixAt(1000, DEFAULT_PARAMS, { lead: 1 }, "kick") === softClip(partValue("kick", 1000, DEFAULT_PARAMS)));
  t("silence is exactly 0", mixAt(123, DEFAULT_PARAMS, {}, null) === 0 && formulaText(DEFAULT_PARAMS, {}, null) === "(silence)");
  t("formula text (classic / fullband / fractal shift)",
    formulaText(presetState("classic").params, presetState("classic").parts, null) === "t * (42 & t>>10)" &&
    formulaText(presetState("fullband").params, presetState("fullband").parts, null) === "t * (42 & t>>10) + kick + bass + hat + snare" &&
    formulaText({ leadK: 42, leadShift: 10, fracShift: 5, volume: 80 }, { fractal: 1 }, null) === "t & t>>5");
  t("parameter clamping (out-of-range normalised to the range)",
    normParams({ leadK: 999, leadShift: 0, fracShift: -3, volume: 250 }).leadK === 63 &&
    normParams({ leadK: 999, leadShift: 0, fracShift: -3, volume: 250 }).leadShift === 6 &&
    normParams({ leadK: 999, leadShift: 0, fracShift: -3, volume: 250 }).fracShift === 4 &&
    normParams({ leadK: 999, leadShift: 0, fracShift: -3, volume: 250 }).volume === 100);
  var t0 = Date.now();
  PRESETS.forEach(function (pr) { var st3 = presetState(pr.id); for (var qi = 0; qi < 16384; qi++) mixAt(qi, st3.params, st3.parts, null); });
  t("performance (5 presets x 16384 samples < 5000 ms)", Date.now() - t0 < 5000);
  var passed = checks.filter(function (c) { return c.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.BytebeatCoreV2 = {
  marker: "bn565-core-1",
  SR: SR,
  PART_DEFS: PART_DEFS, PART_IDS: PART_IDS.slice(), PRESETS: PRESETS,
  DEFAULT_PARAMS: JSON.parse(JSON.stringify(DEFAULT_PARAMS)),
  PARAM_RANGES: PARAM_RANGES, BASS_MULTS: BASS_MULTS.slice(),
  createRng: createRng, clampParam: clampParam, normParams: normParams,
  partValue: partValue, softClip: softClip, activeParts: activeParts,
  mixAt: mixAt, formulaText: formulaText, presetState: presetState,
  presetRms: presetRms, partRms: partRms, mutate: mutate,
  selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
