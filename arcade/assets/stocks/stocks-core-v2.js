/* ===== StocksCoreV2 (BN-586) =====
   Pure logic core for the Market (stocks) title, rebuilt from
   the BN-586 spec (stocks-03-rebuild-spec.md). The engine body
   below is module 79's createStocksEngine VERBATIM (the exact
   code the Monte-Carlo harness ran), with exactly two deltas:
   (1) the production default seed no longer uses the
   platform random source -- it is drawn from
   ARCADE_RNG.gameRng("stocks") in the
   shell (the BN-183 "unlearnable seed" intent is preserved:
   the seed value itself is never stored or shown; determinism
   is proven through the pinned opts.seed path); (2) TYPE_BETA
   is added to the engine's returned face (additive only).
   No DOM, no storage, no coins in this bundle.

   FROZEN (spec section 3 -- every economic parameter):
   constant-product AMM pools (price = C / S, k = S x C kept
   across player trades, the fee alone flows to feePool),
   Poisson NPC flow (lambda 3), the regime transition matrix
   and durations, anchor mean reversion (kappa), the market
   mood common factor, all 30 instruments (fictional 12 +
   FX 6 + crypto 5 + commodities 4 + indices 3) with their
   p0 / sig / kap / div / beta / swap, class fees / spreads /
   sessions, dividends on the 28-day cycle, the calendar
   events, the offline cap 5760 ticks with the +/-25% clamp,
   circuit breakers, the expert layer (levels 2/3/5/10,
   maintenance 25%, borrow 0.01% per tick) and both firewall
   layers (real tab = paper only; lifetime coins never move).

   What the rebuild changes (spec sections 1-2, section-4
   inventory settled in STATUS-BN586):
   - the engine lives in exactly ONE canonical place: this
     delayed bundle. Module 79 keeps its own copy verbatim as
     fallback and swaps to this core at load() time once the
     bundle is ready (state carries over via serialize /
     deserialize, whose shape is unchanged);
   - the constant tables (ROSTER / EXTRA_DEFS / IPO_POOL /
     CLASS_PARAMS / TYPE_BETA / CAL_EVENTS) are the core's
     public spec; the lab module 206 reads them from here
     when ready (its copies stay as fallback);
   - SEED_REAL (the real-tab seed data, about 180 KB) is no
     longer embedded in module 79: it ships as the delayed
     asset assets/stocks/stocks-seed-real.js and is loaded
     only when the real tab's cache is first needed.
   Marker: bn586-core-1. */
(function (global) {
"use strict";
function createStocksEngine(opts) {
  opts = opts || {};
  var POOL_MULT = opts.poolMult || 1;      /* Step 2 adjustable: pool depth (C0/S0 scale) */
  var FEE_RATE = opts.feeRate != null ? opts.feeRate : 0.01; /* Step 2 adjustable */
  var seed = (opts.seed != null ? opts.seed : (function () { try { if (typeof ARCADE_RNG !== "undefined" && ARCADE_RNG && ARCADE_RNG.gameRng) return Math.floor(ARCADE_RNG.gameRng("stocks")() * 0x7fffffff); } catch (e) {} return ((Date.now() ^ ((Date.now() / 7) | 0)) >>> 0); })()) >>> 0;
  var rngState = seed || 1;
  function rnd() { /* mulberry32 */
    rngState = (rngState + 0x6D2B79F5) >>> 0;
    var t = rngState;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function rr(a, b) { return a + rnd() * (b - a); }
  function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function pickWeighted(pairs) { /* [[value, weight], ...] */
    var tot = 0, i; for (i = 0; i < pairs.length; i++) tot += pairs[i][1];
    var x = rnd() * tot;
    for (i = 0; i < pairs.length; i++) { x -= pairs[i][1]; if (x <= 0) return pairs[i][0]; }
    return pairs[pairs.length - 1][0];
  }
  function poisson3() { /* Poisson lambda=3 via Knuth, clamped 0..8 */
    var L = Math.exp(-3), k = 0, p = 1;
    do { k++; p *= rnd(); } while (p > L && k < 20);
    return Math.min(8, k - 1);
  }

  var TICK_SECONDS = 5;
  var CANDLE_TICKS = 12;             /* 12 ticks = 1 candle (60 s) */
  var MAX_CANDLES = 260;
  var IMPACT = 0.05;                 /* per-order price impact cap (design 3.2) */
  var OFFLINE_MAX_TICKS = 5760;      /* 8 h (design 5.6) */
  var OFFLINE_CLAMP = 0.25;          /* per-ticker offline move bound */
  var DAY_BREAKER = 0.50;            /* per-ticker per-day move freeze */
  var PRACTICE_START = 10000;        /* design 5.7 */
  /* BN-207 DESIGN-TERMINAL section 1: per-class trading parameters.
     cycle/open are in ticks (1 tick = 5 s); cycle 0 = always open. */
  var CLASS_PARAMS = {
    stock:  { fee: 0.010, spreadBps: 20, cycle: 120, open: 96 },
    fx:     { fee: 0.003, spreadBps: 8,  cycle: 840, open: 780 },
    crypto: { fee: 0.008, spreadBps: 25, cycle: 0,   open: 0 },
    cmdty:  { fee: 0.006, spreadBps: 15, cycle: 150, open: 120 },
    index:  { fee: 0.005, spreadBps: 10, cycle: 120, open: 96 }
  };
  var TYPE_BETA = { stable: 0.4, growth: 0.8, cyclical: 1.1, event: 1.2 }; /* R3 mood beta */
  /* BN-208 expert layer: maintenance line + short borrow rate.
     MAINT_FRAC: a position is force-liquidated when its equity
     (margin + P/L - borrow) falls to this fraction of its margin.
     BORROW_RATE: per live tick, on the short's current value. */
  var MAINT_FRAC = 0.25;
  var BORROW_RATE = 0.0001; /* 0.01% per tick */
  var LEVELS = [2, 3, 5, 10];

  /* Roster (design section 2 — fixed). type: stable/growth/cyclical/event */
  var ROSTER = [
    { tk: "KRTY", name: "カートスピードタイヤ", biz: "カートGPリーグのタイヤ供給", p0: 240, sig: 0.30, kap: 0.0020, type: "growth", cls: "stock", shares: 8500000, div: 0.3, dec: 2 },
    { tk: "MJNG", name: "麻雀荘ロンロン", biz: "麻雀荘チェーン", p0: 85, sig: 0.22, kap: 0.0040, type: "stable", cls: "stock", shares: 3200000, div: 1.2, dec: 2 },
    { tk: "BREW", name: "ロンリーバーブルワリー", biz: "バーの醸造部門", p0: 460, sig: 0.18, kap: 0.0030, type: "stable", cls: "stock", shares: 5600000, div: 2.0, dec: 2 },
    { tk: "PCBF", name: "回路ファーム", biz: "基板農場（PCBファーム）運営", p0: 620, sig: 0.45, kap: 0.0015, type: "cyclical", cls: "stock", shares: 9800000, div: 1.0, dec: 2 },
    { tk: "CSNO", name: "チップ＆ダイス", biz: "カジノフロア運営", p0: 310, sig: 0.55, kap: 0.0010, type: "event", cls: "stock", shares: 4400000, div: 0, dec: 2 },
    { tk: "NOBL", name: "ノーベル記念出版", biz: "知識ライブラリ出版", p0: 150, sig: 0.15, kap: 0.0050, type: "stable", cls: "stock", shares: 2700000, div: 0.8, dec: 2 },
    { tk: "SHGI", name: "詰将棋新聞社", biz: "詰将棋・棋譜メディア", p0: 60, sig: 0.25, kap: 0.0035, type: "growth", cls: "stock", shares: 1900000, div: 0.2, dec: 2 },
    { tk: "SNAK", name: "スネーク運送", biz: "盤面横断物流", p0: 130, sig: 0.35, kap: 0.0025, type: "cyclical", cls: "stock", shares: 6300000, div: 0.6, dec: 2 },
    { tk: "RUBK", name: "ルービック部品工業", biz: "立体パズル部品製造", p0: 780, sig: 0.28, kap: 0.0020, type: "growth", cls: "stock", shares: 7700000, div: 0.5, dec: 2 },
    { tk: "EGGH", name: "卵狩り観光", biz: "エッグハント観光・イベント", p0: 45, sig: 0.70, kap: 0.0008, type: "event", cls: "stock", shares: 1500000, div: 0, dec: 2 },
    { tk: "TNBL", name: "ターンテーブル音響", biz: "レコード再生機器・音響", p0: 520, sig: 0.20, kap: 0.0045, type: "stable", cls: "stock", shares: 5100000, div: 1.5, dec: 2 },
    { tk: "GHST", name: "幽霊トーナメント興行", biz: "ゴースト対戦の興行", p0: 190, sig: 0.50, kap: 0.0012, type: "event", cls: "stock", shares: 2300000, div: 0, dec: 2 }
  ];
  /* BN-207: the other four asset classes (DESIGN-TERMINAL section 1).
     Prices are fictional anchors in coin terms. sig drives NPC flow
     scale exactly as for stocks; beta is the R3 market-mood beta;
     swap is the signed per-rollover FX holding rate. */
  var EXTRA_DEFS = [
    { tk: "USDJPY", name: "米ドル／円", biz: "外国為替・ドル円", p0: 150.00, sig: 0.010, kap: 0.0006, type: "stable", cls: "fx", dec: 3, beta: 0.3, swap: 0.0004 },
    { tk: "EURUSD", name: "ユーロ／米ドル", biz: "外国為替・ユーロドル", p0: 1.0850, sig: 0.010, kap: 0.0006, type: "stable", cls: "fx", dec: 5, beta: 0.3, swap: -0.0002 },
    { tk: "GBPJPY", name: "英ポンド／円", biz: "外国為替・ポンド円", p0: 192.50, sig: 0.012, kap: 0.0006, type: "stable", cls: "fx", dec: 3, beta: 0.3, swap: 0.0003 },
    { tk: "AUDUSD", name: "豪ドル／米ドル", biz: "外国為替・豪ドル", p0: 0.6590, sig: 0.011, kap: 0.0006, type: "stable", cls: "fx", dec: 5, beta: 0.3, swap: -0.0001 },
    { tk: "USDCAD", name: "米ドル／加ドル", biz: "外国為替・ドル加ドル", p0: 1.3980, sig: 0.010, kap: 0.0006, type: "stable", cls: "fx", dec: 5, beta: 0.3, swap: 0.0001 },
    { tk: "EURJPY", name: "ユーロ／円", biz: "外国為替・ユーロ円", p0: 162.80, sig: 0.011, kap: 0.0006, type: "stable", cls: "fx", dec: 3, beta: 0.3, swap: 0.0002 },
    { tk: "BTCX", name: "ビットコインX", biz: "暗号資産・最大手", p0: 97000, sig: 0.98, kap: 0.0008, type: "event", cls: "crypto", dec: 2, beta: 1.0 },
    { tk: "ETHX", name: "イーサリアムX", biz: "暗号資産・スマートコントラクト", p0: 3400, sig: 1.05, kap: 0.0008, type: "event", cls: "crypto", dec: 2, beta: 1.0 },
    { tk: "SOLX", name: "ソラナX", biz: "暗号資産・高速チェーン", p0: 240, sig: 1.25, kap: 0.0008, type: "event", cls: "crypto", dec: 2, beta: 1.0 },
    { tk: "XRPX", name: "リップルX", biz: "暗号資産・送金", p0: 2.40, sig: 1.15, kap: 0.0008, type: "event", cls: "crypto", dec: 4, beta: 1.0 },
    { tk: "DOGEX", name: "ドージX", biz: "暗号資産・ミーム", p0: 0.32, sig: 1.40, kap: 0.0008, type: "event", cls: "crypto", dec: 4, beta: 1.0 },
    { tk: "GOLD", name: "金（ゴールド）", biz: "商品・貴金属", p0: 2650, sig: 0.34, kap: 0.0012, type: "cyclical", cls: "cmdty", dec: 2, beta: 0.7 },
    { tk: "OIL", name: "原油", biz: "商品・エネルギー", p0: 71.5, sig: 0.48, kap: 0.0012, type: "cyclical", cls: "cmdty", dec: 2, beta: 0.7 },
    { tk: "SILVER", name: "銀（シルバー）", biz: "商品・貴金属", p0: 31.2, sig: 0.44, kap: 0.0012, type: "cyclical", cls: "cmdty", dec: 2, beta: 0.7 },
    { tk: "NATGAS", name: "天然ガス", biz: "商品・エネルギー", p0: 3.10, sig: 0.62, kap: 0.0012, type: "cyclical", cls: "cmdty", dec: 2, beta: 0.7 },
    { tk: "NKX", name: "日経型指数", biz: "株価指数・日本型", p0: 39000, sig: 0.15, kap: 0.0020, type: "growth", cls: "index", dec: 1, beta: 1.5 },
    { tk: "SPXX", name: "米国型指数", biz: "株価指数・米国型", p0: 5900, sig: 0.13, kap: 0.0020, type: "growth", cls: "index", dec: 1, beta: 1.5 },
    { tk: "WRLDX", name: "世界型指数", biz: "株価指数・世界型", p0: 8200, sig: 0.12, kap: 0.0020, type: "growth", cls: "index", dec: 1, beta: 1.5 }
  ];
  var ALL_DEFS = ROSTER.concat(EXTRA_DEFS);
  /* IPO festival rotation pool (design 4.3): 8 fixed fictional newcomers */
  var IPO_POOL = [
    { tk: "SRBN", name: "ソラ便ドローン宅配", biz: "ドローン宅配便" },
    { tk: "MEKB", name: "メカ盆栽ラボ", biz: "自動盆栽デバイス" },
    { tk: "VRON", name: "VR温泉ゆけむり", biz: "VR温泉体験" },
    { tk: "ROBS", name: "ロボット寿司 海", biz: "ロボット寿司レストラン" },
    { tk: "HIKK", name: "光るキノコ農園", biz: "発光キノコ栽培" },
    { tk: "SKYC", name: "空中カフェ 雲の上", biz: "空中カフェ" },
    { tk: "AIUR", name: "AI占い 星詠み", biz: "AI占いサービス" },
    { tk: "TOKT", name: "時計修理タイム", biz: "アンティーク時計修理" }
  ];
  var REGIMES = ["bull", "bear", "flat", "event"];
  var REGIME_DUR = { bull: [480, 1920], bear: [360, 1440], flat: [720, 2880], event: [60, 240] };
  var REGIME_TRANS = { /* rows: from, cols: [bull, bear, flat, event] % */
    bull: [15, 25, 50, 10], bear: [25, 15, 50, 10], flat: [30, 30, 25, 15], event: [35, 35, 30, 0]
  };
  var BUY_PROB = { bull: 0.65, bear: 0.35, flat: 0.50, event: 0.80 };
  /* Earnings rotation (design 4.2): day-of-cycle (0..6) -> roster idx */
  var EARNINGS = [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10], [11]];

  function dayNumber(ts) { return Math.floor(ts / 86400000); }
  function dayKey(ts) { return dayNumber(ts); }

  function newTickerState(def) {
    var S0 = 100000 * POOL_MULT, C0 = def.p0 * 100000 * POOL_MULT;
    return {
      tk: def.tk, S: S0, C: C0, F: def.p0,
      regime: "flat", regimeLeft: ri(720, 2880), nextRegime: null, eventDir: 1,
      signal: null, /* {atTick, dir, truth} */
      dayOpen: def.p0, dayFrozen: false,
      candles: [], cur: null, /* current candle {o,h,l,c,v,ticks} */
      lastEarningsDay: -1, earningsWarnedDay: -1,
      cls: def.cls || "stock", winNews: false, dayNews: false,
      haltUntil: 0, ev: null, lastDivCycle: -1, wasOpen: true,
      vol24: 0
    };
  }
  function price(t) { return t.C / t.S; }

  function createState(nowTs) {
    var st = {
      v: 1, tick: 0, lastTs: nowTs, lastDay: dayKey(nowTs),
      tickers: {}, order: [],
      feePool: 0,
      crashDay: -1, crashRolledDay: -1,
      ipo: null, /* {tk,name,biz,S,C,F,regime,...,endDay,startDay} merged ticker-like */
      rival: { cash: 50000, holdings: {}, worth: 50000, lastTradeTick: -120 },
      rivalHist: [], /* {day, player, rival} net-worth snapshots */
      news: [], /* {tick, ts, kind, tk, text params...} newest last, cap 60 */
      acct: { cash: 0, holdings: {}, principalNet: 0, pendingBucket: 0, creditedToday: 0, creditDay: -1, realised: 0, trades: 0, expert: [] },
      practice: { cash: PRACTICE_START, holdings: {}, realised: 0, trades: 0, started: false, expert: [] },
      stats: { buys: 0, sells: 0, feesPaid: 0 },
      mood: { v: 0, target: 0, left: 600 },
      orders: [], orderSeq: 0, history: [], tape: [], pending: [], m207: false, gapNewsCycle: -1,
      advLev: false, advShort: false, expertSeq: 0
    };
    ALL_DEFS.forEach(function (def) { st.tickers[def.tk] = newTickerState(def); st.order.push(def.tk); });
    return st;
  }

  var S = null; /* live state */
  function def(tk) {
    for (var i = 0; i < ALL_DEFS.length; i++) if (ALL_DEFS[i].tk === tk) return ALL_DEFS[i];
    return null;
  }
  function clsOf(tk) { var d = def(tk); return d ? (d.cls || "stock") : "stock"; }
  function feeOf(tk) { var cp = CLASS_PARAMS[clsOf(tk)]; return cp ? cp.fee : FEE_RATE; }
  function spreadOf(tk) { var cp = CLASS_PARAMS[clsOf(tk)]; return cp ? cp.spreadBps / 10000 : 0.002; }
  function sessionOpen(cls, tick) { var cp = CLASS_PARAMS[cls]; if (!cp || !cp.cycle) return true; return (tick % cp.cycle) < cp.open; }
  function sessionLeft(cls, tick) { var cp = CLASS_PARAMS[cls]; if (!cp || !cp.cycle) return -1; var ph = tick % cp.cycle; return ph < cp.open ? cp.open - ph : cp.cycle - ph; }
  function betaOf(defn, t) {
    if (defn && defn.beta != null) return defn.beta;
    if (t && t.ipo) return 1.2;
    return TYPE_BETA[defn ? defn.type : "growth"] || 0.8;
  }
  function ticker(tk) {
    if (S.ipo && S.ipo.tk === tk) return S.ipo;
    return S.tickers[tk] || null;
  }
  function allTickers() {
    var list = S.order.map(function (tk) { return S.tickers[tk]; });
    if (S.ipo) list.push(S.ipo);
    return list;
  }

  function pushNews(kind, tk, data) {
    var n = { tick: S.tick, kind: kind, tk: tk || null };
    if (data) Object.keys(data).forEach(function (k) { n[k] = data[k]; });
    S.news.push(n);
    if (S.news.length > 20000) S.news.splice(0, S.news.length - 20000);
    if (tk) { var t = ticker(tk); if (t) { t.winNews = true; t.dayNews = true; } }
    return n;
  }

  /* ---------- regime machinery ---------- */
  function rollRegime(t, defn) {
    var row = REGIME_TRANS[t.regime].slice();
    /* type corrections (design 3.4) */
    if (defn) {
      if (defn.type === "stable") { var add = Math.min(15, row[2]); row[2] += 15; var cut = 15; /* take from bull/bear/event proportionally */
        var others = row[0] + row[1] + row[3]; for (var i = 0; i < 4; i++) if (i !== 2) row[i] -= cut * (row[i] / others); if (row[3] > 5) { var ex = row[3] - 5; row[3] = 5; row[2] += ex; } }
      if (defn.type === "growth") { row[0] += 15; var o2 = row[1] + row[2] + row[3]; for (var j = 1; j < 4; j++) row[j] -= 15 * (row[j] / o2); }
      if (defn.type === "cyclical") { row[0] += 10; row[1] += 10; row[2] -= 20; if (row[2] < 5) { var sh = 5 - row[2]; row[2] = 5; row[0] -= sh / 2; row[1] -= sh / 2; } }
      if (defn.type === "event") { row[3] = Math.min(35, row[3] + 15); var o3 = row[0] + row[1] + row[2]; for (var k = 0; k < 3; k++) row[k] -= Math.min(15, row[3] - REGIME_TRANS[t.regime][3]) * (row[k] / o3) * (o3 > 0 ? 1 : 0); }
    }
    var next = pickWeighted([[0, Math.max(0.1, row[0])], [1, Math.max(0.1, row[1])], [2, Math.max(0.1, row[2])], [3, Math.max(0.1, row[3])]]);
    return REGIMES[next];
  }
  function regimeDuration(regime, defn) {
    var d = REGIME_DUR[regime], n = ri(d[0], d[1]);
    if (defn) {
      if (defn.type === "stable") n = Math.round(n * 1.5);
      if (defn.type === "growth" && regime === "bull") n = Math.round(n * 1.3);
      if (defn.type === "event" && regime === "event") n = Math.round(n * 1.5);
    }
    return n;
  }
  function setRegime(t, defn, regime, dur, dir) {
    t.regime = regime; t.regimeLeft = dur; t.eventDir = dir || (rnd() < 0.5 ? 1 : -1);
    t.nextRegime = rollRegime(t, defn);
    /* leading signal (design 4.4): 60 ticks before the pre-rolled end,
       50% chance, 70% truthful */
    t.signal = null;
    if (dur > 90 && rnd() < 0.5) {
      var nd = t.nextRegime === "bull" || (t.nextRegime === "event" && t.eventDir > 0) ? 1 : (t.nextRegime === "bear" || (t.nextRegime === "event") ? -1 : 0);
      if (nd !== 0) t.signal = { atTick: S.tick + dur - 60, dir: (rnd() < 0.7 ? nd : -nd) };
    }
  }
  function advanceRegime(t, defn, offline) {
    t.regimeLeft--;
    if (t.signal && S.tick >= t.signal.atTick) {
      if (!offline) pushNews("signal", t.tk, { dir: t.signal.dir });
      t.signal = null;
    }
    if (t.regimeLeft <= 0) {
      var nr = t.nextRegime || rollRegime(t, defn);
      setRegime(t, defn, nr, regimeDuration(nr, defn));
      if (!offline) pushNews("regime", t.tk, { regime: nr });
    }
  }

  /* ---------- AMM trade primitives ---------- */
  /* Buy with dC coins into pool t; returns shares out. No fees here. */
  function poolBuy(t, dC) {
    if (dC <= 0) return 0;
    var k = t.S * t.C;
    var nC = t.C + dC, nS = k / nC;
    var out = t.S - nS;
    t.S = nS; t.C = nC;
    return out;
  }
  function poolSell(t, dS) {
    if (dS <= 0) return 0;
    var k = t.S * t.C;
    var nS = t.S + dS, nC = k / nS;
    var out = t.C - nC;
    t.S = nS; t.C = nC;
    return out;
  }
  function maxBuyCoins(t) { /* impact cap: post price <= p*(1+IMPACT) */
    return t.C * (Math.sqrt(1 + IMPACT) - 1);
  }
  function maxSellShares(t) { /* post price >= p*(1-IMPACT) */
    return t.S * (1 / Math.sqrt(1 - IMPACT) - 1);
  }

  /* ---------- NPC flow (design 3.3) ---------- */
  function npcFlow(t, defn) {
    var p = price(t);
    var n = poisson3();
    var baseProb = BUY_PROB[t.regime];
    if (t.regime === "event") baseProb = t.eventDir > 0 ? 0.80 : 0.20;
    /* mean-reversion probability shift: up to +/-20pt toward the anchor */
    var dev = (p - t.F) / t.F;
    var shift = Math.max(-0.20, Math.min(0.20, -dev * 1.2));
    var buyProb = Math.max(0.03, Math.min(0.97, baseProb + shift));
    /* R3 market mood: a slow common factor, scaled by the class/type beta */
    buyProb = Math.max(0.03, Math.min(0.97, buyProb + S.mood.v * 0.10 * betaOf(defn, t)));
    var volScale = defn ? defn.sig / 0.28 : 1;
    var traded = 0;
    for (var i = 0; i < n; i++) {
      var size = t.C * rr(0.0002, 0.0015) * volScale;
      if (rnd() < buyProb) { poolBuy(t, size); traded += size; }
      else { var sh = size / price(t); poolSell(t, sh); traded += size; }
    }
    /* kappa correction order toward the anchor (design 3.3) */
    if (defn && Math.abs(dev) > 0.005) {
      var corr = t.C * Math.min(0.001, defn.kap * Math.abs(dev) * 5);
      if (dev > 0) poolSell(t, corr / p); else poolBuy(t, corr);
      traded += corr;
    }
    /* mood drift order: the whole market leans the same way */
    if (S.mood.v && defn) {
      var mAmt = t.C * Math.abs(S.mood.v) * 0.00002 * betaOf(defn, t);
      if (mAmt > 0) { if (S.mood.v > 0) poolBuy(t, mAmt); else poolSell(t, mAmt / p); traded += mAmt; }
    }
    return traded;
  }

  /* ---------- candles ---------- */
  function candlePush(t, traded) {
    var p = price(t);
    if (!t.cur) { t.cur = { o: p, h: p, l: p, c: p, v: 0, n: 0, t0: S.tick }; t.winNews = false; }
    t.cur.h = Math.max(t.cur.h, p); t.cur.l = Math.min(t.cur.l, p); t.cur.c = p;
    t.cur.v += traded; t.cur.n++;
    if (t.cur.n >= CANDLE_TICKS) {
      t.candles.push({ o: t.cur.o, h: t.cur.h, l: t.cur.l, c: t.cur.c, v: Math.round(t.cur.v), t: t.cur.t0 });
      if (t.candles.length > MAX_CANDLES) t.candles.shift();
      t.cur = null;
    }
  }

  /* ---------- rival (design 3.5) ---------- */
  function rivalWorth() {
    var w = S.rival.cash;
    Object.keys(S.rival.holdings).forEach(function (tk) {
      var t = ticker(tk); if (t) w += S.rival.holdings[tk] * price(t);
    });
    return w;
  }
  function rivalTrade() {
    var target = null;
    var held = Object.keys(S.acct.holdings).filter(function (tk) { return S.acct.holdings[tk].qty > 0 && ticker(tk); });
    if (held.length && rnd() < 0.40) {
      held.sort(function (a, b) { return S.acct.holdings[b].qty * price(ticker(b)) - S.acct.holdings[a].qty * price(ticker(a)); });
      target = ticker(held[0]);
    } else {
      var list = allTickers().filter(function (t) { return (t.cls || "stock") === "stock"; });
      var tot = 0; list.forEach(function (t) { tot += t.C; });
      var x = rnd() * tot;
      for (var i = 0; i < list.length; i++) { x -= list[i].C; if (x <= 0) { target = list[i]; break; } }
      if (!target) target = list[list.length - 1];
    }
    if (!target) return;
    var size = target.C * rr(0.005, 0.020);
    var withRegime = rnd() < 0.70;
    var buy = target.regime === "bear" ? !withRegime : (target.regime === "bull" || target.regime === "event" ? (target.eventDir > 0 ? withRegime : !withRegime) : rnd() < 0.5);
    if (target.regime === "flat") buy = rnd() < 0.5;
    var p0 = price(target);
    if (buy) {
      var got = poolBuy(target, size);
      S.rival.holdings[target.tk] = (S.rival.holdings[target.tk] || 0) + got;
      S.rival.cash -= size;
    } else {
      var have = S.rival.holdings[target.tk] || 0;
      var want = size / p0;
      var sellQty = Math.min(have, want);
      if (sellQty > 0) { var out = poolSell(target, sellQty); S.rival.holdings[target.tk] -= sellQty; S.rival.cash += out; }
      else { var g2 = poolBuy(target, size); S.rival.holdings[target.tk] = (S.rival.holdings[target.tk] || 0) + g2; S.rival.cash -= size; buy = true; }
    }
    pushNews("rival", target.tk, { buy: buy, pct: Math.round((price(target) / p0 - 1) * 1000) / 10 });
  }

  /* ---------- day rollover: earnings, crash, IPO, bucket ---------- */
  function ipoForDay(dn) {
    var cycle = Math.floor(dn / 14), pos = dn - cycle * 14;
    if (pos >= 7) return null;
    var defn = IPO_POOL[cycle % IPO_POOL.length];
    return { defn: defn, startDay: cycle * 14, endDay: cycle * 14 + 7, cycle: cycle };
  }
  function ensureIpo(nowTs, offline) {
    var dn = dayNumber(nowTs);
    var want = ipoForDay(dn);
    if (S.ipo && (!want || want.cycle !== S.ipo.cycle)) {
      /* festival ended: auto-sell every position at the final price */
      var fin = price(S.ipo);
      [["acct"], ["practice"]].forEach(function (bag) {
        var acc = S[bag[0]], h = acc.holdings[S.ipo.tk];
        if (h && h.qty > 0) {
          var proceeds = h.qty * fin * (1 - FEE_RATE);
          if (bag[0] === "acct") S.pending.push({ amount: proceeds, kind: "ipoEnd", tk: S.ipo.tk });
          else acc.cash += proceeds;
          acc.realised += proceeds - h.qty * h.avg;
          delete acc.holdings[S.ipo.tk];
        }
      });
      if (S.rival.holdings[S.ipo.tk]) { S.rival.cash += S.rival.holdings[S.ipo.tk] * fin; delete S.rival.holdings[S.ipo.tk]; }
      if (!offline) pushNews("ipoEnd", S.ipo.tk, { fin: Math.round(fin) });
      S.ipo = null;
    }
    if (want && !S.ipo) {
      var S0 = 10000 * POOL_MULT, C0 = 200 * 10000 * POOL_MULT;
      S.ipo = { tk: want.defn.tk, name: want.defn.name, biz: want.defn.biz, S: S0, C: C0, F: 200,
        regime: "event", regimeLeft: 240, nextRegime: "bull", eventDir: 1, signal: null,
        dayOpen: 200, dayFrozen: false, candles: [], cur: null, lastEarningsDay: -1, earningsWarnedDay: -1,
        cycle: want.cycle, startDay: want.startDay, endDay: want.endDay, ipo: true, sig: 0.60, kap: 0.0010, type: "event" };
      if (!offline) pushNews("ipoStart", want.defn.tk, {});
    }
  }
  /* R5 dividends: each dividend-paying stock goes ex on its own day of
     a 28-day cycle. Holders are paid qty x divPerShare (practice cash
     directly; the real account via the pending main-balance credit
     queue) and the price drops by ~the dividend at the ex-date. */
  function payDividends(dk, offline) {
    ROSTER.forEach(function (defn, idx) {
      if (!defn.div) return;
      var off = (idx * 3) % 28;
      if (((dk - off) % 28 + 28) % 28 !== 0) return;
      var t = S.tickers[defn.tk]; if (!t) return;
      var cyc = Math.floor((dk - off) / 28);
      if (t.lastDivCycle === cyc) return;
      t.lastDivCycle = cyc;
      var p = price(t);
      ["acct", "practice"].forEach(function (an) {
        var h = S[an].holdings[defn.tk];
        if (h && h.qty > 0) {
          var amt = h.qty * defn.div;
          if (an === "practice") S.practice.cash += amt;
          else S.pending.push({ amount: amt, kind: "dividend", tk: defn.tk });
          pushHistory(an, { tk: defn.tk, side: "dividend", qty: h.qty, price: defn.div, fee: 0, kind: "dividend", amount: amt });
        }
      });
      var np = Math.max(0.01, p - defn.div * 0.9);
      t.C = np * t.S;
      if (!offline) pushNews("div", defn.tk, { div: defn.div });
    });
  }
  function dayRollover(nowTs, offline) {
    var dk = dayKey(nowTs);
    if (dk === S.lastDay) return;
    /* net-worth snapshot for the rival graph (design 8.3) */
    S.rivalHist.push({ day: S.lastDay, rival: Math.round(rivalWorth()) });
    if (S.rivalHist.length > 180) S.rivalHist.shift();
    S.lastDay = dk;
    allTickers().forEach(function (t) { t.dayOpen = price(t); t.dayFrozen = false; });
    /* crash day: 4% on the day's first tick (design 4.4) — live only */
    if (!offline && S.crashRolledDay !== dk) {
      S.crashRolledDay = dk;
      if (rnd() < 0.04) {
        S.crashDay = dk;
        allTickers().forEach(function (t) { setRegime(t, def(t.tk), "bear", ri(240, 480), -1); });
        pushNews("crash", null, {});
      }
    }
    /* BN-207: the settlement bucket is abolished (DESIGN-AMEND) — the
       legacy fields stay in the save shape, zeroed by the migration.
       Day-scoped R1 flags reset, and stock dividends reach ex-date. */
    allTickers().forEach(function (t) { t.dayNews = false; });
    payDividends(dk, offline);
  }
  function earningsTick(nowTs, offline) {
    if (offline) return;
    var dk = dayKey(nowTs), cyc = ((dk % 7) + 7) % 7;
    var today = EARNINGS[cyc], tomorrow = EARNINGS[(cyc + 1) % 7];
    tomorrow.forEach(function (idx) {
      var t = S.tickers[ROSTER[idx].tk];
      if (t.earningsWarnedDay !== dk) {
        t.earningsWarnedDay = dk; pushNews("earningsSoon", t.tk, {});
        if (!t.ev) t.ev = { left: 48, drift: (rnd() < 0.5 ? 1 : -1) * 0.0006 };
      }
    });
    today.forEach(function (idx) {
      var t = S.tickers[ROSTER[idx].tk];
      if (t.lastEarningsDay !== dk) {
        t.lastEarningsDay = dk;
        var walk = rr(-0.12, 0.15);
        t.F = Math.max(1, t.F * (1 + walk));
        setRegime(t, def(t.tk), "event", 120, walk >= 0 ? 1 : -1);
        pushNews("earnings", t.tk, { pct: Math.round(walk * 1000) / 10 });
      }
    });
  }
  function earningsSigma(t, nowTs) {
    var dk = dayKey(nowTs), cyc = ((dk % 7) + 7) % 7;
    var idx = ROSTER.findIndex(function (d) { return d.tk === t.tk; });
    if (idx >= 0 && EARNINGS[cyc].indexOf(idx) >= 0) return 3;
    return 1;
  }

  /* ---------- BN-207 market machinery: mood, calendar, watchdog,
     events, splits, holding costs (R1-R3 + DESIGN-TERMINAL sec.2) --- */
  var CAL_EVENTS = [
    { name: "雇用統計", base: 18.5, step: 1.2, scale: 3.0, unit: "万人" },
    { name: "CPI", base: 2.8, step: 0.1, scale: 0.4, unit: "%" },
    { name: "中銀金利", base: 0.50, step: 0.05, scale: 0.25, unit: "%" },
    { name: "GDP", base: 1.6, step: 0.2, scale: 0.8, unit: "%" },
    { name: "小売売上高", base: 0.4, step: 0.1, scale: 0.6, unit: "%" }
  ];
  function calExpected(idx, cyc) { var e = CAL_EVENTS[idx]; return Math.round((e.base + (((cyc * 37 + idx * 13) % 7) - 3) * e.step) * 100) / 100; }
  function fireCalendar() {
    var cyc = Math.floor(S.tick / 240);
    var idx = cyc % CAL_EVENTS.length;
    var exp = calExpected(idx, cyc);
    var surprise = rr(-1, 1);
    var act = Math.round((exp + surprise * CAL_EVENTS[idx].scale) * 100) / 100;
    S.mood.v = Math.max(-1, Math.min(1, S.mood.v + surprise * 0.35));
    S.mood.target = S.mood.v;
    /* the calendar headline is the macro cause in the feed; any
       per-instrument move it drives still earns its own R1 headline
       from the watchdog — flags are NOT pre-set here. */
    pushNews("calendar", null, { ev: idx, exp: exp, act: act, dir: surprise >= 0 ? 1 : -1 });
  }
  function calNext() {
    var cc0 = Math.floor(S.tick / 240) + 1, out = [];
    for (var i = 0; i < 3; i++) {
      var cc = cc0 + i, idx = cc % CAL_EVENTS.length;
      out.push({ idx: idx, name: CAL_EVENTS[idx].name, unit: CAL_EVENTS[idx].unit, exp: calExpected(idx, cc), atTick: cc * 240, inTicks: cc * 240 - S.tick });
    }
    return out;
  }
  function maybeAlert(t, mv) {
    var held = (S.acct.holdings[t.tk] && S.acct.holdings[t.tk].qty > 0) || (S.practice.holdings[t.tk] && S.practice.holdings[t.tk].qty > 0);
    if (held) pushNews("alert", t.tk, { dir: mv >= 0 ? 1 : -1, pct: Math.round(mv * 1000) / 10 });
  }
  /* R1 watchdog — the 100% guarantee: checked every tick against the
     live candle window and the session day, so any move that ends a
     window >=3% (or a day >=5%) necessarily crossed the threshold
     while the check was running and got its headline on the spot. */
  function watchdog(t, offline) {
    if (offline) return;
    var p = price(t);
    if (t.cur && !t.winNews) {
      var mv = p / t.cur.o - 1;
      if (Math.abs(mv) >= 0.03) { pushNews("flow", t.tk, { dir: mv >= 0 ? 1 : -1 }); maybeAlert(t, mv); }
    }
    if (!t.dayNews) {
      var dv = p / t.dayOpen - 1;
      if (Math.abs(dv) >= 0.05) { pushNews("flow", t.tk, { dir: dv >= 0 ? 1 : -1 }); maybeAlert(t, dv); }
    }
  }
  /* R1 event scheduler: per-instrument Poisson-style process; the
     headline posts at impulse start, the impulse is extra drift. */
  function maybeEvent(t, defn, offline) {
    if (offline || t.ev) return;
    var cls = t.cls || "stock";
    var rate = cls === "fx" ? 0.0012 : cls === "crypto" ? 0.004 : cls === "cmdty" ? 0.0025 : cls === "index" ? 0.0012 :
      (defn.type === "event" ? 0.004 : defn.type === "cyclical" ? 0.0025 : defn.type === "growth" ? 0.002 : 0.0012);
    if (rnd() >= rate) return;
    var dir = rnd() < 0.5 ? 1 : -1;
    if (t.regime === "bull") dir = rnd() < 0.65 ? 1 : -1;
    if (t.regime === "bear") dir = rnd() < 0.65 ? -1 : 1;
    var budget = cls === "fx" ? rr(0.002, 0.010) : cls === "index" ? rr(0.005, 0.020) : cls === "cmdty" ? rr(0.010, 0.050) : cls === "crypto" ? rr(0.030, 0.120) : rr(0.02, 0.09), dur = ri(24, 96);
    t.ev = { left: dur, drift: dir * budget / dur };
    var kinds = ["earnings", "product", "deal", "trouble", "rating", "flowbig"];
    pushNews("event", t.tk, { evKind: kinds[ri(0, kinds.length - 1)], dir: dir });
  }
  function doSplit(t, defn, offline) {
    t.S *= 2; t.dayOpen /= 2; t.F /= 2;
    t.candles.forEach(function (c) { c.o /= 2; c.h /= 2; c.l /= 2; c.c /= 2; });
    if (t.cur) { t.cur.o /= 2; t.cur.h /= 2; t.cur.l /= 2; t.cur.c /= 2; }
    ["acct", "practice"].forEach(function (an) { var h = S[an].holdings[t.tk]; if (h) { h.qty *= 2; h.avg /= 2; }
      (S[an].expert || []).forEach(function (pos) { if (pos.tk === t.tk) { pos.qty *= 2; pos.entry /= 2; } }); });
    if (S.rival.holdings[t.tk]) S.rival.holdings[t.tk] *= 2;
    if (!offline) { pushNews("split", t.tk, {}); pushHistory("acct", { tk: t.tk, side: "split", qty: 0, price: price(t), fee: 0, kind: "split" }); }
  }
  function stockIndex() {
    var num = 0, den = 0;
    ROSTER.forEach(function (defn) { var t = S.tickers[defn.tk]; if (!t) return; num += price(t) * defn.shares; den += defn.p0 * defn.shares; });
    return den > 0 ? num / den * 1000 : 1000;
  }

  /* ---------- the tick (design 3.2 order + BN-207 sessions) ---------- */
  function tickOnce(nowTs, offline) {
    S.tick++;
    dayRollover(nowTs, offline);
    ensureIpo(nowTs, offline);
    earningsTick(nowTs, offline);
    /* R3 mood walk */
    S.mood.left--;
    if (S.mood.left <= 0) {
      var mr = rnd();
      S.mood.target = mr < 0.35 ? rr(0.3, 1) : mr < 0.65 ? rr(-1, -0.3) : rr(-0.25, 0.25);
      S.mood.left = ri(600, 2400);
    }
    S.mood.v += (S.mood.target - S.mood.v) * 0.004;
    if (!offline && S.tick % 240 === 0) fireCalendar();
    if (S.tick % 840 === 0) applySwapFunding("fx");
    if (S.tick % 96 === 0) applySwapFunding("crypto");
    var list = allTickers();
    for (var i = 0; i < list.length; i++) {
      var t = list[i], defn = t.ipo ? t : def(t.tk);
      var cls = t.cls || "stock";
      var open = sessionOpen(cls, S.tick);
      if (open && t.wasOpen === false) {
        /* R2 overnight gap at the open */
        var gapSig = cls === "fx" ? 0.001 : cls === "cmdty" ? 0.008 : cls === "index" ? 0.010 : 0.020;
        var gap = Math.max(-0.08, Math.min(0.08, S.mood.v * 0.02 + rr(-1, 1) * gapSig));
        if (Math.abs(gap) > 0.0005) {
          t.C *= (1 + gap);
          if (Math.abs(gap) >= 0.03 && !offline) pushNews("flow", t.tk, { dir: gap >= 0 ? 1 : -1, gap: true });
        }
        if (cls === "stock" && !offline && S.gapNewsCycle !== Math.floor(S.tick / 120)) {
          S.gapNewsCycle = Math.floor(S.tick / 120);
          pushNews("open", null, { mood: Math.round(S.mood.v * 100) / 100 });
        }
      }
      t.wasOpen = open;
      if (!open || t.dayFrozen) { candlePush(t, 0); continue; }
      advanceRegime(t, defn, offline);
      if (S.tick < (t.haltUntil || 0)) { candlePush(t, 0); continue; }
      var pBefore = price(t);
      var sigMul = t.ipo ? 1 : earningsSigma(t, nowTs);
      var traded = 0;
      if (sigMul !== 1) { /* earnings day: sigma x3 — run flow thrice */
        traded = npcFlow(t, defn) + npcFlow(t, defn) + npcFlow(t, defn);
      } else traded = npcFlow(t, defn);
      maybeEvent(t, defn, offline);
      if (t.ev) {
        var amt = t.C * t.ev.drift;
        if (amt > 0) poolBuy(t, amt); else if (amt < 0) poolSell(t, -amt / price(t));
        traded += Math.abs(amt);
        if (--t.ev.left <= 0) t.ev = null;
      }
      watchdog(t, offline);
      candlePush(t, traded);
      if (traded > t.C * 0.0009) pushTape(t, price(t), traded / price(t), price(t) >= pBefore ? "buy" : "sell", false);
      /* circuit breaker (sec.2): +-10% within the session day halts
         the instrument for 24 ticks; the +-50% day freeze stays */
      var dayMv = price(t) / t.dayOpen - 1;
      if (!offline && Math.abs(dayMv) >= 0.10 && S.tick >= (t.haltUntil || 0) && Math.abs(dayMv) >= (t.haltMv || 0) + 0.099) {
        /* re-halts only on a further ~10pt leg, never on the same move */
        t.haltUntil = S.tick + 24;
        t.haltMv = Math.abs(dayMv);
        pushNews("halt", t.tk, { dir: dayMv >= 0 ? 1 : -1 });
      }
      if (Math.abs(dayMv) >= DAY_BREAKER) t.dayFrozen = true;
      /* stock split (sec.2): price >= 4x the anchor splits 2:1 */
      if (cls === "stock" && !t.ipo && price(t) >= 4 * defn.p0) doSplit(t, defn, offline);
    }
    checkOrders(offline);
    checkExpert(offline);
    if (!offline && S.tick % 120 === 0) rivalTrade();
  }

  /* ---------- accounts: valuation helpers ---------- */
  function holdingsValue(acc) {
    var v = 0;
    Object.keys(acc.holdings).forEach(function (tk) {
      var t = ticker(tk); if (t) v += acc.holdings[tk].qty * price(t);
    });
    return v;
  }
  function brokerageTotal() { return holdingsValue(S.acct); }
  function tickerHoldingValue(acc, tk) {
    var h = acc.holdings[tk], t = ticker(tk);
    return h && t ? h.qty * price(t) : 0;
  }

  /* ---------- BN-207 trade plumbing: history, tape, pending credits -- */
  function pushHistory(acctName, e) {
    e.acct = acctName; e.tick = S.tick; e.ts = Date.now();
    S.history.push(e);
    if (S.history.length > 120) S.history.splice(0, S.history.length - 120);
  }
  function pushTape(t, p, qty, side, mine) {
    S.tape.push({ tick: S.tick, tk: t.tk, price: p, qty: qty, side: side, mine: !!mine });
    if (S.tape.length > 80) S.tape.splice(0, S.tape.length - 80);
  }
  function creditPending(acctName, amount, kind, tk) {
    if (acctName === "practice") { S.practice.cash += amount; return; }
    S.pending.push({ amount: amount, kind: kind, tk: tk || null });
  }
  function availQty(acc, tk) { var h = acc.holdings[tk]; return h ? Math.max(0, h.qty - (h.reserved || 0)) : 0; }

  /* ---------- player orders: market buy/sell (DESIGN-AMEND) ----------
     Real account ("acct"): NO account cash. buy() validates against
     the main balance passed in and returns spent+fee for the caller to
     debit via spendPoints; sell() returns net for the caller to credit
     via creditPoints. Practice keeps its own cash, fully separate. */
  function buy(acctName, tk, coinAmount, mainBalance) {
    var acc = S[acctName], t = ticker(tk);
    if (!t || !(coinAmount > 0)) return { ok: false, reason: "bad" };
    var cls = t.cls || "stock";
    if (!sessionOpen(cls, S.tick)) return { ok: false, reason: "closed" };
    if (S.tick < (t.haltUntil || 0)) return { ok: false, reason: "halt" };
    var feeRate = feeOf(tk), spr = spreadOf(tk);
    var isReal = acctName === "acct";
    var funds = isReal ? (mainBalance || 0) : acc.cash;
    /* DESIGN-AMEND: a real order whose cost exceeds the main balance
       is refused outright — the only funds rule. (Practice clamps to
       its cash, as the sandbox always has.) */
    if (isReal && coinAmount * (1 + feeRate) > funds + 1e-9) return { ok: false, reason: "funds" };
    var spend = Math.min(coinAmount, funds / (1 + feeRate));
    if (spend < 1) return { ok: false, reason: "funds" };
    var clamped = false;
    var capCoins = maxBuyCoins(t);
    if (spend > capCoins) { spend = capCoins; clamped = true; }
    if (spend < 1) return { ok: false, reason: "cap" };
    var p0 = price(t);
    var shares = poolBuy(t, spend) / (1 + spr / 2);
    var fee = spend * feeRate;
    if (!isReal) acc.cash -= spend + fee;
    S.feePool += fee;
    var h = acc.holdings[tk] || { qty: 0, avg: 0 };
    h.avg = (h.qty * h.avg + spend) / (h.qty + shares);
    h.qty += shares;
    acc.holdings[tk] = h;
    acc.trades++;
    if (isReal) { S.stats.buys++; S.stats.feesPaid += fee; }
    pushHistory(acctName, { tk: tk, side: "buy", qty: shares, price: spend / shares, fee: fee, kind: "market" });
    pushTape(t, price(t), shares, "buy", true);
    watchdogTrade(t);
    return { ok: true, shares: shares, spent: spend, fee: fee, price: p0, execPrice: spend / shares, clamped: clamped };
  }
  function sell(acctName, tk, shares) {
    var acc = S[acctName], t = ticker(tk);
    var h = acc.holdings[tk];
    if (!t || !h || !(shares > 0)) return { ok: false, reason: "bad" };
    if (!sessionOpen(t.cls || "stock", S.tick)) return { ok: false, reason: "closed" };
    if (S.tick < (t.haltUntil || 0)) return { ok: false, reason: "halt" };
    var feeRate = feeOf(tk), spr = spreadOf(tk);
    var qty = Math.min(shares, availQty(acc, tk));
    if (qty <= 0) return { ok: false, reason: "bad" };
    var clamped = false;
    var capShares = maxSellShares(t);
    if (qty > capShares) { qty = capShares; clamped = true; }
    if (qty <= 0) return { ok: false, reason: "cap" };
    var p0 = price(t);
    var gross = poolSell(t, qty) * (1 - spr / 2);
    var fee = gross * feeRate;
    var net = gross - fee;
    if (acctName !== "acct") acc.cash += net;
    S.feePool += fee;
    var realised = net - qty * h.avg;
    acc.realised += realised;
    h.qty -= qty;
    if (h.qty < 1e-9) delete acc.holdings[tk];
    acc.trades++;
    if (acctName === "acct") { S.stats.sells++; S.stats.feesPaid += fee; }
    pushHistory(acctName, { tk: tk, side: "sell", qty: qty, price: gross / qty, fee: fee, kind: "market" });
    pushTape(t, price(t), qty, "sell", true);
    watchdogTrade(t);
    return { ok: true, shares: qty, gross: gross, fee: fee, net: net, realised: realised, price: p0, clamped: clamped };
  }

  /* ---------- R4 limit + stop orders with escrow ---------- */
  function placeOrder(acctName, o) {
    var t = ticker(o.tk);
    if (!t) return { ok: false, reason: "bad" };
    if (o.kind !== "limit" && o.kind !== "stop") return { ok: false, reason: "bad" };
    if (!(o.price > 0)) return { ok: false, reason: "bad" };
    var acc = S[acctName];
    var ord = { id: ++S.orderSeq, acct: acctName, tk: o.tk, side: o.side, kind: o.kind, price: o.price, createdTick: S.tick, status: "open" };
    if (o.side === "buy") {
      var amt = Math.floor(o.coinAmount || 0);
      if (amt < 1) return { ok: false, reason: "bad" };
      if (acctName === "practice") {
        if (acc.cash < amt) return { ok: false, reason: "funds" };
        acc.cash -= amt;
      }
      ord.coinAmount = amt;
    } else if (o.side === "sell") {
      var q = Math.min(o.qty || 0, availQty(acc, o.tk));
      if (!(q > 0)) return { ok: false, reason: "bad" };
      var h = acc.holdings[o.tk];
      h.reserved = (h.reserved || 0) + q;
      ord.qty = q;
    } else return { ok: false, reason: "bad" };
    S.orders.push(ord);
    return { ok: true, order: ord, debit: (o.side === "buy" && acctName === "acct") ? ord.coinAmount : 0 };
  }
  function cancelOrder(acctName, id) {
    for (var i = 0; i < S.orders.length; i++) {
      var ord = S.orders[i];
      if (ord.id !== id || ord.acct !== acctName || ord.status !== "open") continue;
      ord.status = "cancelled";
      if (ord.side === "buy") creditPending(acctName, ord.coinAmount, "refund", ord.tk);
      else { var h = S[acctName].holdings[ord.tk]; if (h) h.reserved = Math.max(0, (h.reserved || 0) - ord.qty); }
      return { ok: true };
    }
    return { ok: false, reason: "bad" };
  }
  function fillOrder(ord, t, offline) {
    var acc = S[ord.acct], feeRate = feeOf(ord.tk), spr = spreadOf(ord.tk);
    if (ord.side === "buy") {
      var spend = ord.coinAmount / (1 + feeRate);
      var cap = maxBuyCoins(t);
      if (spend > cap) spend = cap;
      if (spend < 0.01) { ord.status = "cancelled"; return; }
      var shares = poolBuy(t, spend) / (1 + spr / 2);
      var fee = spend * feeRate;
      S.feePool += fee;
      var refund = ord.coinAmount - (spend + fee);
      if (refund > 0.01) creditPending(ord.acct, refund, "refund", ord.tk);
      var h = acc.holdings[ord.tk] || { qty: 0, avg: 0 };
      h.avg = (h.qty * h.avg + spend) / (h.qty + shares);
      h.qty += shares;
      acc.holdings[ord.tk] = h;
      acc.trades++;
      ord.status = "filled"; ord.fillTick = S.tick; ord.fillPrice = spend / shares;
      pushHistory(ord.acct, { tk: ord.tk, side: "buy", qty: shares, price: spend / shares, fee: fee, kind: ord.kind });
      pushTape(t, price(t), shares, "buy", true);
      if (!offline) pushNews("fill", ord.tk, { side: "buy", kind2: ord.kind });
    } else {
      var hh = acc.holdings[ord.tk];
      if (!hh) { ord.status = "cancelled"; return; }
      var qty = Math.min(ord.qty, hh.qty);
      var capS = maxSellShares(t);
      if (qty > capS) qty = capS;
      if (qty <= 0) return;
      var gross = poolSell(t, qty) * (1 - spr / 2);
      var fee2 = gross * feeRate;
      var net = gross - fee2;
      S.feePool += fee2;
      hh.reserved = Math.max(0, (hh.reserved || 0) - qty);
      hh.qty -= qty;
      acc.realised += net - qty * hh.avg;
      if (hh.qty < 1e-9) delete acc.holdings[ord.tk];
      creditPending(ord.acct, net, "proceeds", ord.tk);
      acc.trades++;
      ord.qty -= qty;
      if (ord.qty <= 1e-9) { ord.status = "filled"; ord.fillTick = S.tick; ord.fillPrice = gross / qty; }
      pushHistory(ord.acct, { tk: ord.tk, side: "sell", qty: qty, price: gross / qty, fee: fee2, kind: ord.kind });
      pushTape(t, price(t), qty, "sell", true);
      if (!offline) pushNews("fill", ord.tk, { side: "sell", kind2: ord.kind });
    }
  }
  function watchdogTrade(t) {
    if (t.cur && !t.winNews) {
      var mv = price(t) / t.cur.o - 1;
      if (Math.abs(mv) >= 0.03) { pushNews("flow", t.tk, { dir: mv >= 0 ? 1 : -1 }); maybeAlert(t, mv); }
    }
  }
  function checkOrders(offline) {
    for (var i = 0; i < S.orders.length; i++) {
      var ord = S.orders[i];
      if (ord.status !== "open") continue;
      var t = ticker(ord.tk);
      if (!t) { ord.status = "cancelled"; continue; }
      if (!sessionOpen(t.cls || "stock", S.tick)) continue;
      if (S.tick < (t.haltUntil || 0)) continue;
      var p = price(t);
      var trig = false;
      if (ord.side === "buy") trig = ord.kind === "limit" ? p <= ord.price : p >= ord.price;
      else trig = ord.kind === "limit" ? p >= ord.price : p <= ord.price;
      if (trig) fillOrder(ord, t, offline);
    }
  }

  /* ---------- holding costs: FX swap + crypto funding (sec.2) ------- */
  function applySwapFunding(which) {
    var out = [];
    ["acct", "practice"].forEach(function (an) {
      var acc = S[an];
      Object.keys(acc.holdings).forEach(function (tk) {
        var h = acc.holdings[tk]; if (!h || h.qty <= 0) return;
        var t = ticker(tk); if (!t) return;
        var defn = def(tk); if (!defn) return;
        var amt = 0, kind = null;
        if (which === "fx" && defn.cls === "fx") { amt = h.qty * price(t) * (defn.swap || 0); kind = "swap"; }
        if (which === "crypto" && defn.cls === "crypto") { amt = h.qty * price(t) * (S.mood.v >= 0 ? -0.0001 : 0.0001); kind = "funding"; }
        if (!kind || Math.abs(amt) < 1e-9) return;
        creditPending(an, amt, kind, tk);
        pushHistory(an, { tk: tk, side: kind, qty: h.qty, price: price(t), fee: 0, kind: kind, amount: amt });
        out.push({ acct: an, tk: tk, amount: amt, kind: kind });
      });
    });
    return out;
  }
  /* probe hook: run one stock's ex-date immediately (R5 verification) */
  function debugDividend(tk) {
    var defn = def(tk); if (!defn || !defn.div) return null;
    var t = ticker(tk); if (!t) return null;
    var p = price(t), paid = {};
    ["acct", "practice"].forEach(function (an) {
      var h = S[an].holdings[tk];
      if (h && h.qty > 0) {
        var amt = h.qty * defn.div; paid[an] = amt;
        creditPending(an, amt, "dividend", tk);
        pushHistory(an, { tk: tk, side: "dividend", qty: h.qty, price: defn.div, fee: 0, kind: "dividend", amount: amt });
      } else paid[an] = 0;
    });
    var np = Math.max(0.01, p - defn.div * 0.9);
    t.C = np * t.S;
    pushNews("div", tk, { div: defn.div });
    return { paid: paid, drop: p - np, price: np };
  }


  /* ---------- BN-208 expert layer: leverage + short selling ----------
     A position escrows margin = notional / leverage from the account
     (real: the caller debits the main balance by the returned debit;
     practice: deducted from practice cash here). P/L is marked on the
     FULL notional through the same AMM pool as spot, so magnification
     is exact by construction. Equity = margin + P/L - borrow.
     Liquidation fires when equity <= MAINT_FRAC * margin; the exit
     runs through the pool like any close and the amount returned is
     clamped at >= 0 — the balance can never go negative, no debt
     state exists, and any gap shortfall is booked against the fee
     pool (S.feePool), never charged to the player. */
  function expertPL(pos, p) { return pos.dir === "long" ? pos.qty * p - pos.notional : pos.notional - pos.qty * p; }
  function expertEquity(pos, p) { return pos.margin + expertPL(pos, p) - (pos.borrow || 0); }
  function expertLiqPrice(pos) {
    if (pos.dir === "long") return (pos.notional - pos.margin * (1 - MAINT_FRAC)) / pos.qty;
    return (pos.notional + pos.margin * (1 - MAINT_FRAC) - (pos.borrow || 0)) / pos.qty;
  }
  function poolBuyCost(t, dS) { /* coins (pre-spread) that buy dS shares */
    if (!(dS > 0) || dS >= t.S) return Infinity;
    var k = t.S * t.C;
    return k / (t.S - dS) - t.C;
  }
  function expertQuote(tk, dir, lev, notional) {
    var t = ticker(tk);
    if (!t || !(notional > 0) || LEVELS.indexOf(lev) < 0) return null;
    var feeRate = feeOf(tk), spr = spreadOf(tk), qty, execN;
    if (dir === "long") {
      var spend = Math.min(notional, maxBuyCoins(t));
      if (spend < 1) return null;
      var k1 = t.S * t.C;
      qty = (t.S - k1 / (t.C + spend)) / (1 + spr / 2); execN = spend;
    } else if (dir === "short") {
      var G = notional / (1 - spr / 2);
      if (G >= t.C * 0.999) return null;
      var k2 = t.S * t.C;
      var dS = k2 / (t.C - G) - t.S, capS = maxSellShares(t);
      if (dS > capS) dS = capS;
      if (!(dS > 0)) return null;
      qty = dS; execN = (t.C - k2 / (t.S + dS)) * (1 - spr / 2);
    } else return null;
    var margin = execN / lev, fee = execN * feeRate;
    var tmp = { dir: dir, qty: qty, notional: execN, margin: margin, borrow: 0 };
    return { qty: qty, entry: execN / qty, notional: execN, margin: margin, fee: fee, liqPrice: expertLiqPrice(tmp), price: price(t) };
  }
  function openExpert(acctName, tk, dir, lev, notional, mainBalance) {
    var acc = S[acctName], t = ticker(tk);
    if (!t || !(notional > 0) || (dir !== "long" && dir !== "short") || LEVELS.indexOf(lev) < 0) return { ok: false, reason: "bad" };
    if (!acc.expert) acc.expert = [];
    if (!sessionOpen(t.cls || "stock", S.tick)) return { ok: false, reason: "closed" };
    if (S.tick < (t.haltUntil || 0)) return { ok: false, reason: "halt" };
    var feeRate = feeOf(tk), spr = spreadOf(tk);
    var funds = acctName === "acct" ? (mainBalance || 0) : acc.cash;
    if (notional / lev + notional * feeRate > funds + 1e-9) return { ok: false, reason: "funds" };
    var qty, execN, clamped = false;
    if (dir === "long") {
      var spend = notional, cap = maxBuyCoins(t);
      if (spend > cap) { spend = cap; clamped = true; }
      if (spend < 1) return { ok: false, reason: "cap" };
      qty = poolBuy(t, spend) / (1 + spr / 2); execN = spend;
    } else {
      var G = notional / (1 - spr / 2);
      if (G >= t.C * 0.999) return { ok: false, reason: "cap" };
      var k = t.S * t.C;
      var dS = k / (t.C - G) - t.S, capS = maxSellShares(t);
      if (dS > capS) { dS = capS; clamped = true; }
      if (!(dS > 0)) return { ok: false, reason: "cap" };
      var gross0 = poolSell(t, dS);
      qty = dS; execN = gross0 * (1 - spr / 2);
    }
    var margin = execN / lev, fee = execN * feeRate;
    if (acctName !== "acct") acc.cash -= margin + fee;
    S.feePool += fee;
    var pos = { id: ++S.expertSeq, tk: tk, dir: dir, lev: lev, qty: qty, entry: execN / qty, notional: execN, margin: margin, borrow: 0, openTick: S.tick, openFee: fee };
    acc.expert.push(pos);
    acc.trades++;
    if (acctName === "acct") { S.stats.feesPaid += fee; }
    pushHistory(acctName, { tk: tk, side: dir === "long" ? "levbuy" : "shortsell", qty: qty, price: pos.entry, fee: fee, kind: dir === "long" ? "levopen" : "shortopen", lev: lev });
    pushTape(t, price(t), qty, dir === "long" ? "buy" : "sell", true);
    watchdogTrade(t);
    return { ok: true, pos: pos, margin: margin, fee: fee, debit: margin + fee, liqPrice: expertLiqPrice(pos), clamped: clamped };
  }
  function settleExpertExit(acctName, pos, kind) {
    var acc = S[acctName], t = ticker(pos.tk);
    var feeRate = feeOf(pos.tk), spr = spreadOf(pos.tk);
    var fee2 = 0, raw = 0, exitPx = pos.entry, gross = 0, costSpr = 0;
    if (t) {
      if (pos.dir === "long") {
        gross = poolSell(t, pos.qty) * (1 - spr / 2);
        fee2 = gross * feeRate;
        raw = pos.margin + (gross - fee2) - pos.notional;
        exitPx = pos.qty > 0 ? gross / pos.qty : pos.entry;
      } else {
        var cost = poolBuyCost(t, pos.qty);
        if (!isFinite(cost)) cost = pos.qty * price(t) * 1.5;
        costSpr = cost * (1 + spr / 2);
        fee2 = costSpr * feeRate;
        raw = pos.margin + pos.notional - costSpr - fee2 - (pos.borrow || 0);
        exitPx = pos.qty > 0 ? costSpr / pos.qty : pos.entry;
      }
    } else {
      /* instrument gone (e.g. an ended IPO): settle flat at entry */
      raw = pos.margin - (pos.borrow || 0);
    }
    var credit = Math.max(0, raw);
    if (raw < 0) S.feePool += raw; /* gap shortfall absorbed by the pool */
    S.feePool += fee2;
    var realised = credit - pos.margin;
    acc.realised += realised;
    pushHistory(acctName, { tk: pos.tk, side: kind, qty: pos.qty, price: exitPx, fee: fee2, kind: kind, lev: pos.lev, borrow: pos.borrow || 0, amount: credit });
    if (t) pushTape(t, price(t), pos.qty, pos.dir === "long" ? "sell" : "buy", true);
    return { credit: credit, fee: fee2, realised: realised };
  }
  function closeExpert(acctName, id) {
    var acc = S[acctName];
    if (!acc || !acc.expert) return { ok: false, reason: "bad" };
    for (var i = 0; i < acc.expert.length; i++) {
      if (acc.expert[i].id !== id) continue;
      var pos = acc.expert[i], t = ticker(pos.tk);
      if (t) {
        if (!sessionOpen(t.cls || "stock", S.tick)) return { ok: false, reason: "closed" };
        if (S.tick < (t.haltUntil || 0)) return { ok: false, reason: "halt" };
      }
      var res = settleExpertExit(acctName, pos, pos.dir === "long" ? "levclose" : "shortclose");
      acc.expert.splice(i, 1);
      acc.trades++;
      if (acctName === "practice") acc.cash += res.credit;
      return { ok: true, credit: res.credit, realised: res.realised, fee: res.fee, borrow: pos.borrow || 0, tk: pos.tk, dir: pos.dir };
    }
    return { ok: false, reason: "bad" };
  }
  function checkExpert(offline) {
    ["acct", "practice"].forEach(function (an) {
      var acc = S[an];
      if (!acc || !acc.expert || !acc.expert.length) return;
      for (var i = acc.expert.length - 1; i >= 0; i--) {
        var pos = acc.expert[i], t = ticker(pos.tk);
        if (!t) {
          var flat = settleExpertExit(an, pos, "liquidation");
          acc.expert.splice(i, 1);
          creditPending(an, flat.credit, "liquidation", pos.tk);
          continue;
        }
        var p = price(t);
        if (pos.dir === "short" && !offline) pos.borrow = (pos.borrow || 0) + pos.qty * p * BORROW_RATE;
        if (expertEquity(pos, p) <= MAINT_FRAC * pos.margin) {
          /* While the class session is closed the exit waits for the
             open (the gap is then settled first thing). A halt or the
             day-freeze does NOT defer liquidation: the price is frozen
             in both, so settling at the frozen price is well-defined —
             deferring would let a position sit past its line. */
          if (!sessionOpen(t.cls || "stock", S.tick)) continue;
          var res = settleExpertExit(an, pos, "liquidation");
          acc.expert.splice(i, 1);
          creditPending(an, res.credit, "liquidation", pos.tk);
          if (!offline) pushNews("liquidation", pos.tk, { dir: pos.dir === "long" ? 1 : -1, lev: pos.lev });
        }
      }
    });
  }
  function expertView(acctName) {
    var acc = S[acctName];
    if (!acc || !acc.expert) return [];
    return acc.expert.map(function (pos) {
      var t = ticker(pos.tk), p = t ? price(t) : pos.entry;
      return { id: pos.id, tk: pos.tk, dir: pos.dir, lev: pos.lev, qty: pos.qty, entry: pos.entry, notional: pos.notional, margin: pos.margin, borrow: pos.borrow || 0, openTick: pos.openTick, price: p, value: pos.qty * p, pl: expertPL(pos, p), equity: expertEquity(pos, p), liqPrice: expertLiqPrice(pos) };
    });
  }

  /* ---------- offline settle (design 5.6): commit-before-reveal ---------- */
  function offlineSettle(nowTs) {
    var elapsed = nowTs - S.lastTs;
    /* BN-301: on a wall-clock rollback the anchor is NOT moved
       back. The old code re-based lastTs to the earlier time, so
       when the clock was restored the same span accrued a second
       time. Now the rolled-back span simply accrues nothing (no
       penalty — prices, holdings and balances are untouched) and
       accrual resumes once the clock catches back up. The forward
       bound is unchanged: OFFLINE_MAX_TICKS (5760 ticks = 8 h, the
       BN-301 common offline cap) and the remainder stays frozen. */
    if (elapsed < 0) { return { ticks: 0, clampedBack: true }; }
    var ticks = Math.min(Math.floor(elapsed / (TICK_SECONDS * 1000)), OFFLINE_MAX_TICKS);
    if (ticks <= 0) { S.lastTs = nowTs; return { ticks: 0 }; }
    var startPrices = {};
    allTickers().forEach(function (t) { startPrices[t.tk] = price(t); });
    for (var i = 0; i < ticks; i++) tickOnce(S.lastTs + (i + 1) * TICK_SECONDS * 1000, true);
    /* per-ticker offline clamp +/-25%: rescale the pool to the bound */
    allTickers().forEach(function (t) {
      var p0 = startPrices[t.tk], p1 = price(t);
      var mv = p1 / p0 - 1;
      if (Math.abs(mv) > OFFLINE_CLAMP) {
        var target = p0 * (1 + OFFLINE_CLAMP * Math.sign(mv));
        t.C = target * t.S;
      }
    });
    /* The unprocessed remainder beyond the cap is frozen time: it is
       skipped, never re-processed on a later open (design 5.6). */
    S.lastTs = nowTs;
    return { ticks: ticks };
  }

  /* ---------- snapshots (for the net-worth graph) ---------- */
  function snapshotPlayerWorth(mainBalance) {
    var dk = S.lastDay;
    var w = mainBalance + brokerageTotal();
    for (var i = 0; i < S.rivalHist.length; i++) {
      if (S.rivalHist[i].day === dk) { S.rivalHist[i].player = Math.round(w); return; }
    }
    /* attach player worth to the most recent snapshot if it is today's rollover */
    if (S.rivalHist.length) S.rivalHist[S.rivalHist.length - 1].player = Math.round(w);
  }

  /* ---------- serialisation ---------- */
  function serialize() {
    function packCandles(cs) {
      return (cs || []).map(function (c) {
        return [Math.round(c.o * 10000) / 10000, Math.round(c.h * 10000) / 10000, Math.round(c.l * 10000) / 10000, Math.round(c.c * 10000) / 10000, Math.round(c.v), c.t || 0];
      });
    }
    function packT(t) {
      return { S: t.S, C: t.C, F: t.F, regime: t.regime, regimeLeft: t.regimeLeft, nextRegime: t.nextRegime,
        eventDir: t.eventDir, dayOpen: t.dayOpen, dayFrozen: t.dayFrozen, candles: packCandles(t.candles),
        lastEarningsDay: t.lastEarningsDay, earningsWarnedDay: t.earningsWarnedDay,
        haltUntil: t.haltUntil || 0, lastDivCycle: t.lastDivCycle != null ? t.lastDivCycle : -1,
        cycle: t.cycle, startDay: t.startDay, endDay: t.endDay };
    }
    var tickers = {};
    S.order.forEach(function (tk) { tickers[tk] = packT(S.tickers[tk]); });
    return JSON.stringify({
      v: 1, tick: S.tick, lastTs: S.lastTs, lastDay: S.lastDay, feePool: S.feePool,
      crashDay: S.crashDay, crashRolledDay: S.crashRolledDay,
      tickers: tickers, ipo: S.ipo ? packT(S.ipo) : null, ipoTk: S.ipo ? S.ipo.tk : null,
      rival: S.rival, rivalHist: S.rivalHist, news: S.news.slice(-40),
      acct: S.acct, practice: S.practice, stats: S.stats,
      mood: S.mood, orders: S.orders, orderSeq: S.orderSeq, history: S.history.slice(-120), pending: S.pending, m207: S.m207,
      advLev: !!S.advLev, advShort: !!S.advShort, expertSeq: S.expertSeq || 0
    });
  }
  function deserialize(json, nowTs) {
    var d = JSON.parse(json);
    var st = createState(nowTs);
    st.tick = d.tick | 0; st.lastTs = d.lastTs || nowTs; st.lastDay = d.lastDay;
    st.feePool = d.feePool || 0; st.crashDay = d.crashDay; st.crashRolledDay = d.crashRolledDay;
    st.rival = d.rival; st.rivalHist = d.rivalHist || []; st.news = d.news || [];
    st.acct = d.acct; st.practice = d.practice; st.stats = d.stats || st.stats;
    st.mood = d.mood || st.mood; st.orders = d.orders || []; st.orderSeq = d.orderSeq || 0;
    st.history = d.history || []; st.pending = d.pending || []; st.m207 = !!d.m207; st.tape = [];
    st.advLev = !!d.advLev; st.advShort = !!d.advShort; st.expertSeq = d.expertSeq || 0;
    if (!Array.isArray(st.acct.expert)) st.acct.expert = [];
    if (!Array.isArray(st.practice.expert)) st.practice.expert = [];
    function unpackCandles(cs) {
      return (cs || []).map(function (c) {
        return Array.isArray(c) ? { o: c[0], h: c[1], l: c[2], c: c[3], v: c[4], t: c[5] || 0 } : c;
      });
    }
    ALL_DEFS.forEach(function (defn) {
      var p = d.tickers && d.tickers[defn.tk]; if (!p) return;
      var t = st.tickers[defn.tk];
      Object.keys(p).forEach(function (k) { if (k !== "candles") t[k] = p[k]; });
      t.candles = unpackCandles(p.candles); t.cur = null; t.signal = null;
    });
    if (d.ipo && d.ipoTk) {
      var idef = null;
      IPO_POOL.forEach(function (x) { if (x.tk === d.ipoTk) idef = x; });
      if (idef) {
        st.ipo = { tk: idef.tk, name: idef.name, biz: idef.biz, S: d.ipo.S, C: d.ipo.C, F: d.ipo.F,
          regime: d.ipo.regime, regimeLeft: d.ipo.regimeLeft, nextRegime: d.ipo.nextRegime, eventDir: d.ipo.eventDir,
          dayOpen: d.ipo.dayOpen, dayFrozen: d.ipo.dayFrozen, candles: unpackCandles(d.ipo.candles), cur: null, signal: null,
          lastEarningsDay: -1, earningsWarnedDay: -1, cycle: d.ipo.cycle, startDay: d.ipo.startDay, endDay: d.ipo.endDay,
          ipo: true, sig: 0.60, kap: 0.0010, type: "event" };
      }
    }
    S = st;
    return S;
  }

  return {
    ROSTER: ROSTER, EXTRA_DEFS: EXTRA_DEFS, ALL_DEFS: ALL_DEFS, IPO_POOL: IPO_POOL,
    TYPE_BETA: TYPE_BETA,
    FEE_RATE: FEE_RATE, POOL_MULT: POOL_MULT, CLASS_PARAMS: CLASS_PARAMS, CAL_EVENTS: CAL_EVENTS,
    TICK_SECONDS: TICK_SECONDS, OFFLINE_MAX_TICKS: OFFLINE_MAX_TICKS, CANDLE_TICKS: CANDLE_TICKS,
    create: function (nowTs) { S = createState(nowTs); return S; },
    state: function () { return S; },
    price: price, ticker: ticker, allTickers: allTickers, def: def,
    clsOf: clsOf, feeOf: feeOf, spreadOf: spreadOf,
    sessionOpen: sessionOpen, sessionLeft: sessionLeft,
    stockIndex: stockIndex, calNext: calNext,
    tick: tickOnce,
    buy: buy, sell: sell,
    placeOrder: placeOrder, cancelOrder: cancelOrder,
    openExpert: openExpert, closeExpert: closeExpert, expertView: expertView, expertQuote: expertQuote,
    MAINT_FRAC: MAINT_FRAC, BORROW_RATE: BORROW_RATE, LEVELS: LEVELS,
    applySwapFunding: applySwapFunding, debugDividend: debugDividend,
    brokerageTotal: brokerageTotal, holdingsValue: holdingsValue, tickerHoldingValue: tickerHoldingValue,
    rivalWorth: rivalWorth, snapshotPlayerWorth: snapshotPlayerWorth,
    offlineSettle: offlineSettle,
    setLastTs: function (ts) { if (S && ts > S.lastTs) S.lastTs = ts; },
    setPriceMult: function (tk, m) { var t = ticker(tk); if (t) t.C *= m; },
    serialize: serialize, deserialize: deserialize,
    maxBuyCoins: maxBuyCoins, maxSellShares: maxSellShares
  };
}

/* ---------- core public face ---------- */
var probeEngine = null;
function constants() {
  if (!probeEngine) probeEngine = createStocksEngine({ seed: 1 });
  return { ROSTER: probeEngine.ROSTER, EXTRA_DEFS: probeEngine.EXTRA_DEFS, ALL_DEFS: probeEngine.ALL_DEFS,
    IPO_POOL: probeEngine.IPO_POOL, CLASS_PARAMS: probeEngine.CLASS_PARAMS, TYPE_BETA: probeEngine.TYPE_BETA,
    CAL_EVENTS: probeEngine.CAL_EVENTS, TICK_SECONDS: probeEngine.TICK_SECONDS, CANDLE_TICKS: probeEngine.CANDLE_TICKS,
    MAX_CANDLES: 260, IMPACT: 0.05, OFFLINE_MAX_TICKS: probeEngine.OFFLINE_MAX_TICKS, PRACTICE_START: 10000,
    FEE_RATE: probeEngine.FEE_RATE, MAINT_FRAC: probeEngine.MAINT_FRAC, BORROW_RATE: probeEngine.BORROW_RATE, LEVELS: probeEngine.LEVELS };
}
function definitionsValid() {
  var C = constants();
  if (C.ROSTER.length !== 12 || C.EXTRA_DEFS.length !== 18 || C.IPO_POOL.length !== 8 || C.ALL_DEFS.length !== 30) return false;
  var cp = C.CLASS_PARAMS;
  if (cp.stock.fee !== 0.010 || cp.stock.spreadBps !== 20 || cp.fx.fee !== 0.003 || cp.crypto.fee !== 0.008 || cp.cmdty.fee !== 0.006 || cp.index.fee !== 0.005) return false;
  if (C.TICK_SECONDS !== 5 || C.CANDLE_TICKS !== 12 || C.OFFLINE_MAX_TICKS !== 5760 || C.MAINT_FRAC !== 0.25 || C.BORROW_RATE !== 0.0001) return false;
  if (JSON.stringify(C.LEVELS) !== "[2,3,5,10]") return false;
  var k = C.ROSTER[0];
  return k.tk === "KRTY" && k.p0 === 240 && k.sig === 0.30 && k.kap === 0.0020 && k.type === "growth" && k.div === 0.3;
}
var T0 = 1767225600000;
function runVector() {
  var eng = createStocksEngine({ seed: 410 });
  eng.create(T0);
  var grab = function () { return ["KRTY", "MJNG", "BREW", "PCBF"].map(function (tk) { return Math.round(eng.price(eng.ticker(tk)) * 10000) / 10000; }); };
  var init = grab();
  var p12 = null;
  for (var i = 1; i <= 120; i++) { eng.tick(T0 + i * 5000); if (i === 12) p12 = grab(); }
  var p120 = grab();
  var buy = eng.buy("practice", "KRTY", 1000, 0);
  var cashAfterBuy = eng.state().practice.cash;
  var qty = eng.state().practice.holdings.KRTY.qty;
  var sell = eng.sell("practice", "KRTY", qty / 2);
  return { init: init, p12: p12, p120: p120, index120: Math.round(eng.stockIndex() * 10) / 10, tick: eng.state().tick,
    buy: { shares: Math.round(buy.shares * 10000) / 10000, fee: buy.fee, execPrice: Math.round(buy.execPrice * 100) / 100, clamped: buy.clamped, cash: cashAfterBuy },
    sell: { gross: Math.round(sell.gross * 100) / 100, fee: Math.round(sell.fee * 100) / 100, net: Math.round(sell.net * 100) / 100, realised: Math.round(sell.realised * 100) / 100 },
    serializeBytes: eng.serialize().length };
}
function fixedVector() { return runVector(); }
function maxDrawdownOf(series) {
  if (!Array.isArray(series) || !series.length) return 0;
  var peak = series[0], mdd = 0;
  series.forEach(function (v) { if (v > peak) peak = v; if (peak > 0) mdd = Math.max(mdd, (peak - v) / peak); });
  return mdd;
}
function selfTest() {
  var checks = [];
  function ck(name, cond) { checks.push({ name: name, pass: !!cond }); }
  ck("definitionsValid (roster 12 + extra 18 + ipo 8, class params, caps)", definitionsValid());
  var V = runVector();
  ck("fixed vector: initial prices are p0", JSON.stringify(V.init) === "[240,85,460,620]");
  ck("fixed vector: 12-tick prices (seed 410)", JSON.stringify(V.p12) === "[266.7057,93.157,459.3074,616.9933]");
  ck("fixed vector: 120-tick prices + index + tick", JSON.stringify(V.p120) === "[288.9541,93.3304,477.7077,628.2989]" && V.index120 === 1030.2 && V.tick === 120);
  ck("fixed vector: practice buy example", V.buy.shares === 3.4572 && V.buy.fee === 10 && V.buy.execPrice === 289.25 && V.buy.clamped === false && V.buy.cash === 8990);
  ck("fixed vector: half sell example", V.sell.gross === 499.01 && V.sell.fee === 4.99 && V.sell.net === 494.02 && V.sell.realised === -5.98);
  ck("fixed vector: serialize size at the vector point", V.serializeBytes === 25177);
  var a = createStocksEngine({ seed: 410 }); a.create(T0);
  var b = createStocksEngine({ seed: 410 }); b.create(T0);
  for (var i = 1; i <= 30; i++) { a.tick(T0 + i * 5000); b.tick(T0 + i * 5000); }
  ck("determinism: same seed + same inputs -> identical serialize", a.serialize() === b.serialize());
  var e2 = createStocksEngine({ seed: 7 }); e2.create(T0);
  var t = e2.ticker("KRTY"); var k0 = t.S * t.C;
  e2.buy("practice", "KRTY", 1000, 0);
  ck("AMM conservation: S x C invariant across a player buy (fee to feePool only)", Math.abs(t.S * t.C - k0) < 1e-6 && e2.state().feePool > 0);
  var e3 = createStocksEngine({ seed: 7 }); e3.create(T0);
  var before = e3.state().tick;
  var off = e3.offlineSettle(T0 + 100 * 3600 * 1000);
  ck("offline cap: hours of elapsed time process at most 5760 ticks", off.ticks <= 5760 && e3.state().tick - before <= 5760);
  var e4 = createStocksEngine({ seed: 9 }); e4.create(T0);
  var snap = e4.serialize(); var e5 = createStocksEngine({ seed: 99 }); e5.deserialize(snap, T0);
  ck("save round trip: serialize -> deserialize keeps tick and prices", e5.state().tick === e4.state().tick && Math.abs(e5.price(e5.ticker("KRTY")) - e4.price(e4.ticker("KRTY"))) < 1e-9);
  ck("maxDrawdownOf: monotone series 0, halving series 0.5", maxDrawdownOf([100, 110, 120]) === 0 && Math.abs(maxDrawdownOf([100, 50, 80]) - 0.5) < 1e-12);
  var passed = checks.filter(function (c) { return c.pass; }).length;
  return { ok: passed === checks.length, passed: passed, total: checks.length, checks: checks };
}
global.StocksCoreV2 = { marker: "bn586-core-1", createStocksEngine: createStocksEngine, createEngine: createStocksEngine,
  constants: constants, definitionsValid: definitionsValid, fixedVector: fixedVector, maxDrawdownOf: maxDrawdownOf, selfTest: selfTest };
})(typeof window !== "undefined" ? window : this);
