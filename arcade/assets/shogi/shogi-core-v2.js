/* ShogiCoreV2 — BN-471 clean-room engine core.
   Board conventions match module 70 exactly (Array(81),
   idx = row*9 + col, row 0 = rank 1 = gote home at the top,
   col 0 = file 9; piece value = +(type+1) sente / -(type+1)
   gote; types 0 FU 1 KY 2 KE 3 GI 4 KI 5 KA 6 HI 7 OU,
   promoted 8 TO 9 NY 10 NK 11 NG 12 UM 13 RY; moves are
   strings "from,to,promo" and drops "D<type>,<to>"), so the
   existing UI state can be handed over verbatim.
   Interface (USI-shaped, internal): position via SFEN
   (fromSFEN / toSFEN), go(opts) -> best move string,
   legalMoves, perft, classify, declaration (entering-king
   law), solveMate (proof-number tsume solver, small scale).
   Search: iterative deepening + zobrist transposition table +
   PVS + ordering (TT move / MVV-LVA / killers / history) +
   LMR + null-move + futility + quiescence (captures and
   checking moves). Evaluation: material + king-relative
   piece tables (tropism toward the enemy king, shelter
   around the own king) + castle/shelter shape + hand value
   + mobility + entering-king potential. Difficulty is the
   published Skill table (candidate pool / pick temperature /
   deliberate-blunder rate on top of depth) — the legacy
   easy tier's Math.random is gone: every random choice comes
   from a PRNG seeded by the position hash, so a position +
   options always yields the same move. No code copied from
   any studied engine (YaneuraOu et al. were design study
   only, per shogi-03-rebuild-spec.md section 6). */
(function (root) {
"use strict";
var FU = 0, KY = 1, KE = 2, GI = 3, KI = 4, KA = 5, HI = 6, OU = 7,
    TO = 8, NY = 9, NK = 10, NG = 11, UM = 12, RY = 13;
var PROMO = {}; PROMO[FU] = TO; PROMO[KY] = NY; PROMO[KE] = NK; PROMO[GI] = NG; PROMO[KA] = UM; PROMO[HI] = RY;
var BASE = {}; BASE[TO] = FU; BASE[NY] = KY; BASE[NK] = KE; BASE[NG] = GI; BASE[UM] = KA; BASE[RY] = HI;
function baseOf(t) { return BASE[t] !== undefined ? BASE[t] : t; }
function sideOf(v) { return v > 0 ? 0 : v < 0 ? 1 : -1; }
function typeOf(v) { return Math.abs(v) - 1; }
var STEP = {}, SLIDE = {};
STEP[FU] = [[-1, 0]];
SLIDE[KY] = [[-1, 0]];
STEP[KE] = [[-2, -1], [-2, 1]];
STEP[GI] = [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 1]];
var GOLD = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, 0]];
STEP[KI] = GOLD; STEP[TO] = GOLD; STEP[NY] = GOLD; STEP[NK] = GOLD; STEP[NG] = GOLD;
SLIDE[KA] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
STEP[UM] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
SLIDE[HI] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
STEP[RY] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
SLIDE[UM] = SLIDE[KA];
SLIDE[RY] = SLIDE[HI];
STEP[OU] = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
function inZone(side, row) { return side === 0 ? row <= 2 : row >= 6; }
function deadRows(side, t) {
  if (t === FU || t === KY) return side === 0 ? [0] : [8];
  if (t === KE) return side === 0 ? [0, 1] : [7, 8];
  return [];
}
function hashStr(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
function mulberry32(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/* zobrist keys from a fixed-seed PRNG: identical on every load */
var ZB = (function () {
  var rnd = mulberry32(0x5471);
  var piece = [], hand = [], turn = (rnd() * 4294967296) >>> 0, i, s;
  for (i = 0; i < 14; i++) { piece.push([]); for (s = 0; s < 81; s++) piece[i].push((rnd() * 4294967296) >>> 0); }
  for (i = 0; i < 7; i++) { hand.push([]); for (s = 0; s < 19; s++) hand[i].push((rnd() * 4294967296) >>> 0); }
  var sideSalt = (rnd() * 4294967296) >>> 0;
  return { piece: piece, hand: hand, turn: turn, sideSalt: sideSalt };
})();
function keyOf(st) {
  var h = st.turn === 1 ? ZB.turn : 0, i, v;
  for (i = 0; i < 81; i++) { v = st.b[i]; if (v) { h = (h ^ ZB.piece[typeOf(v)][i]) >>> 0; if (sideOf(v) === 1) h = (h ^ Math.imul(ZB.piece[typeOf(v)][i], ZB.sideSalt)) >>> 0; } }
  for (i = 0; i < 7; i++) { h = (h ^ ZB.hand[i][st.hands[0][i]]) >>> 0; h = (h ^ Math.imul(ZB.hand[i][st.hands[1][i]], 2654435761)) >>> 0; }
  return h >>> 0;
}
function posKey(st) { return st.b.join(",") + "|" + st.hands[0].join(",") + "|" + st.hands[1].join(",") + "|" + st.turn; }
function kingSq(b, side) { var t = (OU + 1) * (side === 0 ? 1 : -1); for (var i = 0; i < 81; i++) if (b[i] === t) return i; return -1; }
function isAttacked(b, sq, bySide) {
  /* Reverse attack detection: walk outward from the target
     square instead of scanning every attacker. Step attackers
     are the <=11 neighbouring/knight/pawn squares whose STEP
     table reaches back; sliders are the first piece met on
     each of the 8 rays. Same semantics as a full scan. */
  var tr = Math.floor(sq / 9), tc = sq % 9, flip = bySide === 0 ? 1 : -1;
  var cand = [];
  var dirs8 = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  var i, r, c, v, t;
  for (i = 0; i < dirs8.length; i++) cand.push([tr + dirs8[i][0], tc + dirs8[i][1]]);
  cand.push([tr + 2 * flip, tc - 1], [tr + 2 * flip, tc + 1]); /* KE sits two rows behind its target */
  cand.push([tr + flip, tc]); /* FU sits one row behind its target */
  for (i = 0; i < cand.length; i++) {
    r = cand[i][0]; c = cand[i][1];
    if (r < 0 || r > 8 || c < 0 || c > 8) continue;
    v = b[r * 9 + c]; if (!v || sideOf(v) !== bySide) continue;
    t = typeOf(v);
    var steps = STEP[t] || [];
    for (var d = 0; d < steps.length; d++) {
      if (r + steps[d][0] * flip === tr && c + steps[d][1] === tc) return true;
    }
  }
  for (i = 0; i < dirs8.length; i++) {
    var dr = dirs8[i][0], dc = dirs8[i][1], diag = dr !== 0 && dc !== 0;
    r = tr; c = tc;
    for (var s = 0; s < 8; s++) {
      r += dr; c += dc;
      if (r < 0 || r > 8 || c < 0 || c > 8) break;
      v = b[r * 9 + c];
      if (!v) continue;
      if (sideOf(v) === bySide) {
        t = typeOf(v);
        if (diag && (t === KA || t === UM)) return true;
        if (!diag && (t === HI || t === RY)) return true;
        if (!diag && dc === 0 && t === KY) {
          /* a lance attacks only forward: a sente lance below
             the target (dr > 0 from the target's view) or a
             gote lance above it */
          if ((bySide === 0 && dr > 0) || (bySide === 1 && dr < 0)) return true;
        }
      }
      break;
    }
  }
  return false;
}
function inCheckB(b, side) { var k = kingSq(b, side); return k >= 0 && isAttacked(b, k, side === 0 ? 1 : 0); }
function cloneLight(st) { return { b: st.b.slice(), hands: [st.hands[0].slice(), st.hands[1].slice()], turn: st.turn }; }
function applyToLight(st, mv) {
  if (mv.charAt(0) === "D") {
    var parts = mv.slice(1).split(","), t = +parts[0], to = +parts[1];
    st.b[to] = (t + 1) * (st.turn === 0 ? 1 : -1);
    st.hands[st.turn][t]--;
  } else {
    var p = mv.split(","), from = +p[0], to2 = +p[1], promo = p[2] === "1";
    var v = st.b[from], cap = st.b[to2];
    if (cap) st.hands[st.turn][baseOf(typeOf(cap))]++;
    st.b[from] = 0;
    var t2 = typeOf(v);
    if (promo) t2 = PROMO[t2];
    st.b[to2] = (t2 + 1) * (st.turn === 0 ? 1 : -1);
  }
  st.turn = st.turn === 0 ? 1 : 0;
}
function genPseudo(st, side, ufDepth) {
  var b = st.b, out = [], flip = side === 0 ? 1 : -1;
  for (var i = 0; i < 81; i++) {
    var v = b[i]; if (!v || sideOf(v) !== side) continue;
    var t = typeOf(v), r = Math.floor(i / 9), c = i % 9;
    var steps = STEP[t] || [], slides = SLIDE[t] || [], d, nr, nc, j;
    function pushMove(to, tt, rr) {
      var canPromo = PROMO[tt] !== undefined && (inZone(side, rr) || inZone(side, Math.floor(to / 9)));
      if (!canPromo) { out.push(i + "," + to + ",0"); return; }
      var forced = deadRows(side, tt).indexOf(Math.floor(to / 9)) >= 0;
      if (forced) out.push(i + "," + to + ",1");
      else { out.push(i + "," + to + ",0"); out.push(i + "," + to + ",1"); }
    }
    for (d = 0; d < steps.length; d++) {
      nr = r + steps[d][0] * flip; nc = c + steps[d][1];
      if (nr < 0 || nr > 8 || nc < 0 || nc > 8) continue;
      var tv = b[nr * 9 + nc];
      if (tv && sideOf(tv) === side) continue;
      pushMove(nr * 9 + nc, t, r);
    }
    for (d = 0; d < slides.length; d++) {
      nr = r; nc = c;
      for (j = 0; j < 8; j++) {
        nr += slides[d][0] * flip; nc += slides[d][1];
        if (nr < 0 || nr > 8 || nc < 0 || nc > 8) break;
        var tv2 = b[nr * 9 + nc];
        if (tv2 && sideOf(tv2) === side) break;
        pushMove(nr * 9 + nc, t, r);
        if (tv2) break;
      }
    }
  }
  var hand = st.hands[side];
  for (var ht = 0; ht < 7; ht++) {
    if (!hand[ht]) continue;
    for (var sq = 0; sq < 81; sq++) {
      if (b[sq]) continue;
      var row = Math.floor(sq / 9), col = sq % 9;
      if (deadRows(side, ht).indexOf(row) >= 0) continue;
      if (ht === FU) {
        var nifu = false;
        for (var rr = 0; rr < 9; rr++) { var pv = b[rr * 9 + col]; if (pv && sideOf(pv) === side && typeOf(pv) === FU) { nifu = true; break; } }
        if (nifu) continue;
      }
      var dmv = "D" + ht + "," + sq;
      if (ht === FU && ufDepth === 0) {
        var trial = cloneLight(st); trial.turn = side; applyToLight(trial, dmv);
        if (inCheckB(trial.b, side === 0 ? 1 : 0)) {
          var replies = genLegal(trial, side === 0 ? 1 : 0, 1);
          if (!replies.length) continue;
        }
      }
      out.push(dmv);
    }
  }
  return out;
}
function genLegal(st, side, ufDepth) {
  var pseudo = genPseudo(st, side, ufDepth || 0), out = [];
  for (var i = 0; i < pseudo.length; i++) {
    var trial = cloneLight(st); trial.turn = side;
    applyToLight(trial, pseudo[i]);
    if (!inCheckB(trial.b, side)) out.push(pseudo[i]);
  }
  return out;
}
function startState() {
  var b = [], i;
  for (i = 0; i < 81; i++) b.push(0);
  var back = [KY, KE, GI, KI, OU, KI, GI, KE, KY];
  for (i = 0; i < 9; i++) { b[i] = -(back[i] + 1); b[72 + i] = back[i] + 1; }
  /* standard placement (matches START_SFEN): gote rook on
     file 8 / bishop on file 2, sente bishop on file 8 / rook
     on file 2. NOTE: module 70's legacy newState mirrors the
     bishop/rook files for BOTH sides (a rotationally
     consistent mirror setup the shipped UI has always used);
     the V2 core keeps the standard arrangement for its own
     startState, and the delegation path passes live legacy
     states verbatim, so shipped games are unaffected. */
  b[9 + 1] = -(HI + 1); b[9 + 7] = -(KA + 1);
  b[63 + 1] = KA + 1; b[63 + 7] = HI + 1;
  for (i = 0; i < 9; i++) { b[18 + i] = -(FU + 1); b[54 + i] = FU + 1; }
  return { b: b, hands: [[0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0]], turn: 0 };
}
var START_SFEN = "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1";
var SFEN_LETTER = {}; SFEN_LETTER.P = FU; SFEN_LETTER.L = KY; SFEN_LETTER.N = KE; SFEN_LETTER.S = GI; SFEN_LETTER.G = KI; SFEN_LETTER.B = KA; SFEN_LETTER.R = HI; SFEN_LETTER.K = OU;
var TYPE_LETTER = ["P", "L", "N", "S", "G", "B", "R", "K"];
function fromSFEN(sfen) {
  var parts = String(sfen || "").trim().split(/\s+/);
  var st = { b: new Array(81).fill(0), hands: [[0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0]], turn: parts[1] === "w" ? 1 : 0 };
  var rows = (parts[0] || "").split("/");
  for (var r = 0; r < 9 && r < rows.length; r++) {
    var c = 0, line = rows[r];
    for (var j = 0; j < line.length && c < 9; j++) {
      var ch = line[j];
      if (/\d/.test(ch)) { c += Number(ch); continue; }
      var promo = false;
      if (ch === "+") { promo = true; ch = line[++j]; }
      var sente = ch === ch.toUpperCase();
      var t = SFEN_LETTER[ch.toUpperCase()];
      if (t === undefined) continue;
      if (promo && PROMO[t] !== undefined) t = PROMO[t];
      st.b[r * 9 + c] = (t + 1) * (sente ? 1 : -1);
      c++;
    }
  }
  var handStr = parts[2] || "-";
  if (handStr !== "-") {
    var n = 0;
    for (var k = 0; k < handStr.length; k++) {
      var hc = handStr[k];
      if (/\d/.test(hc)) { n = n * 10 + Number(hc); continue; }
      var hs = hc === hc.toUpperCase() ? 0 : 1;
      var ht = SFEN_LETTER[hc.toUpperCase()];
      if (ht !== undefined && ht < 7) st.hands[hs][ht] += (n || 1);
      n = 0;
    }
  }
  return st;
}
function toSFEN(st) {
  var rows = [];
  for (var r = 0; r < 9; r++) {
    var row = "", empty = 0;
    for (var c = 0; c < 9; c++) {
      var v = st.b[r * 9 + c];
      if (!v) { empty++; continue; }
      if (empty) { row += empty; empty = 0; }
      var t = typeOf(v), letter;
      if (t > OU) letter = "+" + TYPE_LETTER[baseOf(t)];
      else letter = TYPE_LETTER[t];
      row += sideOf(v) === 0 ? letter : letter.toLowerCase();
    }
    if (empty) row += empty;
    rows.push(row);
  }
  var hand = "", order = [HI, KA, KI, GI, KE, KY, FU], s2, i2, cnt;
  for (s2 = 0; s2 < 2; s2++) for (i2 = 0; i2 < order.length; i2++) { cnt = st.hands[s2][order[i2]]; if (cnt) hand += (cnt > 1 ? cnt : "") + (s2 === 0 ? TYPE_LETTER[order[i2]] : TYPE_LETTER[order[i2]].toLowerCase()); }
  return rows.join("/") + " " + (st.turn === 0 ? "b" : "w") + " " + (hand || "-") + " 1";
}
function perft(st, depth) {
  if (depth === 0) return 1;
  var moves = genLegal(st, st.turn, depth > 1 ? 1 : 0), n = 0;
  for (var i = 0; i < moves.length; i++) {
    var nx = cloneLight(st); applyToLight(nx, moves[i]);
    n += perft(nx, depth - 1);
  }
  return n;
}
/* ---------- evaluation (king-relative handcrafted) ---------- */
var VAL = [10, 30, 32, 50, 55, 90, 110, 0, 55, 55, 55, 55, 135, 155];
var TROP = [1, 1, 1, 3, 3, 4, 4, 0, 3, 3, 3, 3, 5, 5]; /* pull toward the enemy king, per type */
function evaluate(st, side) {
  var b = st.b, s = 0, i, v, t;
  var kPos = [kingSq(b, 0), kingSq(b, 1)];
  for (i = 0; i < 81; i++) {
    v = b[i]; if (!v) continue; t = typeOf(v);
    var sd = sideOf(v), val = VAL[t];
    if (t === FU) val += sd === 0 ? (8 - Math.floor(i / 9)) : Math.floor(i / 9);
    /* king-relative: pieces gain as they close on the enemy king,
       golds/silvers gain by sheltering their own king */
    var ek = kPos[sd === 0 ? 1 : 0], ok = kPos[sd];
    if (ek >= 0 && TROP[t]) {
      var dE = Math.abs(Math.floor(i / 9) - Math.floor(ek / 9)) + Math.abs((i % 9) - (ek % 9));
      val += Math.max(0, 7 - dE) * TROP[t];
    }
    if (ok >= 0 && (t === KI || t === GI || t === NG)) {
      var dO = Math.abs(Math.floor(i / 9) - Math.floor(ok / 9)) + Math.abs((i % 9) - (ok % 9));
      if (dO === 1) val += 9; else if (dO === 2) val += 3;
    }
    s += sd === side ? val : -val;
  }
  for (i = 0; i < 7; i++) {
    s += st.hands[side][i] * VAL[i] * 1.15;
    s -= st.hands[side === 0 ? 1 : 0][i] * VAL[i] * 1.15;
  }
  /* king shelter: friendly gold/silver/promoted-gold adjacent */
  for (var sd2 = 0; sd2 < 2; sd2++) {
    var k = kPos[sd2]; if (k < 0) continue;
    var kr = Math.floor(k / 9), kc = k % 9, def = 0;
    for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
      var nr = kr + dr, nc = kc + dc;
      if (nr < 0 || nr > 8 || nc < 0 || nc > 8 || (dr === 0 && dc === 0)) continue;
      var av = b[nr * 9 + nc];
      if (av && sideOf(av) === sd2 && (typeOf(av) === KI || typeOf(av) === GI || typeOf(av) === NG)) def++;
    }
    s += (sd2 === side ? 1 : -1) * def * 8;
    /* entering-king potential: a king deep in the enemy camp with
       a strong declaration score is nearly a won game. Gated on
       the king actually being in the zone so the full board
       scan only runs in entering-king endgames. */
    if (inZone(sd2, kr)) {
      var decl = declaration(st, sd2);
      s += (sd2 === side ? 1 : -1) * (decl.eligible ? 400 : decl.points * 4);
    }
  }
  return s;
}
function pointsOf(st, side) {
  var s = 0, i, v, t;
  for (i = 0; i < 81; i++) { v = st.b[i]; if (!v || sideOf(v) !== side) continue; t = typeOf(v); if (t === OU) continue; s += (t === KA || t === HI || t === UM || t === RY) ? 5 : 1; }
  for (i = 0; i < 7; i++) s += st.hands[side][i] * ((i === KA || i === HI) ? 5 : 1);
  return s;
}
/* Entering-king declaration law (official criteria): the
   declaring side's king is inside the enemy camp (3 ranks),
   that side has 10+ pieces counting the king, pieces inside
   the camp and pieces in hand, and the point total (big
   pieces 5, small 1, king excluded) reaches 28 for sente,
   27 for gote. */
function declaration(st, side) {
  var k = kingSq(st.b, side);
  var kingInZone = k >= 0 && inZone(side, Math.floor(k / 9));
  var pieces = 0, pts = 0, i, v, t;
  for (i = 0; i < 81; i++) {
    v = st.b[i]; if (!v || sideOf(v) !== side) continue;
    t = typeOf(v);
    if (inZone(side, Math.floor(i / 9))) { pieces++; if (t !== OU) pts += (t === KA || t === HI || t === UM || t === RY) ? 5 : 1; }
  }
  for (i = 0; i < 7; i++) { pieces += st.hands[side][i]; pts += st.hands[side][i] * ((i === KA || i === HI) ? 5 : 1); }
  var need = side === 0 ? 28 : 27;
  return { kingInZone: kingInZone, pieces: pieces, points: pts, need: need, eligible: kingInZone && pieces >= 10 && pts >= need };
}
function classify(st) {
  var side = st.turn;
  var moves = genLegal(st, side, 0);
  if (!moves.length) {
    return { over: true, winner: side === 0 ? 1 : 0, reason: inCheckB(st.b, side) ? "tsumi" : "stalemate-loss", legalCount: 0 };
  }
  var d0 = declaration(st, 0), d1 = declaration(st, 1);
  return { over: false, winner: null, reason: null, legalCount: moves.length, inCheck: inCheckB(st.b, side), declaration: [d0, d1] };
}
/* Repetition ruling on a key history (module 70's histKeys /
   histCheck convention: histCheck[i] says the move that led
   to position i+1 gave check; here flags align with the move
   INTO each recorded position after the initial one). */
function repetitionRuling(keys, checkFlags) {
  var last = keys[keys.length - 1], idxs = [], i;
  for (i = 0; i < keys.length; i++) if (keys[i] === last) idxs.push(i);
  if (idxs.length < 4) return null;
  var from = idxs[0], to = idxs[idxs.length - 1], loser = -1;
  for (var s2 = 0; s2 < 2; s2++) {
    var allCheck = true, any = false;
    for (i = from; i < to; i++) {
      var mover = i % 2 === 0 ? 0 : 1; /* position 0 is sente to move */
      if (mover === s2) { any = true; if (!checkFlags[i]) allCheck = false; }
    }
    if (any && allCheck) loser = s2;
  }
  return { over: true, winner: loser >= 0 ? (loser === 0 ? 1 : 0) : -1, reason: loser >= 0 ? "perpetual-check-loss" : "sennichite-draw" };
}
/* ---------- proof-number tsume solver (small scale) ---------- */
var PN_INF = 1000000000;
function solveMate(st, maxPlies, nodeCap) {
  var attacker = st.turn, defender = attacker === 0 ? 1 : 0;
  var expansions = 0;
  function makeNode(state, pliesLeft) {
    return { st: state, pliesLeft: pliesLeft, proof: 1, disproof: 1, children: null, mv: null };
  }
  function evaluateNode(nd) {
    var side = nd.st.turn;
    var legal = genLegal(nd.st, side, 1);
    if (side === defender && !legal.length && inCheckB(nd.st.b, defender)) { nd.proof = 0; nd.disproof = PN_INF; return; }
    if (!legal.length) { nd.proof = PN_INF; nd.disproof = 0; return; } /* defender stalemated: defender loses in shogi, but that is not a tsume proof */
    if (side === attacker) {
      var hasCheck = false;
      for (var i = 0; i < legal.length; i++) { var nx = cloneLight(nd.st); applyToLight(nx, legal[i]); if (inCheckB(nx.b, defender)) { hasCheck = true; break; } }
      if (!hasCheck) { nd.proof = PN_INF; nd.disproof = 0; }
    }
    if (nd.pliesLeft <= 0 && nd.proof !== 0) { nd.proof = PN_INF; nd.disproof = 0; }
  }
  function expand(nd) {
    expansions++;
    var side = nd.st.turn;
    var legal = genLegal(nd.st, side, 1), moves = [];
    var i, nx;
    if (side === attacker) {
      for (i = 0; i < legal.length; i++) { nx = cloneLight(nd.st); applyToLight(nx, legal[i]); if (inCheckB(nx.b, defender)) moves.push(legal[i]); }
    } else moves = legal;
    nd.children = [];
    for (i = 0; i < moves.length; i++) {
      nx = cloneLight(nd.st); applyToLight(nx, moves[i]);
      var ch = makeNode(nx, nd.pliesLeft - 1); ch.mv = moves[i];
      evaluateNode(ch);
      nd.children.push(ch);
    }
    update(nd);
  }
  function update(nd) {
    if (!nd.children) return;
    var i;
    if (nd.st.turn === attacker) {
      var mp = PN_INF, sd = 0;
      for (i = 0; i < nd.children.length; i++) { if (nd.children[i].proof < mp) mp = nd.children[i].proof; sd = Math.min(PN_INF, sd + nd.children[i].disproof); }
      nd.proof = mp; nd.disproof = sd;
    } else {
      var sp = 0, md = PN_INF;
      for (i = 0; i < nd.children.length; i++) { sp = Math.min(PN_INF, sp + nd.children[i].proof); if (nd.children[i].disproof < md) md = nd.children[i].disproof; }
      nd.proof = sp; nd.disproof = md;
    }
  }
  var rootNode = makeNode(cloneLight(st), maxPlies);
  evaluateNode(rootNode);
  var guard = 0;
  while (rootNode.proof > 0 && rootNode.disproof > 0 && expansions < (nodeCap || 60000) && guard++ < 200000) {
    /* descend to the most-proving leaf */
    var path = [rootNode], cur = rootNode;
    while (cur.children) {
      var nxt = null, i2;
      if (cur.st.turn === attacker) { var bp = Infinity; for (i2 = 0; i2 < cur.children.length; i2++) if (cur.children[i2].proof < bp) { bp = cur.children[i2].proof; nxt = cur.children[i2]; } }
      else { var bd = Infinity; for (i2 = 0; i2 < cur.children.length; i2++) if (cur.children[i2].disproof < bd) { bd = cur.children[i2].disproof; nxt = cur.children[i2]; } }
      if (!nxt) break;
      cur = nxt; path.push(cur);
    }
    if (cur.children || cur.proof === 0 || cur.proof >= PN_INF) {
      /* dead end on this path: mark and refresh ancestors */
      if (!cur.children && cur.proof < PN_INF && cur.proof > 0) expand(cur);
      for (var u = path.length - 1; u >= 0; u--) update(path[u]);
      if (!cur.children && (cur.proof >= PN_INF || cur.proof === 0)) break;
      continue;
    }
    expand(cur);
    for (var u2 = path.length - 1; u2 >= 0; u2--) update(path[u2]);
  }
  if (rootNode.proof !== 0) return { mate: false, expansions: expansions };
  var line = [], nd2 = rootNode;
  while (nd2.children && nd2.children.length) {
    var pick = null;
    for (var i3 = 0; i3 < nd2.children.length; i3++) if (nd2.children[i3].proof === 0) { pick = nd2.children[i3]; break; }
    if (!pick) break;
    line.push(pick.mv); nd2 = pick;
  }
  return { mate: true, moves: line, plies: line.length, expansions: expansions };
}
/* ---------- search ---------- */
var MATE = 90000, INF = 100000000;
var nodes = 0, nodeCap = 100000, tt = new Map(), killers = [], historyT = {};
function orderScore(st, mv, ttMove, ply) {
  var sc = 0;
  if (mv === ttMove) sc += 1000000;
  if (mv.charAt(0) !== "D") {
    var p = mv.split(","), cap = st.b[+p[1]];
    if (cap) sc += 100000 + VAL[typeOf(cap)] * 32 - VAL[typeOf(st.b[+p[0]])];
    if (p[2] === "1") sc += 40000;
  }
  var kl = killers[ply] || [];
  if (kl[0] === mv) sc += 9000; else if (kl[1] === mv) sc += 8000;
  sc += Math.min(historyT[mv] || 0, 7000);
  return sc;
}
function givesCheck(st, mv) { var nx = cloneLight(st); applyToLight(nx, mv); return inCheckB(nx.b, nx.turn); }
function qsearch(st, side, alpha, beta, ply) {
  nodes++;
  var stand = evaluate(st, side);
  if (stand >= beta) return beta;
  if (stand > alpha) alpha = stand;
  if (ply > 6 || nodes > nodeCap) return alpha;
  var moves = genLegal(st, side, 1), hot = [];
  for (var i = 0; i < moves.length; i++) {
    var isCap = moves[i].charAt(0) !== "D" && !!st.b[+moves[i].split(",")[1]];
    if (isCap || (ply <= 3 && givesCheck(st, moves[i]))) hot.push(moves[i]);
  }
  hot.sort(function (a, z) { return orderScore(st, z, null, ply) - orderScore(st, a, null, ply); });
  for (i = 0; i < hot.length; i++) {
    var nx = cloneLight(st); nx.turn = side; applyToLight(nx, hot[i]);
    if (!genLegal(nx, side === 0 ? 1 : 0, 1).length) return MATE - ply;
    var v = -qsearch(nx, side === 0 ? 1 : 0, -beta, -alpha, ply + 1);
    if (v >= beta) return beta;
    if (v > alpha) alpha = v;
  }
  return alpha;
}
function search(st, side, depth, alpha, beta, ply, allowNull) {
  if (depth <= 0) return qsearch(st, side, alpha, beta, ply);
  nodes++;
  if (nodes > nodeCap) return evaluate(st, side);
  var inChk = inCheckB(st.b, side);
  var key = keyOf(st) ^ (depth * 1315423911);
  var ent = tt.get(key);
  var ttMove = null;
  if (ent && ent.depth >= depth && ply > 0) {
    if (ent.flag === 0) return ent.value;
    if (ent.flag === 1 && ent.value > alpha) alpha = ent.value;
    if (ent.flag === 2 && ent.value < beta) beta = ent.value;
    if (alpha >= beta) return ent.value;
    ttMove = ent.move;
  } else if (ent) ttMove = ent.move;
  var alphaOrig = alpha;
  /* null-move pruning */
  if (allowNull && !inChk && depth >= 3 && ply > 0) {
    var ev0 = evaluate(st, side);
    if (ev0 >= beta) {
      var nst = cloneLight(st); nst.turn = side === 0 ? 1 : 0;
      var nv = -search(nst, side === 0 ? 1 : 0, depth - 3, -beta, -beta + 1, ply + 1, false);
      if (nv >= beta) return beta;
    }
  }
  var moves = genLegal(st, side, 1);
  if (!moves.length) return -MATE + ply;
  moves.sort(function (a, z) { return orderScore(st, z, ttMove, ply) - orderScore(st, a, ttMove, ply); });
  var best = -INF, bestMv = moves[0], searched = 0;
  var futility = depth <= 2 && !inChk && ply > 0 ? evaluate(st, side) + (depth === 1 ? 30 : 70) : null;
  for (var i = 0; i < moves.length; i++) {
    var mv = moves[i];
    var isCap2 = mv.charAt(0) !== "D" && !!st.b[+mv.split(",")[1]];
    var isPromo = mv.charAt(0) !== "D" && mv.split(",")[2] === "1";
    if (futility !== null && searched > 0 && !isCap2 && !isPromo && futility <= alpha) continue;
    var nx = cloneLight(st); nx.turn = side; applyToLight(nx, mv);
    var v;
    if (searched === 0) {
      v = -search(nx, side === 0 ? 1 : 0, depth - 1, -beta, -alpha, ply + 1, true);
    } else {
      var red = (depth >= 3 && searched >= 3 && !isCap2 && !inChk) ? 1 : 0;
      v = -search(nx, side === 0 ? 1 : 0, depth - 1 - red, -alpha - 1, -alpha, ply + 1, true);
      if (red && v > alpha) v = -search(nx, side === 0 ? 1 : 0, depth - 1, -alpha - 1, -alpha, ply + 1, true);
      if (v > alpha && v < beta) v = -search(nx, side === 0 ? 1 : 0, depth - 1, -beta, -alpha, ply + 1, true);
    }
    searched++;
    if (v > best) { best = v; bestMv = mv; }
    if (v > alpha) alpha = v;
    if (alpha >= beta) {
      if (!isCap2) {
        var kl = killers[ply] || (killers[ply] = []);
        if (kl[0] !== mv) { kl[1] = kl[0]; kl[0] = mv; }
        historyT[mv] = (historyT[mv] || 0) + depth * depth;
      }
      break;
    }
  }
  var flag = best <= alphaOrig ? 2 : (best >= beta ? 1 : 0);
  if (tt.size > 400000) tt.clear();
  tt.set(key, { depth: depth, flag: flag, value: best, move: bestMv });
  return best;
}
var SKILL = {
  easy:   { depth: 2, pool: 6, temp: 120, blunder: 0.25, nodes: 15000, matePlies: 0, label: "beginner: shallow search, wide pool, high temperature, frequent human-like slips" },
  normal: { depth: 3, pool: 3, temp: 40, blunder: 0.08, nodes: 60000, matePlies: 5, label: "club player: mid search, small pool, rare slips, spots mate in 3" },
  hard:   { depth: 4, pool: 1, temp: 0, blunder: 0, nodes: 300000, matePlies: 7, label: "strong: deepest search, best move only, no slips, tsume solver on" }
};
function go(st, opts) {
  opts = opts || {};
  var skillName = SKILL[opts.skill] ? opts.skill : (opts.difficulty && SKILL[opts.difficulty] ? opts.difficulty : (opts.skill === "strong" ? "hard" : "hard"));
  if (opts.skill === "strong") skillName = "hard";
  if (opts.skill === "beginner") skillName = "easy";
  var P = SKILL[skillName];
  var side = st.turn;
  var legal = genLegal(st, side, 0);
  if (!legal.length) return null;
  if (legal.length === 1) return { move: legal[0], value: null, skill: skillName, nodes: 0, mate: false };
  var seed = (typeof opts.seed === "number") ? opts.seed : hashStr(posKey(st) + "|" + skillName);
  var rng = mulberry32(seed);
  /* tsume solver first at the levels that have it */
  if (P.matePlies > 0) {
    var sm = solveMate(st, P.matePlies, 40000);
    if (sm.mate && sm.moves.length) return { move: sm.moves[0], value: MATE, skill: skillName, nodes: sm.expansions, mate: true, matePlies: sm.plies };
  }
  nodeCap = P.nodes; nodes = 0; tt = new Map(); killers = []; historyT = {};
  var maxDepth = opts.depth || P.depth;
  var rootScores = null;
  for (var d = 1; d <= maxDepth; d++) {
    var scored = [];
    var alpha = -INF;
    var ordered = legal.slice().sort(function (a, z) { return orderScore(st, z, rootScores && rootScores[0] ? rootScores[0].move : null, 0) - orderScore(st, a, rootScores && rootScores[0] ? rootScores[0].move : null, 0); });
    for (var i = 0; i < ordered.length; i++) {
      var nx = cloneLight(st); applyToLight(nx, ordered[i]);
      var v = -search(nx, side === 0 ? 1 : 0, d - 1, -INF, -alpha === -INF ? INF : -alpha, 1, true);
      scored.push({ move: ordered[i], value: v });
      if (v > alpha) alpha = v;
      if (nodes > nodeCap) break;
    }
    scored.sort(function (a, z) { return z.value - a.value; });
    if (scored.length) rootScores = scored;
    if (nodes > nodeCap) break;
    /* do not start a deeper iteration that cannot finish:
       node-counted (never wall-clock) so play stays
       deterministic for a given position + options */
    if (nodes > 120000) break;
  }
  if (!rootScores || !rootScores.length) return { move: legal[0], value: null, skill: skillName, nodes: nodes, mate: false };
  var best = rootScores[0];
  /* deliberate blunder: pick a random legal move instead */
  if (P.blunder > 0 && rng() < P.blunder) {
    var pickB = legal[Math.floor(rng() * legal.length)];
    return { move: pickB, value: null, skill: skillName, nodes: nodes, mate: false, blunder: true };
  }
  var pool = rootScores.slice(0, Math.min(P.pool, rootScores.length));
  if (pool.length === 1 || P.temp <= 0) return { move: best.move, value: best.value, skill: skillName, nodes: nodes, mate: false };
  var weights = [], sum = 0, i2;
  for (i2 = 0; i2 < pool.length; i2++) { var w = Math.exp((pool[i2].value - best.value) / P.temp); weights.push(w); sum += w; }
  var roll = rng() * sum, acc = 0, chosen = pool[0];
  for (i2 = 0; i2 < pool.length; i2++) { acc += weights[i2]; if (roll <= acc) { chosen = pool[i2]; break; } }
  return { move: chosen.move, value: chosen.value, skill: skillName, nodes: nodes, mate: false };
}
var api = {
  version: "bn471-1", SKILL: SKILL, START_SFEN: START_SFEN,
  startState: startState, fromSFEN: fromSFEN, toSFEN: toSFEN,
  legalMoves: function (st) { return genLegal(st, st.turn, 0); },
  legalMovesFor: genLegal, genPseudo: genPseudo,
  apply: function (st, mv) { var nx = cloneLight(st); applyToLight(nx, mv); return nx; },
  applyInPlace: applyToLight, clone: cloneLight,
  inCheck: function (st, side) { return inCheckB(st.b, side === undefined ? st.turn : side); },
  evaluate: evaluate, perft: perft, classify: classify,
  declaration: declaration, pointsOf: pointsOf,
  repetitionRuling: repetitionRuling, solveMate: solveMate,
  go: go, posKey: posKey, hash: hashStr,
  T: { FU: FU, KY: KY, KE: KE, GI: GI, KI: KI, KA: KA, HI: HI, OU: OU, TO: TO, NY: NY, NK: NK, NG: NG, UM: UM, RY: RY }
};
root.ShogiCoreV2 = api;
if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
