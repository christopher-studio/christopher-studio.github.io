/* ===== BN-613: BrainCoreV2 =====
   Pure core for the knowledge library (BRAIN, STUDIO
   affiliation -- BN-501 moved the reading view to Studio;
   this core rebuilds the data face that stays in the app).
   Marker bn613-core-1. Canonical home of: the data contract
   validation, the stable card ID, the search index and
   search derivation, the connections derivation, the
   per-language topic text rule and the fig diagram drawing
   (11 types, verbatim from module 23).
   The core is pure and read-only: it never writes the data
   files (library-data / library-i18n are frozen and owned
   by the daily jobs), never touches storage, DOM (the
   diagram is returned as an SVG string; the shell wraps it),
   points or clocks, and uses no entropy source at all --
   every derivation is a deterministic function of the data.
   Frozen (spec section 3): the data files and all content
   (1,746 topics, 9 translation languages), the 18 genres
   and their Japanese names, the difficulty / source values,
   the public faces __libTopics / __libEnsure /
   __libTopicText / __libDiagram / __libraryOpen, the
   readers in modules 120 / 214 / 144 / 118 and their
   records, all save keys (arcade-brain-memos-v1,
   arcade-library-lab451-v1), and the Studio BRAIN itself.
   Known data shape (reported by validate(), never fixed
   here): serial field n is missing on 592 topics so it is
   used neither as an ID nor for display; one title is
   duplicated; 70 topics have an empty difficulty. */
(function () {
"use strict";
var GENRES = [
  ["mech", "\u4ed5\u7d44\u307f\u30fb\u6a5f\u68b0"], ["math", "\u6570\u5b66"], ["digital", "\u30b3\u30f3\u30d4\u30e5\u30fc\u30bf\u30fb\u30c7\u30b8\u30bf\u30eb"],
  ["science", "\u79d1\u5b66"], ["nature", "\u81ea\u7136\u3068\u5b87\u5b99"], ["body", "\u4f53\u3068\u8133"],
  ["music", "\u97f3\u697d"], ["food", "\u98df\u30fb\u30c9\u30ea\u30f3\u30af"], ["hosp", "\u30db\u30b9\u30d4\u30bf\u30ea\u30c6\u30a3"],
  ["sports", "\u30b9\u30dd\u30fc\u30c4"], ["games", "\u30c1\u30a7\u30b9\u30fb\u30b2\u30fc\u30e0"], ["history", "\u6b74\u53f2\u3068\u6587\u5316"],
  ["city", "\u8857\u3068\u4ea4\u901a"], ["money", "\u304a\u91d1\u3068\u793e\u4f1a"], ["marketing", "\u30de\u30fc\u30b1\u30c6\u30a3\u30f3\u30b0"], ["words", "\u8a00\u8449\u30fb\u8a00\u8a9e"],
  ["visual", "\u5199\u771f\u30fb\u6620\u50cf"], ["other", "\u305d\u306e\u4ed6"]
];
var GENRE_NAME = {};
GENRES.forEach(function (g) { GENRE_NAME[g[0]] = g[1]; });
var GENRE_KEYS = GENRES.map(function (g) { return g[0]; });
var LANG_ORDER = ["en", "ko", "zh", "zht", "es", "fr", "de", "pt", "it"];
function fnv1a(str) {
  var h = 0x811c9dc5;
  str = String(str == null ? "" : str);
  for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
/* Stable ID: index + title hash. The index alone shifts
   when the data is reordered or extended; the hash alone
   collides on the one duplicated title. Together they are
   unique per card and survive reordering for lookup. */
function cardId(index, topic) {
  var t = typeof topic === "string" ? topic : (topic && topic.t) || "";
  return index + ":" + fnv1a(t).toString(16);
}
function topicText(t, lang, body) {
  if (!t) return "";
  if (lang && lang !== "ja" && t.x && t.x[lang]) return String(body ? t.x[lang][1] : t.x[lang][0] || "");
  return String(body ? (t.b || "") : (t.t || ""));
}
/* ---- data contract validation (facts only; a mismatch
   never blocks display, mirroring the legacy tolerance) -- */
function validate(topics, i18n) {
  var rep = { total: 0, genreCounts: {}, unknownGenre: 0, missingTB: 0, missingN: 0,
    dupTitles: [], emptyDifficulty: 0, figCount: 0, figTypes: {}, figLabels: 0,
    srcKinds: {}, diffKinds: {}, urlCount: 0, dateCount: 0,
    i18nAligned: false, i18nCount: 0, i18nLangs: 0, i18nMissingCells: 0 };
  if (!topics) return rep;
  rep.total = topics.length;
  var seen = {}, dup = {};
  var figTypes = {};
  for (var i = 0; i < topics.length; i++) {
    var t = topics[i];
    if (!t || !t.t || !t.b || !t.g) rep.missingTB++;
    if (t.g) { rep.genreCounts[t.g] = (rep.genreCounts[t.g] || 0) + 1; if (GENRE_KEYS.indexOf(t.g) < 0) rep.unknownGenre++; }
    if (t.n == null) rep.missingN++;
    if (t.t) { if (seen[t.t]) dup[t.t] = true; seen[t.t] = true; }
    if (!t.d) rep.emptyDifficulty++; else rep.diffKinds[t.d] = (rep.diffKinds[t.d] || 0) + 1;
    if (t.s) rep.srcKinds[t.s] = (rep.srcKinds[t.s] || 0) + 1;
    if (t.u) rep.urlCount++;
    if (t.dt) rep.dateCount++;
    if (t.fig && t.fig.type) { rep.figCount++; figTypes[t.fig.type] = (figTypes[t.fig.type] || 0) + 1; if (t.fig.labels) rep.figLabels++; }
  }
  rep.dupTitles = Object.keys(dup).sort();
  rep.figTypes = figTypes;
  if (i18n) {
    rep.i18nCount = i18n.length;
    rep.i18nAligned = i18n.length === topics.length;
    var langs = {};
    for (var j = 0; j < i18n.length; j++) {
      var cell = i18n[j];
      if (!cell) { rep.i18nMissingCells += LANG_ORDER.length; continue; }
      for (var k = 0; k < LANG_ORDER.length; k++) {
        if (cell[LANG_ORDER[k]]) langs[LANG_ORDER[k]] = true; else rep.i18nMissingCells++;
      }
    }
    rep.i18nLangs = Object.keys(langs).length;
  }
  return rep;
}
/* ---- search index --------------------------------------
   The legacy haystack per card (originals + every
   translation, lowercased) is kept verbatim. The index is
   an inverted map from maximal single-class tokens
   (latin/digit/hyphen runs, katakana runs, kanji runs --
   the same classes module 120 tokenises titles with) to
   the cards containing them. A query word made of one
   class can only occur inside one such token, so scanning
   the vocabulary for tokens containing the word and
   unioning their postings, then verifying by the legacy
   substring test, returns exactly the legacy result set.
   A mixed-class or punctuation-bearing word falls back to
   the legacy per-card scan for that word. Word sets are
   intersected (the legacy blank-split AND semantics). */
var IDX = null;
function haystackOf(t) {
  var parts = [t.t || "", t.b || ""];
  if (t.x) for (var k = 0; k < LANG_ORDER.length; k++) { var L = LANG_ORDER[k]; if (t.x[L]) { parts.push(t.x[L][0] || ""); parts.push(t.x[L][1] || ""); } }
  return parts.join("\n").toLowerCase();
}
var TOK_RE = /[A-Za-z0-9\-]+|[\u30a1-\u30f6\u30fc]+|[\u4e00-\u9fa5]+/g;
function wordClass(w) {
  if (/^[A-Za-z0-9\-]+$/.test(w)) return "a";
  if (/^[\u30a1-\u30f6\u30fc]+$/.test(w)) return "k";
  if (/^[\u4e00-\u9fa5]+$/.test(w)) return "c";
  return null;
}
function buildIndex(topics) {
  var hay = new Array(topics.length), postings = {}, vocab = [];
  for (var i = 0; i < topics.length; i++) {
    var h = haystackOf(topics[i]); hay[i] = h;
    var seenTok = {}, m;
    TOK_RE.lastIndex = 0;
    while ((m = TOK_RE.exec(h))) {
      var tok = m[0];
      if (seenTok[tok]) continue; seenTok[tok] = true;
      if (!postings[tok]) { postings[tok] = []; vocab.push(tok); }
      postings[tok].push(i);
    }
  }
  IDX = { hay: hay, postings: postings, vocab: vocab, n: topics.length };
  return IDX;
}
function ensureIndex(topics) { if (!IDX || IDX.n !== topics.length) buildIndex(topics); return IDX; }
function indexStats() { return IDX ? { cards: IDX.n, vocab: IDX.vocab.length } : null; }
function wordCards(word, topics) {
  var idx = ensureIndex(topics), out = null, i;
  if (wordClass(word)) {
    out = {};
    for (var v = 0; v < idx.vocab.length; v++) {
      var tok = idx.vocab[v];
      if (tok.indexOf(word) < 0) continue;
      var ps = idx.postings[tok];
      for (var p = 0; p < ps.length; p++) out[ps[p]] = true;
    }
    // verify by the legacy substring test (exactness guard)
    for (var key in out) if (idx.hay[+key].indexOf(word) < 0) delete out[key];
    return out;
  }
  out = {};
  for (i = 0; i < idx.hay.length; i++) if (idx.hay[i].indexOf(word) >= 0) out[i] = true;
  return out;
}
function searchIndices(topics, query) {
  if (!topics || !topics.length) return [];
  var words = String(query || "").toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) { var all = []; for (var i = 0; i < topics.length; i++) all.push(i); return all; }
  var acc = null;
  for (var w = 0; w < words.length; w++) {
    var set = wordCards(words[w], topics);
    if (!acc) acc = set;
    else { for (var k in acc) if (!set[k]) delete acc[k]; }
    if (!Object.keys(acc).length) break;
  }
  return Object.keys(acc).map(function (x) { return +x; }).sort(function (a, b) { return a - b; });
}
function snippetOf(t, lang) {
  var b = topicText(t, lang, true).replace(/\s+/g, " ").trim();
  return b.slice(0, 90);
}
function search(topics, query, lang) {
  return searchIndices(topics, query).map(function (i) {
    var t = topics[i];
    return { i: i, id: cardId(i, t), genre: t.g || "", genreJa: GENRE_NAME[t.g] || t.g || "",
      title: topicText(t, lang, false), snippet: snippetOf(t, lang) };
  });
}
/* ---- connections ---------------------------------------
   Derived, never stored. Title-token sharing weighted by
   document frequency, with module 120 Part C's published
   rule as the initial parameter set: shared tokens with
   DF <= 12 score (14 - DF) * max(1, len - 1) each and at
   least one strong token (DF <= 8). The link threshold
   was calibrated at BN-613 against the real data: Part
   C's 40 was tuned for long quiz-question text and leaves
   only 143 of 1,752 cards with any title-to-title link;
   a threshold of 20 (one distinctive shared token, or a
   few weaker ones) links 562 cards and every link is
   symmetric. Generic words are stoplisted.
   Output: score descending, then index ascending, top 8. */
var STOP = {};
["\u30eb\u30fc\u30eb", "\u30de\u30ca\u30fc", "\u30c6\u30fc\u30d6\u30eb", "\u554f\u984c", "\u4ed5\u7d44\u307f", "\u7406\u7531", "\u4e16\u754c", "\u65e5\u672c", "\u4eba\u9593", "\u5834\u5408", "\u52b9\u679c", "\u65b9\u6cd5", "\u95a2\u4fc2", "\u6642\u4ee3", "\u6b74\u53f2", "\u6587\u5316", "\u793e\u4f1a", "\u6280\u8853", "\u97f3\u697d", "\u5199\u771f", "\u82f1\u8a9e", "\u6599\u7406", "\u4ed5\u4e8b", "\u5834\u6240", "\u6642\u9593", "\u7a7a\u9593", "\u5909\u5316", "\u5897\u52a0", "\u6e1b\u5c11", "\u77e5\u8b58"].forEach(function (w) { STOP[w] = 1; });
function titleToks(text) {
  var out = {}, m, re = /[A-Za-z][A-Za-z0-9\-]{2,}|[\u30a1-\u30f6\u30fc]{3,}|[\u4e00-\u9fa5]{2,}/g;
  text = String(text || "");
  while ((m = re.exec(text))) { if (!STOP[m[0]]) out[m[0]] = 1; }
  return out;
}
var CONN = null;
function buildConn(topics) {
  var toks = new Array(topics.length), df = {};
  for (var i = 0; i < topics.length; i++) {
    var s = titleToks(topics[i].t); toks[i] = s;
    for (var w in s) df[w] = (df[w] || 0) + 1;
  }
  CONN = { toks: toks, df: df, n: topics.length };
  return CONN;
}
function ensureConn(topics) { if (!CONN || CONN.n !== topics.length) buildConn(topics); return CONN; }
function connections(topics, i, limit) {
  if (!topics || i < 0 || i >= topics.length) return [];
  var C = ensureConn(topics), mine = C.toks[i], out = [];
  for (var j = 0; j < topics.length; j++) {
    if (j === i) continue;
    var shared = [];
    for (var w in C.toks[j]) if (mine[w] && (C.df[w] || 99) <= 12) shared.push(w);
    if (!shared.length) continue;
    var sc = 0;
    for (var k = 0; k < shared.length; k++) sc += (14 - C.df[shared[k]]) * Math.max(1, shared[k].length - 1);
    var strong = shared.some(function (w2) { return w2.length >= 2 && (C.df[w2] || 99) <= 8; });
    if (sc < 20 || !strong) continue;
    out.push({ to: j, score: sc, shared: shared.sort() });
  }
  out.sort(function (a, b) { return b.score - a.score || a.to - b.to; });
  return out.slice(0, limit || 8);
}
function diagramSvg(fig, REDUCED) {
  if (!fig || !fig.type) return null;
  function lab(x, y, txt, cls) { return '<text x="' + x + '" y="' + y + '" class="' + (cls || "lib-fig-lab") + '">' + txt + "</text>"; }
  var s = null, i, a, cx, cy;
  if (fig.type === "hexring") {
    var arms = fig.arms || 6, ang = fig.angle || 104.5;
    cx = 108; cy = 100; var R = 44, pts = [];
    for (i = 0; i < arms; i++) { a = (-90 + i * 360 / arms) * Math.PI / 180; pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a), a]); }
    s = '<svg viewBox="0 0 216 196" class="lib-fig-svg" role="img" aria-label="diagram">';
    for (i = 0; i < arms; i++) { var p = pts[i], q = pts[(i + 1) % arms]; s += '<line x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" class="lib-fig-bond"/>'; }
    for (i = 0; i < arms; i++) { var p2 = pts[i]; var ex = cx + (R + 30) * Math.cos(p2[2]), ey = cy + (R + 30) * Math.sin(p2[2]); s += '<line x1="' + p2[0].toFixed(1) + '" y1="' + p2[1].toFixed(1) + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" class="lib-fig-arm" style="animation-delay:' + (i * 0.22) + 's"/>'; }
    for (i = 0; i < arms; i++) { s += '<circle cx="' + pts[i][0].toFixed(1) + '" cy="' + pts[i][1].toFixed(1) + '" r="7" class="lib-fig-o"/>'; }
    var ox = 172, oy = 152, hr = 25, ha = (ang / 2) * Math.PI / 180;
    var h1 = [ox - hr * Math.sin(ha), oy - hr * Math.cos(ha)], h2 = [ox + hr * Math.sin(ha), oy - hr * Math.cos(ha)];
    s += '<line x1="' + ox + '" y1="' + oy + '" x2="' + h1[0].toFixed(1) + '" y2="' + h1[1].toFixed(1) + '" class="lib-fig-bond"/>';
    s += '<line x1="' + ox + '" y1="' + oy + '" x2="' + h2[0].toFixed(1) + '" y2="' + h2[1].toFixed(1) + '" class="lib-fig-bond"/>';
    s += '<circle cx="' + ox + '" cy="' + oy + '" r="8" class="lib-fig-o"/><circle cx="' + h1[0].toFixed(1) + '" cy="' + h1[1].toFixed(1) + '" r="4.5" class="lib-fig-h"/><circle cx="' + h2[0].toFixed(1) + '" cy="' + h2[1].toFixed(1) + '" r="4.5" class="lib-fig-h"/>';
    s += lab(ox, oy + 25, ang + "°");
    s += "</svg>";
  } else if (fig.type === "wave") {
    s = '<svg viewBox="0 0 216 120" class="lib-fig-svg" role="img" aria-label="diagram">';
    var d1 = "", d2 = "", d3 = "";
    for (i = 0; i <= 54; i++) { var x = 8 + i * 3.7, ph = i / 54 * Math.PI * 4; d1 += (i ? "L" : "M") + x.toFixed(1) + " " + (38 + 16 * Math.sin(ph)).toFixed(1) + " "; d2 += (i ? "L" : "M") + x.toFixed(1) + " " + (38 - 16 * Math.sin(ph)).toFixed(1) + " "; d3 += (i ? "L" : "M") + x.toFixed(1) + " 92 "; }
    s += '<path d="' + d1 + '" class="lib-fig-wave1"/><path d="' + d2 + '" class="lib-fig-wave2"/><line x1="8" y1="92" x2="208" y2="92" class="lib-fig-flat"/><path d="' + d3 + '" class="lib-fig-flat"/>';
    s += lab(108, 112, "±");
    s += "</svg>";
  } else if (fig.type === "cycle") {
    cx = 108; cy = 62; s = '<svg viewBox="0 0 216 124" class="lib-fig-svg" role="img" aria-label="diagram">';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="40" class="lib-fig-ring"/>';
    for (i = 0; i < 4; i++) { a = (-90 + i * 90) * Math.PI / 180; var nx = cx + 40 * Math.cos(a), ny = cy + 40 * Math.sin(a); s += '<circle cx="' + nx.toFixed(1) + '" cy="' + ny.toFixed(1) + '" r="7" class="lib-fig-o"/>'; var aa = a + 0.5; s += '<path d="M' + (cx + 40 * Math.cos(a + 0.28)).toFixed(1) + " " + (cy + 40 * Math.sin(a + 0.28)).toFixed(1) + " l" + (7 * Math.cos(aa + 1.2)).toFixed(1) + " " + (7 * Math.sin(aa + 1.2)).toFixed(1) + '" class="lib-fig-arrow"/>'; }
    s += "</svg>";
  } else if (fig.type === "flow") {
    var n = fig.n || 4; s = '<svg viewBox="0 0 216 90" class="lib-fig-svg" role="img" aria-label="diagram">';
    for (i = 0; i < n; i++) { var fx = 18 + i * (180 / Math.max(1, n - 1)); s += '<circle cx="' + fx + '" cy="42" r="11" class="lib-fig-o"/>'; if (i < n - 1) s += '<line x1="' + (fx + 13) + '" y1="42" x2="' + (fx + (180 / Math.max(1, n - 1)) - 13) + '" y2="42" class="lib-fig-bond"/><path d="M' + (fx + (180 / Math.max(1, n - 1)) - 19) + ' 37 l7 5 -7 5" class="lib-fig-arrow"/>'; }
    s += "</svg>";
  } else if (fig.type === "layers") {
    s = '<svg viewBox="0 0 216 124" class="lib-fig-svg" role="img" aria-label="diagram">';
    var cols = ["#7d5a3a", "#a9805a", "#5d6e46", "#8b8f96", "#c2b49a"];
    for (i = 0; i < 5; i++) { s += '<rect x="18" y="' + (14 + i * 20) + '" width="180" height="17" rx="3" class="lib-fig-layer" style="fill:' + cols[i] + '"/>'; }
    s += "</svg>";
  } else if (fig.type === "orbit") {
    s = '<svg viewBox="0 0 216 124" class="lib-fig-svg" role="img" aria-label="diagram">';
    s += '<ellipse cx="108" cy="62" rx="82" ry="40" class="lib-fig-ring"/>';
    s += '<circle cx="108" cy="62" r="13" class="lib-fig-o"/>';
    s += '<g class="' + (REDUCED ? "" : "lib-fig-orbit") + '"><circle cx="190" cy="62" r="6" class="lib-fig-h"/></g>';
    s += "</svg>";
  } else if (fig.type === "lattice") {
    s = '<svg viewBox="0 0 216 124" class="lib-fig-svg" role="img" aria-label="diagram">';
    for (var r2 = 0; r2 < 3; r2++) for (var c2 = 0; c2 < 5; c2++) { var lx = 38 + c2 * 35 + (r2 % 2 ? 17 : 0), ly = 26 + r2 * 34; s += '<circle cx="' + lx + '" cy="' + ly + '" r="8" class="lib-fig-o"/>'; if (c2 < 4) s += '<line x1="' + (lx + 8) + '" y1="' + ly + '" x2="' + (lx + 27 + (r2 % 2 ? 0 : 0)) + '" y2="' + ly + '" class="lib-fig-bond"/>'; if (r2 < 2) s += '<line x1="' + lx + '" y1="' + (ly + 8) + '" x2="' + (lx + (r2 % 2 ? -17 : 17)) + '" y2="' + (ly + 26) + '" class="lib-fig-bond"/>'; }
    s += "</svg>";
  } else if (fig.type === "molecule") {
    s = '<svg viewBox="0 0 216 124" class="lib-fig-svg" role="img" aria-label="diagram">';
    s += '<line x1="108" y1="62" x2="66" y2="38" class="lib-fig-bond"/><line x1="108" y1="62" x2="150" y2="38" class="lib-fig-bond"/><line x1="108" y1="62" x2="108" y2="102" class="lib-fig-bond"/>';
    s += '<circle cx="108" cy="62" r="12" class="lib-fig-o"/><circle cx="66" cy="38" r="7" class="lib-fig-h"/><circle cx="150" cy="38" r="7" class="lib-fig-h"/><circle cx="108" cy="102" r="7" class="lib-fig-h"/>';
    s += "</svg>";
  } else if (fig.type === "timeline") {
    s = '<svg viewBox="0 0 216 90" class="lib-fig-svg" role="img" aria-label="diagram">';
    s += '<line x1="14" y1="48" x2="202" y2="48" class="lib-fig-bond"/>';
    for (i = 0; i < 5; i++) { var tx = 26 + i * 41; s += '<circle cx="' + tx + '" cy="48" r="5.5" class="lib-fig-o"/><line x1="' + tx + '" y1="48" x2="' + tx + '" y2="' + (i % 2 ? 68 : 28) + '" class="lib-fig-bond"/>'; }
    s += "</svg>";
  } else if (fig.type === "scale") {
    s = '<svg viewBox="0 0 216 124" class="lib-fig-svg" role="img" aria-label="diagram">';
    s += '<rect x="18" y="30" width="180" height="20" rx="4" class="lib-fig-bar1"/><rect x="18" y="66" width="' + Math.round(180 * 0.62) + '" height="20" rx="4" class="lib-fig-bar2"/>';
    if (fig.a) s += lab(22, 24, String(fig.a));
    if (fig.b) s += lab(22, 60 + 40, String(fig.b));
    if (fig.note) s += lab(198, 24, String(fig.note));
    s += "</svg>";
  } else if (fig.type === "angle") {
    var ang2 = fig.deg || 90; s = '<svg viewBox="0 0 216 124" class="lib-fig-svg" role="img" aria-label="diagram">';
    var bx = 48, by = 96, rr = 74, ea = ang2 * Math.PI / 180;
    s += '<line x1="' + bx + '" y1="' + by + '" x2="' + (bx + rr) + '" y2="' + by + '" class="lib-fig-bond"/><line x1="' + bx + '" y1="' + by + '" x2="' + (bx + rr * Math.cos(ea)).toFixed(1) + '" y2="' + (by - rr * Math.sin(ea)).toFixed(1) + '" class="lib-fig-bond"/>';
    s += '<path d="M' + (bx + 30) + " " + by + " A30 30 0 0 0 " + (bx + 30 * Math.cos(ea)).toFixed(1) + " " + (by - 30 * Math.sin(ea)).toFixed(1) + '" class="lib-fig-arc"/>';
    s += lab(bx + 52, by - 8, ang2 + "°");
    s += "</svg>";
  }
  if (!s) return null;
  return s;
}
/* ---- fixed vectors / self test -------------------------
   The data-shaped vectors are computed against the real
   frozen data by the connection module's probe and by the
   node harness in work-bn613; the synthetic vectors here
   pin the derivations themselves. */
function fixedVector() {
  var syn = [
    { t: "Alpha beta gamma", b: "body one alpha", g: "science" },
    { t: "Alpha beta delta", b: "body two", g: "math" },
    { t: "Zeta eta theta", b: "alpha body three", g: "science" }
  ];
  return {
    ids: [cardId(0, syn[0]), cardId(1, syn[1])],
    searchAlpha: searchIndices(syn, "alpha"),
    searchAlphaBeta: searchIndices(syn, "alpha beta"),
    searchNone: searchIndices(syn, "zzqqx"),
    textFallback: topicText(syn[0], "en", false)
  };
}
function selfTest() {
  var checks = [];
  function ck(name, ok) { checks.push({ name: name, ok: !!ok }); }
  var v = fixedVector();
  ck("cardId: index + title hash, distinct per index, stable across calls", v.ids[0] !== v.ids[1] && v.ids[0] === cardId(0, { t: "Alpha beta gamma" }) && /^0:[0-9a-f]+$/.test(v.ids[0]));
  ck("cardId: the duplicated title still yields distinct ids by index", cardId(10, { t: "same" }) !== cardId(11, { t: "same" }));
  ck("fnv1a: known vector for the empty string is the offset basis", fnv1a("") === 0x811c9dc5);
  ck("search: a body-only word finds its card through the index", JSON.stringify(v.searchAlpha) === JSON.stringify([0, 1, 2]));
  ck("search: blank-split AND semantics across words", JSON.stringify(v.searchAlphaBeta) === JSON.stringify([0, 1]));
  ck("search: a zero-hit query returns an empty set", JSON.stringify(v.searchNone) === JSON.stringify([]));
  ck("topicText: no translation falls back to the original", v.textFallback === "Alpha beta gamma");
  ck("topicText: a present translation wins for its language", topicText({ t: "T", b: "B", x: { en: ["TE", "BE"] } }, "en", true) === "BE" && topicText({ t: "T", b: "B", x: { en: ["TE", "BE"] } }, "fr", false) === "T");
  ck("validate: counts the known holes exactly on a synthetic set", (function () {
    var r = validate([{ t: "A", b: "x", g: "science", d: "\u4e2d", s: "a" }, { t: "A", b: "y", g: "science" }, { t: "B", b: "z", g: "nope", n: 3 }], null);
    return r.total === 3 && r.missingN === 2 && r.dupTitles.length === 1 && r.emptyDifficulty === 2 && r.unknownGenre === 1 && r.genreCounts.science === 2;
  })());
  ck("connections: synthetic titles sharing strong tokens link, unrelated do not", (function () {
    var ts = [{ t: "quantum photon lattice", b: "", g: "science" }, { t: "quantum photon circuit", b: "", g: "digital" }, { t: "banana bread recipe", b: "", g: "food" }];
    CONN = null;
    var c0 = connections(ts, 0);
    return c0.length === 1 && c0[0].to === 1 && connections(ts, 2).length === 0;
  })());
  ck("diagram: every one of the 11 fig types renders an svg string", (function () {
    var types = ["hexring", "wave", "cycle", "flow", "layers", "orbit", "lattice", "molecule", "timeline", "scale", "angle"];
    for (var i = 0; i < types.length; i++) { var s = diagramSvg({ type: types[i] }, false); if (!s || s.indexOf("<svg") !== 0) return false; }
    return diagramSvg(null, false) === null && diagramSvg({ type: "nope" }, false) === null;
  })());
  ck("genres: the frozen ledger is 18 genres with Japanese names", GENRES.length === 18 && GENRE_NAME.mech && GENRE_NAME.other && LANG_ORDER.length === 9);
  ck("determinism: index, search and connections repeat exactly", (function () {
    var ts = [{ t: "quantum photon lattice", b: "alpha", g: "science" }, { t: "quantum photon circuit", b: "beta", g: "digital" }];
    IDX = null; CONN = null;
    var a = JSON.stringify(searchIndices(ts, "quantum")) + JSON.stringify(connections(ts, 0));
    IDX = null; CONN = null;
    var b = JSON.stringify(searchIndices(ts, "quantum")) + JSON.stringify(connections(ts, 0));
    return a === b;
  })());
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
window.BrainCoreV2 = {
  marker: "bn613-core-1",
  GENRES: GENRES, GENRE_NAME: GENRE_NAME, LANG_ORDER: LANG_ORDER,
  fnv1a: fnv1a, cardId: cardId, topicText: topicText,
  validate: validate, haystackOf: haystackOf,
  buildIndex: buildIndex, ensureIndex: ensureIndex, indexStats: indexStats,
  searchIndices: searchIndices, search: search, snippetOf: snippetOf,
  buildConn: buildConn, connections: connections, titleToks: titleToks,
  diagramSvg: diagramSvg, fixedVector: fixedVector, selfTest: selfTest
};
})();
