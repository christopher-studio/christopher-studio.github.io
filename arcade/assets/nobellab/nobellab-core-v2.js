/* ===== NobelLabCoreV2 (BN-567) =====
   Pure logic core for the Nobel Lab, rebuilt from the
   BN-567 spec (nobellab-03-rebuild-spec.md). No DOM, no
   storage, no coins, and NO randomness: the legacy title
   was already fully deterministic (random-call count 0
   in module 101), so no seed is introduced (spec 4-2).
   The core holds the canonical experiment ledger (8
   experiments verbatim from module 101), the pure
   evaluator, the CRISPR complement rule, the canonical
   record lookup (year + category, first match -- the
   legacy recordFor rule, now a pure function over a
   records array), and the lab failure-condition table
   (FAILS, moved up from module 212 so the failure
   vectors are fixed with the ledger; spec 4-3).
   Frozen: all 8 fact pairings, every score formula and
   success band, goals/names (ja/en), control definitions
   and defaults, settlement (5 coins on first success x8,
   key nobellab:<id>:v1, cap 40 -- shell side, module 101
   via module 26 earn; the core never pays), every save
   key (arcade-nobellab-v1 / arcade-nobel-lab449-v1,
   unchanged shape, no seed field added; spec 4-5), the
   explanation unlock rule (canonical record only), and
   the public faces __nobellab / __nobelLab449.
   Canvas drawing stays in the shell (spec 4-1). The
   rules text (module 38, nobellabView) was re-checked
   against the implementation (688 prizes, 8 experiments,
   5 coins, A<->T / C<->G complement): no text change
   (spec 4-6). assets/nobel-data.js is untouched.
   Marker: bn567-core-1. */
(function (global) {
"use strict";
var EXPERIMENTS = [
    { id: "gravwave", y: 2017, c: "physics",
      name: { ja: "重力波の波紋", en: "Gravitational-wave ripples" },
      goal: { ja: "2つの重い天体を近づけて合体させ、検出できる強さの波紋（振幅25以上）を出す", en: "Bring two heavy bodies together until they merge and the ripple is detectable (amplitude 25+)" },
      a: { label: { ja: "天体の重さ", en: "Mass" }, min: 2, max: 20, step: 1, def: 6 },
      b: { label: { ja: "天体の間隔", en: "Separation" }, min: 2, max: 12, step: 1, def: 10 } },
    { id: "blueled", y: 2014, c: "physics",
      name: { ja: "青色LEDと白い光", en: "Blue LED and white light" },
      goal: { ja: "青色LEDを強く光らせ、黄色の蛍光体と合わせて白い光にする（青180以上・蛍光体140〜220）", en: "Drive the blue LED hard and blend the yellow phosphor to make white light (blue 180+, phosphor 140-220)" },
      a: { label: { ja: "青色LEDの強さ", en: "Blue LED intensity" }, min: 0, max: 255, step: 5, def: 40 },
      b: { label: { ja: "黄色蛍光体の量", en: "Yellow phosphor" }, min: 0, max: 255, step: 5, def: 40 } },
    { id: "neutrino", y: 2015, c: "physics",
      name: { ja: "ニュートリノ振動", en: "Neutrino oscillation" },
      goal: { ja: "飛ぶ距離を変えて、ミューニュートリノがタウニュートリノへ変わる割合を85%以上にする", en: "Vary the flight distance until over 85% of muon neutrinos have changed into tau neutrinos" },
      a: { label: { ja: "飛ぶ距離 (km)", en: "Flight distance (km)" }, min: 0, max: 1200, step: 25, def: 100 },
      b: null },
    { id: "atto", y: 2023, c: "physics",
      name: { ja: "アト秒パルスで電子を撮る", en: "Attosecond snapshot of an electron" },
      goal: { ja: "ストロボの遅れを、電子が山にいる瞬間（380〜620）に合わせる", en: "Time the strobe delay to the electron's peak (380-620)" },
      a: { label: { ja: "パルスの遅れ", en: "Pulse delay" }, min: 0, max: 1000, step: 10, def: 0 },
      b: null },
    { id: "tweezers", y: 2018, c: "physics",
      name: { ja: "光ピンセット", en: "Optical tweezers" },
      goal: { ja: "レーザーの強さを、ビーズを掴めるが壊さない範囲（45〜70）に合わせる", en: "Set the laser power where it holds the bead without destroying it (45-70)" },
      a: { label: { ja: "レーザーの強さ", en: "Laser power" }, min: 0, max: 100, step: 1, def: 20 },
      b: null },
    { id: "qdot", y: 2023, c: "chemistry",
      name: { ja: "量子ドットの色", en: "Quantum-dot colour" },
      goal: { ja: "粒の大きさを、緑に光る大きさ（4.5 nm の前後0.4以内）に合わせる", en: "Size the particle to the green-emitting size (4.5 nm, within 0.4)" },
      a: { label: { ja: "粒の大きさ (0.1 nm)", en: "Particle size (0.1 nm)" }, min: 20, max: 100, step: 1, def: 80 },
      b: null },
    { id: "crispr", y: 2020, c: "chemistry",
      name: { ja: "CRISPRのガイドRNA", en: "CRISPR guide RNA" },
      goal: { ja: "標的DNAに相補的なガイドRNAを作る（A↔T、C↔G）。塩基ボタンを押すと次の塩基に変わる", en: "Build the guide RNA complementary to the target DNA (A-T, C-G). Tap a base to cycle it" },
      a: null, b: null, targetSeq: "ACGTA" },
    { id: "battery", y: 2019, c: "chemistry",
      name: { ja: "リチウムイオン電池", en: "Lithium-ion battery" },
      goal: { ja: "リチウムイオンを片側へ集めて充電する。満充電の手前（85〜95%）で止めるのが長持ちのコツ", en: "Shuttle the lithium ions to one side to charge — stop just before full (85-95%) for a long life" },
      a: { label: { ja: "充電量 (%)", en: "Charge (%)" }, min: 0, max: 100, step: 1, def: 20 },
      b: null }
  ];
var FAILS = {
gravwave: { vals: { a: 2, b: 12 }, ja: "軽い天体を遠くに置く — 波紋が弱すぎて検出できない", en: "Light bodies far apart — the ripple is too weak to detect" },
blueled: { vals: { a: 200, b: 255 }, ja: "蛍光体を入れすぎる — 黄色に寄りすぎて白にならない", en: "Too much phosphor — the mix tips yellow and never turns white" },
neutrino: { vals: { a: 600 }, ja: "ちょうど1周期飛ばす — 元のニュートリノに戻ってしまう", en: "Fly exactly one full period — it swings back to the original neutrino" },
atto: { vals: { a: 0 }, ja: "遅れゼロで撮る — 電子が山にいない瞬間を撮ってしまう", en: "Shoot with zero delay — the snapshot misses the electron's peak" },
tweezers: { vals: { a: 100 }, ja: "レーザーを最大にする — 掴む前にビーズが壊れる", en: "Laser at maximum — the bead is destroyed before it is held" },
qdot: { vals: { a: 100 }, ja: "粒を大きくしすぎる — 緑を通り越して色がずれる", en: "Particle far too large — the colour slides past green" },
crispr: { vals: { seq: ["A", "A", "A", "A", "A"] }, ja: "相補でないガイドRNA — 標的にほとんど合わない", en: "A non-complementary guide RNA — it barely matches the target" },
battery: { vals: { a: 100 }, ja: "満充電まで詰め込む — 長持ちの範囲を超えて劣化する", en: "Charge to a hard 100% — past the long-life band, it degrades" }
};
var BYID = {}; EXPERIMENTS.forEach(function (e) { BYID[e.id] = e; });
function complement(ch) { return { A: "T", T: "A", C: "G", G: "C" }[ch]; }
function requiredSeq(exp) { if (!exp || !exp.targetSeq) return null; return exp.targetSeq.split("").map(complement).join(""); }
function evaluateExperiment(exp, s) {
    var score = 0, success = false;
    if (exp.id === "gravwave") { var amp = s.a * s.a / (s.b * s.b) * 10; score = Math.min(1, amp / 25); success = amp >= 25; }
    else if (exp.id === "blueled") { var inB = s.a >= 180, inP = s.b >= 140 && s.b <= 220; score = (Math.min(1, s.a / 180) + (inP ? 1 : Math.max(0, 1 - Math.abs(s.b - 180) / 180))) / 2; success = inB && inP; }
    else if (exp.id === "neutrino") { var p = Math.pow(Math.sin(Math.PI * s.a / 600), 2); score = p; success = p >= 0.85; }
    else if (exp.id === "atto") { var g = Math.exp(-Math.pow(s.a - 500, 2) / (2 * 120 * 120)); score = g; success = s.a >= 380 && s.a <= 620; }
    else if (exp.id === "tweezers") { score = Math.exp(-Math.pow(s.a - 58, 2) / (2 * 22 * 22)); success = s.a >= 45 && s.a <= 70; }
    else if (exp.id === "qdot") { score = Math.max(0, 1 - Math.abs(s.a - 45) / 40); success = Math.abs(s.a - 45) <= 4; }
    else if (exp.id === "crispr") { var need = exp.targetSeq.split("").map(complement).join(""); var got = (s.seq || []).join(""); var m = 0; for (var i = 0; i < need.length; i++) if (got[i] === need[i]) m++; score = m / need.length; success = got === need; }
    else if (exp.id === "battery") { score = s.a >= 85 && s.a <= 95 ? 1 : (s.a < 85 ? s.a / 85 * 0.8 : Math.max(0, 1 - (s.a - 95) / 10)); success = s.a >= 85 && s.a <= 95; }
    return { score: Math.round(score * 1000) / 1000, success: success };
}
function expOf(id) { return BYID[id] || null; }
function ledger() { return EXPERIMENTS.slice(); }
function defaultsFor(exp) { return { a: exp.a ? exp.a.def : 0, b: exp.b ? exp.b.def : 0, seq: exp.targetSeq ? exp.targetSeq.split("").map(function () { return "A"; }) : [] }; }
/* Canonical record lookup: first record with the same
   year + category (the legacy recordFor rule, pure). */
function recordFor(records, expOrId) {
  var exp = typeof expOrId === "string" ? BYID[expOrId] : expOrId;
  if (!records || !exp) return null;
  for (var i = 0; i < records.length; i++) { var r = records[i]; if (r.y === exp.y && r.c === exp.c) return r; }
  return null;
}
function matchesFor(records, exp) {
  if (!records || !exp) return 0;
  var n = 0; for (var i = 0; i < records.length; i++) if (records[i].y === exp.y && records[i].c === exp.c) n++;
  return n;
}
var VECTOR_DEFAULT = { gravwave: 0.144, blueled: 0.222, neutrino: 0.25, atto: 0, tweezers: 0.225, qdot: 0.125, crispr: 0.2, battery: 0.188 };
var VECTOR_SUCCESS = {
  gravwave: [{ a: 20, b: 2 }, { a: 10, b: 6 }], blueled: [{ a: 200, b: 180 }], neutrino: [{ a: 300 }],
  atto: [{ a: 500 }], tweezers: [{ a: 58 }], qdot: [{ a: 45 }], crispr: [{ seq: ["T", "G", "C", "A", "T"] }], battery: [{ a: 90 }]
};
function selfTest() {
  var checks = [];
  function t(name, cond) { checks.push({ name: name, pass: !!cond }); }
  t("ledger: 8 experiments, physics 5 / chemistry 3, canonical order",
    EXPERIMENTS.length === 8 && EXPERIMENTS.filter(function (e) { return e.c === "physics"; }).length === 5 &&
    EXPERIMENTS.filter(function (e) { return e.c === "chemistry"; }).length === 3 &&
    EXPERIMENTS.map(function (e) { return e.id; }).join(",") === "gravwave,blueled,neutrino,atto,tweezers,qdot,crispr,battery");
  t("ledger pairings (year + category per experiment)",
    EXPERIMENTS.every(function (e) { return { gravwave: "2017:physics", blueled: "2014:physics", neutrino: "2015:physics", atto: "2023:physics", tweezers: "2018:physics", qdot: "2023:chemistry", crispr: "2020:chemistry", battery: "2019:chemistry" }[e.id] === e.y + ":" + e.c; }));
  var defOk = true;
  EXPERIMENTS.forEach(function (e) { var r = evaluateExperiment(e, defaultsFor(e)); if (r.success || r.score !== VECTOR_DEFAULT[e.id]) defOk = false; });
  t("fixed vector: default values all fail with the recorded scores", defOk);
  var sucOk = true;
  Object.keys(VECTOR_SUCCESS).forEach(function (id) { VECTOR_SUCCESS[id].forEach(function (v) { var r = evaluateExperiment(BYID[id], v); if (!r.success || r.score !== 1) sucOk = false; }); });
  t("fixed vector: success samples all score 1", sucOk);
  t("fixed vector: neutrino 150 is 0.5 and fails; qdot 41 succeeds at 0.9",
    (function () { var a = evaluateExperiment(BYID.neutrino, { a: 150 }); var b = evaluateExperiment(BYID.qdot, { a: 41 }); return a.score === 0.5 && !a.success && b.score === 0.9 && b.success; })());
  t("CRISPR complement table A<->T C<->G and required guide TGCAT for target ACGTA",
    complement("A") === "T" && complement("T") === "A" && complement("C") === "G" && complement("G") === "C" && requiredSeq(BYID.crispr) === "TGCAT");
  t("determinism: repeated evaluation is identical (no randomness)",
    EXPERIMENTS.every(function (e) { var v = defaultsFor(e); return JSON.stringify(evaluateExperiment(e, v)) === JSON.stringify(evaluateExperiment(e, v)); }));
  t("property: every experiment has a reachable success input",
    Object.keys(VECTOR_SUCCESS).length === 8 && Object.keys(VECTOR_SUCCESS).every(function (id) { return VECTOR_SUCCESS[id].some(function (v) { return evaluateExperiment(BYID[id], v).success; }); }));
  t("property: scores stay within 0..1 across each control range (coarse sweep)",
    EXPERIMENTS.every(function (e) {
      var aMin = e.a ? e.a.min : 0, aMax = e.a ? e.a.max : 0, bMin = e.b ? e.b.min : 0, bMax = e.b ? e.b.max : 0;
      for (var a = aMin; a <= aMax; a += Math.max(1, Math.floor((aMax - aMin) / 17)) || 1) { for (var b = bMin; b <= bMax; b += Math.max(1, Math.floor((bMax - bMin) / 5)) || 1) { var r = evaluateExperiment(e, { a: a, b: b, seq: ["A", "C", "G", "T", "A"] }); if (!(r.score >= 0 && r.score <= 1)) return false; } }
      return true;
    }));
  var syn = [{ y: 2017, c: "physics", l: ["X"] }, { y: 2017, c: "physics", l: ["Y"] }, { y: 2014, c: "physics", l: ["Z"] }];
  t("recordFor: first match by year+category, null when absent",
    recordFor(syn, "gravwave").l[0] === "X" && recordFor(syn, "blueled").l[0] === "Z" && recordFor(syn, "battery") === null && recordFor(null, "gravwave") === null);
  t("recordFor: synthetic ledger matches count (gravwave 2 in the synthetic set)",
    matchesFor(syn, BYID.gravwave) === 2 && matchesFor(syn, BYID.battery) === 0);
  var failOk = true;
  Object.keys(FAILS).forEach(function (id) { var f = FAILS[id]; var v = { a: typeof f.vals.a === "number" ? f.vals.a : 0, b: typeof f.vals.b === "number" ? f.vals.b : 0, seq: f.vals.seq || [] }; var r = evaluateExperiment(BYID[id], v); if (r.success) failOk = false; });
  t("FAILS table: 8 entries, every failure case really fails under the core evaluator",
    Object.keys(FAILS).length === 8 && failOk);
  t("core evaluator carries no random call (fully deterministic by construction)",
    String(evaluateExperiment).indexOf("Math." + "random") < 0 && String(recordFor).indexOf("Math." + "random") < 0);
  var passed = checks.filter(function (c) { return c.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.NobelLabCoreV2 = {
  marker: "bn567-core-1",
  EXPERIMENTS: EXPERIMENTS, FAILS: FAILS,
  expOf: expOf, ledger: ledger, defaultsFor: defaultsFor,
  complement: complement, requiredSeq: requiredSeq,
  evaluate: evaluateExperiment, evaluateExperiment: evaluateExperiment,
  recordFor: recordFor, matchesFor: matchesFor, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
