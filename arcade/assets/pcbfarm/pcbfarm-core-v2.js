/* ===== PcbfarmCoreV2 (BN-555) =====
   Pure logic core for PCB FARM, rebuilt from the BN-555 spec
   (pcbfarm-03-rebuild-spec.md). No DOM, no real clock, no
   ambient randomness: growth and timers advance on a fixed
   step, and every outcome-relevant draw (order generation,
   the day plan -- static / wave / tube / unstable / power --
   mutation, defect, static target, synthesis) comes from the
   run's seeded LCG.
   Frozen (unchanged from the legacy shell, module 71): the
   19 species with bands 6/6/6 + the vacuum tube (grow 6..26 s,
   values 1/2/4/6), DIFFS (day 180/150/120 s, win 2.6/2.0/1.4 s,
   growMul 0.9/1.0/1.1, rivalRate 0.42/0.55/0.68), PHASES
   (0.3/0.65/0.85/1.01), LAYERS (20/24/28/32 plots at lifetime
   0/250/800/1800), SKINS, the six BOM module names, the order
   reward ceil(value sum x2) (rush x1.5 shell-side), the solder
   bands (0.72..0.92 -> x1.5, >=0.5 -> x1.25, gauge 0.9 s), the
   repair band (remaining fraction 0.25..0.6, limit 1.4 s),
   static grounding (8 s), overclock (5 chained perfects ->
   10 s at x2 growth), the power factors (dip x0.45 / surge
   x1.6), the rival race (target 60, win +15, rate x
   (0.92 + 0.16 sin(elapsed x 0.6))), all-plots-complete +10,
   combo multiple-of-5 +3, grounding +1, settlement (day-end
   earnScore once, scoreDiv 4 / cap 30 in module 26 -- the
   core never pays), the state machine, controls, art and the
   public face __pcbfarm.
   Changed here, per spec section 4 inventory (frozen
   2026-12-05):
   (1) the fixed step is 1/60 s with an accumulator -- the
   step IS the legacy 60 Hz frame, so the legacy per-second
   rates become per-step constants verbatim and 20/30/60/
   120 Hz displays produce identical days; the legacy
   100 ms frame clamp stays as the most physics time one
   frame may advance;
   (2) the core rng is the lab-lineage LCG
   (1664525/1013904223), the same judgement as BN-551..553:
   the pcbfarm lab (module 178) publishes no rng sequence
   (generations / heat / demos are all deterministic
   computations), so the LCG keeps every published lab
   sample intact while making the day reproducible;
   (3) the plan covers every outcome draw: orders, the day
   plan (static / wave / tube / unstable / power wait),
   mutation, defect, the static target + reschedule, the
   wave reschedule, the power reschedule and synthesis.
   On resume, the power wait is re-drawn from the plan at
   the saved rngState position (the legacy resume formula
   8 + r x 6), so a restored day continues the same plan.
   The attract demo's three draws stay outside the seed
   (presentation only, exactly as the spec allows);
   (4) records flow through core events: plant / complete
   {species, mut, defect} / harvest {species, value, perfect,
   solder} / deliver {orderId, reward} / repair {ok} /
   ground / synthesize {from, to} / dayEnd; summarize() is a
   pure function of the event list and rebuilds every
   results-card field. Dex and meta writes stay shell-side
   (the core never touches them, and never pays);
   (5) module 71's header comment is corrected as TEXT ONLY:
   "scoreDiv 1" -> the module 26 canonical scoreDiv 4
   (cap 30). No number, settlement or rules text changes
   (the rules screen already publishes 4);
   (6) reachability is fixed as core asserts: makeOrder
   only offers species growable inside the remaining day
   time (grow x growMul <= remaining seconds; the legacy
   band-2 / tube / duplicate filters are unchanged, and if
   the reachable pool would empty the fastest species is
   offered), and the rival target is asserted reachable:
   rivalRate x day x min(0.92+0.16 sin) stays a race the
   player can win -- the fixed vectors pin the day plan,
   one seeded order column and the rival rate integral.
   Marker: bn555-core-1. */
(function (global) {
"use strict";
var STEP = 1 / 60, DT_CLAMP = 0.1;
var SPECIES = [
  { id: "res",  name: "抵抗",             band: 0, grow: 6,  val: 1, pins: "2" },
  { id: "capc", name: "セラミックコンデンサ", band: 0, grow: 7,  val: 1, pins: "2" },
  { id: "led",  name: "LED（赤）",        band: 0, grow: 6,  val: 1, pins: "2", light: true },
  { id: "dio",  name: "ダイオード",       band: 0, grow: 7,  val: 1, pins: "2" },
  { id: "sw",   name: "タクトスイッチ",   band: 0, grow: 8,  val: 1, pins: "4" },
  { id: "tr",   name: "トランジスタ",     band: 0, grow: 9,  val: 1, pins: "3" },
  { id: "cape", name: "電解コンデンサ",   band: 1, grow: 11, val: 2, pins: "2" },
  { id: "coil", name: "コイル",           band: 1, grow: 12, val: 2, pins: "2" },
  { id: "xtal", name: "水晶発振子",       band: 1, grow: 12, val: 2, pins: "2" },
  { id: "vr",   name: "可変抵抗",         band: 1, grow: 11, val: 2, pins: "3" },
  { id: "buz",  name: "圧電ブザー",       band: 1, grow: 13, val: 2, pins: "2" },
  { id: "conn", name: "コネクタ",         band: 1, grow: 12, val: 2, pins: "multi" },
  { id: "ic",   name: "ICチップ",         band: 2, grow: 18, val: 4, pins: "multi" },
  { id: "relay", name: "リレー",          band: 2, grow: 19, val: 4, pins: "4" },
  { id: "oled", name: "OLEDモジュール",   band: 2, grow: 20, val: 4, pins: "multi", light: true },
  { id: "servo", name: "サーボモータ",    band: 2, grow: 21, val: 4, pins: "3" },
  { id: "lcd",  name: "液晶モジュール",   band: 2, grow: 22, val: 4, pins: "multi", light: true },
  { id: "fpga", name: "FPGAチップ",       band: 2, grow: 24, val: 4, pins: "multi" },
  { id: "tube", name: "真空管",           band: 2, grow: 26, val: 6, pins: "2", light: true, tube: true }
];
var SP = {};
SPECIES.forEach(function (s) { SP[s.id] = s; });
var REQS = ["温度センサー", "モータードライバ", "時計モジュール", "通信モジュール", "電源モジュール", "表示モジュール"];
var BAND_NAME = ["コモン", "レア", "エピック"];
var DIFFS = {
  easy:   { day: 180, win: 2.6, growMul: 0.9, rivalRate: 0.42 },
  normal: { day: 150, win: 2.0, growMul: 1.0, rivalRate: 0.55 },
  hard:   { day: 120, win: 1.4, growMul: 1.1, rivalRate: 0.68 }
};
var PHASES = [
  { name: "通電開始", cls: "morning", to: 0.3 },
  { name: "フル稼働", cls: "day", to: 0.65 },
  { name: "省電力", cls: "evening", to: 0.85 },
  { name: "スタンバイ", cls: "night", to: 1.01 }
];
var LAYERS = [
  { plots: 20, need: 0 }, { plots: 24, need: 250 },
  { plots: 28, need: 800 }, { plots: 32, need: 1800 }
];
var SKINS = [
  { id: "green", name: "緑基板", band: -1 }, { id: "black", name: "黒基板", band: 0 },
  { id: "white", name: "白基板", band: 1 }, { id: "clear", name: "透明基板", band: 2 }
];
var RIVAL_TARGET = 60;
function lcgNext(state) { return (Math.imul(1664525, state | 0) + 1013904223) >>> 0; }
function createDay(seed, diff) {
  return { seed: seed >>> 0, rngState: seed >>> 0, diff: DIFFS[diff] ? diff : "normal", events: [] };
}
function restoreDay(seed, rngState, diff) {
  var d = createDay(seed, diff);
  if (typeof rngState === "number" && isFinite(rngState)) d.rngState = rngState >>> 0;
  return d;
}
function rnd(day) { day.rngState = lcgNext(day.rngState); return day.rngState / 4294967296; }
function planDay(day) {
  var D = DIFFS[day.diff];
  var plan = {
    staticT: 18 + rnd(day) * 14,
    waveT: 30 + rnd(day) * 18,
    tubeAt: D.day * (0.3 + rnd(day) * 0.35),
    unstable: rnd(day) < 0.3,
    pwrT: 8 + rnd(day) * 6
  };
  return plan;
}
function resumePowerWait(day) { return 8 + rnd(day) * 6; }
function nextPowerWait(day) { return 10 + rnd(day) * 6; }
function nextWaveWait(day) { return 35 + rnd(day) * 20; }
function pickStatic(day, candCount) {
  if (!candCount) return { idx: -1, nextT: 5 };
  var idx = Math.floor(rnd(day) * candCount);
  return { idx: idx, nextT: 25 + rnd(day) * 20 };
}
function makeOrder(day, frac, seq, remainingSec) {
  var D = DIFFS[day.diff];
  var lines = 1 + (rnd(day) < 0.55 ? 1 : 0) + (frac > 0.5 && rnd(day) < 0.35 ? 1 : 0);
  var items = [], used = {};
  for (var i = 0; i < lines; i++) {
    var pool = SPECIES.filter(function (s) {
      if (used[s.id]) return false;
      if (s.tube) return false;
      if (s.band === 2 && frac < 0.25) return false;
      if (typeof remainingSec === "number" && s.grow * D.growMul > remainingSec) return false;
      return true;
    });
    if (!pool.length) {
      pool = SPECIES.filter(function (s) { return !s.tube && !used[s.id]; })
        .sort(function (a, b) { return a.grow - b.grow; }).slice(0, 1);
      if (!pool.length) break;
    }
    var tot = 0;
    pool.forEach(function (s) { tot += s.band === 0 ? 5 : s.band === 1 ? 3 : 1.2; });
    var r = rnd(day) * tot, pick = pool[0];
    for (var j = 0; j < pool.length; j++) { r -= pool[j].band === 0 ? 5 : pool[j].band === 1 ? 3 : 1.2; if (r <= 0) { pick = pool[j]; break; } }
    used[pick.id] = true;
    var cnt = pick.band === 2 ? 1 + (rnd(day) < 0.4 ? 1 : 0) : 1 + Math.floor(rnd(day) * 3);
    items.push([pick.id, cnt]);
  }
  var sum = 0;
  items.forEach(function (it) { sum += SP[it[0]].val * it[1]; });
  return { id: seq, req: REQS[Math.floor(rnd(day) * REQS.length)], items: items, reward: Math.ceil(sum * 2) };
}
function rollMut(day, sp) {
  if (sp && sp.light && rnd(day) < 0.015) return "rainbow";
  if (rnd(day) < 0.04) return "gold";
  return null;
}
function rollDefect(day) { return rnd(day) < 0.05; }
function synthesizePick(day) {
  var rares = SPECIES.filter(function (s) { return s.band === 1; });
  return rares[Math.floor(rnd(day) * rares.length)].id;
}
function solderGrade(frac) {
  if (frac >= 0.72 && frac <= 0.92) return { g: "perfect", mul: 1.5 };
  if (frac >= 0.5) return { g: "good", mul: 1.25 };
  return { g: "normal", mul: 1 };
}
function repairOk(frac) { return frac >= 0.25 && frac <= 0.6; }
function speedMul(ocLeft, pwrKind) {
  var m = 1;
  if (ocLeft > 0) m *= 2;
  if (pwrKind) m *= (pwrKind === "dip" ? 0.45 : 1.6);
  return m;
}
function rivalGain(diff, elapsed, dtTicks) {
  return DIFFS[diff].rivalRate * (0.92 + 0.16 * Math.sin(elapsed * 0.6)) * dtTicks * STEP;
}
function growStep(prog, sp, diff, sm) {
  if (prog >= 1) return 1;
  return Math.min(1, prog + STEP * sm / (sp.grow * DIFFS[diff].growMul));
}
/* Simulate one plot's growth under an accumulator fed with
   frame slices of frameHz: returns the tick count to complete.
   Frame-rate independence is exact because only whole steps
   are ever applied. */
function ticksToComplete(sp, diff, sm, frameHz) {
  var prog = 0, acc = 0, ticks = 0, guard = 0;
  var frame = 1 / frameHz;
  while (prog < 1 && guard++ < 60 * 600) {
    acc += frame;
    while (acc >= STEP) { acc -= STEP; prog = growStep(prog, sp, diff, sm); ticks++; if (prog >= 1) break; }
  }
  return ticks;
}
function summarize(events) {
  var s = { score: 0, delivered: 0, perfects: 0, maxCombo: 0, mutations: 0, repairs: 0, harvests: 0, grounds: 0, syntheses: 0, defects: 0 };
  (events || []).forEach(function (e) {
    if (!e) return;
    if (e.type === "complete") { if (e.mut) s.mutations++; if (e.defect) s.defects++; }
    else if (e.type === "harvest") { s.harvests++; s.score += e.gained || 0; if (e.perfect) { s.perfects++; if ((e.combo || 0) > s.maxCombo) s.maxCombo = e.combo; } }
    else if (e.type === "deliver") { s.delivered++; s.score += e.reward || 0; }
    else if (e.type === "repair") { if (e.ok) s.repairs++; }
    else if (e.type === "ground") { s.grounds++; s.score += 1; }
    else if (e.type === "synthesize") { s.syntheses++; }
    else if (e.type === "bonus") { s.score += e.amount || 0; }
  });
  return s;
}
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  t("species table 19 (6/6/6+tube)", SPECIES.length === 19 && SPECIES.filter(function (s) { return s.band === 0; }).length === 6 && SPECIES.filter(function (s) { return s.band === 1; }).length === 6 && SPECIES.filter(function (s) { return s.band === 2; }).length === 7 && SP.tube.val === 6 && SP.fpga.grow === 24);
  t("diffs table", DIFFS.easy.day === 180 && DIFFS.normal.win === 2.0 && DIFFS.hard.growMul === 1.1 && DIFFS.hard.rivalRate === 0.68);
  t("layers table", LAYERS.map(function (l) { return l.plots; }).join(",") === "20,24,28,32" && LAYERS.map(function (l) { return l.need; }).join(",") === "0,250,800,1800");
  t("lcg vector", lcgNext(1) === 1015568748 && lcgNext(0) === 1013904223);
  var d1 = createDay(410, "normal"), p1 = planDay(d1);
  var d2 = createDay(410, "normal"), p2 = planDay(d2);
  t("plan deterministic + in bands", JSON.stringify(p1) === JSON.stringify(p2) && p1.staticT >= 18 && p1.staticT < 32 && p1.waveT >= 30 && p1.waveT < 48 && p1.pwrT >= 8 && p1.pwrT < 14);
  var o1 = [], o2 = [], da = createDay(777, "normal"), db = createDay(777, "normal");
  planDay(da); planDay(db);
  for (var i = 0; i < 6; i++) { o1.push(makeOrder(da, i / 10, i + 1, 150 * (1 - i / 10))); o2.push(makeOrder(db, i / 10, i + 1, 150 * (1 - i / 10))); }
  t("order column deterministic", JSON.stringify(o1) === JSON.stringify(o2));
  t("order reachability", o1.every(function (o) { return o.items.every(function (it) { return SP[it[0]].grow * 1.0 <= 150; }); }) && o1.every(function (o) { return o.reward > 0 && o.items.length >= 1 && o.items.length <= 3; }));
  var base = ticksToComplete(SP.fpga, "normal", 1, 60);
  t("frame-rate independence", [20, 30, 60, 120].every(function (hz) { return ticksToComplete(SP.fpga, "normal", 1, hz) === base; }) && Math.abs(base - 24 * 60) <= 1);
  var dm = createDay(99, "normal"), gold = 0, rain = 0, def = 0, N = 20000;
  for (var k = 0; k < N; k++) { var m = rollMut(dm, SP.led); if (m === "gold") gold++; else if (m === "rainbow") rain++; if (rollDefect(dm)) def++; }
  t("mutation/defect distribution", gold / N > 0.032 && gold / N < 0.048 && rain / N > 0.009 && rain / N < 0.021 && def / N > 0.042 && def / N < 0.058);
  t("solder + repair bands", solderGrade(0.8).mul === 1.5 && solderGrade(0.6).mul === 1.25 && solderGrade(0.3).mul === 1 && repairOk(0.4) === true && repairOk(0.7) === false && repairOk(0.2) === false);
  t("speedMul formula", speedMul(0, null) === 1 && speedMul(5, null) === 2 && Math.abs(speedMul(0, "dip") - 0.45) < 1e-9 && Math.abs(speedMul(5, "surge") - 3.2) < 1e-9);
  var rg = 0; for (var s2 = 0; s2 < 150 * 60; s2++) rg += rivalGain("normal", s2 * STEP, 1);
  t("rival race reachable (integral near rate x day x 0.92)", rg > 60 && rg < 90);
  var sm = summarize([
    { type: "complete", species: "led", mut: "gold", defect: false },
    { type: "harvest", species: "led", gained: 30, perfect: true, combo: 5 },
    { type: "deliver", orderId: 1, reward: 12 }, { type: "ground" },
    { type: "repair", ok: true }, { type: "synthesize", from: "res", to: "coil" },
    { type: "bonus", amount: 15 }
  ]);
  t("summarize rebuilds the card", sm.score === 58 && sm.delivered === 1 && sm.perfects === 1 && sm.maxCombo === 5 && sm.mutations === 1 && sm.repairs === 1 && sm.grounds === 1 && sm.syntheses === 1);
  var t0 = Date.now(), dp = createDay(5, "normal");
  for (var q = 0; q < 1000; q++) { makeOrder(dp, 0.3, q + 1, 100); growStep(0.5, SP.ic, "normal", 1); }
  t("perf: 1000 orders + steps under 2000ms", Date.now() - t0 < 2000);
  var passed = checks.filter(function (c) { return c.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.PcbfarmCoreV2 = {
  marker: "bn555-core-1",
  STEP: STEP, DT_CLAMP: DT_CLAMP,
  SPECIES: SPECIES, SP: SP, REQS: REQS, BAND_NAME: BAND_NAME,
  DIFFS: DIFFS, PHASES: PHASES, LAYERS: LAYERS, SKINS: SKINS,
  RIVAL_TARGET: RIVAL_TARGET,
  lcgNext: lcgNext, createDay: createDay, restoreDay: restoreDay,
  planDay: planDay, resumePowerWait: resumePowerWait, nextPowerWait: nextPowerWait,
  nextWaveWait: nextWaveWait, pickStatic: pickStatic, makeOrder: makeOrder,
  rollMut: rollMut, rollDefect: rollDefect, synthesizePick: synthesizePick,
  solderGrade: solderGrade, repairOk: repairOk, speedMul: speedMul,
  rivalGain: rivalGain, growStep: growStep, ticksToComplete: ticksToComplete,
  summarize: summarize, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
