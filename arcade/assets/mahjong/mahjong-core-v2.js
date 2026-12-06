/* MahjongCoreV2 — BN-470 clean-room pure-logic core for riichi mahjong.
   Tiles: 0-8 man, 9-17 pin, 18-26 sou, 27-30 winds (E/S/W/N),
   31-33 dragons (white/green/red). A position is a 34-count array;
   red fives are tracked outside the counts (dora only).
   No DOM, no Math.random: every stochastic choice goes through a
   seeded PRNG (mulberry32 over an FNV-1a position hash).
   Public face: window.MahjongCoreV2 (also module.exports for Node). */
(function (global) {
"use strict";

/* ---------- deterministic PRNG ---------- */
function fnv1a(str) {
  var h = 0x811c9dc5;
  for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
function mulberry32(seed) {
  var a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- tile helpers ---------- */
function suitOf(t) { return t < 27 ? Math.floor(t / 9) : 3; }
function rankOf(t) { return t < 27 ? (t % 9) + 1 : 0; }
function isTerminalOrHonor(t) { return t >= 27 || rankOf(t) === 1 || rankOf(t) === 9; }
function isTerminal(t) { return t < 27 && (rankOf(t) === 1 || rankOf(t) === 9); }
function countsFromTiles(tiles) {
  var c = new Array(34).fill(0);
  tiles.forEach(function (t) { c[t]++; });
  return c;
}
function tilesFromCounts(c) {
  var out = [];
  for (var t = 0; t < 34; t++) for (var i = 0; i < c[t]; i++) out.push(t);
  return out;
}
function totalTiles(c) { var n = 0; for (var t = 0; t < 34; t++) n += c[t]; return n; }

/* ---------- shanten: standard form (recursive) ---------- */
function shantenStandard(counts) {
  var c = counts.slice();
  var best = 8;
  function rec(i, mentsu, taatsu, pair) {
    while (i < 34 && c[i] === 0) i++;
    if (i >= 34) {
      var sh = 8 - 2 * mentsu - taatsu - (pair ? 1 : 0);
      if (mentsu + taatsu > 4) sh += (mentsu + taatsu - 4);
      if (sh < best) best = sh;
      return;
    }
    // triplet
    if (c[i] >= 3) { c[i] -= 3; rec(i, mentsu + 1, taatsu, pair); c[i] += 3; }
    // sequence
    if (i < 27 && rankOf(i) <= 7 && c[i + 1] > 0 && c[i + 2] > 0) {
      c[i]--; c[i + 1]--; c[i + 2]--; rec(i, mentsu + 1, taatsu, pair); c[i]++; c[i + 1]++; c[i + 2]++;
    }
    // pair as head
    if (!pair && c[i] >= 2) { c[i] -= 2; rec(i, mentsu, taatsu, true); c[i] += 2; }
    // pair as taatsu
    if (c[i] >= 2) { c[i] -= 2; rec(i, mentsu, taatsu + 1, pair); c[i] += 2; }
    // ryanmen / penchan
    if (i < 27 && rankOf(i) <= 8 && c[i + 1] > 0) {
      c[i]--; c[i + 1]--; rec(i, mentsu, taatsu + 1, pair); c[i]++; c[i + 1]++;
    }
    // kanchan
    if (i < 27 && rankOf(i) <= 7 && c[i + 2] > 0) {
      c[i]--; c[i + 2]--; rec(i, mentsu, taatsu + 1, pair); c[i]++; c[i + 2]++;
    }
    // single tile: drop it
    c[i]--; rec(i, mentsu, taatsu, pair); c[i]++;
  }
  rec(0, 0, 0, false);
  return best;
}
function shantenChiitoi(counts) {
  var pairs = 0, kinds = 0;
  for (var t = 0; t < 34; t++) { if (counts[t] > 0) kinds++; if (counts[t] >= 2) pairs++; }
  return 6 - pairs + Math.max(0, 7 - kinds);
}
var TOH = [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33];
function shantenKokushi(counts) {
  var kinds = 0, pair = 0;
  TOH.forEach(function (t) { if (counts[t] > 0) kinds++; if (counts[t] >= 2) pair = 1; });
  return 13 - kinds - pair;
}
function shanten(counts) {
  return Math.min(shantenStandard(counts), shantenChiitoi(counts), shantenKokushi(counts));
}

/* ---------- ukeire ---------- */
function ukeire(counts, visible) {
  var base = shanten(counts);
  var out = [];
  for (var t = 0; t < 34; t++) {
    if (counts[t] >= 4) continue;
    counts[t]++;
    var improves = shanten(counts) < base;
    counts[t]--;
    if (improves) {
      var vis = visible ? (visible[t] || 0) : 0;
      out.push({ tile: t, remain: Math.max(0, 4 - counts[t] - vis) });
    }
  }
  return { shanten: base, tiles: out, total: out.reduce(function (s, x) { return s + x.remain; }, 0) };
}

/* ---------- decomposition enumeration (for scoring) ---------- */
/* melds: [{kind:'seq'|'tri'|'kan', tile:<lowest/base tile>, open:bool}] */
function decompose(counts) {
  var c = counts.slice();
  var results = [];
  function rec(i, sets, pair) {
    while (i < 34 && c[i] === 0) i++;
    if (i >= 34) { if (pair >= 0) results.push({ sets: sets.slice(), pair: pair }); return; }
    if (pair < 0 && c[i] >= 2) { c[i] -= 2; rec(i, sets, i); c[i] += 2; }
    if (c[i] >= 3) { c[i] -= 3; sets.push({ kind: "tri", tile: i, open: false }); rec(i, sets, pair); sets.pop(); c[i] += 3; }
    if (i < 27 && rankOf(i) <= 7 && c[i + 1] > 0 && c[i + 2] > 0) {
      c[i]--; c[i + 1]--; c[i + 2]--; sets.push({ kind: "seq", tile: i, open: false }); rec(i, sets, pair); sets.pop(); c[i]++; c[i + 1]++; c[i + 2]++;
    }
  }
  rec(0, [], -1);
  return results;
}

/* ---------- scoring ---------- */
function roundUp100(n) { return Math.ceil(n / 100) * 100; }
function pointsFor(han, fu, dealer) {
  var base;
  if (han >= 13) base = 8000 * Math.floor(han / 13);
  else if (han >= 11) base = 6000;
  else if (han >= 8) base = 4000;
  else if (han >= 6) base = 3000;
  else if (han >= 5) base = 2000;
  else { base = fu * Math.pow(2, 2 + han); if (base > 2000) base = 2000; }
  return roundUp100(base * (dealer ? 6 : 4));
}
function scoreHand(opts) {
  /* opts: counts(14 tiles incl. win tile), winTile, melds[], open,
     riichi, doubleRiichi, ippatsu, tsumo, dealer, seatWind(27-30),
     roundWind(27-30), dora (count), uraDora (count, riichi only). */
  var counts = opts.counts.slice();
  var melds = opts.melds || [];
  var fullCounts = counts.slice();
  melds.forEach(function (m) {
    if (m.kind === "seq") { fullCounts[m.tile]++; fullCounts[m.tile + 1]++; fullCounts[m.tile + 2]++; }
    else if (m.kind === "kan") fullCounts[m.tile] += 4;
    else fullCounts[m.tile] += 3;
  });
  var concealedSetsNeeded = 4 - melds.length;
  var isMenzen = !opts.open;
  var results = [];

  function evalDecomp(setsAll, pair, chiitoi) {
    var han = 0, yaku = [];
    function add(name, h) { yaku.push({ name: name, han: h }); han += h; }
    var seqs = setsAll.filter(function (s) { return s.kind === "seq"; });
    var tris = setsAll.filter(function (s) { return s.kind === "tri" || s.kind === "kan"; });
    var allTiles = tilesFromCounts(fullCounts);
    var isTanyao = allTiles.every(function (t) { return !isTerminalOrHonor(t); });
    // yakuman checks
    if (!chiitoi) {
      var kokushi = TOH.every(function (t) { return fullCounts[t] > 0; }) && totalTiles(fullCounts) === 14 && melds.length === 0;
      if (kokushi) return { yakuman: 1, yaku: [{ name: "kokushi", han: 13 }] };
      var dragonTris = [31, 32, 33].filter(function (d) { return tris.some(function (s) { return s.tile === d; }); }).length;
      if (dragonTris === 3) return { yakuman: 1, yaku: [{ name: "daisangen", han: 13 }] };
      if (tris.length === 4 && setsAll.length === 4) {
        var concealedTris = tris.filter(function (s) { return !s.open; }).length;
        if (opts.tsumo && concealedTris === 4) return { yakuman: 1, yaku: [{ name: "suuankou", han: 13 }] };
      }
      var windTris = [27, 28, 29, 30].filter(function (w) { return tris.some(function (s) { return s.tile === w; }); }).length;
      if (windTris === 4) return { yakuman: 1, yaku: [{ name: "daisuushi", han: 13 }] };
      if (windTris === 3 && pair >= 27 && pair <= 30) return { yakuman: 1, yaku: [{ name: "shousuushi", han: 13 }] };
      if (allTiles.every(function (t) { return t >= 27; })) return { yakuman: 1, yaku: [{ name: "tsuuiisou", han: 13 }] };
      if (allTiles.every(function (t) { return isTerminal(t); }) && melds.length >= 0 && tris.length + seqs.length === 4 && !allTiles.some(function (t) { return t >= 27; })) return { yakuman: 1, yaku: [{ name: "chinroutou", han: 13 }] };
    }
    if (chiitoi) {
      add("chiitoitsu", 2);
      if (opts.tsumo && isMenzen) add("tsumo", 1);
    } else {
      // pinfu: all sequences, pair not yakuhai, two-sided wait assumed
      // when win tile completes a sequence on either side.
      var pairYakuhai = pair >= 31 || pair === opts.seatWind || pair === opts.roundWind;
      var winWait = waitKind(setsAll, pair, opts.winTile);
      var isPinfu = seqs.length === 4 && !pairYakuhai && winWait === "ryanmen";
      if (opts.tsumo && isMenzen) add("tsumo", 1);
      if (isPinfu && isMenzen) add("pinfu", 1);
      // iipeikou / ryanpeikou (menzen)
      if (isMenzen) {
        var seqKeys = seqs.map(function (s) { return s.tile; }).sort(function (a, b) { return a - b; });
        var pairsOfSeq = 0;
        for (var i = 0; i + 1 < seqKeys.length; i++) if (seqKeys[i] === seqKeys[i + 1]) pairsOfSeq++;
        if (pairsOfSeq >= 2) add("ryanpeikou", 3);
        else if (pairsOfSeq === 1) add("iipeikou", 1);
      }
      if (isTanyao) add("tanyao", 1);
      tris.forEach(function (s) {
        if (s.tile >= 31) add("yakuhai-dragon", 1);
        if (s.tile === opts.seatWind) add("yakuhai-seatwind", 1);
        if (s.tile === opts.roundWind) add("yakuhai-roundwind", 1);
      });
      if (tris.length === 4) add("toitoi", 2);
      var concTris = tris.filter(function (s) { return !s.open; }).length;
      if (concTris === 3) add("sanankou", 2);
      // sanshoku doukou
      [0, 1, 2, 3, 4, 5, 6].forEach(function (r) {
        if (tris.some(function (s) { return s.tile === r; }) && tris.some(function (s) { return s.tile === 9 + r; }) && tris.some(function (s) { return s.tile === 18 + r; })) add("sanshoku-doukou", 2);
      });
      // sanshoku doujun
      for (var r2 = 0; r2 < 7; r2++) {
        if (seqs.some(function (s) { return s.tile === r2; }) && seqs.some(function (s) { return s.tile === 9 + r2; }) && seqs.some(function (s) { return s.tile === 18 + r2; })) { add("sanshoku-doujun", isMenzen ? 2 : 1); break; }
      }
      // ikkitsuukan
      [0, 9, 18].forEach(function (base) {
        if (seqs.some(function (s) { return s.tile === base; }) && seqs.some(function (s) { return s.tile === base + 3; }) && seqs.some(function (s) { return s.tile === base + 6; })) add("ikkitsuukan", isMenzen ? 2 : 1);
      });
      var hasSeq = seqs.length > 0;
      var allTouchTH = setsAll.every(function (s) { return isTerminalOrHonor(s.tile) || (s.kind === "seq" && isTerminalOrHonor(s.tile + 2)); }) && isTerminalOrHonor(pair);
      var anyHonor = allTiles.some(function (t) { return t >= 27; });
      if (allTouchTH && hasSeq && anyHonor) add("honchantai", isMenzen ? 2 : 1);
      else if (allTouchTH && hasSeq && !anyHonor) add("junchan", isMenzen ? 3 : 2);
      // shousangen
      var drTris = [31, 32, 33].filter(function (d) { return tris.some(function (s) { return s.tile === d; }); }).length;
      if (drTris === 2 && pair >= 31) add("shousangen", 2);
      // honitsu / chinitsu
      var suitsPresent = [0, 1, 2].filter(function (su) { return allTiles.some(function (t) { return suitOf(t) === su; }); });
      var hasHonor = allTiles.some(function (t) { return t >= 27; });
      if (suitsPresent.length === 1 && hasHonor) add("honitsu", isMenzen ? 3 : 2);
      if (suitsPresent.length === 1 && !hasHonor) add("chinitsu", isMenzen ? 6 : 5);
    }
    if (opts.riichi) add("riichi", 1);
    if (opts.doubleRiichi) add("double-riichi", 1);
    if (opts.ippatsu && opts.riichi) add("ippatsu", 1);
    if (han === 0) return null;
    // fu
    var fu;
    if (chiitoi) fu = 25;
    else {
      fu = 20;
      if (!opts.tsumo && isMenzen) fu += 10;
      if (opts.tsumo) fu += 2;
      setsAll.forEach(function (s) {
        if (s.kind === "seq") return;
        var baseFu = isTerminalOrHonor(s.tile) ? 4 : 2;
        if (s.kind === "kan") baseFu *= 4;
        if (!s.open) baseFu *= 2;
        fu += baseFu;
      });
      if (pair >= 31 || pair === opts.seatWind || pair === opts.roundWind) fu += 2;
      var wk = waitKind(setsAll, pair, opts.winTile);
      if (wk === "tanki" || wk === "kanchan" || wk === "penchan") fu += 2;
      var isPinfuShape = seqs.length === 4 && !(pair >= 31 || pair === opts.seatWind || pair === opts.roundWind) && wk === "ryanmen";
      if (isPinfuShape && opts.tsumo) fu = 20;
      else if (isPinfuShape && !opts.tsumo && !isMenzen) fu = 30;
      else fu = Math.ceil(fu / 10) * 10;
    }
    var dora = (opts.dora || 0) + (opts.riichi ? (opts.uraDora || 0) : 0);
    var totalHan = han + dora;
    return { han: totalHan, yakuHan: han, dora: dora, fu: fu, yaku: yaku };
  }
  function waitKind(setsAll, pair, winTile) {
    if (winTile === pair) return "tanki";
    for (var i = 0; i < setsAll.length; i++) {
      var s = setsAll[i];
      if (s.kind !== "seq") continue;
      if (winTile === s.tile) return rankOf(s.tile) === 7 ? "penchan" : "ryanmen";
      if (winTile === s.tile + 1) return "kanchan";
      if (winTile === s.tile + 2) return rankOf(s.tile) === 1 ? "penchan" : "ryanmen";
    }
    return "ryanmen";
  }

  // chiitoitsu shape?
  var distinct = 0, allPairs = true;
  for (var t = 0; t < 34; t++) { if (counts[t] > 0) distinct++; if (counts[t] !== 0 && counts[t] !== 2 && counts[t] !== 4) allPairs = false; }
  if (melds.length === 0 && distinct === 7 && allPairs) {
    var r0 = evalDecomp([], opts.winTile, true);
    if (r0) results.push(r0);
  }
  var decs = decompose(countsWithoutMelds(counts, melds));
  decs.forEach(function (d) {
    if (d.sets.length !== concealedSetsNeeded) return;
    var setsAll = d.sets.concat(melds.map(function (m) { return { kind: m.kind, tile: m.tile, open: !!m.open }; }));
    var r = evalDecomp(setsAll, d.pair, false);
    if (r) results.push(r);
  });
  if (!results.length) return null;
  results.sort(function (a, b) {
    var pa = a.yakuman ? 32000 : pointsFor(a.han, a.fu, opts.dealer);
    var pb = b.yakuman ? 32000 : pointsFor(b.han, b.fu, opts.dealer);
    return pb - pa;
  });
  var best = results[0];
  var base = best.yakuman ? 8000 * best.yakuman : null;
  var ronPoints = best.yakuman ? (opts.dealer ? 48000 : 32000) * best.yakuman : pointsFor(best.han, best.fu, opts.dealer);
  var tsumoAll = null, tsumoDealerPays = null, tsumoOtherPays = null;
  if (best.yakuman) { tsumoAll = opts.dealer ? 16000 * best.yakuman : null; tsumoDealerPays = opts.dealer ? null : 8000 * best.yakuman; tsumoOtherPays = opts.dealer ? 16000 * best.yakuman : 4000 * best.yakuman; }
  else {
    var b2 = best.fu * Math.pow(2, 2 + best.han); if (best.han >= 5 || b2 > 2000) b2 = best.han >= 13 ? 8000 : best.han >= 11 ? 6000 : best.han >= 8 ? 4000 : best.han >= 6 ? 3000 : 2000;
    if (opts.dealer) { tsumoAll = roundUp100(b2 * 2); }
    else { tsumoDealerPays = roundUp100(b2 * 2); tsumoOtherPays = roundUp100(b2); }
  }
  return { han: best.han, fu: best.fu, yaku: best.yaku, dora: best.dora || 0, yakuman: best.yakuman || 0, ron: ronPoints, tsumoAll: tsumoAll, tsumoDealerPays: tsumoDealerPays, tsumoOtherPays: tsumoOtherPays };
}
function countsWithoutMelds(counts, melds) {
  return counts; // counts passed to scoreHand are the concealed tiles only + win tile
}

/* ---------- legal actions ---------- */
function legalActions(st) {
  /* st: {counts (13 or 14 concealed), melds[], menzen, score, wallLeft,
         drawnTile} */
  var out = { discards: [], canRiichi: false, canTsumo: false, kans: [] };
  var n = totalTiles(st.counts);
  for (var t = 0; t < 34; t++) if (st.counts[t] > 0) out.discards.push(t);
  if (n === 14) {
    for (var k = 0; k < 34; k++) if (st.counts[k] === 4) out.kans.push({ type: "ankan", tile: k });
    (st.melds || []).forEach(function (m) {
      if (m.kind === "tri" && st.counts[m.tile] > 0) out.kans.push({ type: "kakan", tile: m.tile });
    });
    // tsumo: hand is complete
    if (shanten(st.counts) === -1) out.canTsumo = true;
    if (st.menzen && st.score >= 1000 && st.wallLeft >= 4) {
      for (var d = 0; d < out.discards.length; d++) {
        st.counts[out.discards[d]]--;
        var sh = shanten(st.counts);
        st.counts[out.discards[d]]++;
        if (sh === 0) { out.canRiichi = true; break; }
      }
    }
  }
  return out;
}

/* ---------- AI: 3-layer evaluation + Skill ---------- */
var SKILL = {
  beginner: { layers: [1], pool: 6, temperature: 120, blunderRate: 0.25 },
  normal: { layers: [1, 2], pool: 3, temperature: 40, blunderRate: 0.08 },
  strong: { layers: [1, 2, 3], pool: 1, temperature: 0, blunderRate: 0 }
};
function dangerOf(tile, oppDiscards, visible) {
  /* oppDiscards: array of tile arrays (riichi opponents only). */
  if (!oppDiscards.length) return 0;
  var worst = 0;
  oppDiscards.forEach(function (disc) {
    var d;
    if (disc.indexOf(tile) >= 0) d = 0.02; // genbutsu
    else if (tile >= 27) d = (visible && visible[tile] >= 2) ? 0.25 : 0.55;
    else {
      var r = rankOf(tile);
      var suji = false;
      if (r <= 6 && disc.indexOf(tile + 3) >= 0) suji = true;
      if (r >= 4 && disc.indexOf(tile - 3) >= 0) suji = true;
      if (r === 1 || r === 9) d = suji ? 0.2 : 0.3;
      else if (r === 2 || r === 8) d = suji ? 0.3 : 0.55;
      else d = suji ? 0.4 : 0.85;
    }
    if (d > worst) worst = d;
  });
  return worst;
}
function valueEstimate(counts, melds, doraCount) {
  var v = doraCount * 600;
  for (var t = 31; t < 34; t++) v += counts[t] >= 2 ? 500 : counts[t] * 60;
  [27, 28, 29, 30].forEach(function (w) { v += counts[w] >= 2 ? 250 : 0; });
  // suit concentration (honitsu potential)
  [0, 1, 2].forEach(function (su) {
    var n = 0; for (var t2 = su * 9; t2 < su * 9 + 9; t2++) n += counts[t2];
    if (n >= 10) v += 800; else if (n >= 8) v += 250;
  });
  var simples = 0; for (var t3 = 0; t3 < 27; t3++) if (rankOf(t3) >= 2 && rankOf(t3) <= 8) simples += counts[t3];
  if (simples >= 11) v += 200;
  return v;
}
function chooseDiscard(st, skillName) {
  /* st: {counts(14), melds[], menzen, visible, riichiDiscards[][], doraCount,
         seatWind, roundWind, dealer} */
  var skill = SKILL[skillName] || SKILL.normal;
  var seedKey = st.counts.join(",") + "|" + skillName + "|" + (st.visible ? st.visible.join(",") : "");
  var rng = mulberry32(fnv1a(seedKey));
  var cands = [];
  for (var t = 0; t < 34; t++) {
    if (!st.counts[t]) continue;
    st.counts[t]--;
    var uk = ukeire(st.counts, st.visible);
    var layer1 = -uk.shanten * 1000 + uk.total * 10 + uk.tiles.length * 4;
    var layer2 = skill.layers.indexOf(2) >= 0 ? valueEstimate(st.counts, st.melds, st.doraCount || 0) / 50 : 0;
    var layer3 = 0;
    if (skill.layers.indexOf(3) >= 0 && st.riichiDiscards && st.riichiDiscards.length) {
      var danger = dangerOf(t, st.riichiDiscards, st.visible);
      // pushing from tenpai is allowed; otherwise danger weighs heavily
      layer3 = -danger * (uk.shanten <= 0 ? 350 : 900);
    }
    st.counts[t]++;
    cands.push({ tile: t, score: layer1 + layer2 + layer3, shanten: uk.shanten, ukeire: uk.total, danger: st.riichiDiscards ? dangerOf(t, st.riichiDiscards, st.visible) : 0 });
  }
  cands.sort(function (a, b) { return b.score - a.score; });
  var pool = cands.slice(0, Math.min(skill.pool, cands.length));
  var pick = pool[0];
  if (pool.length > 1) {
    if (rng() < skill.blunderRate) {
      pick = pool[1 + Math.floor(rng() * (pool.length - 1))];
    } else if (skill.temperature > 0) {
      // temperature pick among pool, deterministic
      var weights = pool.map(function (c) { return Math.exp((c.score - pool[0].score) / skill.temperature); });
      var sum = weights.reduce(function (s, w) { return s + w; }, 0), r = rng() * sum;
      for (var i = 0; i < pool.length; i++) { r -= weights[i]; if (r <= 0) { pick = pool[i]; break; } }
    }
  }
  return { tile: pick.tile, shanten: pick.shanten, ukeire: pick.ukeire, danger: pick.danger, skill: skillName, candidates: cands.length };
}

/* ---------- mjai-style event application (minimal) ---------- */
function newEventState() { return { hands: [new Array(34).fill(0), new Array(34).fill(0), new Array(34).fill(0), new Array(34).fill(0)], discards: [[], [], [], []], meldCounts: [0, 0, 0, 0] }; }
function applyEvent(state, ev) {
  var s = JSON.parse(JSON.stringify(state));
  if (ev.type === "tsumo") s.hands[ev.actor][ev.tile]++;
  else if (ev.type === "dahai") { s.hands[ev.actor][ev.tile]--; s.discards[ev.actor].push(ev.tile); }
  else if (ev.type === "pon" || ev.type === "chi" || ev.type === "kan") s.meldCounts[ev.actor]++;
  return s;
}

global.MahjongCoreV2 = {
  marker: "bn470-core-1",
  SKILL: SKILL,
  countsFromTiles: countsFromTiles,
  tilesFromCounts: tilesFromCounts,
  totalTiles: totalTiles,
  shanten: shanten,
  shantenStandard: shantenStandard,
  shantenChiitoi: shantenChiitoi,
  shantenKokushi: shantenKokushi,
  ukeire: ukeire,
  decompose: decompose,
  scoreHand: scoreHand,
  legalActions: legalActions,
  chooseDiscard: chooseDiscard,
  dangerOf: dangerOf,
  newEventState: newEventState,
  applyEvent: applyEvent,
  fnv1a: fnv1a,
  mulberry32: mulberry32
};
if (typeof module !== "undefined" && module.exports) module.exports = global.MahjongCoreV2;
})(typeof window !== "undefined" ? window : globalThis);
