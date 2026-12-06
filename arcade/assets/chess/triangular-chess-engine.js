"use strict";
/* ============================================================
   Triangular Chess engine — George R. Dekle Sr. (1986).
   Clean-room implementation written for ARCADE from published
   rule descriptions (Pritchard, The Classified Encyclopedia of
   Chess Variants, ch. 23; Wikipedia "Triangular chess (game)").
   No code was copied from any existing implementation
   (Ed Friedlander's Java applets are design reference only —
   no published source / licence).

   Board: hexagon of 96 triangular cells in 8 horizontal strips
   ("ranks") of 9, 11, 13, 15, 15, 13, 11, 9 cells.
   Cell geometry is generated, not hand-tabled: every cell has
   integer centroid coordinates (X, Y) where X = 6 * x (x in unit
   edges) and Y = 6 * y / sqrt(3). In this space the six ray
   directions are the integer vectors
     DIRS = (0,2) (3,1) (3,-1) (0,-2) (-3,-1) (-3,1)
   and one step along a ray alternates SHORT (1 x dir, crossing
   a cell edge) and LONG (2 x dir, crossing a cell vertex):
     rook ray  = SHORT, LONG, SHORT, ... (starts through an edge)
     bishop ray = LONG, SHORT, LONG, ... (starts through a vertex)
   Cell index = generation order: strip 0 (White's baseline) to
   strip 7 (Black's baseline), left to right inside each strip.
   Cell name (module-local notation, NOT Dekle's own notation):
   strip letter a-h + position inside the strip, e.g. "a6".

   Pieces are single letters, White uppercase: K Q R B N U P,
   plus the unicorn "U". State shape mirrors the ARCADE chess
   bundle (assets/chess/chess-main.js): { board, turn, castling,
   ep, epPawn, halfmove, fullmove } with pseudo-legal generation
   + king-safety filter, negamax search and material evaluation.

   RULE DECISIONS where the sources disagree (see the study note
   in knowledge-inbox/triangular-chess-study.md):
   - Unicorn: two steps as a rook, then one step as a rook in a
     different direction (Dekle's diagram, followed by Pritchard
     and Wikipedia). Dekle's rule-sheet TEXT said the last step
     is as a bishop; that reading is NOT implemented.
   - Castling: king slides 2 cells castling short, 3 cells long
     (Wikipedia). Pritchard's one-line summary says "three
     triangles towards the rook"; the 2/3 split is implemented
     because it is the only two-case statement and it reproduces
     the orthodox landing pattern (rook ends on the cell the
     king crossed). Flip CASTLE_SLIDE if the lane prefers CECV.
   - Knight / unicorn final step: "in an orthogonal direction"
     is read as "along a different axis than the two-step ride"
     (the whole travel axis is excluded, not just continuation).
     Sources do not enumerate the destination sets; this reading
     gives at most 6 destinations, invariant under the board's
     120-degree symmetry.
   ============================================================ */

/* ---------- board generation ---------- */

const STRIP_COUNTS = [9, 11, 13, 15, 15, 13, 11, 9];
const BOTTOM_W = [4, 5, 6, 7, 8, 7, 6, 5]; /* unit edges on the strip's lower side */
const TOP_W = [5, 6, 7, 8, 7, 6, 5, 4];    /* unit edges on the strip's upper side */
const LEFT_BOTTOM6 = [12, 9, 6, 3, 0, 3, 6, 9]; /* 6 * x of the strip's lower-left corner */
const LEFT_TOP6 = LEFT_BOTTOM6.map((v, r) => v + (BOTTOM_W[r] - TOP_W[r]) * 3);

const CELLS = [];        /* { i, strip, pos, X, Y, orient: 'u' | 'd' } */
const CELL_BY_XY = new Map();
(function buildCells() {
  for (let r = 0; r < 8; r++) {
    const inStrip = [];
    for (let k = 0; k < BOTTOM_W[r]; k++)
      inStrip.push({ strip: r, X: LEFT_BOTTOM6[r] + 6 * k + 3, Y: 3 * r + 1, orient: "u" });
    for (let k = 0; k < TOP_W[r]; k++)
      inStrip.push({ strip: r, X: LEFT_TOP6[r] + 6 * k + 3, Y: 3 * r + 2, orient: "d" });
    inStrip.sort((a, b) => a.X - b.X);
    inStrip.forEach((c, pos) => {
      c.pos = pos;
      c.i = CELLS.length;
      CELLS.push(c);
      CELL_BY_XY.set(c.X + "," + c.Y, c.i);
    });
  }
})();
const NCELLS = CELLS.length; /* 96 */

function cellAt(X, Y) {
  const v = CELL_BY_XY.get(X + "," + Y);
  return v === undefined ? -1 : v;
}
function cellName(i) { return "abcdefgh"[CELLS[i].strip] + String(CELLS[i].pos + 1); }
/* Euclidean centroid + polygon vertices, for the UI integrator (SVG board). */
function cellCenter(i) {
  const c = CELLS[i];
  return { x: c.X / 6, y: (c.Y * Math.sqrt(3)) / 6 };
}
function cellPolygon(i) {
  const c = CELLS[i];
  const pts = c.orient === "u"
    ? [[c.X, c.Y + 2], [c.X - 3, c.Y - 1], [c.X + 3, c.Y - 1]]
    : [[c.X, c.Y - 2], [c.X - 3, c.Y + 1], [c.X + 3, c.Y + 1]];
  return pts.map(([X, Y]) => ({ x: X / 6, y: (Y * Math.sqrt(3)) / 6 }));
}
/* 3-colouring of the tiling (rendering aid; bishops change colour). */
function cellColor(i) {
  const c = CELLS[i];
  return ((c.X / 3 + c.Y) % 3 + 3) % 3;
}

/* ---------- movement tables ---------- */

const DIRS = [[0, 2], [3, 1], [3, -1], [0, -2], [-3, -1], [-3, 1]];
const dirAxis = (d) => d % 3; /* opposite dirs d, d+3 share an axis */
const EDGE_DIRS = { u: [3, 1, 5], d: [0, 2, 4] };   /* first step crosses an edge */
const VERTEX_DIRS = { u: [0, 2, 4], d: [3, 1, 5] }; /* first step crosses a vertex */

function rayWalk(from, d, firstStep) {
  const c = CELLS[from];
  const [dx, dy] = DIRS[d];
  const out = [];
  let offset = 0, step = firstStep;
  for (;;) {
    offset += step;
    step = step === 1 ? 2 : 1;
    const t = cellAt(c.X + offset * dx, c.Y + offset * dy);
    if (t < 0) break;
    out.push(t);
  }
  return out;
}

const ROOK_RAYS = [], BISHOP_RAYS = [], KING_STEPS = [], EDGE_STEPS = [];
const KNIGHT_DEST = [], UNICORN_DEST = [];
(function buildTables() {
  for (let i = 0; i < NCELLS; i++) {
    const o = CELLS[i].orient;
    ROOK_RAYS.push(EDGE_DIRS[o].map((d) => rayWalk(i, d, 1)));
    BISHOP_RAYS.push(VERTEX_DIRS[o].map((d) => rayWalk(i, d, 2)));
    const king = [];
    for (const ray of ROOK_RAYS[i]) if (ray.length) king.push(ray[0]);
    for (const ray of BISHOP_RAYS[i]) if (ray.length) king.push(ray[0]);
    KING_STEPS.push(king);
    EDGE_STEPS.push(EDGE_DIRS[o].map((d, k) => ({ dir: d, axis: dirAxis(d), to: ROOK_RAYS[i][k][0] })));
  }
  /* Leapers: ride two cells along a ray, then one edge step that
     turns onto a different axis. The ride's second cell is
     ray[1] (offsets 1+2 = 3 along the axis, same orientation). */
  function leaper(raysOf, dirsOf) {
    const all = [];
    for (let i = 0; i < NCELLS; i++) {
      const dest = new Set();
      const rays = raysOf(i);
      dirsOf(i).forEach((d, k) => {
        const ray = rays[k];
        if (ray.length < 2) return;
        const landing = ray[1];
        for (const s of EDGE_STEPS[landing])
          if (s.axis !== dirAxis(d) && s.to !== undefined) dest.add(s.to);
      });
      all.push([...dest]);
    }
    return all;
  }
  KNIGHT_DEST.push(...leaper((i) => BISHOP_RAYS[i], (i) => VERTEX_DIRS[CELLS[i].orient]));
  UNICORN_DEST.push(...leaper((i) => ROOK_RAYS[i], (i) => EDGE_DIRS[CELLS[i].orient]));
})();

/* Pawn tables. White advances toward strip 7, Black toward strip 0.
   front  = cell straight ahead (same X, next strip); may not exist
            at the slanted sides in the narrowing half.
   front2 = two strips ahead, same X (double-step landing).
   caps   = next-strip cells with |dX| = 3 — the two cells that
            adjoin the front cell inside its strip. These are also
            the advance cells when no front cell exists. */
const PAWN_FRONT = { w: [], b: [] }, PAWN_FRONT2 = { w: [], b: [] }, PAWN_CAPS = { w: [], b: [] };
(function buildPawnTables() {
  for (let i = 0; i < NCELLS; i++) {
    const c = CELLS[i];
    for (const color of ["w", "b"]) {
      const ds = color === "w" ? 1 : -1;
      let front = -1, front2 = -1;
      const caps = [];
      for (let j = 0; j < NCELLS; j++) {
        const o = CELLS[j];
        if (o.strip === c.strip + ds && o.X === c.X) front = j;
        if (o.strip === c.strip + 2 * ds && o.X === c.X) front2 = j;
        if (o.strip === c.strip + ds && Math.abs(o.X - c.X) === 3) caps.push(j);
      }
      PAWN_FRONT[color].push(front);
      PAWN_FRONT2[color].push(front2);
      PAWN_CAPS[color].push(caps);
    }
  }
})();
const PROMO_STRIP = { w: 7, b: 0 };
const START_STRIP = { w: 1, b: 6 };
const PROMOTIONS = ["q", "r", "b", "n", "u"];

/* ---------- state ---------- */

function colorOf(piece) { return piece === piece.toUpperCase() ? "w" : "b"; }
function kindOf(piece) { return piece.toLowerCase(); }
function opponent(color) { return color === "w" ? "b" : "w"; }

const WHITE_HOME = { K: 5, RS: 8, RL: 0 };        /* strip-0 indices: R N B Q U K B N R */
const BLACK_HOME = { K: 90, RS: 87, RL: 95 };     /* strip-7 indices: r n b k u q b n r (BK opposite WK) */
const CASTLE_SLIDE = { short: 2, long: 3 };       /* Wikipedia reading; see header note */

function initialState() {
  const board = new Array(NCELLS).fill(null);
  const backW = ["R", "N", "B", "Q", "U", "K", "B", "N", "R"];
  const backB = ["r", "n", "b", "k", "u", "q", "b", "n", "r"];
  for (let j = 0; j < NCELLS; j++) {
    const c = CELLS[j];
    if (c.strip === 0) board[j] = backW[c.pos];
    else if (c.strip === 1) board[j] = "P";
    else if (c.strip === 6) board[j] = "p";
    else if (c.strip === 7) board[j] = backB[c.pos];
  }
  return {
    board,
    turn: "w",
    castling: { wS: true, wL: true, bS: true, bL: true },
    ep: -1,      /* cell an en-passant capture lands on */
    epPawn: -1,  /* cell of the pawn that just double-stepped */
    halfmove: 0,
    fullmove: 1,
  };
}

function findKing(board, color) {
  const target = color === "w" ? "K" : "k";
  for (let i = 0; i < NCELLS; i++) if (board[i] === target) return i;
  return -1;
}

/* ---------- attack test ---------- */

function sliderAttacks(board, from, rays, target) {
  for (const ray of rays) {
    for (const t of ray) {
      if (t === target) return true;
      if (board[t]) break;
    }
  }
  return false;
}

function isCellAttacked(board, target, by) {
  for (let i = 0; i < NCELLS; i++) {
    const p = board[i];
    if (!p || colorOf(p) !== by) continue;
    const kind = kindOf(p);
    if (kind === "k") { if (KING_STEPS[i].includes(target)) return true; }
    else if (kind === "n") { if (KNIGHT_DEST[i].includes(target)) return true; }
    else if (kind === "u") { if (UNICORN_DEST[i].includes(target)) return true; }
    else if (kind === "p") { if (PAWN_CAPS[by][i].includes(target)) return true; }
    else if (kind === "r") { if (sliderAttacks(board, i, ROOK_RAYS[i], target)) return true; }
    else if (kind === "b") { if (sliderAttacks(board, i, BISHOP_RAYS[i], target)) return true; }
    else if (kind === "q") {
      if (sliderAttacks(board, i, ROOK_RAYS[i], target)) return true;
      if (sliderAttacks(board, i, BISHOP_RAYS[i], target)) return true;
    }
  }
  return false;
}

function isInCheck(state, color) {
  const king = findKing(state.board, color);
  return king >= 0 && isCellAttacked(state.board, king, opponent(color));
}

/* ---------- move generation ---------- */

function addCastling(state, color, moves) {
  const home = color === "w" ? WHITE_HOME : BLACK_HOME;
  const board = state.board;
  const kingPiece = color === "w" ? "K" : "k";
  const rookPiece = color === "w" ? "R" : "r";
  if (board[home.K] !== kingPiece) return;
  const enemy = opponent(color);
  if (isInCheck(state, color)) return;
  const sides = [
    { key: color === "w" ? "wS" : "bS", rook: home.RS, slide: CASTLE_SLIDE.short, castle: "S" },
    { key: color === "w" ? "wL" : "bL", rook: home.RL, slide: CASTLE_SLIDE.long, castle: "L" },
  ];
  for (const s of sides) {
    if (!state.castling[s.key]) continue;
    if (board[s.rook] !== rookPiece) continue;
    const dir = Math.sign(s.rook - home.K);
    const kingTo = home.K + dir * s.slide;
    let ok = true;
    /* every cell strictly between king and rook must be empty */
    for (let c = home.K + dir; c !== s.rook; c += dir)
      if (board[c]) { ok = false; break; }
    if (!ok) continue;
    /* the king's path (crossed cells + landing) must be unattacked */
    for (let step = 1; step <= s.slide; step++)
      if (isCellAttacked(board, home.K + dir * step, enemy)) { ok = false; break; }
    if (!ok) continue;
    moves.push({ from: home.K, to: kingTo, castle: s.castle, capture: false });
  }
}

function pseudoMoves(state, color) {
  const board = state.board;
  const moves = [];
  const enemy = opponent(color);
  for (let i = 0; i < NCELLS; i++) {
    const p = board[i];
    if (!p || colorOf(p) !== color) continue;
    const kind = kindOf(p);
    const pushStep = (to) => {
      const t = board[to];
      if (!t) moves.push({ from: i, to, capture: false });
      else if (colorOf(t) === enemy) moves.push({ from: i, to, capture: true });
    };
    if (kind === "k") { for (const to of KING_STEPS[i]) pushStep(to); }
    else if (kind === "n") { for (const to of KNIGHT_DEST[i]) pushStep(to); }
    else if (kind === "u") { for (const to of UNICORN_DEST[i]) pushStep(to); }
    else if (kind === "r" || kind === "b" || kind === "q") {
      const raySets = kind === "r" ? [ROOK_RAYS[i]] : kind === "b" ? [BISHOP_RAYS[i]] : [ROOK_RAYS[i], BISHOP_RAYS[i]];
      for (const rays of raySets) for (const ray of rays) {
        for (const to of ray) {
          const t = board[to];
          if (!t) moves.push({ from: i, to, capture: false });
          else { if (colorOf(t) === enemy) moves.push({ from: i, to, capture: true }); break; }
        }
      }
    } else if (kind === "p") {
      const front = PAWN_FRONT[color][i];
      const caps = PAWN_CAPS[color][i];
      const promo = (to) => CELLS[to].strip === PROMO_STRIP[color];
      const pushPawn = (to, capture) => {
        if (promo(to)) for (const pr of PROMOTIONS) moves.push({ from: i, to, capture, promotion: pr });
        else moves.push({ from: i, to, capture });
      };
      if (front >= 0) {
        if (!board[front]) {
          pushPawn(front, false);
          const front2 = PAWN_FRONT2[color][i];
          if (CELLS[i].strip === START_STRIP[color] && front2 >= 0 && !board[front2])
            moves.push({ from: i, to: front2, capture: false, doubleStep: true });
        }
        for (const to of caps) {
          const t = board[to];
          if (t && colorOf(t) === enemy) pushPawn(to, true);
          else if (!t && to === state.ep && state.epPawn >= 0 && board[state.epPawn] &&
                   colorOf(board[state.epPawn]) === enemy && kindOf(board[state.epPawn]) === "p")
            moves.push({ from: i, to, capture: true, enPassant: true });
        }
      } else {
        /* No straight-ahead cell (pawn reached a slanted side):
           it advances with its capture move, moving or capturing. */
        for (const to of caps) {
          const t = board[to];
          if (!t) pushPawn(to, false);
          else if (colorOf(t) === enemy) pushPawn(to, true);
        }
      }
    }
  }
  addCastling(state, color, moves);
  return moves;
}

function applyMove(state, move) {
  const board = state.board.slice();
  const piece = board[move.from];
  const color = colorOf(piece);
  const captured = move.enPassant ? board[state.epPawn] : board[move.to];
  board[move.from] = null;
  if (move.enPassant) board[state.epPawn] = null;
  board[move.to] = move.promotion
    ? (color === "w" ? move.promotion.toUpperCase() : move.promotion)
    : piece;
  if (move.castle) {
    const home = color === "w" ? WHITE_HOME : BLACK_HOME;
    const rookFrom = move.castle === "S" ? home.RS : home.RL;
    const dir = Math.sign(rookFrom - home.K);
    const rookTo = move.to - dir; /* rook lands on the cell the king crossed, orthodox pattern */
    board[rookTo] = board[rookFrom];
    board[rookFrom] = null;
  }
  const castling = { ...state.castling };
  if (kindOf(piece) === "k") {
    if (color === "w") { castling.wS = false; castling.wL = false; }
    else { castling.bS = false; castling.bL = false; }
  }
  const homes = [
    [WHITE_HOME.RS, "wS"], [WHITE_HOME.RL, "wL"],
    [BLACK_HOME.RS, "bS"], [BLACK_HOME.RL, "bL"],
  ];
  for (const [cell, key] of homes) {
    if (move.from === cell && kindOf(piece) === "r") castling[key] = false;
    if (move.to === cell && captured && kindOf(captured) === "r") castling[key] = false;
  }
  return {
    board,
    turn: opponent(color),
    castling,
    ep: move.doubleStep ? PAWN_FRONT[color][move.from] : -1,
    epPawn: move.doubleStep ? move.to : -1,
    halfmove: kindOf(piece) === "p" || captured ? 0 : state.halfmove + 1,
    fullmove: state.fullmove + (color === "b" ? 1 : 0),
  };
}

function legalMoves(state, color = state.turn) {
  const out = [];
  for (const move of pseudoMoves(state, color)) {
    const next = applyMove(state, move);
    const king = findKing(next.board, color);
    if (king >= 0 && !isCellAttacked(next.board, king, opponent(color))) out.push(move);
  }
  return out;
}

function isCheckmate(state) { return isInCheck(state, state.turn) && legalMoves(state).length === 0; }
function isStalemate(state) { return !isInCheck(state, state.turn) && legalMoves(state).length === 0; }
/* Only bare kings are declared insufficient material: on this
   board a lone bishop is not colour-bound, so K+minor vs K is
   not an automatic draw (unlike orthodox chess). */
function insufficientMaterial(state) {
  for (const p of state.board) if (p && kindOf(p) !== "k") return false;
  return true;
}
function gameStatus(state) {
  if (isCheckmate(state)) return { over: true, result: state.turn === "w" ? "0-1" : "1-0", reason: "checkmate" };
  if (isStalemate(state)) return { over: true, result: "1/2-1/2", reason: "stalemate" };
  if (insufficientMaterial(state)) return { over: true, result: "1/2-1/2", reason: "insufficient-material" };
  if (state.halfmove >= 100) return { over: true, result: "1/2-1/2", reason: "fifty-move" };
  return { over: false, inCheck: isInCheck(state, state.turn) };
}

/* ---------- evaluation + search (AI foundation) ---------- */

/* Provisional material values. No authoritative values are
   published for Dekle's game (the Delta-Nabla estimates are for
   a different game and were NOT imported). Orthodox-anchored
   defaults, marked provisional for later tuning. */
const VALUES = { p: 100, n: 300, b: 320, u: 310, r: 500, q: 950, k: 0 };
const MATE_SCORE = 100000;

function evaluate(state) {
  let score = 0;
  for (let i = 0; i < NCELLS; i++) {
    const p = state.board[i];
    if (!p) continue;
    const kind = kindOf(p);
    let v = VALUES[kind];
    if (kind === "p") v += (colorOf(p) === "w" ? CELLS[i].strip : 7 - CELLS[i].strip) * 8;
    score += colorOf(p) === "w" ? v : -v;
  }
  /* mobility term from pseudo-legal counts (cheap, symmetric) */
  const mw = pseudoMoves(state, "w").length, mb = pseudoMoves(state, "b").length;
  return score + (mw - mb) * 3;
}

function orderMoves(state, moves) {
  return moves.map((move) => {
    let s = 0;
    if (move.capture) {
      const victim = move.enPassant ? VALUES.p : VALUES[kindOf(state.board[move.to] || "p")];
      s = 10000 + victim * 10 - VALUES[kindOf(state.board[move.from] || "p")];
    }
    if (move.promotion) s += 9000 + VALUES[move.promotion];
    return { move, s };
  }).sort((a, b) => b.s - a.s).map((e) => e.move);
}

let aiNodes = 0, aiBudget = 200000, aiStopped = false;
function search(state, depth, alpha, beta, ply) {
  if (aiStopped) return 0;
  if (++aiNodes >= aiBudget) { aiStopped = true; return 0; }
  const moves = legalMoves(state);
  if (moves.length === 0) return isInCheck(state, state.turn) ? -MATE_SCORE + ply : 0;
  if (state.halfmove >= 100) return 0;
  if (depth <= 0) {
    const v = evaluate(state);
    return state.turn === "w" ? v : -v;
  }
  let best = -Infinity;
  for (const move of orderMoves(state, moves)) {
    const value = -search(applyMove(state, move), depth - 1, -beta, -alpha, ply + 1);
    if (aiStopped) return 0;
    if (value > best) best = value;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best;
}

/* chooseMove(state, depth) — depth 2 is fast, 3 is the default
   foundation strength. Returns a legal move or null. */
function chooseMove(state, depth = 3) {
  const moves = legalMoves(state);
  if (moves.length === 0) return null;
  if (moves.length === 1) return moves[0];
  aiNodes = 0; aiStopped = false;
  let best = null, alpha = -Infinity;
  for (const move of orderMoves(state, moves)) {
    const value = -search(applyMove(state, move), depth - 1, -Infinity, -alpha, 1);
    if (aiStopped && best) break;
    if (!best || value > best.score) best = { move, score: value };
    if (value > alpha) alpha = value;
  }
  return (best || { move: moves[0] }).move;
}

const TriangularChess = {
  CELLS, NCELLS, cellName, cellCenter, cellPolygon, cellColor,
  ROOK_RAYS, BISHOP_RAYS, KING_STEPS, KNIGHT_DEST, UNICORN_DEST,
  PAWN_FRONT, PAWN_FRONT2, PAWN_CAPS,
  initialState, findKing, isCellAttacked, isInCheck,
  pseudoMoves, legalMoves, applyMove,
  isCheckmate, isStalemate, insufficientMaterial, gameStatus,
  evaluate, chooseMove, chooseAiMove: chooseMove,
  VALUES, WHITE_HOME, BLACK_HOME, CASTLE_SLIDE,
};
if (typeof module !== "undefined" && module.exports) module.exports = TriangularChess;
if (typeof window !== "undefined") window.TriangularChess = TriangularChess;
