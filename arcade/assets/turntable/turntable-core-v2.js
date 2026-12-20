/* ===== BN-620: TurntableCoreV2 =====
   Pure core for the Turntable. Marker bn620-core-1.
   Canonical home of: the 10-track ledger (metadata
   verbatim from assets/bgm-data.js, which remains
   the single data source for parts), the pitch
   single source (clamp 0.5..1.5 + centre detent
   +-2% -> 1.0, plus the one shared pitch value),
   stepDur / totalSteps / loopMs derivations, the
   deckState read contract (source priority:
   demo owns the deck over bgm), the queue
   derivations queueNext / boundary (verbatim
   semantics of module 67), and the chorus /
   intensity derivations stepIntensity /
   intensityOf / sabiOf (verbatim from lab 224).
   Lane decisions (spec section 4, recorded in
   STATUS-BN620 before any turntable state was
   touched): (1) Core scope is the five points
   above; the sequencer / audio scheduling itself
   stays in module 67 (the shell) -- the core is
   derivations and the read contract only.
   (2) The core reads bgm-data.js as canonical;
   ~/workspace/arcade-bgm/tracks.json holds only
   9 tracks (radio-blues lives only in bgm-data)
   -- recorded as a known data-owner shape, not
   fixed in this round. (3) Demo priority is
   formalised in deckState: while demo is active,
   source is "demo" and bgm mirrors are reported
   suppressed. (4) Lab reversal is TRACKS +
   sabiOf only; the lab's own record player and
   jacket assignment stay lab-only. (5) The
   __bgmHistory shape (module 75) is NOT part of
   the core contract; it stays module 67's public
   face (history is storage, the core is not).
   (6) Rule wording: module 38 has no turntable
   screen (grep 0); the deck / shelf notes in
   modules 65 / 241 were re-checked against the
   implementation (10 tracks, default 6 / shop 2
   / gacha 2, pitch linkage, silent demo) and are
   unchanged.
   The core never writes storage, points or
   ownership; the pitch value is the one mutable
   cell, written only through setPitchValue.
   Frozen (spec section 3): the 10 tracks and
   their order / titles / BPM / parts, the unlock
   split, the pitch meaning (vinyl-style tempo +
   pitch linkage, no key lock), 33 1/3 RPM, the
   demo fixture (214 s, silent), every save key
   and every public face. */
(function (global) {
"use strict";
var MARKER = "bn620-core-1";
var TRACKS = [
{ id: "midnight-window", itemId: "rec-midnight-window", title_ja: "真夜中の窓辺", title_en: "Midnight Window", genre: "lofi / chill", key: "C major", bpm: 66, swing: 58, bars: 4, unlock: "default", accent: "#7a68d8", kind: "seq" },
{ id: "marine-drive", itemId: "rec-marine-drive", title_ja: "マリン・ドライブ", title_en: "Marine Drive", genre: "city pop", key: "C major", bpm: 102, swing: 54, bars: 8, unlock: "default", accent: "#38b6c9", kind: "seq" },
{ id: "8bit-adventure", itemId: "rec-8bit-adventure", title_ja: "8ビット・アドベンチャー", title_en: "8-Bit Adventure", genre: "chiptune", key: "C major", bpm: 132, swing: 50, bars: 8, unlock: "default", accent: "#ffcf3f", kind: "seq" },
{ id: "afternoon-bossa", itemId: "rec-afternoon-bossa", title_ja: "午後のボッサ", title_en: "Afternoon Bossa", genre: "jazz / bossa nova", key: "C major", bpm: 116, swing: 62, bars: 8, unlock: "shop", accent: "#e8a04c", kind: "seq" },
{ id: "neon-circuit", itemId: "rec-neon-circuit", title_ja: "ネオン・サーキット", title_en: "Neon Circuit", genre: "dance / techno", key: "A minor", bpm: 128, swing: 50, bars: 8, unlock: "shop", accent: "#ff3d7e", kind: "seq" },
{ id: "sea-of-stardust", itemId: "rec-sea-of-stardust", title_ja: "星屑の海", title_en: "Sea of Stardust", genre: "ambient", key: "C major", bpm: 64, swing: 50, bars: 4, unlock: "gacha", accent: "#7fb2ff", kind: "seq" },
{ id: "highway-dash", itemId: "rec-highway-dash", title_ja: "疾走ハイウェイ", title_en: "Highway Dash", genre: "pop-rock", key: "A minor / C major", bpm: 132, swing: 50, bars: 8, unlock: "default", accent: "#ff7a3c", kind: "seq" },
{ id: "slap-street", itemId: "rec-slap-street", title_ja: "スラップ・ストリート", title_en: "Slap Street", genre: "funk", key: "D dorian", bpm: 98, swing: 62, bars: 8, unlock: "gacha", accent: "#a55eea", kind: "seq" },
{ id: "piano-garden", itemId: "rec-piano-garden", title_ja: "ピアノ・ガーデン", title_en: "Piano Garden", genre: "piano / canon progression", key: "D major", bpm: 86, swing: 50, bars: 8, unlock: "default", accent: "#6fce8b", kind: "seq" },
{ id: "radio-blues", itemId: "rec-radio-blues", title_ja: "ラジオ・ブルース", title_en: "Radio Blues", genre: "blues", key: "B♭ major", bpm: 112, swing: 50, bars: 12, unlock: "default", accent: "#d98a3c", kind: "audio", dur: 26.94 }
];
function trackMeta(id) { for (var i = 0; i < TRACKS.length; i++) if (TRACKS[i].id === id) return TRACKS[i]; return null; }
function tracks() { return TRACKS.map(function (t) { var o = {}; for (var k in t) o[k] = t[k]; return o; }); }
function clampPitch(p) {
  p = Number(p);
  if (!isFinite(p) || p <= 0) p = 1;
  p = Math.max(0.5, Math.min(1.5, p));
  if (Math.abs(p - 1) <= 0.02) p = 1;
  return p;
}
var pitchValue = 1;
function getPitch() { return pitchValue; }
function setPitchValue(p) { pitchValue = clampPitch(p); return pitchValue; }
function totalSteps(t) { return t ? t.bars * 16 : 0; }
function stepDur(t, pitch) {
  if (!t) return null;
  var pr = pitch > 0 ? pitch : 1;
  if (t.kind === "audio") return (t.dur || 0) / (t.bars * 16) / pr;
  return 60 / t.bpm / 4 / pr;
}
function loopMs(t, pitch) { var sd = stepDur(t, pitch); return sd == null ? null : Math.round(sd * totalSteps(t) * 1000); }
function rpmRate(rpm, pitch) { var base = rpm === 45 ? 0.75 : (100 / 3 / 60); return base * (pitch > 0 ? pitch : 1); }
function clampPosition(positionMs, durationMs) {
  var d = Number(durationMs) || 0, p = Number(positionMs) || 0;
  if (p < 0) p = 0;
  if (d > 0 && p > d) p = d;
  return p;
}
function deckState(input) {
  input = input || {};
  var pitch = clampPitch(input.pitch == null ? pitchValue : input.pitch);
  var modes = { shuffle: !!(input.modes && input.modes.shuffle), repeat: (input.modes && input.modes.repeat) || "one" };
  if (input.demo && input.demo.active) {
    var dd = Number(input.demo.durationMs) || 214000;
    return { deckId: null, playing: !!input.demo.playing, positionMs: clampPosition(input.demo.progressMs, dd), durationMs: dd, pitch: pitch, modes: modes, source: "demo" };
  }
  if (input.bgm && input.bgm.trackId) {
    var bd = Number(input.bgm.durationMs) || 0;
    return { deckId: input.bgm.trackId, playing: !!input.bgm.playing, positionMs: clampPosition(input.bgm.positionMs, bd), durationMs: bd, pitch: pitch, modes: modes, source: "bgm" };
  }
  return { deckId: null, playing: false, positionMs: 0, durationMs: 0, pitch: pitch, modes: modes, source: "none" };
}
function pickShuffle(cands, rng) {
  if (!cands.length) return null;
  var r = typeof rng === "function" ? rng() : Math.random();
  var i = Math.floor(r * cands.length);
  if (i < 0) i = 0;
  if (i >= cands.length) i = cands.length - 1;
  return cands[i];
}
function queueNext(state) {
  var owned = (state && state.owned) || [];
  if (!owned.length) return null;
  if (state.shuffle) {
    var cands = owned.filter(function (id) { return id !== state.deckId; });
    if (!cands.length) return owned[0];
    return pickShuffle(cands, state.rng);
  }
  var idx = owned.indexOf(state.deckId);
  return owned[(idx + 1) % owned.length];
}
function boundary(state) {
  var owned = (state && state.owned) || [];
  var modes = (state && state.modes) || { shuffle: false, repeat: "one" };
  if (!owned.length) return { action: "continue", id: null };
  if (modes.repeat === "one") return { action: "continue", id: null };
  if (modes.repeat === "all") {
    var nx = queueNext({ owned: owned, deckId: state.deckId, shuffle: !!modes.shuffle, rng: state.rng });
    if (nx && nx !== state.deckId) return { action: "advance", id: nx };
    return { action: "continue", id: null };
  }
  if (modes.shuffle) {
    var played = state.cyclePlayed || {};
    var left = owned.filter(function (id) { return !played[id]; });
    if (!left.length) return { action: "stop", id: null };
    var pk = pickShuffle(left, state.rng);
    return pk ? { action: "advance", id: pk } : { action: "stop", id: null };
  }
  var idx = owned.indexOf(state.deckId);
  if (idx < 0 || idx >= owned.length - 1) return { action: "stop", id: null };
  return { action: "advance", id: owned[idx + 1] };
}
function stepIntensity(t, i) {
  var bar = Math.floor(i / 16), s = i % 16, v = 0;
  try {
    if (t.lead && t.lead[bar] && t.lead[bar][s] != null) v += 2;
    if (t.bass && t.bass[bar] && t.bass[bar][s] != null) v += 1;
    if (Array.isArray(t.chord_steps) && t.chord_steps.indexOf(s) >= 0) v += 1;
    if (Array.isArray(t.drums)) t.drums.forEach(function (d) { for (var k in d) if (Array.isArray(d[k])) v += (Number(d[k][s]) || 0) / 127; });
  } catch (e) {}
  return v;
}
function intensityOf(t) {
  if (!t || t.kind === "audio" || !t.lead) return null;
  var total = totalSteps(t), out = [];
  for (var i = 0; i < total; i++) out.push(stepIntensity(t, i));
  return out;
}
function r3(v) { return Math.round(v * 1000) / 1000; }
function sabiOf(t) {
  if (!t) return { ok: true, loaded: false, available: false, sabi: null };
  if (t.kind === "audio" || !t.lead) return { ok: true, loaded: true, available: false, reason: "audio-track-no-parts", trackId: t.id, sabi: null };
  var total = totalSteps(t), sd = 60 / t.bpm / 4, W = 8, inten = intensityOf(t);
  var best = -1, bestStep = 0;
  for (var st = 0; st + W <= total; st++) {
    var sum = 0;
    for (var j = 0; j < W; j++) sum += inten[st + j];
    if (sum > best) { best = sum; bestStep = st; }
  }
  return { ok: true, loaded: true, available: true, trackId: t.id,
    sabi: { step: bestStep, totalSteps: total, fraction: r3(bestStep / total), atMs: Math.round(bestStep * sd * 1000), loopMs: Math.round(total * sd * 1000), windowSteps: W, intensity: r3(best) } };
}
function stableStringify(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(stableStringify).join(",") + "]";
  return "{" + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ":" + stableStringify(v[k]); }).join(",") + "}";
}
function selfTest(data) {
  var checks = [];
  function ck(name, ok) { checks.push({ name: name, ok: !!ok }); }
  ck("ledger-10", TRACKS.length === 10 && TRACKS.filter(function (t) { return t.unlock === "default"; }).length === 6 && TRACKS.filter(function (t) { return t.unlock === "shop"; }).length === 2 && TRACKS.filter(function (t) { return t.unlock === "gacha"; }).length === 2);
  ck("pitch-clamp-detent", clampPitch(2) === 1.5 && clampPitch(0.1) === 0.5 && clampPitch(1.01) === 1 && clampPitch(1.03) === 1.03);
  ck("rpm", Math.abs(rpmRate(33, 1) - 0.55555) < 0.001 && rpmRate(45, 1) === 0.75);
  ck("demo-vector", deckState({ demo: { active: true, playing: true, progressMs: 999999, durationMs: 214000 } }).positionMs === 214000 && deckState({ demo: { active: true }, bgm: { trackId: "x", playing: true } }).source === "demo");
  ck("queue-sequential", queueNext({ owned: ["a", "b", "c"], deckId: "a" }) === "b" && queueNext({ owned: ["a", "b", "c"], deckId: "c" }) === "a");
  ck("boundary-off-stop", boundary({ owned: ["a", "b"], deckId: "b", modes: { repeat: "off" } }).action === "stop" && boundary({ owned: ["a", "b"], deckId: "a", modes: { repeat: "off" } }).id === "b");
  ck("boundary-one-continue", boundary({ owned: ["a", "b"], deckId: "a", modes: { repeat: "one" } }).action === "continue");
  if (data && data.tracks) {
    var byId = {}; data.tracks.forEach(function (t) { byId[t.id] = t; });
    var expect = { "midnight-window": [227.273, 0], "marine-drive": [147.059, 116], "8bit-adventure": [113.636, 1], "afternoon-bossa": [129.310, 4], "neon-circuit": [117.188, 0], "sea-of-stardust": [234.375, 25], "highway-dash": [113.636, 3], "slap-street": [153.061, 10], "piano-garden": [174.419, 11] };
    var okSd = true, okSabi = true;
    Object.keys(expect).forEach(function (id) {
      var t = byId[id]; if (!t) { okSd = false; okSabi = false; return; }
      if (Math.abs(stepDur(t, 1) * 1000 - expect[id][0]) > 0.01) okSd = false;
      var s = sabiOf(t); if (!s.available || s.sabi.step !== expect[id][1]) okSabi = false;
    });
    ck("stepDur-vectors", okSd);
    ck("sabi-vectors", okSabi);
    var rb = sabiOf(byId["radio-blues"]);
    ck("audio-sabi-unavailable", rb.available === false && rb.reason === "audio-track-no-parts");
    ck("ledger-matches-data", TRACKS.every(function (m, i) { var t = data.tracks[i]; return t && t.id === m.id && t.bpm === m.bpm && t.bars === m.bars && t.unlock === m.unlock; }));
  }
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { total: checks.length, passed: passed, ok: passed === checks.length, checks: checks };
}
global.TurntableCoreV2 = {
  marker: MARKER, tracks: tracks, trackMeta: trackMeta,
  clampPitch: clampPitch, getPitch: getPitch, setPitchValue: setPitchValue,
  totalSteps: totalSteps, stepDur: stepDur, loopMs: loopMs, rpmRate: rpmRate,
  clampPosition: clampPosition, deckState: deckState,
  queueNext: queueNext, boundary: boundary, pickShuffle: pickShuffle,
  stepIntensity: stepIntensity, intensityOf: intensityOf, sabiOf: sabiOf,
  stableStringify: stableStringify, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
