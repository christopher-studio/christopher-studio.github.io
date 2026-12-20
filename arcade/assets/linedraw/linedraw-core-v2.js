/* ===== BN-609: LinedrawCoreV2 =====
   Pure core for the line-drawing play tile (Hairline gallery +
   BN-444 lab). Marker bn609-core-1.
   Canonical home of: the 33-figure ledger (id / Japanese name /
   English name, in gallery display order), the daily motif
   (FNV-1a of the date string), the tracing practice trio
   (traceOutline / traceScore / tracePlan, moved verbatim from
   lab module 207), the works record rules (validation, the
   idempotent apply and the summary fold, as pure functions
   over a plain state object), and the stroke smoothing stage
   (smoothStroke: RDP simplification at epsilon 2, then one
   Chaikin pass) that a future tracing surface will feed with
   coalesced pointer samples.
   The core is pure: no DOM, no storage, no coins, no clock
   reads and no direct entropy source. Determinism is the
   tile's own FNV-1a + LCG, exactly as module 207 had it; no
   new randomness is introduced (spec section 4, item 2).
   The vendor Hairline bundle (module 02) is untouched and the
   figures themselves, their reactions and every numeric value
   are frozen (spec section 3). There is no settlement in this
   tile and the core never gains one. */
(function () {
"use strict";
var FIGURES = Object.freeze([
  Object.freeze({ id: "keyboard", ja: "キーボード", en: "keyboard" }),
  Object.freeze({ id: "basket", ja: "かご", en: "basket" }),
  Object.freeze({ id: "branches", ja: "枝分かれ", en: "branches" }),
  Object.freeze({ id: "cabinet", ja: "キャビネット", en: "cabinet" }),
  Object.freeze({ id: "dish", ja: "皿", en: "dish" }),
  Object.freeze({ id: "drawer", ja: "引き出し", en: "drawer" }),
  Object.freeze({ id: "elevator", ja: "エレベーター", en: "elevator" }),
  Object.freeze({ id: "exploded", ja: "分解図", en: "exploded" }),
  Object.freeze({ id: "format", ja: "整形", en: "format" }),
  Object.freeze({ id: "hub", ja: "ハブ", en: "hub" }),
  Object.freeze({ id: "laptop", ja: "ノートパソコン", en: "laptop" }),
  Object.freeze({ id: "lockers", ja: "ロッカー", en: "lockers" }),
  Object.freeze({ id: "loupe", ja: "ルーペ", en: "loupe" }),
  Object.freeze({ id: "padlock", ja: "南京錠", en: "padlock" }),
  Object.freeze({ id: "patch", ja: "パッチ", en: "patch" }),
  Object.freeze({ id: "phone", ja: "スマートフォン", en: "phone" }),
  Object.freeze({ id: "phosphor", ja: "残像", en: "phosphor" }),
  Object.freeze({ id: "plot", ja: "グラフ", en: "plot" }),
  Object.freeze({ id: "plug", ja: "プラグ", en: "plug" }),
  Object.freeze({ id: "query", ja: "検索", en: "query" }),
  Object.freeze({ id: "rail", ja: "レール", en: "rail" }),
  Object.freeze({ id: "rebuild", ja: "再構築", en: "rebuild" }),
  Object.freeze({ id: "relay", ja: "リレー", en: "relay" }),
  Object.freeze({ id: "riffle", ja: "めくり", en: "riffle" }),
  Object.freeze({ id: "router", ja: "ルーター", en: "router" }),
  Object.freeze({ id: "settle", ja: "整列", en: "settle" }),
  Object.freeze({ id: "sieve", ja: "ふるい", en: "sieve" }),
  Object.freeze({ id: "slow", ja: "スロー", en: "slow" }),
  Object.freeze({ id: "stack", ja: "スタック", en: "stack" }),
  Object.freeze({ id: "terminal", ja: "ターミナル", en: "terminal" }),
  Object.freeze({ id: "terrain", ja: "地形", en: "terrain" }),
  Object.freeze({ id: "turntable", ja: "ターンテーブル", en: "turntable" }),
  Object.freeze({ id: "vault", ja: "金庫", en: "vault" })
]);
var BY_ID = {};
FIGURES.forEach(function (f) { BY_ID[f.id] = f; });
var PLACEMENTS = Object.freeze(["album", "wall", "jacket"]);
var VIEW_W = 400, VIEW_H = 300, OUTLINE_POINTS = 16;
var GRADE_ORDER = Object.freeze(["ぴったり", "近い", "ずれている", "大きくずれている"]);

function fnv(str) {
  var h = 0x811c9dc5;
  for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
function isFigure(id) { return typeof id === "string" && !!BY_ID[id]; }
function figureName(id) { return isFigure(id) ? BY_ID[id].ja : null; }
function labSpec() {
  return { ok: true, figureCount: FIGURES.length,
    figures: FIGURES.map(function (f) { return { id: f.id, name: f.ja }; }),
    placements: PLACEMENTS.slice(), viewBox: { w: VIEW_W, h: VIEW_H }, outlinePoints: OUTLINE_POINTS };
}

/* ---------- daily motif (verbatim from module 207) ---------- */
function validDate(s) {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  var p = s.split("-"), y = +p[0], m = +p[1], d = +p[2];
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  var dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}
function dailyMotif(dateStr) {
  if (!validDate(dateStr)) return { ok: false, reason: "bad-date" };
  var ix = fnv("bn444:" + dateStr) % FIGURES.length;
  return { ok: true, date: dateStr, index: ix, figure: FIGURES[ix].id, name: FIGURES[ix].ja };
}

/* ---------- tracing practice (verbatim from module 207) ---------- */
function traceOutline(figure) {
  if (!isFigure(figure)) return { ok: false, reason: "bad-figure" };
  var seed = fnv("bn444-trace:" + figure);
  function rnd() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
  var cx = VIEW_W / 2, cy = VIEW_H / 2, pts = [];
  for (var i = 0; i < OUTLINE_POINTS; i++) {
    var ang = (i / OUTLINE_POINTS) * Math.PI * 2;
    var r = 88 + Math.round(rnd() * 44);
    pts.push({ x: Math.round((cx + Math.cos(ang) * r) * 1000) / 1000,
               y: Math.round((cy + Math.sin(ang) * r * 0.72) * 1000) / 1000 });
  }
  return { ok: true, figure: figure, name: BY_ID[figure].ja, own: true, closed: true, points: pts, count: pts.length };
}
function traceScore(figure, userPoints) {
  var o = traceOutline(figure);
  if (!o.ok) return o;
  if (!Array.isArray(userPoints) || userPoints.length < 2) return { ok: false, reason: "bad-points" };
  for (var i = 0; i < userPoints.length; i++) {
    var p = userPoints[i];
    if (!p || typeof p.x !== "number" || typeof p.y !== "number" || !isFinite(p.x) || !isFinite(p.y)) return { ok: false, reason: "bad-points" };
  }
  var sum = 0, max = 0, sq = 0;
  userPoints.forEach(function (p) {
    var best = Infinity;
    o.points.forEach(function (q) {
      var dx = p.x - q.x, dy = p.y - q.y, d = Math.sqrt(dx * dx + dy * dy);
      if (d < best) best = d;
    });
    sum += best; sq += best * best; if (best > max) max = best;
  });
  var mean = sum / userPoints.length;
  var grade = mean <= 8 ? "ぴったり" : mean <= 20 ? "近い" : mean <= 40 ? "ずれている" : "大きくずれている";
  return { ok: true, figure: figure, points: userPoints.length,
    mean: Math.round(mean * 1000) / 1000, max: Math.round(max * 1000) / 1000,
    rmse: Math.round(Math.sqrt(sq / userPoints.length) * 1000) / 1000, grade: grade };
}
function tracePlan(figure, opts) {
  var o = traceOutline(figure);
  if (!o.ok) return o;
  var rm = !!(opts && opts.reducedMotion);
  var steps = o.points.map(function (p, i) {
    var climax = i === o.points.length - 1;
    var ms = rm ? 40 : climax ? Math.round(120 / 0.35) : 120;
    return { x: p.x, y: p.y, delayMs: ms, climax: climax };
  });
  var total = steps.reduce(function (a, s) { return a + s.delayMs; }, 0) + (rm ? 0 : 900);
  return { ok: true, reducedMotion: rm, steps: steps, holdMs: rm ? 0 : 900, totalMs: total };
}
function gradeRank(grade) { return GRADE_ORDER.indexOf(grade); }
function bestGrade(results) {
  var best = null;
  (results || []).forEach(function (r) {
    if (!r || !r.ok || gradeRank(r.grade) < 0) return;
    if (!best || gradeRank(r.grade) < gradeRank(best.grade) || (r.grade === best.grade && r.mean < best.mean)) best = r;
  });
  return best ? { grade: best.grade, mean: best.mean, figure: best.figure } : null;
}

/* ---------- stroke smoothing (new surface only, spec 2-2) ----------
   RDP simplification at epsilon = 2, then one Chaikin pass.
   Endpoints are preserved. Pure: the caller supplies the point
   list (a future tracing surface collects it with coalesced
   pointer samples); scoring still uses traceScore unchanged. */
function perpDist(p, a, b) {
  var dx = b.x - a.x, dy = b.y - a.y;
  var lenSq = dx * dx + dy * dy;
  if (lenSq === 0) { var ex = p.x - a.x, ey = p.y - a.y; return Math.sqrt(ex * ex + ey * ey); }
  var t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq;
  var px = a.x + t * dx, py = a.y + t * dy;
  var ox = p.x - px, oy = p.y - py;
  return Math.sqrt(ox * ox + oy * oy);
}
function rdp(points, eps) {
  if (points.length <= 2) return points.slice();
  var a = points[0], b = points[points.length - 1], maxD = 0, idx = -1;
  for (var i = 1; i < points.length - 1; i++) {
    var d = perpDist(points[i], a, b);
    if (d > maxD) { maxD = d; idx = i; }
  }
  if (idx >= 0 && maxD > eps) {
    var left = rdp(points.slice(0, idx + 1), eps);
    var right = rdp(points.slice(idx), eps);
    return left.concat(right.slice(1));
  }
  return [a, b];
}
function chaikin(points) {
  if (points.length < 3) return points.slice();
  var out = [points[0]];
  for (var i = 0; i < points.length - 1; i++) {
    var p = points[i], q = points[i + 1];
    out.push({ x: Math.round((0.75 * p.x + 0.25 * q.x) * 1000) / 1000, y: Math.round((0.75 * p.y + 0.25 * q.y) * 1000) / 1000 });
    out.push({ x: Math.round((0.25 * p.x + 0.75 * q.x) * 1000) / 1000, y: Math.round((0.25 * p.y + 0.75 * q.y) * 1000) / 1000 });
  }
  out.push(points[points.length - 1]);
  return out;
}
function smoothStroke(points) {
  if (!Array.isArray(points) || points.length < 2) return { ok: false, reason: "bad-points" };
  for (var i = 0; i < points.length; i++) {
    var p = points[i];
    if (!p || typeof p.x !== "number" || typeof p.y !== "number" || !isFinite(p.x) || !isFinite(p.y)) return { ok: false, reason: "bad-points" };
  }
  var clean = points.map(function (p) { return { x: p.x, y: p.y }; });
  var simplified = rdp(clean, 2);
  var smoothed = chaikin(simplified);
  return { ok: true, input: clean.length, simplified: simplified.length, points: smoothed, count: smoothed.length, epsilon: 2, chaikin: 1 };
}

/* ---------- works record rules (pure; storage stays in the shell) ---------- */
function validateWork(workId, work) {
  if (typeof workId !== "string" || !workId) return { ok: false, reason: "missing-work" };
  if (!work || typeof work !== "object") return { ok: false, reason: "bad-work" };
  if (!isFigure(work.figure)) return { ok: false, reason: "bad-figure" };
  if (!validDate(work.date)) return { ok: false, reason: "bad-date" };
  if (PLACEMENTS.indexOf(work.placement) < 0) return { ok: false, reason: "bad-placement" };
  return { ok: true };
}
function applyWork(state, workId, work) {
  var v = validateWork(workId, work);
  if (!v.ok) return v;
  var all = state && typeof state === "object" ? state : {};
  if (!all.works) all.works = {};
  if (all.works[workId]) return { ok: true, recorded: false, workId: workId, state: all };
  all.works[workId] = { figure: work.figure, date: work.date, placement: work.placement };
  return { ok: true, recorded: true, workId: workId, state: all };
}
function summarizeWorks(works) {
  works = works || {};
  var byPlace = { album: 0, wall: 0, jacket: 0 }, byFigure = {}, dates = {};
  Object.keys(works).sort().forEach(function (id) {
    var w = works[id];
    byPlace[w.placement]++; dates[w.date] = 1;
    if (!byFigure[w.figure]) byFigure[w.figure] = 0; byFigure[w.figure]++;
  });
  return { ok: true, works: Object.keys(works).length, byPlace: byPlace, byFigure: byFigure,
    days: Object.keys(dates).length, dates: Object.keys(dates).sort() };
}

function fixedVector() {
  var kb = traceOutline("keyboard"), vt = traceOutline("vault");
  var plan = tracePlan("keyboard"), planRm = tracePlan("keyboard", { reducedMotion: true });
  var perfect = traceScore("keyboard", kb.points);
  var sm = smoothStroke([{ x: 0, y: 0 }, { x: 10, y: 0.5 }, { x: 20, y: 0 }, { x: 30, y: 10 }, { x: 40, y: 10.4 }, { x: 50, y: 10 }]);
  return {
    motif: dailyMotif("2026-12-06"),
    badDate: dailyMotif("2026-02-30"),
    keyboardFirst3: kb.points.slice(0, 3), vaultFirst3: vt.points.slice(0, 3),
    outlineCount: kb.count, planTotal: plan.totalMs, planRmTotal: planRm.totalMs, planRmHold: planRm.holdMs,
    perfect: { mean: perfect.mean, max: perfect.max, rmse: perfect.rmse, grade: perfect.grade },
    smooth: { input: sm.input, simplified: sm.simplified, count: sm.count, first: sm.points[0], last: sm.points[sm.points.length - 1] }
  };
}
function selfTest() {
  var checks = [];
  function ck(name, ok) { checks.push({ name: name, ok: !!ok }); }
  var v = fixedVector();
  ck("ledger: 33 figures in gallery order keyboard..vault", FIGURES.length === 33 && FIGURES[0].id === "keyboard" && FIGURES[32].id === "vault" && FIGURES[13].id === "padlock");
  ck("dailyMotif fixed vector: 2026-12-06 -> index 13 padlock", v.motif.ok && v.motif.index === 13 && v.motif.figure === "padlock");
  ck("dailyMotif rejects 2026-02-30 as bad-date", v.badDate.ok === false && v.badDate.reason === "bad-date");
  ck("traceOutline keyboard first 3 points verbatim", JSON.stringify(v.keyboardFirst3) === JSON.stringify([{ x: 315, y: 150 }, { x: 302.551, y: 180.584 }, { x: 272.125, y: 201.93 }]));
  ck("traceOutline vault first 3 points verbatim", JSON.stringify(v.vaultFirst3) === JSON.stringify([{ x: 302, y: 150 }, { x: 315.485, y: 184.442 }, { x: 281.317, y: 208.548 }]));
  ck("traceOutline: all 33 figures give 16 finite points inside the 400x300 viewBox", FIGURES.every(function (f) {
    var o = traceOutline(f.id);
    return o.ok && o.closed && o.points.length === 16 && o.points.every(function (p) { return isFinite(p.x) && isFinite(p.y) && p.x >= 0 && p.x <= 400 && p.y >= 0 && p.y <= 300; });
  }));
  ck("tracePlan totals: 3043 normal, 640 + hold 0 reduced-motion", v.planTotal === 3043 && v.planRmTotal === 640 && v.planRmHold === 0);
  ck("traceScore of the outline itself: mean 0, best grade", v.perfect.mean === 0 && v.perfect.max === 0 && v.perfect.rmse === 0 && v.perfect.grade === "ぴったり");
  ck("traceScore ordering: mean <= rmse <= max on an offset stroke", (function () {
    var o = traceOutline("dish");
    var shifted = o.points.map(function (p) { return { x: p.x + 13, y: p.y + 7 }; });
    var s = traceScore("dish", shifted);
    return s.ok && s.mean <= s.rmse + 1e-9 && s.rmse <= s.max + 1e-9 && s.mean > 0;
  })());
  ck("dailyMotif reachability: all 33 figures appear within one year of dates", (function () {
    var seen = {};
    for (var m = 1; m <= 12; m++) for (var d = 1; d <= 28; d++) {
      var ds = "2027-" + (m < 10 ? "0" : "") + m + "-" + (d < 10 ? "0" : "") + d;
      var r = dailyMotif(ds); if (r.ok) seen[r.figure] = 1;
    }
    return Object.keys(seen).length === 33;
  })());
  ck("works: applyWork is idempotent per workId and summary folds placements", (function () {
    var st = {};
    var a = applyWork(st, "w1", { figure: "keyboard", date: "2026-12-06", placement: "wall" });
    var b = applyWork(a.state, "w1", { figure: "keyboard", date: "2026-12-06", placement: "wall" });
    var c = applyWork(b.state, "w2", { figure: "vault", date: "2026-12-06", placement: "album" });
    var s = summarizeWorks(c.state.works);
    return a.recorded === true && b.recorded === false && s.works === 2 && s.byPlace.wall === 1 && s.byPlace.album === 1 && s.days === 1;
  })());
  ck("works: validation rejects bad figure / date / placement", !validateWork("w", { figure: "nope", date: "2026-12-06", placement: "wall" }).ok && !validateWork("w", { figure: "vault", date: "2026-02-30", placement: "wall" }).ok && !validateWork("w", { figure: "vault", date: "2026-12-06", placement: "moon" }).ok);
  ck("smoothStroke: RDP eps=2 drops the near-line points, endpoints preserved", v.smooth.input === 6 && v.smooth.simplified === 4 && v.smooth.first.x === 0 && v.smooth.first.y === 0 && v.smooth.last.x === 50 && v.smooth.last.y === 10);
  ck("bestGrade picks the best band, then the smallest mean", (function () {
    var b = bestGrade([{ ok: true, grade: "近い", mean: 12, figure: "dish" }, { ok: true, grade: "ぴったり", mean: 5, figure: "vault" }, { ok: true, grade: "ぴったり", mean: 3, figure: "hub" }]);
    return b && b.grade === "ぴったり" && b.mean === 3 && b.figure === "hub";
  })());
  ck("core never touches coins", !("earn" in window.LinedrawCoreV2 || "settle" in window.LinedrawCoreV2 || "ledger" in window.LinedrawCoreV2));
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { passed: passed, total: checks.length, checks: checks };
}
window.LinedrawCoreV2 = {
  marker: "bn609-core-1",
  FIGURES: FIGURES, PLACEMENTS: PLACEMENTS, GRADE_ORDER: GRADE_ORDER,
  VIEW_W: VIEW_W, VIEW_H: VIEW_H, OUTLINE_POINTS: OUTLINE_POINTS,
  fnv: fnv, isFigure: isFigure, figureName: figureName, labSpec: labSpec,
  validDate: validDate, dailyMotif: dailyMotif,
  traceOutline: traceOutline, traceScore: traceScore, tracePlan: tracePlan,
  gradeRank: gradeRank, bestGrade: bestGrade, smoothStroke: smoothStroke,
  validateWork: validateWork, applyWork: applyWork, summarizeWorks: summarizeWorks,
  fixedVector: fixedVector, selfTest: selfTest
};
})();
