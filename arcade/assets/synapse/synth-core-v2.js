/* SynthCoreV2 - BN-606. Pure Synapse Forge core.
   No DOM, no storage, no coins, no clock. The only random
   source is ARCADE_RNG (module 03), reached through
   createRng with the seed string "synapse-forge:<date>:<draw>".
   The core owns: the published scoring formula moved verbatim
   from module 284 (pairAffinity / bigrams / sharedTerms /
   evaluate / comboKey), the frozen AFFINITY table (24 entries),
   THRESHOLD 58 and the FALLBACK 12 cards (all frozen), the
   English genre names (GENRE_EN, added in BN-606 so the genre
   label follows the UI language; GENRE_JA stays as-is), the
   deterministic invention name (input order is the comboKey
   sorted order, so the name is a function of the combination;
   names already stored in a dex are never rewritten), the
   deck builder, the forgeability scan deckHasForge (all 286
   combinations of a 12-card deck: 66 pairs + 220 triples) and
   buildGuaranteedDeck, which makes "no dead deck" a property
   of the core.
   sharedTerms 3-card rule (documented in BN-606, behaviour
   unchanged from the legacy shell): terms common to ALL cards
   are collected first; if none exist, the rule falls back to
   terms shared by any pair of the cards. The display cap is
   6 terms and the point cap is 20 (5 points per term).
   Section-4 inventory (STATUS-BN606): (1) core scope is the
   evaluate group + buildDeck + deckHasForge; DOM and dex IO
   stay in the shell; (2) the internal redraw cap is 10, then
   a FALLBACK-mixed deck anchored on a FALLBACK pair that
   passes on its own (full FALLBACK deck if even that fails);
   (3) randomness only via ARCADE_RNG.createRng(seed string);
   deck contents change on migration day, which is acceptable
   because decks regenerate daily; (4) invention-name
   determinism applies to new dex registrations only;
   (5) GENRE_EN lives in the core; under a non-Japanese UI
   language the card genre label is English; (6) the module 38
   synapseView rule text was re-checked against V2 and stays
   unchanged (same date + same draw still yields the same 12
   cards for everyone, internal redraws included).
   Marker: bn606-core-1. */
(function (global) {
"use strict";
var GENRE_JA = { mech: "仕組み・機械", math: "数学", digital: "コンピュータ", science: "科学", nature: "自然と宇宙", body: "体と脳", music: "音楽", food: "食", hosp: "ホスピタリティ", sports: "スポーツ", games: "ゲーム", history: "歴史と文化", city: "街と交通", money: "お金と社会", marketing: "マーケティング", words: "言葉", visual: "写真・映像", other: "その他" };
var GENRE_EN = { mech: "Mechanisms & Machines", math: "Math", digital: "Computers", science: "Science", nature: "Nature & Space", body: "Body & Brain", music: "Music", food: "Food", hosp: "Hospitality", sports: "Sports", games: "Games", history: "History & Culture", city: "City & Transport", money: "Money & Society", marketing: "Marketing", words: "Words", visual: "Photo & Video", other: "Other" };
var AFFINITY = {
    "math|digital": 90, "games|math": 90, "food|hosp": 90,
    "digital|mech": 85, "marketing|money": 85, "math|music": 85,
    "mech|science": 85, "nature|science": 85, "body|sports": 85,
    "body|science": 80, "food|nature": 80, "digital|music": 80,
    "body|food": 75, "city|mech": 75, "history|words": 75,
    "music|visual": 75, "body|digital": 70, "music|words": 70,
    "digital|science": 80, "math|mech": 80, "digital|games": 85,
    "city|money": 70, "history|city": 70, "nature|body": 70
  };
var THRESHOLD = 58;
function pairAffinity(g1, g2) {
    if (g1 === g2) return 65;
    var k1 = g1 + "|" + g2, k2 = g2 + "|" + g1;
    if (AFFINITY[k1] != null) return AFFINITY[k1];
    if (AFFINITY[k2] != null) return AFFINITY[k2];
    return 40;
  }
function bigrams(s) {
    var stop = { "の": 1, "は": 1, "が": 1, "を": 1, "に": 1, "と": 1, "て": 1, "で": 1, "も": 1, "や": 1, "・": 1, " ": 1, "　": 1 };
    var out = {}, t = String(s || "");
    for (var i = 0; i + 1 < t.length; i++) { var b = t.substr(i, 2); if (!stop[b[0]] && !stop[b[1]]) out[b] = 1; }
    return out;
  }
function sharedTerms(cards) {
    var seen = {}, shared = [];
    cards.forEach(function (c, idx) {
      var bg = bigrams(c.t);
      Object.keys(bg).forEach(function (b) {
        if (idx === 0) { seen[b] = 1; }
        else if (seen[b] === idx) { seen[b] = idx + 1; if (idx === cards.length - 1 || cards.length === 2) shared.push(b); }
      });
    });
    /* For 2 cards the loop above collects pairwise overlap; for 3
       cards require the term in at least 2 cards (counted loosely):
       fall back to any pairwise overlap, which is the teachable
       signal. */
    if (!shared.length && cards.length > 2) {
      var all = cards.map(function (c) { return bigrams(c.t); });
      for (var i = 0; i < all.length; i++) for (var j = i + 1; j < all.length; j++) Object.keys(all[i]).forEach(function (b) { if (all[j][b] && shared.indexOf(b) < 0) shared.push(b); });
    }
    return shared.slice(0, 6);
  }
function evaluate(cards) {
    var aff = 0, pairs = 0;
    for (var i = 0; i < cards.length; i++) for (var j = i + 1; j < cards.length; j++) { aff += pairAffinity(cards[i].g, cards[j].g); pairs++; }
    aff = pairs ? Math.round(aff / pairs) : 0;
    var shared = sharedTerms(cards);
    var sharedPts = Math.min(20, shared.length * 5);
    var distinct = {};
    cards.forEach(function (c) { distinct[c.g] = 1; });
    var divPts = Object.keys(distinct).length * 5;
    var bonus = cards.length === 3 ? 5 : 0;
    var total = Math.max(0, Math.min(100, Math.round(aff * 0.6) + sharedPts + divPts + bonus));
    var ok = total >= THRESHOLD;
    var reason = "";
    if (!ok) {
      if (aff < 50) reason = "far";
      else if (!shared.length) reason = "noshared";
      else reason = "low";
    }
    return { ok: ok, total: total, affinity: aff, shared: shared, sharedPts: sharedPts, diversity: divPts, bonus: bonus, reason: reason };
  }
function comboKey(cards) { return cards.map(function (c) { return c.n; }).sort(function (a, b) { return a - b; }).join("+"); }
var FALLBACK = [
    { t: "モンティ・ホール問題", g: "math", n: -1, b: "ドアを変えると当たる確率は2/3。" },
    { t: "ノイズキャンセリングの仕組み", g: "mech", n: -2, b: "逆位相の音で波を打ち消す。" },
    { t: "フーリエ変換と音", g: "music", n: -3, b: "音を周波数の成分に分解する。" },
    { t: "ホテルの値段が毎日変わる理由", g: "hosp", n: -4, b: "需要予測で価格を調整する。" },
    { t: "光合成の仕組み", g: "nature", n: -5, b: "光のエネルギーで糖を作る。" },
    { t: "チェスの読みの深さ", g: "games", n: -6, b: "先の手を読む探索。" },
    { t: "心拍とリズム", g: "body", n: -7, b: "体の周期的なリズム。" },
    { t: "うま味の科学", g: "food", n: -8, b: "グルタミン酸が作る味。" },
    { t: "暗号と素数", g: "digital", n: -9, b: "大きな素数の積が鍵になる。" },
    { t: "重力と軌道", g: "science", n: -10, b: "落ち続けることで回る。" },
    { t: "価格の心理学", g: "marketing", n: -11, b: "数字の見せ方で印象が変わる。" },
    { t: "橋の構造", g: "city", n: -12, b: "力を分散して支える。" }
  ];

  Object.freeze(GENRE_JA); Object.freeze(GENRE_EN); Object.freeze(AFFINITY); Object.freeze(THRESHOLD);
  FALLBACK.forEach(function (c) { Object.freeze(c); }); Object.freeze(FALLBACK);
  var REDRAW_CAP = 10;

  function genreLabel(g, ja) { return ja ? (GENRE_JA[g] || g) : (GENRE_EN[g] || GENRE_JA[g] || g); }

  /* Deterministic invention name: the input is reordered into
     comboKey order (ascending n) before the legacy coinage rule
     is applied verbatim, so the name depends only on the
     combination, never on the tap order. */
  function inventionName(cards, ja) {
    var sorted = cards.slice().sort(function (a, b) { return a.n - b.n; });
    function short(t) { return String(t || "").replace(/[、。・「」『』\s]/g, "").slice(0, 7); }
    if (ja) return short(sorted[0].t) + "式" + short(sorted[1].t) + (sorted[2] ? "・" + short(sorted[2].t) : "") + "装置";
    return short(sorted[0].t) + "-type " + short(sorted[1].t) + (sorted[2] ? " & " + short(sorted[2].t) : "") + " device";
  }

  /* Education-mode shortfall breakdown for a failed verdict:
     points still missing, and how many more shared-term groups
     would close the gap at +5 each (0 when the shared-term
     points are already at the +20 cap). */
  function shortfall(ev) {
    if (!ev) return { short: 0, sharedNeeded: 0, sharedCapped: false };
    if (ev.ok) return { short: 0, sharedNeeded: 0, sharedCapped: ev.sharedPts >= 20 };
    var capped = ev.sharedPts >= 20;
    var short = THRESHOLD - ev.total;
    return { short: short, sharedNeeded: capped ? 0 : Math.ceil(short / 5), sharedCapped: capped };
  }

  /* Pure dex query for the shell: is this comboKey new? */
  function isNewKey(found, key) { return !(found && found[key]); }

  function seedString(dateStr, draw) { return "synapse-forge:" + dateStr + ":" + draw; }
  function buildDeck(topics, draw, dateStr) {
    var pool = (topics && topics.length >= 12) ? topics : FALLBACK;
    var R = global.ARCADE_RNG;
    if (!R || typeof R.createRng !== "function") return null;
    var rng = R.createRng(seedString(dateStr, draw));
    var idx = pool.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var tmp = idx[i]; idx[i] = idx[j]; idx[j] = tmp; }
    return idx.slice(0, 12).map(function (i) { var t = pool[i]; return { t: t.t, g: t.g || "other", n: (t.n != null ? t.n : i), b: t.b || "" }; });
  }

  /* Scans all 286 combinations of a 12-card deck (66 pairs +
     220 triples) and reports whether at least one passes,
     the best total seen, the pass counts and the best combo. */
  function deckHasForge(deck) {
    var max = -1, best = null, passPairs = 0, passTriples = 0;
    function consider(idxs) {
      var cards = idxs.map(function (i) { return deck[i]; });
      var ev = evaluate(cards);
      if (ev.total > max) { max = ev.total; best = { indices: idxs.slice(), total: ev.total, key: comboKey(cards) }; }
      if (ev.ok) { if (idxs.length === 2) passPairs++; else passTriples++; }
    }
    var i, j, k;
    for (i = 0; i < deck.length; i++) for (j = i + 1; j < deck.length; j++) consider([i, j]);
    for (i = 0; i < deck.length; i++) for (j = i + 1; j < deck.length; j++) for (k = j + 1; k < deck.length; k++) consider([i, j, k]);
    return { ok: max >= THRESHOLD, max: max, passPairs: passPairs, passTriples: passTriples, best: best };
  }

  /* Final fallback form: the current deck with a FALLBACK pair
     that passes on its own placed in front (the digital x music
     pair scores exactly 58: affinity 80 -> 48, diversity +10,
     no shared terms). The pair stays intact, so the mixed deck
     is forgeable by construction; deckHasForge still verifies. */
  function mixedFallbackDeck(deck, draw, dateStr) {
    var a = null, b = null;
    FALLBACK.forEach(function (c) { if (c.n === -9) a = c; if (c.n === -3) b = c; });
    var out = [{ t: a.t, g: a.g, n: a.n, b: a.b }, { t: b.t, g: b.g, n: b.n, b: b.b }];
    (deck || []).forEach(function (c) { if (out.length < 12 && c.n !== -9 && c.n !== -3) out.push(c); });
    if (out.length < 12) FALLBACK.forEach(function (c) { if (out.length < 12 && c.n !== -9 && c.n !== -3) out.push({ t: c.t, g: c.g, n: c.n, b: c.b }); });
    return out.slice(0, 12);
  }

  /* Deck determination with the forgeability guarantee: the
     deck for (dateStr, draw); while it has no passing combo,
     the next draw of the same seed series is tried internally
     (at most REDRAW_CAP times; the player-visible draw number
     never changes), then the FALLBACK-mixed deck, then the
     full FALLBACK deck (a fixed 12-card set, forgeable at
     13 pairs / 36 triples / max 73). */
  function buildGuaranteedDeck(topics, draw, dateStr) {
    var deck = buildDeck(topics, draw, dateStr);
    if (!deck) return null;
    var chk = deckHasForge(deck);
    if (chk.ok) return { deck: deck, redraws: 0, mixed: false, check: chk };
    for (var k = 1; k <= REDRAW_CAP; k++) {
      deck = buildDeck(topics, draw + k, dateStr);
      chk = deckHasForge(deck);
      if (chk.ok) return { deck: deck, redraws: k, mixed: false, check: chk };
    }
    var mixed = mixedFallbackDeck(deck, draw, dateStr);
    chk = deckHasForge(mixed);
    if (!chk.ok) { mixed = buildDeck(null, draw, dateStr); chk = deckHasForge(mixed); }
    return { deck: mixed, redraws: REDRAW_CAP, mixed: true, check: chk };
  }

  function fixedVector() {
    var fb = FALLBACK.map(function (c) { return { t: c.t, g: c.g, n: c.n, b: c.b }; });
    return {
      strong: evaluate([{ t: "数学と暗号", g: "math", n: 1 }, { t: "暗号とコンピュータ", g: "digital", n: 2 }]),
      weak: evaluate([{ t: "ホテル", g: "hosp", n: 4 }, { t: "価格", g: "money", n: 5 }]),
      sameGenre: evaluate([{ t: "光合成", g: "nature", n: 6 }, { t: "重力", g: "nature", n: 7 }]),
      triple: evaluate([{ t: "暗号", g: "digital", n: 8 }, { t: "素数", g: "math", n: 9 }, { t: "旋律", g: "music", n: 10 }]),
      fallbackForge: deckHasForge(fb)
    };
  }
  function selfTest() {
    var checks = [];
    function ck(name, cond) { checks.push({ name: name, ok: !!cond }); }
    var v = fixedVector();
    ck("strong pair totals 69 and passes", v.strong.total === 69 && v.strong.ok === true);
    ck("weak pair totals 34 with reason far", v.weak.total === 34 && v.weak.ok === false && v.weak.reason === "far");
    ck("same-genre no-shared pair totals 44 with reason noshared", v.sameGenre.total === 44 && v.sameGenre.ok === false && v.sameGenre.reason === "noshared");
    ck("3-card vector totals 71 and passes", v.triple.total === 71 && v.triple.ok === true);
    ck("AFFINITY table has 24 entries and THRESHOLD is 58", Object.keys(AFFINITY).length === 24 && THRESHOLD === 58);
    ck("FALLBACK is the frozen 12 cards n=-1..-12 in order", FALLBACK.length === 12 && FALLBACK.every(function (c, i) { return c.n === -(i + 1); }) && Object.isFrozen(FALLBACK) && Object.isFrozen(AFFINITY));
    ck("pairAffinity is symmetric with same-genre 65 and unlisted 40", pairAffinity("math", "digital") === pairAffinity("digital", "math") && pairAffinity("math", "math") === 65 && pairAffinity("hosp", "math") === 40);
    ck("comboKey is order-invariant", comboKey([{ n: 3 }, { n: 1 }, { n: 2 }]) === "1+2+3" && comboKey([{ n: 2 }, { n: 3 }]) === comboKey([{ n: 3 }, { n: 2 }]));
    ck("sharedTerms 3-card rule: all-common first, pair-common fallback", (function () {
      var a = { t: "暗号と素数", g: "digital", n: 1 }, b = { t: "暗号と鍵", g: "math", n: 2 }, c = { t: "旋律と音", g: "music", n: 3 };
      var s = sharedTerms([a, b, c]);
      return s.indexOf("暗号") >= 0 && sharedTerms([a, c]).length === 0;
    })());
    ck("FALLBACK deck forge scan: 13 pairs / 36 triples / max 73", v.fallbackForge.ok === true && v.fallbackForge.passPairs === 13 && v.fallbackForge.passTriples === 36 && v.fallbackForge.max === 73);
    ck("mixed-deck anchor pair passes on its own at exactly 58", evaluate([{ t: "暗号と素数", g: "digital", n: -9 }, { t: "フーリエ変換と音", g: "music", n: -3 }]).total === 58);
    ck("every FALLBACK pair/triple total stays within 0..100 and failures carry exactly one reason", (function () {
      var fb = FALLBACK, i, j, k, ev;
      function one(cards) { ev = evaluate(cards); if (ev.total < 0 || ev.total > 100) return false; if (!ev.ok && ["far", "noshared", "low"].indexOf(ev.reason) < 0) return false; return true; }
      for (i = 0; i < fb.length; i++) for (j = i + 1; j < fb.length; j++) if (!one([fb[i], fb[j]])) return false;
      for (i = 0; i < fb.length; i++) for (j = i + 1; j < fb.length; j++) for (k = j + 1; k < fb.length; k++) if (!one([fb[i], fb[j], fb[k]])) return false;
      return true;
    })());
    ck("buildDeck is deterministic for the same date+draw and yields 12 cards", (function () {
      var d1 = buildDeck(null, 0, "2026-12-6"), d2 = buildDeck(null, 0, "2026-12-6");
      return !!d1 && d1.length === 12 && JSON.stringify(d1) === JSON.stringify(d2);
    })());
    ck("buildGuaranteedDeck rescues a dead pool via the mixed fallback at the redraw cap", (function () {
      var dead = [];
      for (var i = 0; i < 12; i++) dead.push({ t: "素材" + "あいうえおかきくけこさし".charAt(i) + "題", g: "other", n: 100 + i, b: "" });
      if (deckHasForge(buildDeck(dead, 0, "2026-12-6")).ok) return false;
      var g = buildGuaranteedDeck(dead, 0, "2026-12-6");
      return !!g && g.mixed === true && g.redraws === REDRAW_CAP && g.check.ok === true && g.check.max >= THRESHOLD;
    })());
    ck("inventionName is a function of the combination (order-invariant, ja+en)", (function () {
      var a = { t: "暗号と素数", g: "digital", n: 2 }, b = { t: "数学と暗号", g: "math", n: 1 };
      return inventionName([a, b], true) === inventionName([b, a], true) && inventionName([a, b], false) === inventionName([b, a], false) && inventionName([a, b], true).length > 0;
    })());
    ck("shortfall reports points missing and shared groups needed (weak pair: 24 short, 5 groups)", (function () {
      var s = shortfall(v.weak);
      return s.short === 24 && s.sharedNeeded === 5 && s.sharedCapped === false && shortfall(v.strong).short === 0;
    })());
    ck("GENRE_EN covers exactly the GENRE_JA keys", (function () {
      var a = Object.keys(GENRE_JA).sort().join(","), b = Object.keys(GENRE_EN).sort().join(",");
      return a === b && genreLabel("math", false) === "Math" && genreLabel("math", true) === GENRE_JA.math;
    })());
    var passed = checks.filter(function (c) { return c.ok; }).length;
    return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
  }
  global.SynthCoreV2 = {
    marker: "bn606-core-1",
    GENRE_JA: GENRE_JA, GENRE_EN: GENRE_EN, AFFINITY: AFFINITY, THRESHOLD: THRESHOLD, FALLBACK: FALLBACK,
    REDRAW_CAP: REDRAW_CAP,
    pairAffinity: pairAffinity, bigrams: bigrams, sharedTerms: sharedTerms, evaluate: evaluate, comboKey: comboKey,
    genreLabel: genreLabel, inventionName: inventionName, shortfall: shortfall, isNewKey: isNewKey,
    seedString: seedString, buildDeck: buildDeck, deckHasForge: deckHasForge, mixedFallbackDeck: mixedFallbackDeck,
    buildGuaranteedDeck: buildGuaranteedDeck, fixedVector: fixedVector, selfTest: selfTest
  };
})(typeof window !== "undefined" ? window : globalThis);
