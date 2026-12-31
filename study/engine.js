/* FOCUS-STUDY v2 (2026-12-26) — 集中学習エンジン（window.LayerFocusStudy）
 *
 * 本人決定（2026-12-26）：STUDIO に「まとまった情報をランダムでも選択でも
 * 選べて、集中学習でき、全部覚えるまで終わらない」機能を付ける。型の出典は
 * samplesize_1「Muscle Atlas」リール（診断→分割学習→全範囲試験／ミスの
 * 名前つき収集／完走条件は100%のみ／Attempt カウンタ／学習時間と実績）。
 *
 * v2（2026-12-26『その学問の全てがわかる学習部屋』レーン）で追加：
 *   - 間隔反復（SRS）：習得した項目に復習期限を持たせる。段階式の間隔
 *     （1→3→7→14→30→60→120日）で、正解で次段へ、誤答で初段へ戻る。
 *     記録は localStorage `study-srs` に {ns: {stage, due, last}}。
 *     ns はページ側が付ける名前空間つき ID（VOCAB 素材は 'v:'+vid、
 *     それ以外は 's:'+itemId）。既存の known/quiz 記録とは独立に持ち、
 *     形状は壊さない（追加のみ）。
 *   - 学問の修了記録：localStorage `study-mastery` に
 *     {discId: {at, sets}} を持つ。判定（どのセットが正本か）はページ側。
 *
 * このファイルは「仕組み」だけを持つ共通エンジン：
 *   - 習得ストア（known/quiz の localStorage 形状は VOCAB と同一仕様。
 *     ページ側がキーを渡す。VOCAB 素材は vocab-known / vocab-quiz を共有し、
 *     それ以外は study-known / study-quiz を使う——二重管理にしない）
 *   - セット別プログラム進捗（study-prog：診断・ユニット・Final・ミス・
 *     累計学習時間・実績を1か所に。途中離脱しても続きから再開できる）
 *   - 出題ランナー2種：newPass（1巡で全件を測る＝診断／Final 用）と
 *     newLoop（間違えたらデッキに戻り、全件パスするまで終わらない＝
 *     分割学習／弱点復習／今日の復習用）。どちらも保存済み状態から再開できる。
 *   - 4択の選択肢生成、タイマー、時間整形。
 * 描画と素材アダプタはページ側の責務（アダプタ仕様は study ページの
 * RECORD を参照）。サイト側コピーは study/engine.js（同一性で照合する）。
 */
(function () {
  'use strict';

  /* Parse memoization (2026-12-31, study speed lane): the home screen
   * asks isKnown()/countKnown()/getProg() per set and per item, and the
   * old readJSON re-parsed the whole store JSON on every single call
   * (O(items x store size) per render, several renders per boot). The
   * raw string is still read from localStorage every time and compared,
   * so any write — from this page or another — is picked up exactly as
   * before; only the JSON.parse is skipped when nothing changed. */
  var jsonCache = {};
  function readJSON(key, fallback) {
    var raw = null;
    try { raw = localStorage.getItem(key); } catch (e) { return fallback; }
    var c = jsonCache[key];
    if (c && c.raw === raw) return c.val == null ? fallback : c.val;
    var v = null;
    try { v = raw == null ? null : JSON.parse(raw); } catch (e) { v = null; }
    jsonCache[key] = { raw: raw, val: v };
    return v == null ? fallback : v;
  }
  function writeJSON(key, v) {
    try {
      var raw = JSON.stringify(v);
      localStorage.setItem(key, raw);
      jsonCache[key] = { raw: raw, val: v };
    } catch (e) {}
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ---------- mastery store (VOCAB-compatible shapes) ---------- */
  function makeStore(knownKey, quizKey) {
    return {
      knownKey: knownKey,
      quizKey: quizKey,
      isKnown: function (id) { return !!readJSON(knownKey, {})[id]; },
      setKnown: function (id, on) {
        var k = readJSON(knownKey, {});
        if (on) k[id] = 1; else delete k[id];
        writeJSON(knownKey, k);
      },
      quiz: function (id, correct) {
        var q = readJSON(quizKey, {});
        var st = q[id] || [0, 0];
        st[1]++; if (correct) st[0]++;
        q[id] = st; writeJSON(quizKey, q);
      },
      countKnown: function (ids) {
        var k = readJSON(knownKey, {}), c = 0;
        for (var i = 0; i < ids.length; i++) if (k[ids[i]]) c++;
        return c;
      }
    };
  }

  /* ---------- per-set program progress ---------- */
  var PROG_KEY = 'study-prog';
  function blankProg() {
    return {
      diag: null,            // {score, total, at}
      diagRun: null,         // {left:[id], ok:n, asked:n}
      units: {},             // unitId -> {passed:[id], done:bool, at, read?:ts}
      final: { attempts: 0, best: 0 },
      finalRun: null,        // {attempt, left:[id], misses:[id], asked, ok, startedAt}
      misses: [],            // current weak-point item ids (latest diag/final)
      totalMs: 0,            // accumulated study time for this set
      done: null             // {at, attempts, questions, ms, ach}
    };
  }
  function getProg(setId) {
    var all = readJSON(PROG_KEY, {});
    return all[setId] || blankProg();
  }
  function updateProg(setId, fn) {
    var all = readJSON(PROG_KEY, {});
    var p = all[setId] || blankProg();
    fn(p);
    all[setId] = p;
    writeJSON(PROG_KEY, all);
    return p;
  }

  /* ---------- spaced repetition (v2) ----------
   * One entry per namespaced item id: {stage, due, last}.
   * stage indexes SRS_INTERVALS_DAYS. A correct answer advances one
   * stage (capped); a wrong answer returns the item to stage 0.
   * Items enter the schedule on their first correct answer; a wrong
   * answer for an item that is not scheduled yet is ignored (it is
   * not "learned" yet, so there is nothing to forget). */
  var SRS_KEY = 'study-srs';
  var SRS_INTERVALS_DAYS = [1, 3, 7, 14, 30, 60, 120];
  var DAY_MS = 24 * 60 * 60 * 1000;
  function srsAll() { return readJSON(SRS_KEY, {}); }
  function srsGet(ns) { return srsAll()[ns] || null; }
  function srsRecord(ns, correct, now) {
    now = now || Date.now();
    var all = srsAll();
    var e = all[ns] || null;
    if (!e) {
      if (!correct) return null; // not learned yet: nothing to schedule
      e = { stage: 0, due: 0, last: 0 };
    } else if (correct) {
      e.stage = Math.min(e.stage + 1, SRS_INTERVALS_DAYS.length - 1);
    } else {
      e.stage = 0;
    }
    e.due = now + SRS_INTERVALS_DAYS[e.stage] * DAY_MS;
    e.last = now;
    all[ns] = e;
    writeJSON(SRS_KEY, all);
    return e;
  }
  function srsDueList(now) {
    now = now || Date.now();
    var all = srsAll(), out = [];
    Object.keys(all).forEach(function (ns) {
      if (all[ns].due && all[ns].due <= now) out.push({ ns: ns, stage: all[ns].stage, due: all[ns].due });
    });
    out.sort(function (a, b) { return a.due - b.due; });
    return out;
  }
  function srsCount() { return Object.keys(srsAll()).length; }

  /* ---------- discipline mastery records (v2) ---------- */
  var MASTERY_KEY = 'study-mastery';
  function getMastery() { return readJSON(MASTERY_KEY, {}); }
  function recordMastery(discId, rec) {
    var all = getMastery();
    if (!all[discId]) { all[discId] = rec; writeJSON(MASTERY_KEY, all); }
    return all[discId];
  }

  /* ---------- runners ---------- */
  // Single pass over items (diagnostic / final test). Resumable via state.
  function newPass(items, state) {
    var byId = {};
    items.forEach(function (it) { byId[it.id] = it; });
    var left = state && state.left ? state.left.slice() : shuffle(items.map(function (it) { return it.id; }));
    var ok = state ? state.ok || 0 : 0;
    var asked = state ? state.asked || 0 : 0;
    var misses = state && state.misses ? state.misses.slice() : [];
    return {
      total: items.length,
      current: function () { return left.length ? byId[left[0]] : null; },
      answer: function (correct) {
        var id = left.shift();
        asked++;
        if (correct) ok++; else misses.push(id);
        return { done: left.length === 0, id: id };
      },
      state: function () { return { left: left.slice(), ok: ok, asked: asked, misses: misses.slice() }; },
      okCount: function () { return ok; },
      askedCount: function () { return asked; },
      missIds: function () { return misses.slice(); },
      remaining: function () { return left.length; }
    };
  }

  // Loop deck: a failed item goes back into the deck; the run ends only
  // when every item has passed once. Resumable via passedIds.
  function newLoop(items, passedIds) {
    var byId = {};
    items.forEach(function (it) { byId[it.id] = it; });
    var passed = {};
    (passedIds || []).forEach(function (id) { if (byId[id]) passed[id] = 1; });
    var queue = shuffle(items.filter(function (it) { return !passed[it.id]; })
      .map(function (it) { return it.id; }));
    return {
      total: items.length,
      current: function () { return queue.length ? byId[queue[0]] : null; },
      answer: function (correct) {
        var id = queue.shift();
        if (correct) { passed[id] = 1; }
        else {
          // back into the deck, a few cards later (never immediately next)
          var pos = Math.min(queue.length, 2 + Math.floor(Math.random() * 3));
          queue.splice(pos, 0, id);
        }
        return { done: queue.length === 0, id: id };
      },
      passedCount: function () { return Object.keys(passed).length; },
      passedIds: function () { return Object.keys(passed); },
      remaining: function () { return queue.length; }
    };
  }

  /* ---------- quiz choices ---------- */
  // Build n choices for `item` from pool using getText(item) as the answer
  // text; distractors are unique texts from other items.
  function choicesFor(item, pool, n, getText) {
    var answer = getText(item);
    var seen = {}; seen[answer] = 1;
    var opts = [{ item: item, text: answer, correct: true }];
    var rest = shuffle(pool.filter(function (x) { return x.id !== item.id; }).slice());
    for (var i = 0; i < rest.length && opts.length < n; i++) {
      var t = getText(rest[i]);
      if (t && !seen[t]) { seen[t] = 1; opts.push({ item: rest[i], text: t, correct: false }); }
    }
    return shuffle(opts);
  }

  /* ---------- time ---------- */
  function fmtMs(ms) {
    var s = Math.floor(ms / 1000);
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    function p2(x) { return (x < 10 ? '0' : '') + x; }
    return h > 0 ? h + ':' + p2(m) + ':' + p2(ss) : p2(m) + ':' + p2(ss);
  }

  window.LayerFocusStudy = {
    readJSON: readJSON,
    writeJSON: writeJSON,
    shuffle: shuffle,
    makeStore: makeStore,
    getProg: getProg,
    updateProg: updateProg,
    newPass: newPass,
    newLoop: newLoop,
    choicesFor: choicesFor,
    fmtMs: fmtMs,
    PROG_KEY: PROG_KEY,
    SRS_KEY: SRS_KEY,
    SRS_INTERVALS_DAYS: SRS_INTERVALS_DAYS,
    srsGet: srsGet,
    srsRecord: srsRecord,
    srsDueList: srsDueList,
    srsCount: srsCount,
    MASTERY_KEY: MASTERY_KEY,
    getMastery: getMastery,
    recordMastery: recordMastery
  };
})();
