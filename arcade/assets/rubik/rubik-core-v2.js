/* RubikCoreV2 — clean-room Rubik's Cube logical core (BN-474).
   Written from the published mathematics of the cube group only:
   cubie permutation/orientation representation, the combinatorial
   coordinate system and the two-phase search described by Herbert
   Kociemba in his public writings on the two-phase algorithm, and
   the WCA random-state scramble principle (generate a uniform
   random legal state, solve it, present the inverse of the
   solution as the scramble). No third-party code is copied or
   bundled; move tables and pruning tables are derived at load
   time from a small geometric simulation of labelled cubies, so
   every table is consistent with the facelet layout by
   construction.

   Facelet layout: the standard URFDLB string, each face row-major
   as seen looking at that face from outside, U viewed with B at
   the top, D viewed with F at the top. Letters name the face whose
   colour the sticker carries (in ARCADE's cube the U colour is
   yellow and the D colour is white; the letters are face names,
   not colours).

   The core holds no Math.random: every random choice flows from a
   caller-supplied seed through mulberry32, so the same seed always
   yields the same scramble and the same solution. */
(function (global) {
"use strict";

/* ---------------- seeded RNG ---------------- */
function mulberry32(seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function fnv1a(str) {
  var h = 2166136261;
  for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/* ---------------- cubie model ----------------
   Corner order: URF UFL ULB UBR DFR DLF DBL DRB (0..7).
   Edge order:   UR UF UL UB DR DF DL DB FR FL BL BR (0..11).
   A state is {cp, co, ep, eo}: cp[i] is the cubie sitting at
   position i, co[i] its twist (the slot index, within the
   position's facelet triple whose first slot is the U/D slot,
   that carries the cubie's U/D-coloured sticker). eo likewise
   with the position's reference slot (U/D slot for U/D-layer
   edges, F/B slot for slice edges). */
var CORNER_POS = [
  [1, 1, 1], [-1, 1, 1], [-1, 1, -1], [1, 1, -1],
  [1, -1, 1], [-1, -1, 1], [-1, -1, -1], [1, -1, -1]
];
var EDGE_POS = [
  [1, 1, 0], [0, 1, 1], [-1, 1, 0], [0, 1, -1],
  [1, -1, 0], [0, -1, 1], [-1, -1, 0], [0, -1, -1],
  [1, 0, 1], [-1, 0, 1], [-1, 0, -1], [1, 0, -1]
];
/* Facelet slots per corner position, in [U/D slot, next, next]
   order following the layout frames (derived from the geometry
   of the layout; cross-checked against a geometric simulator in
   the BN-474 Node harness). */
var CORNER_FACELET = [
  [8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11],
  [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51]
];
var CORNER_FACELET_2 = [
  [3, 4, 9], [2, 8, 17], [0, 16, 21], [1, 20, 5],
  [13, 11, 6], [12, 19, 10], [14, 23, 18], [15, 7, 22]
];
var EDGE_FACELET = [
  [5, 10], [7, 19], [3, 37], [1, 46],
  [32, 16], [28, 25], [30, 43], [34, 52],
  [23, 12], [21, 41], [50, 39], [48, 14]
];
var CORNER_COLOR = [
  ["U", "R", "F"], ["U", "F", "L"], ["U", "L", "B"], ["U", "B", "R"],
  ["D", "F", "R"], ["D", "L", "F"], ["D", "B", "L"], ["D", "R", "B"]
];
var EDGE_COLOR = [
  ["U", "R"], ["U", "F"], ["U", "L"], ["U", "B"],
  ["D", "R"], ["D", "F"], ["D", "L"], ["D", "B"],
  ["F", "R"], ["F", "L"], ["B", "L"], ["B", "R"]
];
var FACE_NAMES = ["U", "R", "F", "D", "L", "B"];

function solvedState() {
  return {
    cp: [0, 1, 2, 3, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0],
    ep: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  };
}
function cloneState(s) {
  return { cp: s.cp.slice(), co: s.co.slice(), ep: s.ep.slice(), eo: s.eo.slice() };
}
/* multiply(a, b): the state reached by first realising a, then
   applying the transformation b (both read as "position -> cubie
   with orientation" snapshots taken from the solved cube). */
function multiply(a, b) {
  var cp = new Array(8), co = new Array(8), ep = new Array(12), eo = new Array(12), i;
  for (i = 0; i < 8; i++) { cp[i] = a.cp[b.cp[i]]; co[i] = (a.co[b.cp[i]] + b.co[i]) % 3; }
  for (i = 0; i < 12; i++) { ep[i] = a.ep[b.ep[i]]; eo[i] = (a.eo[b.ep[i]] + b.eo[i]) & 1; }
  return { cp: cp, co: co, ep: ep, eo: eo };
}
function isSolved(s) {
  for (var i = 0; i < 8; i++) if (s.cp[i] !== i || s.co[i] !== 0) return false;
  for (var j = 0; j < 12; j++) if (s.ep[j] !== j || s.eo[j] !== 0) return false;
  return true;
}
function permParity(p) {
  var inv = 0;
  for (var i = 0; i < p.length; i++) for (var j = i + 1; j < p.length; j++) if (p[i] > p[j]) inv++;
  return inv & 1;
}
function isLegal(s) {
  var tc = 0, te = 0, i;
  for (i = 0; i < 8; i++) tc += s.co[i];
  for (i = 0; i < 12; i++) te += s.eo[i];
  if (tc % 3 !== 0 || te % 2 !== 0) return false;
  return permParity(s.cp) === permParity(s.ep);
}

/* ---------------- facelet conversion ---------------- */
function stateToFacelets(s) {
  var f = new Array(54), i, k;
  var centers = ["U", "R", "F", "D", "L", "B"];
  for (i = 0; i < 6; i++) f[i * 9 + 4] = centers[i];
  for (i = 0; i < 8; i++) {
    var cub = s.cp[i], ori = s.co[i];
    for (k = 0; k < 3; k++) f[CORNER_FACELET[i][(k + ori) % 3]] = CORNER_COLOR[cub][k];
  }
  for (i = 0; i < 12; i++) {
    var ec = s.ep[i], eo = s.eo[i];
    for (k = 0; k < 2; k++) f[EDGE_FACELET[i][(k + eo) % 2]] = EDGE_COLOR[ec][k];
  }
  return f.join("");
}
function faceletsToState(str) {
  if (typeof str !== "string" || str.length !== 54) return null;
  var cp = new Array(8), co = new Array(8), ep = new Array(12), eo = new Array(12), i, j, k;
  var used = {};
  for (i = 0; i < 8; i++) {
    var cols = [str[CORNER_FACELET[i][0]], str[CORNER_FACELET[i][1]], str[CORNER_FACELET[i][2]]];
    var found = -1, ori = -1;
    for (j = 0; j < 3; j++) if (cols[j] === "U" || cols[j] === "D") ori = j;
    if (ori < 0) return null;
    var prim = cols[ori];
    for (var c = 0; c < 8; c++) {
      if (CORNER_COLOR[c][0] !== prim) continue;
      var set = CORNER_COLOR[c].slice().sort().join(""), got = cols.slice().sort().join("");
      if (set === got) { found = c; break; }
    }
    if (found < 0 || used["c" + found]) return null;
    used["c" + found] = 1; cp[i] = found; co[i] = ori;
  }
  for (i = 0; i < 12; i++) {
    var ec = [str[EDGE_FACELET[i][0]], str[EDGE_FACELET[i][1]]];
    var f2 = -1;
    for (var e = 0; e < 12; e++) {
      if (EDGE_COLOR[e].slice().sort().join("") === ec.slice().sort().join("")) { f2 = e; break; }
    }
    if (f2 < 0 || used["e" + f2]) return null;
    used["e" + f2] = 1; ep[i] = f2;
    eo[i] = ec[0] === EDGE_COLOR[f2][0] ? 0 : 1;
  }
  var st = { cp: cp, co: co, ep: ep, eo: eo };
  return st;
}
function stateToFacelets2(s) {
  var f = new Array(24), i, k;
  var centers = ["U", "R", "F", "D", "L", "B"];
  /* 2x2 faces carry no centre facelet; slots are corners only. */
  for (i = 0; i < 8; i++) {
    var cub = s.cp[i], ori = s.co[i];
    for (k = 0; k < 3; k++) f[CORNER_FACELET_2[i][(k + ori) % 3]] = CORNER_COLOR[cub][k];
  }
  return f.join("");
}
function faceletsToState2(str) {
  if (typeof str !== "string" || str.length !== 24) return null;
  var cp = new Array(8), co = new Array(8), i, j;
  var used = {};
  for (i = 0; i < 8; i++) {
    var cols = [str[CORNER_FACELET_2[i][0]], str[CORNER_FACELET_2[i][1]], str[CORNER_FACELET_2[i][2]]];
    var found = -1, ori = -1;
    for (j = 0; j < 3; j++) if (cols[j] === "U" || cols[j] === "D") ori = j;
    if (ori < 0) return null;
    var prim = cols[ori];
    for (var c = 0; c < 8; c++) {
      if (CORNER_COLOR[c][0] !== prim) continue;
      if (CORNER_COLOR[c].slice().sort().join("") === cols.slice().sort().join("")) { found = c; break; }
    }
    if (found < 0 || used["c" + found]) return null;
    used["c" + found] = 1; cp[i] = found; co[i] = ori;
  }
  return { cp: cp, co: co, ep: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
}

/* ---------------- geometric derivation of the six turns ----------------
   A tiny exact simulation: each cubie carries its home position
   and a 3x3 rotation matrix (home direction -> world direction),
   the same integer mathematics the ARCADE cube itself uses. A
   clockwise turn of a face is a -90 degree (right-hand rule)
   rotation about the face's outward axis applied to that layer.
   Reading the resulting cube through the facelet layout yields
   the move as a cubie state; all 18 moves and every table below
   are built from those six states. */
function rotMat(axis, q) {
  q = ((q % 4) + 4) % 4;
  var c = [1, 0, -1, 0][q], s = [0, 1, 0, -1][q];
  if (axis === "x") return [[1, 0, 0], [0, c, -s], [0, s, c]];
  if (axis === "y") return [[c, 0, s], [0, 1, 0], [-s, 0, c]];
  return [[c, -s, 0], [s, c, 0], [0, 0, 1]];
}
function matVec(A, v) {
  return [
    A[0][0] * v[0] + A[0][1] * v[1] + A[0][2] * v[2],
    A[1][0] * v[0] + A[1][1] * v[1] + A[1][2] * v[2],
    A[2][0] * v[0] + A[2][1] * v[1] + A[2][2] * v[2]
  ];
}
function matMul(A, B) {
  var C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) C[i][j] = A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j];
  return C;
}
var FACE_TURN = {
  U: { axis: "y", ai: 1, layer: 1, q: -1 }, D: { axis: "y", ai: 1, layer: -1, q: 1 },
  R: { axis: "x", ai: 0, layer: 1, q: -1 }, L: { axis: "x", ai: 0, layer: -1, q: 1 },
  F: { axis: "z", ai: 2, layer: 1, q: -1 }, B: { axis: "z", ai: 2, layer: -1, q: 1 }
};
/* Face view frames for the facelet layout: [normal, viewUp, viewRight]. */
var FACE_FRAME = {
  U: [[0, 1, 0], [0, 0, -1], [1, 0, 0]], D: [[0, -1, 0], [0, 0, 1], [1, 0, 0]],
  R: [[1, 0, 0], [0, 1, 0], [0, 0, -1]], F: [[0, 0, 1], [0, 1, 0], [1, 0, 0]],
  L: [[-1, 0, 0], [0, 1, 0], [0, 0, 1]], B: [[0, 0, -1], [0, 1, 0], [-1, 0, 0]]
};
function geoSolved() {
  var cubies = [], i, j;
  var posns = CORNER_POS.concat(EDGE_POS);
  for (i = 0; i < posns.length; i++) {
    cubies.push({ home: posns[i].slice(), pos: posns[i].slice(), ori: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] });
  }
  return cubies;
}
function geoFacelets(cubies, size) {
  var out = [], fi, row, col, k;
  for (fi = 0; fi < 6; fi++) {
    var name = FACE_NAMES[fi], fr = FACE_FRAME[name], n = fr[0], up = fr[1], rt = fr[2];
    var dim = size;
    for (row = 0; row < dim; row++) for (col = 0; col < dim; col++) {
      var off1 = dim === 3 ? (1 - row) : (row === 0 ? 1 : -1);
      var off2 = dim === 3 ? (col - 1) : (col === 0 ? -1 : 1);
      var p = [
        n[0] + up[0] * off1 + rt[0] * off2,
        n[1] + up[1] * off1 + rt[1] * off2,
        n[2] + up[2] * off1 + rt[2] * off2
      ];
      var letter = name; /* centre slot of the 3x3 */
      for (k = 0; k < cubies.length; k++) {
        var c = cubies[k];
        if (c.pos[0] !== p[0] || c.pos[1] !== p[1] || c.pos[2] !== p[2]) continue;
        /* sticker of this cubie facing n: its home direction h with ori*h = n */
        var t = [[c.ori[0][0], c.ori[1][0], c.ori[2][0]], [c.ori[0][1], c.ori[1][1], c.ori[2][1]], [c.ori[0][2], c.ori[1][2], c.ori[2][2]]];
        var h = matVec(t, n);
        for (var d = 0; d < 6; d++) {
          var fn = FACE_FRAME[FACE_NAMES[d]][0];
          if (fn[0] === h[0] && fn[1] === h[1] && fn[2] === h[2]) letter = FACE_NAMES[d];
        }
        break;
      }
      out.push(letter);
    }
  }
  return out.join("");
}
function geoMoveState(face) {
  var cubies = geoSolved();
  var def = FACE_TURN[face], R = rotMat(def.axis, def.q);
  cubies.forEach(function (c) {
    if (c.pos[def.ai] === def.layer) { c.pos = matVec(R, c.pos); c.ori = matMul(R, c.ori); }
  });
  return faceletsToState(geoFacelets(cubies, 3));
}

/* 18 moves: index = faceIndex*3 + variant (0 cw, 1 half, 2 ccw). */
var MOVE_FACE = [];
var MOVE_STATE = [];
(function buildMoves() {
  for (var f = 0; f < 6; f++) {
    var base = geoMoveState(FACE_NAMES[f]);
    var half = multiply(base, base);
    var ccw = multiply(half, base);
    MOVE_STATE.push(base, half, ccw);
    MOVE_FACE.push(f, f, f);
  }
})();
var MOVE_AXIS = [1, 0, 2, 1, 0, 2]; /* by face index U,R,F,D,L,B */
var TOKEN_SUFFIX = ["", "2", "'"];
function moveToken(mv) { return FACE_NAMES[MOVE_FACE[mv]] + TOKEN_SUFFIX[mv % 3]; }
function applyMove(s, mv) { return multiply(s, MOVE_STATE[mv]); }

/* ---------------- notation layer ---------------- */
function parseAlg(str) {
  if (typeof str !== "string") return null;
  var toks = str.trim().split(/\s+/).filter(Boolean), out = [];
  for (var i = 0; i < toks.length; i++) {
    var m = /^([URFDLB])(2|'|’)?$/.exec(toks[i]);
    if (!m) return null;
    var f = FACE_NAMES.indexOf(m[1]);
    var v = m[2] === "2" ? 1 : (m[2] ? 2 : 0);
    out.push(f * 3 + v);
  }
  return out;
}
function formatAlg(moves) { return moves.map(moveToken).join(" "); }
function invertMoves(moves) {
  var out = [];
  for (var i = moves.length - 1; i >= 0; i--) {
    var mv = moves[i], v = mv % 3;
    out.push(mv - v + (v === 1 ? 1 : (v === 0 ? 2 : 0)));
  }
  return out;
}
function applyAlg(s, str) {
  var mv = parseAlg(str);
  if (!mv) return null;
  var st = cloneState(s);
  for (var i = 0; i < mv.length; i++) st = multiply(st, MOVE_STATE[mv[i]]);
  return st;
}

/* ---------------- coordinates ---------------- */
function getTwist(s) { var t = 0; for (var i = 0; i < 7; i++) t = t * 3 + s.co[i]; return t; }
function setTwist(st, t) {
  var sum = 0;
  for (var i = 6; i >= 0; i--) { st.co[i] = t % 3; sum += st.co[i]; t = (t / 3) | 0; }
  st.co[7] = (3 - (sum % 3)) % 3;
}
function getFlip(s) { var t = 0; for (var i = 0; i < 11; i++) t = t * 2 + s.eo[i]; return t; }
function setFlip(st, t) {
  var sum = 0;
  for (var i = 10; i >= 0; i--) { st.eo[i] = t & 1; sum += st.eo[i]; t >>= 1; }
  st.eo[11] = (2 - (sum & 1)) & 1;
}
function nCr(n, k) {
  if (k < 0 || k > n) return 0;
  var r = 1;
  for (var i = 0; i < k; i++) r = r * (n - i) / (i + 1);
  return r | 0;
}
/* Slice coordinate: rank of the position subset occupied by the
   four slice edges (indices 8..11), rank = sum C(p_i, i+1) over
   the sorted positions p_0<p_1<p_2<p_3. */
function getSlice(s) {
  var ps = [];
  for (var i = 0; i < 12; i++) if (s.ep[i] >= 8) ps.push(i);
  var r = 0;
  for (var k = 0; k < 4; k++) r += nCr(ps[k], k + 1);
  return r;
}
function setSlice(st, coord) {
  var ps = [], rest = coord, hi = 11;
  for (var k = 4; k >= 1; k--) {
    var p = hi;
    while (nCr(p, k) > rest) p--;
    ps.unshift(p); rest -= nCr(p, k); hi = p - 1;
  }
  var isSlicePos = {};
  ps.forEach(function (p) { isSlicePos[p] = 1; });
  var si = 8, ni = 0;
  for (var i = 0; i < 12; i++) st.ep[i] = isSlicePos[i] ? si++ : ni++;
}
var FACT = [1, 1, 2, 6, 24, 120, 720, 5040, 40320];
function permRank(p) {
  var r = 0;
  for (var i = 0; i < p.length; i++) {
    var c = 0;
    for (var j = i + 1; j < p.length; j++) if (p[j] < p[i]) c++;
    r += c * FACT[p.length - 1 - i];
  }
  return r;
}
function permUnrank(rank, n, base) {
  var avail = [], out = [], i;
  for (i = 0; i < n; i++) avail.push(base + i);
  for (i = n - 1; i >= 0; i--) {
    var idx = (rank / FACT[i]) | 0;
    rank -= idx * FACT[i];
    out.push(avail.splice(idx, 1)[0]);
  }
  return out;
}
function getCornerPerm(s) { return permRank(s.cp); }
function setCornerPerm(st, r) { st.cp = permUnrank(r, 8, 0); }
function getUdEdgePerm(s) { return permRank(s.ep.slice(0, 8)); }
function setUdEdgePerm(st, r) {
  var p = permUnrank(r, 8, 0);
  for (var i = 0; i < 8; i++) st.ep[i] = p[i];
}
function getSlicePerm(s) { return permRank(s.ep.slice(8).map(function (v) { return v - 8; })); }
function setSlicePerm(st, r) {
  var p = permUnrank(r, 4, 8);
  for (var i = 0; i < 4; i++) st.ep[8 + i] = p[i];
}

/* ---------------- tables ---------------- */
var tablesReady = false, buildStepDone = {};
var twistMove, flipMove, sliceMove, cpMove, udepMove, slicePermMove;
var pruneSliceTwist, pruneSliceFlip, pruneCpSlice, pruneUdepSlice, pruneTwist, pruneCp;
var SLICE_GOAL = getSlice(solvedState());

function buildCoordMoves() {
  function table(n, setCoord, getCoord) {
    var t = new Int32Array(n * 18), st, m;
    for (var c = 0; c < n; c++) {
      st = solvedState(); setCoord(st, c);
      for (m = 0; m < 18; m++) t[c * 18 + m] = getCoord(multiply(st, MOVE_STATE[m]));
    }
    return t;
  }
  twistMove = table(2187, setTwist, getTwist);
  flipMove = table(2048, setFlip, getFlip);
  sliceMove = table(495, setSlice, getSlice);
  cpMove = table(40320, setCornerPerm, getCornerPerm);
  udepMove = table(40320, setUdEdgePerm, getUdEdgePerm);
  slicePermMove = table(24, setSlicePerm, getSlicePerm);
}
function bfsPrune(size, startIdx, neighbours) {
  var dist = new Int16Array(size).fill(-1);
  var queue = new Int32Array(size), qh = 0, qt = 0;
  startIdx.forEach(function (s) { if (dist[s] < 0) { dist[s] = 0; queue[qt++] = s; } });
  while (qh < qt) {
    var cur = queue[qh++], d = dist[cur] + 1;
    var ns = neighbours(cur);
    for (var i = 0; i < ns.length; i++) {
      var nx = ns[i];
      if (dist[nx] < 0) { dist[nx] = d; queue[qt++] = nx; }
    }
  }
  return dist;
}
var PHASE2_MOVES = [0, 1, 2, 9, 10, 11, 4, 13, 7, 16]; /* U U2 U' D D2 D' R2 L2 F2 B2 */
function buildPruneSliceTwist() {
  pruneSliceTwist = bfsPrune(495 * 2187, [SLICE_GOAL * 2187 + 0], function (idx) {
    var sl = (idx / 2187) | 0, tw = idx % 2187, out = [];
    for (var m = 0; m < 18; m++) out.push(sliceMove[sl * 18 + m] * 2187 + twistMove[tw * 18 + m]);
    return out;
  });
}
function buildPruneSliceFlip() {
  pruneSliceFlip = bfsPrune(495 * 2048, [SLICE_GOAL * 2048 + 0], function (idx) {
    var sl = (idx / 2048) | 0, fl = idx % 2048, out = [];
    for (var m = 0; m < 18; m++) out.push(sliceMove[sl * 18 + m] * 2048 + flipMove[fl * 18 + m]);
    return out;
  });
}
function buildPruneCpSlice() {
  pruneCpSlice = bfsPrune(40320 * 24, [0], function (idx) {
    var cp = (idx / 24) | 0, sp = idx % 24, out = [];
    for (var i = 0; i < PHASE2_MOVES.length; i++) {
      var m = PHASE2_MOVES[i];
      out.push(cpMove[cp * 18 + m] * 24 + slicePermMove[sp * 18 + m]);
    }
    return out;
  });
}
function buildPruneUdepSlice() {
  pruneUdepSlice = bfsPrune(40320 * 24, [0], function (idx) {
    var ue = (idx / 24) | 0, sp = idx % 24, out = [];
    for (var i = 0; i < PHASE2_MOVES.length; i++) {
      var m = PHASE2_MOVES[i];
      out.push(udepMove[ue * 18 + m] * 24 + slicePermMove[sp * 18 + m]);
    }
    return out;
  });
}
function buildPrune2x2() {
  pruneTwist = bfsPrune(2187, [0], function (tw) {
    var out = [];
    for (var m = 0; m < 18; m++) out.push(twistMove[tw * 18 + m]);
    return out;
  });
  pruneCp = bfsPrune(40320, [0], function (cp) {
    var out = [];
    for (var m = 0; m < 18; m++) out.push(cpMove[cp * 18 + m]);
    return out;
  });
}
var BUILD_STEPS = [
  ["coordMoves", buildCoordMoves],
  ["pruneSliceTwist", buildPruneSliceTwist],
  ["pruneSliceFlip", buildPruneSliceFlip],
  ["pruneCpSlice", buildPruneCpSlice],
  ["pruneUdepSlice", buildPruneUdepSlice],
  ["prune2x2", buildPrune2x2]
];
function buildTablesSync() {
  BUILD_STEPS.forEach(function (st) {
    if (!buildStepDone[st[0]]) { st[1](); buildStepDone[st[0]] = 1; }
  });
  tablesReady = true;
}
function buildTablesAsync(onDone) {
  var i = 0;
  function next() {
    while (i < BUILD_STEPS.length && buildStepDone[BUILD_STEPS[i][0]]) i++;
    if (i >= BUILD_STEPS.length) { tablesReady = true; if (onDone) onDone(true); return; }
    var step = BUILD_STEPS[i++];
    try { step[1](); buildStepDone[step[0]] = 1; } catch (e) { if (onDone) onDone(false); return; }
    setTimeout(next, 0);
  }
  next();
}

/* ---------------- two-phase search ---------------- */
var searchNodes = 0, NODE_BUDGET = 12000000;
function phase1Heuristic(tw, fl, sl) {
  var a = pruneSliceTwist[sl * 2187 + tw], b = pruneSliceFlip[sl * 2048 + fl];
  return a > b ? a : b;
}
function searchPhase1(tw, fl, sl, depth, lastFace, path, onFound) {
  if (searchNodes++ > NODE_BUDGET) return false;
  if (depth === 0) {
    if (tw === 0 && fl === 0 && sl === SLICE_GOAL) return onFound(path);
    return false;
  }
  if (phase1Heuristic(tw, fl, sl) > depth) return false;
  for (var m = 0; m < 18; m++) {
    var f = MOVE_FACE[m];
    if (f === lastFace) continue;
    if (lastFace >= 0 && MOVE_AXIS[f] === MOVE_AXIS[lastFace] && f < lastFace) continue;
    path.push(m);
    if (searchPhase1(twistMove[tw * 18 + m], flipMove[fl * 18 + m], sliceMove[sl * 18 + m], depth - 1, f, path, onFound)) return true;
    path.pop();
    if (searchNodes > NODE_BUDGET) return false;
  }
  return false;
}
function phase2Heuristic(cp, ue, sp) {
  var a = pruneCpSlice[cp * 24 + sp], b = pruneUdepSlice[ue * 24 + sp];
  return a > b ? a : b;
}
function searchPhase2(cp, ue, sp, depth, lastFace, path) {
  if (searchNodes++ > NODE_BUDGET) return false;
  if (depth === 0) return cp === 0 && ue === 0 && sp === 0;
  if (phase2Heuristic(cp, ue, sp) > depth) return false;
  for (var i = 0; i < PHASE2_MOVES.length; i++) {
    var m = PHASE2_MOVES[i], f = MOVE_FACE[m];
    if (f === lastFace) continue;
    if (lastFace >= 0 && MOVE_AXIS[f] === MOVE_AXIS[lastFace] && f < lastFace) continue;
    path.push(m);
    if (searchPhase2(cpMove[cp * 18 + m], udepMove[ue * 18 + m], slicePermMove[sp * 18 + m], depth - 1, f, path)) return true;
    path.pop();
    if (searchNodes > NODE_BUDGET) return false;
  }
  return false;
}
/* Driver: enumerate phase-1 solutions by increasing phase-1
   depth (each depth enumerated once), and for every G1 leaf try
   phase 2 with increasing remaining depth, keeping the shortest
   complete solution seen. Enumeration cost grows ~12x per extra
   phase-1 depth, so re-enumerating per (total, depth1) pair —
   the naive grid — is not viable; the search stops once the
   phase-1 depth reaches the point where even an optimistic
   phase 2 (8 moves, the practical floor for a fresh G1 state)
   cannot beat the incumbent. Deterministic: fixed move order,
   fixed budgets, first-found wins ties. */
function solve(state, maxLen) {
  if (!tablesReady) buildTablesSync();
  if (isSolved(state)) return [];
  if (!isLegal(state)) return null;
  maxLen = maxLen || 25;
  searchNodes = 0;
  var tw = getTwist(state), fl = getFlip(state), sl = getSlice(state);
  var h1 = phase1Heuristic(tw, fl, sl);
  var best = null;
  for (var d1 = h1; d1 <= 12 && d1 <= maxLen; d1++) {
    if (best && d1 + 8 >= best.length) break;
    var path1 = [];
    searchPhase1(tw, fl, sl, d1, -1, path1, function (p) {
      var st = cloneState(state), i;
      for (i = 0; i < p.length; i++) st = multiply(st, MOVE_STATE[p[i]]);
      var cp = getCornerPerm(st), ue = getUdEdgePerm(st), sp = getSlicePerm(st);
      var h2 = phase2Heuristic(cp, ue, sp);
      var budget = maxLen - p.length;
      if (best) budget = Math.min(budget, best.length - p.length - 1);
      if (h2 > budget) return false;
      var lastFace = p.length ? MOVE_FACE[p[p.length - 1]] : -1;
      for (var rem = h2; rem <= budget; rem++) {
        var path2 = [];
        if (searchPhase2(cp, ue, sp, rem, lastFace, path2)) {
          best = p.concat(path2);
          break;
        }
        if (searchNodes > NODE_BUDGET) return true;
      }
      return !!best && best.length <= p.length + h2;
    });
    if (searchNodes > NODE_BUDGET) break;
  }
  return best ? best.map(moveToken) : null;
}

/* ---------------- 2x2 optimal solver ---------------- */
function search2x2(cp, tw, depth, lastFace, path) {
  if (searchNodes++ > NODE_BUDGET) return false;
  if (depth === 0) return cp === 0 && tw === 0;
  var h = pruneCp[cp] > pruneTwist[tw] ? pruneCp[cp] : pruneTwist[tw];
  if (h > depth) return false;
  for (var m = 0; m < 18; m++) {
    var f = MOVE_FACE[m];
    if (f === lastFace) continue;
    if (lastFace >= 0 && MOVE_AXIS[f] === MOVE_AXIS[lastFace] && f < lastFace) continue;
    path.push(m);
    if (search2x2(cpMove[cp * 18 + m], twistMove[tw * 18 + m], depth - 1, f, path)) return true;
    path.pop();
    if (searchNodes > NODE_BUDGET) return false;
  }
  return false;
}
function solve2(state) {
  if (!tablesReady) buildTablesSync();
  var tw = 0, i;
  for (i = 0; i < 7; i++) tw = tw * 3 + state.co[i];
  var sum = 0;
  for (i = 0; i < 8; i++) sum += state.co[i];
  if (sum % 3 !== 0) return null;
  var cp = permRank(state.cp);
  if (cp === 0 && tw === 0 && state.co[7] === 0) return [];
  searchNodes = 0;
  var h = Math.max(pruneCp[cp], pruneTwist[tw]);
  for (var d = h; d <= 11; d++) {
    var path = [];
    if (search2x2(cp, tw, d, -1, path)) return path.map(moveToken);
    if (searchNodes > NODE_BUDGET) return null;
  }
  return null;
}

/* ---------------- random-state scrambles ---------------- */
function shuffledPerm(n, rng) {
  var p = [], i;
  for (i = 0; i < n; i++) p.push(i);
  for (i = n - 1; i > 0; i--) {
    var j = (rng() * (i + 1)) | 0, t = p[i]; p[i] = p[j]; p[j] = t;
  }
  return p;
}
function randomState3(rng) {
  var cp = shuffledPerm(8, rng), ep = shuffledPerm(12, rng);
  if (permParity(cp) !== permParity(ep)) { var t = ep[0]; ep[0] = ep[1]; ep[1] = t; }
  var co = [], sum = 0, i;
  for (i = 0; i < 7; i++) { co[i] = (rng() * 3) | 0; sum += co[i]; }
  co[7] = (3 - (sum % 3)) % 3;
  var eo = []; sum = 0;
  for (i = 0; i < 11; i++) { eo[i] = (rng() * 2) | 0; sum += eo[i]; }
  eo[11] = sum & 1;
  return { cp: cp, co: co, ep: ep, eo: eo };
}
function randomState2(rng) {
  var cp = shuffledPerm(8, rng), co = [], sum = 0, i;
  for (i = 0; i < 7; i++) { co[i] = (rng() * 3) | 0; sum += co[i]; }
  co[7] = (3 - (sum % 3)) % 3;
  return { cp: cp, co: co, ep: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
}
var SCRAMBLE3_MIN_SOLUTION = 18; /* WCA-style filter: regenerate shallower states */
var lastScrambleInfo = null;
function scramble3(seed) {
  if (!tablesReady) buildTablesSync();
  var rng = mulberry32(seed >>> 0), attempts = 0;
  while (attempts < 40) {
    attempts++;
    var st = randomState3(rng);
    var sol = solve(st, 25);
    if (!sol) continue;
    if (sol.length < SCRAMBLE3_MIN_SOLUTION) continue;
    var solMoves = parseAlg(sol.join(" "));
    var scrMoves = invertMoves(solMoves);
    lastScrambleInfo = { size: 3, attempts: attempts, solutionLength: sol.length, state: stateToFacelets(st) };
    return scrMoves.map(moveToken);
  }
  return null;
}
function scramble2(seed) {
  if (!tablesReady) buildTablesSync();
  var rng = mulberry32(seed >>> 0), attempts = 0;
  while (attempts < 60) {
    attempts++;
    var st = randomState2(rng);
    var sol = solve2(st);
    if (!sol) continue;
    if (sol.length < 4) continue; /* WCA 2x2 filter: at least 4 moves */
    var scrMoves = invertMoves(parseAlg(sol.join(" ")));
    lastScrambleInfo = { size: 2, attempts: attempts, solutionLength: sol.length, state: stateToFacelets2(st) };
    return scrMoves.map(moveToken);
  }
  return null;
}

global.RubikCoreV2 = {
  version: "rubik-core-v2",
  ready: function () { return tablesReady; },
  buildTablesSync: buildTablesSync,
  buildTablesAsync: buildTablesAsync,
  buildProgress: function () {
    var done = 0;
    BUILD_STEPS.forEach(function (s) { if (buildStepDone[s[0]]) done++; });
    return { done: done, total: BUILD_STEPS.length, ready: tablesReady };
  },
  solvedState: solvedState,
  cloneState: cloneState,
  applyMove: applyMove,
  applyAlg: applyAlg,
  isSolved: isSolved,
  isLegal: isLegal,
  toFacelets: stateToFacelets,
  fromFacelets: faceletsToState,
  toFacelets2: stateToFacelets2,
  fromFacelets2: faceletsToState2,
  solve: function (state) { var r = solve(state, 25); return r; },
  solveFacelets: function (str) {
    var st = faceletsToState(str);
    if (!st) return null;
    if (str.length === 54) return solve(st, 25);
    return null;
  },
  solve2: solve2,
  solveFacelets2: function (str) {
    var st = faceletsToState2(str);
    if (!st) return null;
    return solve2(st);
  },
  scramble3: scramble3,
  scramble2: scramble2,
  lastScrambleInfo: function () { return lastScrambleInfo; },
  parseAlg: parseAlg,
  formatAlg: formatAlg,
  invertAlg: function (str) {
    var mv = parseAlg(str);
    return mv ? formatAlg(invertMoves(mv)) : null;
  },
  coords: {
    twist: getTwist, flip: getFlip, slice: getSlice,
    cornerPerm: getCornerPerm, udEdgePerm: getUdEdgePerm, slicePerm: getSlicePerm,
    sliceGoal: SLICE_GOAL
  },
  rng: { mulberry32: mulberry32, fnv1a: fnv1a },
  _moves: MOVE_STATE,
  _debug: function () {
    return {
      twistMove: twistMove, flipMove: flipMove, sliceMove: sliceMove,
      cpMove: cpMove, udepMove: udepMove, slicePermMove: slicePermMove,
      pruneSliceTwist: pruneSliceTwist, pruneSliceFlip: pruneSliceFlip,
      pruneCpSlice: pruneCpSlice, pruneUdepSlice: pruneUdepSlice,
      pruneTwist: pruneTwist, pruneCp: pruneCp,
      phase1Heuristic: phase1Heuristic, phase2Heuristic: phase2Heuristic,
      phase2Moves: PHASE2_MOVES
    };
  },
  _geoFacelets: geoFacelets,
  _geoSolved: geoSolved,
  _geoMove: function (cubies, face) {
    var def = FACE_TURN[face], R = rotMat(def.axis, def.q);
    cubies.forEach(function (c) {
      if (c.pos[def.ai] === def.layer) { c.pos = matVec(R, c.pos); c.ori = matMul(R, c.ori); }
    });
    return cubies;
  }
};
if (typeof module !== "undefined" && module.exports) module.exports = global.RubikCoreV2;
})(typeof window !== "undefined" ? window : globalThis);
