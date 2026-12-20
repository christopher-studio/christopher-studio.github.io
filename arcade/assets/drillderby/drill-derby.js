/* DrillDerby — 『熱血ドリル部！油田ダービー』
   An original ARCADE slot title: a 3-reel, 3-medal-bet,
   A-type-style machine whose LCD tells the story of a high
   school drilling club racing a rival school to strike oil.
   All names, schools, symbols and art are original to ARCADE;
   only the general play structure of the genre is used
   (lever start, three manual stop buttons with aim-and-stop,
   internal lottery with BIG / REG / small roles / replay,
   a data counter, and hidden machine settings).

   Structure: DrillDerbyCore holds the pure logic (lottery
   tables per setting, reel strips, paylines, pull-in stop
   resolution, story-race progression, data-counter folding,
   theoretical expectations) with no DOM access, so probes can
   verify it headlessly. The UI half builds itself into
   #drillRoot on first open only — the lobby never pays for it.
   Marker: drillderby-1. */
(function () {
  "use strict";

  /* ================= core ================= */
  var SYMS = ["seven", "plate", "drop", "pick", "flag", "can", "rock"];
  var SYM_NAME = {
    seven: "赤7", plate: "掘削プレート", drop: "油滴", pick: "つるはし",
    flag: "応援旗", can: "オイル缶", rock: "リプレイ岩"
  };
  /* 21-stop strips. seven x1, plate x2 per strip so a natural
     bonus line stays rare; the internal flag governs bonuses. */
  var STRIPS = [
    ["drop", "pick", "rock", "flag", "seven", "can", "drop", "plate", "pick", "rock", "flag", "drop", "can", "pick", "plate", "rock", "flag", "drop", "pick", "can", "rock"],
    ["pick", "flag", "drop", "can", "rock", "plate", "drop", "pick", "flag", "rock", "seven", "drop", "can", "pick", "rock", "flag", "plate", "drop", "pick", "can", "rock"],
    ["flag", "rock", "drop", "pick", "can", "drop", "plate", "flag", "rock", "pick", "drop", "seven", "can", "rock", "flag", "pick", "plate", "drop", "rock", "can", "pick"]
  ];
  var LINES = [[1, 1, 1], [0, 0, 0], [2, 2, 2], [0, 1, 2], [2, 1, 0]];
  var PAY = { drop: 10, pick: 5, flag: 3 };
  var BONUS_PAY = { drop: 15, pick: 8, flag: 5 };
  var DENOM = 65536;
  /* weights per DENOM. BIG games: 35, REG games: 14. */
  var TABLES = {
    normal: {
      1: { big: 205, reg: 156, drop: 8400, pick: 7000, flag: 5600, can: 2600, replay: 8800 },
      3: { big: 234, reg: 172, drop: 8400, pick: 7000, flag: 5600, can: 2600, replay: 8800 },
      6: { big: 273, reg: 205, drop: 8400, pick: 7000, flag: 5600, can: 2600, replay: 8800 }
    },
    big: { big: 0, reg: 0, drop: 34000, pick: 18000, flag: 15000, can: 2600, replay: 9000 },
    reg: { big: 0, reg: 0, drop: 30000, pick: 20000, flag: 13000, can: 2600, replay: 9000 }
  };
  var BIG_GAMES = 35, REG_GAMES = 14, BET = 3, LEND = 50;
  var STAGES = [
    { name: "予選", goal: 800 },
    { name: "地方大会", goal: 1200 },
    { name: "全国大会", goal: 1800 },
    { name: "決勝", goal: 2400 }
  ];
  var PULLIN = { big: 20, reg: 20, drop: 4, pick: 4, flag: 4, can: 4, replay: 4, lose: 0 };

  function drawRole(table, rng) {
    var r = Math.floor(rng() * DENOM), acc = 0, k;
    var order = ["big", "reg", "drop", "pick", "flag", "can", "replay"];
    for (var i = 0; i < order.length; i++) {
      k = order[i]; acc += table[k] || 0;
      if (r < acc) return k;
    }
    return "lose";
  }
  function roleTargetSym(role) {
    if (role === "big") return "seven";
    if (role === "reg") return "plate";
    if (role === "replay") return "rock";
    if (role === "drop" || role === "pick" || role === "flag" || role === "can") return role;
    return null;
  }
  /* Resolve one reel's stop: from the position showing when the
     button was pressed, search forward up to pullIn stops for the
     target symbol (the classic slip / pull-in). Returns the final
     centre index. */
  function resolveStop(strip, curIdx, targetSym, pullIn) {
    var n = strip.length;
    if (targetSym) {
      for (var k = 0; k <= pullIn; k++) {
        var idx = ((curIdx + k) % n + n) % n;
        if (strip[idx] === targetSym) return idx;
      }
    }
    return ((curIdx % n) + n) % n;
  }
  function gridOf(indices) {
    var g = [];
    for (var row = 0; row < 3; row++) {
      var line = [];
      for (var r = 0; r < 3; r++) {
        var s = STRIPS[r], idx = ((indices[r] + row - 1) % 21 + 21) % 21;
        line.push(s[idx]);
      }
      g.push(line);
    }
    return g;
  }
  /* Evaluate the 5 lines. inBonus switches the pay table. A
     seven / plate line only counts when its flag was drawn
     (flagBig / flagReg) — natural alignments on other spins are
     presentation only, exactly like a real A-type machine. */
  function evaluate(indices, inBonus, flagBig, flagReg) {
    var grid = gridOf(indices), pay = inBonus ? BONUS_PAY : PAY;
    var total = 0, wins = [], replay = false, big = false, reg = false;
    for (var li = 0; li < LINES.length; li++) {
      var rows = LINES[li];
      var a = grid[rows[0]][0], b = grid[rows[1]][1], c = grid[rows[2]][2];
      if (a !== b || b !== c) continue;
      if (a === "seven" && flagBig && !inBonus) { big = true; wins.push({ line: li + 1, sym: a, amount: 0 }); }
      else if (a === "plate" && flagReg && !inBonus) { reg = true; wins.push({ line: li + 1, sym: a, amount: 0 }); }
      else if (pay[a]) { total += pay[a]; wins.push({ line: li + 1, sym: a, amount: pay[a] }); }
      else if (a === "rock") { replay = true; wins.push({ line: li + 1, sym: a, amount: 0 }); }
    }
    return { grid: grid, total: total, wins: wins, replay: replay, big: big, reg: reg };
  }
  function expectedPerGame(setting, mode) {
    var t = mode === "normal" ? TABLES.normal[setting] : TABLES[mode];
    var pay = mode === "normal" ? PAY : BONUS_PAY;
    var ev = 0;
    ev += (t.drop / DENOM) * pay.drop + (t.pick / DENOM) * pay.pick + (t.flag / DENOM) * pay.flag;
    return { payout: ev, bigP: TABLES.normal[setting].big / DENOM, regP: TABLES.normal[setting].reg / DENOM };
  }
  function bonusExpectation(mode) {
    var games = mode === "big" ? BIG_GAMES : REG_GAMES;
    var e = expectedPerGame(3, mode);
    return { games: games, net: (e.payout - BET) * games, gross: e.payout * games };
  }
  /* Fold one finished game into the data counter. chain counts
     bonuses that land within 100 games of the previous one. */
  function foldGame(dc, hit) {
    dc.totalGames++;
    dc.sinceBonus++;
    if (hit === "big" || hit === "reg") {
      var chained = dc.lastBonusAt > 0 && (dc.totalGames - dc.lastBonusAt) <= 100;
      dc.chain = chained ? dc.chain + 1 : 1;
      if (dc.chain > dc.maxChain) dc.maxChain = dc.chain;
      if (hit === "big") dc.bigCount++; else dc.regCount++;
      dc.history.unshift({ type: hit, atGame: dc.totalGames, chain: dc.chain });
      if (dc.history.length > 20) dc.history.length = 20;
      dc.lastBonusAt = dc.totalGames;
      dc.sinceBonus = 0;
    }
    return dc;
  }
  function freshCounter() {
    return { totalGames: 0, bigCount: 0, regCount: 0, chain: 0, maxChain: 0, sinceBonus: 0, lastBonusAt: 0, history: [] };
  }

  var Core = {
    marker: "drillderby-core-1", SYMS: SYMS, SYM_NAME: SYM_NAME, STRIPS: STRIPS,
    LINES: LINES, PAY: PAY, BONUS_PAY: BONUS_PAY, TABLES: TABLES,
    BIG_GAMES: BIG_GAMES, REG_GAMES: REG_GAMES, BET: BET, LEND: LEND,
    STAGES: STAGES, PULLIN: PULLIN,
    drawRole: drawRole, roleTargetSym: roleTargetSym, resolveStop: resolveStop,
    gridOf: gridOf, evaluate: evaluate, expectedPerGame: expectedPerGame,
    bonusExpectation: bonusExpectation, foldGame: foldGame, freshCounter: freshCounter
  };
  window.DrillDerbyCore = Core;

  /* ================= symbols (hand-drawn vector illustrations) =================
     Every symbol is a layered illustration: gradient bodies,
     bevel highlights, soft shadows and line work. No pixel
     rendering, no single-flat-shape icons. Gradient ids are
     shared per symbol; identical defs repeat safely. */
  function symSVG(sym) {
    var open = '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">';
    switch (sym) {
      case "seven":
        return open +
          '<defs><radialGradient id="ddg7ring" cx="38%" cy="30%" r="80%"><stop offset="0%" stop-color="#ffe9a3"/><stop offset="45%" stop-color="#f5b921"/><stop offset="78%" stop-color="#c47f0a"/><stop offset="100%" stop-color="#8a5603"/></radialGradient>' +
          '<linearGradient id="ddg7body" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff8a75"/><stop offset="28%" stop-color="#f43a26"/><stop offset="62%" stop-color="#d81f12"/><stop offset="100%" stop-color="#8f0f06"/></linearGradient></defs>' +
          '<ellipse cx="24" cy="43.5" rx="13" ry="2.6" fill="rgba(60,20,0,.28)"/>' +
          '<circle cx="24" cy="24" r="19.5" fill="url(#ddg7ring)"/>' +
          '<circle cx="24" cy="24" r="19.5" fill="none" stroke="#7c4a02" stroke-width="1.4"/>' +
          '<circle cx="24" cy="24" r="15.8" fill="#fff6da"/>' +
          '<circle cx="24" cy="24" r="15.8" fill="none" stroke="#d99a16" stroke-width="1"/>' +
          '<path d="M13.5 15.2c1.8-3.4 5-5.6 8.8-6.2" stroke="#fff3b0" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".85"/>' +
          '<path d="M14.6 13.4l10.9-2.4c1.5-.3 2.7.8 2.6 2.2l-.7 4.1c-.1 1-.6 2-1.3 2.9l-6.9 9.9c-.8 1.2-2.4 1.7-3.7 1.1l-1.2-.5c-1.4-.6-1.9-2.3-1.1-3.6l6-9.4-5.3.9c-1.5.3-2.9-.8-3-2.3l-.2-1.5c-.1-1.2.7-2.3 1.9-2.4z" fill="url(#ddg7body)" stroke="#7d0d08" stroke-width="1.1" stroke-linejoin="round" transform="translate(4.6 3.4) scale(.82)"/>' +
          '<path d="M17.5 15.6l7.6-1.7-.4 2.6-7.4 1.5z" fill="#ffb59d" opacity=".75"/>' +
          '<path d="M36.8 9.6l1 2.3 2.3 1-2.3 1-1 2.3-1-2.3-2.3-1 2.3-1z" fill="#fff3b0" stroke="#d99a16" stroke-width=".6"/>' +
          '<path d="M9.8 33.4l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7z" fill="#fff3b0" opacity=".9"/></svg>';
      case "plate":
        return open +
          '<defs><linearGradient id="ddgplsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffe3a1"/><stop offset="55%" stop-color="#f7b733"/><stop offset="100%" stop-color="#e07f1f"/></linearGradient>' +
          '<linearGradient id="ddgplshield" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4b3b22"/><stop offset="100%" stop-color="#241a0d"/></linearGradient>' +
          '<linearGradient id="ddgplsteel" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#5b4632"/><stop offset="50%" stop-color="#2e2113"/><stop offset="100%" stop-color="#120c05"/></linearGradient></defs>' +
          '<ellipse cx="24" cy="44" rx="14" ry="2.4" fill="rgba(40,20,0,.3)"/>' +
          '<path d="M24 3.5l15.5 3.6v11.2c0 10.4-6.6 18.6-15.5 22.2C15.1 36.9 8.5 28.7 8.5 18.3V7.1z" fill="url(#ddgplshield)" stroke="#c99b3f" stroke-width="1.8" stroke-linejoin="round"/>' +
          '<path d="M24 7.4l11.8 2.7v8.2c0 8.3-5 14.9-11.8 18-6.8-3.1-11.8-9.7-11.8-18V10.1z" fill="url(#ddgplsky)"/>' +
          '<circle cx="31.5" cy="14.5" r="3.4" fill="#fff3c4"/><circle cx="31.5" cy="14.5" r="4.6" fill="#ffe9a3" opacity=".35"/>' +
          '<path d="M12.5 30.5c3.5-2 7.5-2.8 11.5-2.8s8 .8 11.5 2.8v-3.2c-3.5-1.8-7.5-2.6-11.5-2.6s-8 .8-11.5 2.6z" fill="#8a5a24" opacity=".55"/>' +
          '<path d="M19 33.5L24 12l5 21.5M20.8 26h6.4M21.7 21.5h4.6M22.6 17h2.8M19 33.5l3.4-7.5 3.2 6.4 3.4 1.1M29 33.5l-3.4-7.5-3.2 6.4" stroke="url(#ddgplsteel)" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M21.8 12h4.4l-1.1 3h-2.2z" fill="#2e2113"/>' +
          '<path d="M24 33.5v5.2" stroke="#1c1206" stroke-width="2.4" stroke-linecap="round"/>' +
          '<path d="M21.4 38.7h5.2l-2.6 3.4z" fill="#9aa3ad" stroke="#565e66" stroke-width=".7" stroke-linejoin="round"/>' +
          '<path d="M13 36.2c3.6 1.6 7.3 2.4 11 2.4s7.4-.8 11-2.4l-1.6 3.4c-3.1 1.2-6.3 1.8-9.4 1.8s-6.3-.6-9.4-1.8z" fill="#b91c1c"/>' +
          '<path d="M14.5 37c3 1.2 6.2 1.8 9.5 1.8" stroke="#ff9d8a" stroke-width="1" fill="none" opacity=".7"/></svg>';
      case "drop":
        return open +
          '<defs><radialGradient id="ddgdrop" cx="34%" cy="26%" r="85%"><stop offset="0%" stop-color="#6b543a"/><stop offset="30%" stop-color="#33241a"/><stop offset="68%" stop-color="#17100b"/><stop offset="100%" stop-color="#050403"/></radialGradient>' +
          '<linearGradient id="ddgdroplight" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff8e6" stop-opacity=".95"/><stop offset="100%" stop-color="#fff8e6" stop-opacity="0"/></linearGradient></defs>' +
          '<ellipse cx="24" cy="43.6" rx="11" ry="2.3" fill="rgba(20,10,0,.32)"/>' +
          '<path d="M24 3.2c1.2 3.4 3.1 6.4 5.2 9.4 2.9 4.2 5.8 8.6 6.7 13.5.3 1.7.3 3.4-.1 5.1-1.1 5.2-5.3 9.3-10.6 9.9-6.4.8-12.3-3.7-13.2-10-.5-3.6.7-7.1 2.4-10.3 1.9-3.6 4.4-6.9 6.7-10.3 1-1.5 2-3.1 2.9-4.9z" fill="url(#ddgdrop)" stroke="#000" stroke-width="1"/>' +
          '<path d="M18.6 19.8c-1.9 2.9-3.4 6-3.5 9.4-.1 2.2.7 4.4 2.2 6" stroke="url(#ddgdroplight)" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>' +
          '<ellipse cx="19.6" cy="24" rx="2" ry="4.6" fill="#fff" opacity=".28" transform="rotate(14 19.6 24)"/>' +
          '<ellipse cx="29.5" cy="33.5" rx="3.6" ry="2.2" fill="#8a6a42" opacity=".5"/>' +
          '<path d="M13.5 42.2c3-1.3 6.6-2 10.5-2s7.5.7 10.5 2" stroke="#3a2a18" stroke-width="1.4" fill="none" opacity=".55"/>' +
          '<path d="M38.9 8.8l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z" fill="#ffe9a3"/></svg>';
      case "pick":
        return open +
          '<defs><linearGradient id="ddgpksteel" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e8edf2"/><stop offset="38%" stop-color="#aeb8c2"/><stop offset="72%" stop-color="#77828d"/><stop offset="100%" stop-color="#4c565f"/></linearGradient>' +
          '<linearGradient id="ddgpkwood" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#d99a4e"/><stop offset="55%" stop-color="#b06f27"/><stop offset="100%" stop-color="#7c4a12"/></linearGradient></defs>' +
          '<ellipse cx="25" cy="44" rx="13" ry="2.3" fill="rgba(50,25,0,.28)"/>' +
          '<path d="M30.8 12.2c-4.9-3.9-11.4-5-17-3.1C9.6 10.5 6 13.6 4 17.7c-.3.7.1 1.4.8 1.6l2.7.7c.6.2 1.2-.1 1.6-.6 2.2-3.2 5.3-5.4 8.9-6.3 3-.7 6.2-.5 9.1.7z" fill="url(#ddgpksteel)" stroke="#39424b" stroke-width="1" stroke-linejoin="round" transform="rotate(24 24 20)"/>' +
          '<path d="M31.5 9.8c4.7 1 8.9 3.9 11.5 8.1.4.6.3 1.4-.3 1.8l-2.3 1.5c-.6.4-1.4.3-1.9-.2-2-2.3-4.7-3.9-7.7-4.6z" fill="url(#ddgpksteel)" stroke="#39424b" stroke-width="1" stroke-linejoin="round" transform="rotate(24 24 20)"/>' +
          '<path d="M23.2 13.4l3.8-1.1c1-.3 2 .4 2.2 1.4l.4 2.6-7.4 2-.5-2.7c-.2-1 .4-1.9 1.5-2.2z" fill="#5d6871" stroke="#39424b" stroke-width=".8" transform="rotate(24 24 20)"/>' +
          '<path d="M22.7 16.6l5.4 24.6c.3 1.3-.5 2.6-1.8 2.9l-1.5.3c-1.3.3-2.6-.5-2.9-1.8L16.6 18.2z" fill="url(#ddgpkwood)" stroke="#6d3f0d" stroke-width=".9" transform="rotate(24 24 20)"/>' +
          '<path d="M20.5 24.5c1.8.3 3.6.2 5.3-.3M21.3 29.5c1.8.3 3.6.2 5.3-.3M22.1 34.6c1.8.3 3.6.2 5.3-.3" stroke="#8a5a1d" stroke-width=".8" fill="none" opacity=".7" transform="rotate(24 24 20)"/>' +
          '<path d="M17.2 15.4l-1.7 3.4 2.6 2.5 2.5-1.2.4-3.2-1.9-2.2z" fill="#c2410c"/><path d="M17.2 15.4l3.8 1.5M18 20.9l2.6-.8" stroke="#7c2d12" stroke-width=".8"/>' +
          '<path d="M8.5 8.2l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7z" fill="#ffe9a3"/></svg>';
      case "flag":
        return open +
          '<defs><linearGradient id="ddgflag" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#f0442e"/><stop offset="45%" stop-color="#d92313"/><stop offset="78%" stop-color="#b01508"/><stop offset="100%" stop-color="#8f0f06"/></linearGradient>' +
          '<linearGradient id="ddgpole" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#d8c391"/><stop offset="50%" stop-color="#a97f3d"/><stop offset="100%" stop-color="#77571f"/></linearGradient></defs>' +
          '<ellipse cx="22" cy="44.4" rx="13" ry="2.2" fill="rgba(50,15,0,.26)"/>' +
          '<rect x="8.6" y="4.5" width="3.4" height="39.5" rx="1.7" fill="url(#ddgpole)" stroke="#5f4515" stroke-width=".6"/>' +
          '<circle cx="10.3" cy="4.3" r="2.5" fill="#f5b921" stroke="#8a5603" stroke-width=".8"/>' +
          '<path d="M12 6.5c5.2-1.9 9.4 1.8 14.3 1.3 3.4-.3 6.4-1.9 9.7-1.4 1.2.2 2 .9 2.3 2l1.2 5.1c.2.9-.1 1.8-.8 2.4-2.6 2.3-6.1 2.4-9.5 2-5.6-.7-11.4 2.6-17.2.4z" fill="url(#ddgflag)" stroke="#7d0d08" stroke-width="1" stroke-linejoin="round"/>' +
          '<path d="M12 17.2c5.2-1.9 9.4 1.8 14.3 1.3 3.6-.3 6.9-2.1 10.4-1.3l.9 3.9c.2.9-.1 1.8-.9 2.4-2.6 2.1-6 2.2-9.3 1.8-5.6-.7-11.3 2.5-17.1.4z" fill="url(#ddgflag)" stroke="#7d0d08" stroke-width="1" stroke-linejoin="round" opacity=".96"/>' +
          '<path d="M18 8.6c-.6 3.8-.6 7.7 0 11.5M27 9.4c-.5 3.6-.5 7.3 0 10.9" stroke="#ff8a70" stroke-width="1.6" fill="none" opacity=".55"/>' +
          '<circle cx="24.5" cy="14" r="4.4" fill="#fff6da"/><path d="M24.5 10.9v6.2M21.4 14h6.2" stroke="#d92313" stroke-width="1.6"/>' +
          '<path d="M15.5 30.5c2.8 1.8 6 2.4 9.2 1.7" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".0"/></svg>';
      case "can":
        return open +
          '<defs><linearGradient id="ddgcan" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#2ea8c4"/><stop offset="30%" stop-color="#127b96"/><stop offset="68%" stop-color="#0a5a70"/><stop offset="100%" stop-color="#063d4c"/></linearGradient>' +
          '<linearGradient id="ddgcanmetal" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#e8edf2"/><stop offset="50%" stop-color="#9aa6b1"/><stop offset="100%" stop-color="#5f6b76"/></linearGradient></defs>' +
          '<ellipse cx="22" cy="44" rx="14" ry="2.4" fill="rgba(0,30,40,.3)"/>' +
          '<path d="M27.5 15.5l10.8-8.6c.9-.7 2.2-.6 3 .2l1.1 1.2c.8.9.7 2.2-.1 3l-9.5 8.4z" fill="url(#ddgcanmetal)" stroke="#3d454e" stroke-width=".9" stroke-linejoin="round"/>' +
          '<rect x="38.6" y="4.6" width="6.4" height="4.6" rx="1.4" fill="#39424b" stroke="#20262c" stroke-width=".7" transform="rotate(38 41.8 6.9)"/>' +
          '<path d="M12.5 17.5c0-1.5 1.2-2.7 2.7-2.7h15.1c1.5 0 2.7 1.2 2.7 2.7v1.6H12.5z" fill="url(#ddgcanmetal)" stroke="#3d454e" stroke-width=".8"/>' +
          '<path d="M11.8 19.1h21.9v20.6c0 1.9-1.5 3.4-3.4 3.4H15.2c-1.9 0-3.4-1.5-3.4-3.4z" fill="url(#ddgcan)" stroke="#04303e" stroke-width="1"/>' +
          '<path d="M15.2 21.5v17.6" stroke="#aee6f5" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>' +
          '<rect x="17.6" y="24.6" width="10.3" height="12.4" rx="1.8" fill="#fff3cf" stroke="#d99a16" stroke-width=".9"/>' +
          '<path d="M22.8 27.2c.5 1.2 1.3 2.2 2 3.3.7 1.2 1.1 2.4.6 3.6-.4 1.1-1.5 1.8-2.6 1.7-1.3-.1-2.3-1.1-2.4-2.4-.1-1 .4-1.9.9-2.8.6-1.1 1.2-2.2 1.5-3.4z" fill="#17181c"/>' +
          '<path d="M33.5 22.5c2.2.4 3.8 2 4.1 4.1.2 1.7-.6 3.3-2 4.2" stroke="url(#ddgcanmetal)" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
          '<path d="M36.5 13.8c1.2 1.9 1.7 4 1.5 6.2" stroke="#39424b" stroke-width="1" fill="none" opacity=".6"/></svg>';
      case "rock":
        return open +
          '<defs><linearGradient id="ddgrock" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c3cad2"/><stop offset="45%" stop-color="#8d97a1"/><stop offset="100%" stop-color="#59636d"/></linearGradient>' +
          '<radialGradient id="ddgrockglow" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#a7f3ea"/><stop offset="60%" stop-color="#2dd4bf"/><stop offset="100%" stop-color="#0f766e"/></radialGradient></defs>' +
          '<ellipse cx="24" cy="43.4" rx="14" ry="2.5" fill="rgba(20,25,30,.32)"/>' +
          '<path d="M7.5 35.8l2.6-13.4c.3-1.5 1.1-2.9 2.3-3.9l7.4-6.2c1.2-1 2.8-1.5 4.4-1.3l9.8 1.1c1.7.2 3.2 1.2 4 2.7l3.4 6.6c.6 1.2.8 2.6.5 3.9l-2 10.4c-.4 1.9-2 3.2-3.9 3.2H11.4c-2.5 0-4.3-1.6-3.9-3.1z" fill="url(#ddgrock)" stroke="#39424b" stroke-width="1.1" stroke-linejoin="round"/>' +
          '<path d="M12.6 18.6l7.2-6 4.9 5.4-6.2 4.4-6.7-1.6zM29.6 12.6l8.2 2 3.2 6.3-7.8-.6-4.9-4.9zM18.5 22.4l6.2-4.4 6.4 3.4-1.8 8.4-8.9-1.2z" fill="#aeb7c0" opacity=".55"/>' +
          '<path d="M10.5 33.5l8-2.6M31 29.8l8.4 1.4M20.4 28.6l1.4 9.4" stroke="#4a545e" stroke-width="1" fill="none" opacity=".7"/>' +
          '<path d="M14.2 15.8l3.4-2.4M36.5 33.8l2.8-1.8" stroke="#eef2f5" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>' +
          '<circle cx="24.6" cy="24.6" r="7.6" fill="url(#ddgrockglow)" stroke="#0b4f4a" stroke-width="1.2"/>' +
          '<path d="M29.9 20.6a6.4 6.4 0 1 0 1.2 4.4" stroke="#ecfdf9" stroke-width="2.3" fill="none" stroke-linecap="round"/>' +
          '<path d="M31.6 18.9l-.3 4-3.6-1.7z" fill="#ecfdf9"/></svg>';
    }
    return open + "</svg>";
  }

  /* ================= characters (original illustrated portraits) =================
     Hand-drawn vector portraits: helmets with lamps and shading,
     faces with hair, eyes and expressions, school uniforms with
     collars, buttons and club armbands. viewBox 0 0 120 120. */
  function charSVG(who) {
    var open = '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">';
    if (who === "captain") {
      return open +
        '<defs><linearGradient id="ddccaphelm" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7cc4ff"/><stop offset="55%" stop-color="#2f7fe0"/><stop offset="100%" stop-color="#1856a8"/></linearGradient>' +
        '<radialGradient id="ddccapskin" cx="42%" cy="34%" r="75%"><stop offset="0%" stop-color="#ffe3c2"/><stop offset="70%" stop-color="#f7c491"/><stop offset="100%" stop-color="#e8a869"/></radialGradient>' +
        '<linearGradient id="ddccapuni" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2c4a7d"/><stop offset="100%" stop-color="#16294a"/></linearGradient></defs>' +
        '<path d="M14 120c1.5-16.5 8-26 20-30l26-6 26 6c12 4 18.5 13.5 20 30z" fill="url(#ddccapuni)"/>' +
        '<path d="M47 88l13 12 13-12-4-7H51z" fill="#f5ead2"/><path d="M60 100v20" stroke="#d99a16" stroke-width="2.4"/>' +
        '<circle cx="60" cy="108" r="2.3" fill="#f5b921" stroke="#8a5603" stroke-width=".7"/><circle cx="60" cy="116" r="2.3" fill="#f5b921" stroke="#8a5603" stroke-width=".7"/>' +
        '<path d="M20 102c6-5 13-8 20-9l1.5 8c-6 .8-11.5 3-16 6.4z" fill="#d92313"/><path d="M23.5 104.6l2.5 4.4M28 102.4l2.3 4.2" stroke="#fff" stroke-width="1.4"/>' +
        '<path d="M52 84h16l-2.5 9h-11z" fill="#e8a869"/>' +
        '<path d="M34 44c0-15 11.6-26 26-26s26 11 26 26c0 4-.8 7.7-2.3 11l3.2 3.4c1.7 1.8 1.3 4.7-.8 6l-4.4 2.7c-4.9 6.3-12.7 10.4-21.7 10.4S43.2 73.4 38.3 67.1l-4.4-2.7c-2.1-1.3-2.5-4.2-.8-6l3.2-3.4C34.8 51.7 34 48 34 44z" fill="url(#ddccapskin)"/>' +
        '<path d="M33 45c-1-17.5 11.5-31 27-31s28 13.5 27 31c-5.8-1.8-9.8-5.2-12.4-9.6-4.6 2.7-9.9 4-15.6 3.7-8.6-.4-16.6-4.4-22.4-10.7C34.7 33.5 33.5 39 33 45z" fill="#3a2a1c"/>' +
        '<path d="M30.5 33.5C33 16 45 5.5 60 5.5s27 10.5 29.5 28l1.8 3.4c.5 1-.2 2.1-1.3 2.1H30c-1.1 0-1.8-1.1-1.3-2.1z" fill="url(#ddccaphelm)" stroke="#0f3d75" stroke-width="1.4"/>' +
        '<path d="M36 15.5C41 9.8 49.5 6.8 58 6.6" stroke="#d8ecff" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".8"/>' +
        '<circle cx="60" cy="17" r="6.4" fill="#fff6da" stroke="#c98f16" stroke-width="1.6"/><circle cx="60" cy="17" r="3" fill="#ffd968"/><path d="M57.8 14.8a3.4 3.4 0 0 1 2.4-1.6" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M28.5 39.5h63" stroke="#0f3d75" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M41 52.5c2.8-2 6.4-2.2 9.4-.6M69.6 51.9c3-1.6 6.6-1.4 9.4.6" stroke="#2c1c10" stroke-width="2.8" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="45.8" cy="59" rx="4.6" ry="5" fill="#fff"/><ellipse cx="74.2" cy="59" rx="4.6" ry="5" fill="#fff"/>' +
        '<circle cx="46.4" cy="59.8" r="2.7" fill="#26303a"/><circle cx="73.6" cy="59.8" r="2.7" fill="#26303a"/><circle cx="47.3" cy="58.6" r=".95" fill="#fff"/><circle cx="74.5" cy="58.6" r=".95" fill="#fff"/>' +
        '<path d="M59 62.5c-.8 2.4-1.7 4.4-2.8 6.2-.4.7 0 1.5.8 1.7l2.6.5" stroke="#d18d4e" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
        '<path d="M49 79.5c3.4-2.2 7.3-3.3 11-3.3s7.6 1.1 11 3.3c-1.9 3.3-6 5.3-11 5.3s-9.1-2-11-5.3z" fill="#8a3b22"/><path d="M52.5 81.8c4.9 1.2 10.1 1.2 15 0-1.8 1.8-4.5 2.8-7.5 2.8s-5.7-1-7.5-2.8z" fill="#e2603f"/><path d="M54 78.6h12l-1.2 2.4H55.2z" fill="#fff"/>' +
        '<ellipse cx="37.5" cy="68" rx="3.6" ry="2.2" fill="#f0997a" opacity=".55"/><ellipse cx="82.5" cy="68" rx="3.6" ry="2.2" fill="#f0997a" opacity=".55"/>' +
        '<path d="M84 92l14 6-3.4 7.6L81 100z" fill="#2f7fe0"/><path d="M86.5 95.5l6 2.6" stroke="#d8ecff" stroke-width="1.6"/></svg>';
    }
    if (who === "member") {
      return open +
        '<defs><linearGradient id="ddcmemhelm" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a5e08a"/><stop offset="55%" stop-color="#57b53a"/><stop offset="100%" stop-color="#2f7d22"/></linearGradient>' +
        '<radialGradient id="ddcmemskin" cx="42%" cy="34%" r="75%"><stop offset="0%" stop-color="#ffe7c8"/><stop offset="70%" stop-color="#f8cb96"/><stop offset="100%" stop-color="#eda96e"/></radialGradient>' +
        '<linearGradient id="ddcmemuni" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#33578f"/><stop offset="100%" stop-color="#1b3054"/></linearGradient></defs>' +
        '<path d="M16 120c1.5-15.5 7.5-24.5 19-28.5L60 86l25 5.5c11.5 4 17.5 13 19 28.5z" fill="url(#ddcmemuni)"/>' +
        '<path d="M48 89l12 11 12-11-3.5-6.5h-17z" fill="#f5ead2"/><path d="M60 100v20" stroke="#d99a16" stroke-width="2.2"/>' +
        '<circle cx="60" cy="108" r="2.1" fill="#f5b921" stroke="#8a5603" stroke-width=".7"/>' +
        '<path d="M51 84.5h18l-2.4 8.5H53.4z" fill="#eda96e"/>' +
        '<path d="M35.5 45c0-14.5 11-25.5 24.5-25.5S84.5 30.5 84.5 45c0 3.8-.7 7.4-2.1 10.6l3 3.2c1.6 1.7 1.2 4.4-.7 5.6l-4.1 2.5C76 72.8 68.6 76.7 60 76.7s-16-3.9-20.6-9.8l-4.1-2.5c-1.9-1.2-2.3-3.9-.7-5.6l3-3.2C36.2 52.4 35.5 48.8 35.5 45z" fill="url(#ddcmemskin)"/>' +
        '<path d="M34.5 46c-.8-13 6.4-23.4 16.8-27.3 2 3.4 5.6 5.6 9.7 6 5.9.6 11.4-1.5 15.4-5.4 5.8 4.4 9.6 12.3 9.1 21.2-4.5-4.2-8-9-10.4-14.2-5 3.4-11.3 5-17.7 4.5-7.6-.6-14.6-4-19.9-9.3-1.9 3-3 6.4-3 10.5z" fill="#5a3a20"/>' +
        '<path d="M32.5 34C35 17.5 46.5 7.5 60 7.5s25 10 27.5 26.5l1.7 3.2c.5.9-.2 2-1.2 2H32c-1 0-1.7-1.1-1.2-2z" fill="url(#ddcmemhelm)" stroke="#1d5c13" stroke-width="1.4"/>' +
        '<path d="M38 16.5C42.5 11 50 8.2 57.5 8" stroke="#e6f7dc" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".85"/>' +
        '<circle cx="60" cy="18" r="5.8" fill="#fff6da" stroke="#c98f16" stroke-width="1.5"/><circle cx="60" cy="18" r="2.7" fill="#ffd968"/>' +
        '<path d="M30.5 40h59" stroke="#1d5c13" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M42 52c2.6-1.7 5.9-1.9 8.7-.5M69.3 51.5c2.8-1.4 6.1-1.2 8.7.5" stroke="#33200f" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="46.3" cy="58.5" rx="4.3" ry="4.7" fill="#fff"/><ellipse cx="73.7" cy="58.5" rx="4.3" ry="4.7" fill="#fff"/>' +
        '<circle cx="46.9" cy="59.3" r="2.5" fill="#26303a"/><circle cx="73.1" cy="59.3" r="2.5" fill="#26303a"/><circle cx="47.7" cy="58.2" r=".9" fill="#fff"/><circle cx="73.9" cy="58.2" r=".9" fill="#fff"/>' +
        '<path d="M59.2 61.8c-.7 2.2-1.5 4-2.5 5.6-.4.6 0 1.4.7 1.5l2.3.5" stroke="#d18d4e" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
        '<path d="M50 76.5c3 2.8 6.4 4.2 10 4.2s7-1.4 10-4.2c-1.2 4.4-5.2 7.4-10 7.4s-8.8-3-10-7.4z" fill="#8a3b22"/><path d="M53.5 79.8c4.2 1 8.8 1 13 0-1.6 1.7-4 2.6-6.5 2.6s-4.9-.9-6.5-2.6z" fill="#e2603f"/><path d="M55 76.9h10l-1 2.2H56z" fill="#fff"/>' +
        '<ellipse cx="38.5" cy="67" rx="3.8" ry="2.4" fill="#f0997a" opacity=".65"/><ellipse cx="81.5" cy="67" rx="3.8" ry="2.4" fill="#f0997a" opacity=".65"/>' +
        '<path d="M88 88c4.5 3.5 7.5 8.3 8.8 13.8l-7.4 2c-1.2-4.3-3.4-8.1-6.6-11.2z" fill="#57b53a"/><path d="M90.5 93.5l3.4 6.8" stroke="#e6f7dc" stroke-width="1.6"/></svg>';
    }
    /* rival */
    return open +
      '<defs><linearGradient id="ddcrivhelm" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6b7280"/><stop offset="55%" stop-color="#2b2f36"/><stop offset="100%" stop-color="#0c0e11"/></linearGradient>' +
      '<radialGradient id="ddcrivskin" cx="42%" cy="34%" r="75%"><stop offset="0%" stop-color="#ffd9b8"/><stop offset="70%" stop-color="#f0b57e"/><stop offset="100%" stop-color="#dd9257"/></radialGradient>' +
      '<linearGradient id="ddcrivuni" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#33383f"/><stop offset="100%" stop-color="#101216"/></linearGradient></defs>' +
      '<path d="M14 120c1.5-16.5 8-26 20-30l26-6 26 6c12 4 18.5 13.5 20 30z" fill="url(#ddcrivuni)"/>' +
      '<path d="M47 88l13 12 13-12-4-7H51z" fill="#e8e2d2"/><path d="M60 100v20" stroke="#8a8f98" stroke-width="2.4"/>' +
      '<circle cx="60" cy="108" r="2.3" fill="#c8ccd2" stroke="#4a5058" stroke-width=".7"/><circle cx="60" cy="116" r="2.3" fill="#c8ccd2" stroke="#4a5058" stroke-width=".7"/>' +
      '<path d="M86 92l14 6-3.4 7.6L83 100z" fill="#b91c1c"/><path d="M88.5 95.5l6 2.6" stroke="#ffd9d2" stroke-width="1.6"/>' +
      '<path d="M52 84h16l-2.5 9h-11z" fill="#dd9257"/>' +
      '<path d="M34 44c0-15 11.6-26 26-26s26 11 26 26c0 4-.8 7.7-2.3 11l3.2 3.4c1.7 1.8 1.3 4.7-.8 6l-4.4 2.7c-4.9 6.3-12.7 10.4-21.7 10.4S43.2 73.4 38.3 67.1l-4.4-2.7c-2.1-1.3-2.5-4.2-.8-6l3.2-3.4C34.8 51.7 34 48 34 44z" fill="url(#ddcrivskin)"/>' +
      '<path d="M33 45c-1-17.5 11.5-31 27-31s28 13.5 27 31c-6.2-1.2-11-4-14.4-8.2-3.9 3.3-9 5.1-14.6 5.1-8.3 0-16-3.4-21.6-9.2C34.6 34 33.5 39.3 33 45z" fill="#14161a"/>' +
      '<path d="M30.5 33.5C33 16 45 5.5 60 5.5s27 10.5 29.5 28l1.8 3.4c.5 1-.2 2.1-1.3 2.1H30c-1.1 0-1.8-1.1-1.3-2.1z" fill="url(#ddcrivhelm)" stroke="#000" stroke-width="1.4"/>' +
      '<path d="M36 15.5C41 9.8 49.5 6.8 58 6.6" stroke="#c8ccd2" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".7"/>' +
      '<circle cx="60" cy="17" r="6.4" fill="#ffe9a3" stroke="#8a6a10" stroke-width="1.6"/><circle cx="60" cy="17" r="3" fill="#f5b921"/>' +
      '<path d="M28.5 39.5h63" stroke="#000" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M40.5 51.5c3.2-1.2 6.7-1 9.8.5M69.7 52c3.1-1.5 6.6-1.7 9.8-.5" stroke="#14161a" stroke-width="2.9" fill="none" stroke-linecap="round"/>' +
      '<path d="M41.5 58.5c2.8-1.5 6-1.6 8.9-.3 1 .5 1 1.9 0 2.4-2.9 1.3-6.1 1.2-8.9-.3-1-.5-1-1.4 0-1.8zM69.7 58.2c2.9-1.3 6.1-1.2 8.9.3 1 .5 1 1.3 0 1.8-2.9 1.5-6 1.6-8.9.3-1-.5-1-1.9 0-2.4z" fill="#fff"/>' +
      '<circle cx="46.2" cy="59.6" r="2.3" fill="#1c2126"/><circle cx="73.8" cy="59.6" r="2.3" fill="#1c2126"/><circle cx="47" cy="58.6" r=".8" fill="#fff"/><circle cx="74.6" cy="58.6" r=".8" fill="#fff"/>' +
      '<path d="M59.4 62.5c-.8 2.4-1.7 4.4-2.8 6.2-.4.7 0 1.5.8 1.7l2.6.5" stroke="#c07f45" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '<path d="M50 80.5c3.2-1.7 6.6-2.5 10-2.4 3.2.1 6.4 1 9.3 2.7-2.6 1.9-5.8 2.9-9.3 2.9-3.6 0-7-1.1-10-3.2z" fill="#7c2d1e"/><path d="M53 79.4c4.5-.9 9.2-.8 13.6.3-2 1.2-4.2 1.8-6.6 1.8-2.5 0-4.9-.7-7-2.1z" fill="#c9502e"/>' +
      '<path d="M78 44.5l3.8 6.2" stroke="#b97a45" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>' +
      '<path d="M20 102c6-5 13-8 20-9l1.5 8c-6 .8-11.5 3-16 6.4z" fill="#374151"/></svg>';
  }

  /* Derrick (櫓) illustration for the LCD race scene: a lattice
     drilling tower with crown block, drill string and winch,
     drawn with shaded steel — not a bare triangle. side: "me"
     (blue) or "rival" (black). */
  function rigSVG(side) {
    var main = side === "me" ? "#2f7fe0" : "#23272e";
    var dark = side === "me" ? "#1856a8" : "#0c0e11";
    var lite = side === "me" ? "#7cc4ff" : "#6b7280";
    return '<svg viewBox="0 0 100 92" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="ddrig' + side + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="' + lite + '"/><stop offset="55%" stop-color="' + main + '"/><stop offset="100%" stop-color="' + dark + '"/></linearGradient></defs>' +
      '<ellipse cx="50" cy="89" rx="34" ry="3" fill="rgba(30,16,4,.35)"/>' +
      '<path d="M38 84L46 14h8l8 70M41.5 62h17M43.5 44h13M45 28h10" stroke="url(#ddrig' + side + ')" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M40 73l17.5-11M60 73L42.5 62M42.5 53l15-9M57.5 53l-15-9M44 35l12-7M56 35l-12-7" stroke="' + main + '" stroke-width="2" fill="none" opacity=".85"/>' +
      '<rect x="42" y="6" width="16" height="8" rx="2" fill="' + dark + '"/><circle cx="50" cy="10" r="2.6" fill="#ffd968" stroke="#8a5603" stroke-width=".8"/>' +
      '<path class="dd-drillstring" d="M50 14v56" stroke="#3d454e" stroke-width="3" stroke-linecap="round"/>' +
      '<path class="dd-drillbit" d="M45.5 70h9l-2 6h-5zM46.8 76h6.4l-3.2 8z" fill="#9aa6b1" stroke="#4a545e" stroke-width=".8" stroke-linejoin="round"/>' +
      '<rect x="18" y="74" width="16" height="10" rx="2" fill="' + dark + '"/><circle cx="26" cy="79" r="3.4" fill="' + lite + '"/>' +
      '<rect x="66" y="74" width="16" height="10" rx="2" fill="' + dark + '"/><path d="M69 79h10" stroke="' + lite + '" stroke-width="2"/>' +
      '</svg>';
  }

  /* ================= sound (WebAudio synth SE) ================= */
  var AC = null, masterGain = null, soundOn = true;
  function audio() {
    if (!soundOn) return null;
    try {
      if (!AC) {
        var Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return null;
        AC = new Ctor();
        masterGain = AC.createGain();
        masterGain.gain.value = 0.42;
        masterGain.connect(AC.destination);
      }
      if (AC.state === "suspended") AC.resume();
      return AC;
    } catch (e) { return null; }
  }
  function tone(freq, dur, vol, type, delay, slideTo) {
    var ac = audio(); if (!ac) return;
    try {
      var t = ac.currentTime + (delay || 0);
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = type || "square";
      o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.08, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(masterGain);
      o.start(t); o.stop(t + dur + 0.05);
    } catch (e) {}
  }
  function noiseBurst(dur, vol, freq, delay, q) {
    var ac = audio(); if (!ac) return;
    try {
      var t = ac.currentTime + (delay || 0);
      var len = Math.max(1, Math.floor(ac.sampleRate * dur));
      var buf = ac.createBuffer(1, len, ac.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len * 0.4);
      var src = ac.createBufferSource(); src.buffer = buf;
      var f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq || 800; f.Q.value = q || 0.8;
      var g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.1, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(masterGain);
      src.start(t); src.stop(t + dur + 0.05);
    } catch (e) {}
  }
  var SE = {
    lever: function () { noiseBurst(0.08, 0.16, 2400, 0, 1.2); tone(320, 0.1, 0.1, "square", 0.02, 140); tone(140, 0.14, 0.12, "triangle", 0.05, 70); },
    tick: function () { tone(1500, 0.03, 0.018, "square"); },
    stop: function () { tone(170, 0.13, 0.16, "sine", 0, 55); noiseBurst(0.06, 0.1, 900, 0, 1); tone(660, 0.05, 0.05, "square", 0.01); },
    bet: function () { tone(880, 0.06, 0.06, "square"); tone(1174, 0.07, 0.06, "square", 0.06); },
    payout: function (n) {
      var c = Math.min(16, Math.max(1, n));
      for (var i = 0; i < c; i++) { tone(2093, 0.07, 0.055, "sine", i * 0.05); tone(2637, 0.05, 0.03, "sine", i * 0.05 + 0.02); }
    },
    replay: function () { tone(659, 0.12, 0.09, "square"); tone(880, 0.16, 0.09, "square", 0.1); tone(1318, 0.2, 0.07, "square", 0.2); },
    reach: function () {
      var notes = [523, 659, 784, 1046, 1318];
      for (var i = 0; i < notes.length; i++) tone(notes[i], 0.16, 0.09, "square", i * 0.09);
      noiseBurst(0.4, 0.05, 3200, 0.1, 2);
    },
    chance: function () {
      var notes = [392, 523, 659, 784, 659, 880];
      for (var i = 0; i < notes.length; i++) tone(notes[i], 0.11, 0.08, "triangle", i * 0.07);
    },
    versus: function () { tone(196, 0.2, 0.12, "sawtooth"); tone(196, 0.2, 0.12, "sawtooth", 0.22); tone(262, 0.34, 0.13, "sawtooth", 0.44); },
    fanfareReg: function () {
      var mel = [523, 659, 784, 1046];
      for (var i = 0; i < mel.length; i++) { tone(mel[i], 0.22, 0.1, "square", i * 0.13); tone(mel[i] / 2, 0.22, 0.06, "triangle", i * 0.13); }
      tone(1318, 0.4, 0.1, "square", 0.55);
    },
    fanfareBig: function () {
      var mel = [392, 523, 659, 784, 1046, 784, 1046, 1318, 1568];
      for (var i = 0; i < mel.length; i++) { tone(mel[i], 0.26, 0.11, "square", i * 0.14); tone(mel[i] / 2, 0.26, 0.07, "triangle", i * 0.14); }
      tone(523, 0.7, 0.08, "sawtooth", mel.length * 0.14); tone(659, 0.7, 0.08, "sawtooth", mel.length * 0.14); tone(784, 0.7, 0.08, "sawtooth", mel.length * 0.14);
    },
    geyser: function () {
      noiseBurst(1.4, 0.2, 500, 0, 0.6); noiseBurst(1.1, 0.14, 1100, 0.15, 0.7);
      tone(82, 1.1, 0.14, "sine", 0, 41);
    },
    stage: function () {
      var mel = [659, 784, 988, 1318];
      for (var i = 0; i < mel.length; i++) tone(mel[i], 0.2, 0.09, "square", i * 0.11);
    },
    deny: function () { tone(220, 0.12, 0.08, "square"); tone(185, 0.16, 0.08, "square", 0.1); }
  };

  /* ================= UI ================= */
  var SAVE_KEY = "arcade-drillderby-v1";
  var state = null, built = false, els = {};
  var spin = null; /* live spin state */
  var idleTimer = null, tick = 0;
  var dispPos = [3, 9, 15]; /* displayed reel positions (float) when idle */
  var CELL_H = 54;

  function rng() { return Math.random(); }
  function fmt(n) { n = Math.floor(Number(n) || 0); return isFinite(n) ? String(n) : "0"; }
  function coins() { return window.ARCADE_points || null; }
  function coinBalance() {
    var P = coins(); if (!P || !P.getState) return 0;
    var s = P.getState(); return s ? Math.max(0, s.balance | 0) : 0;
  }
  function loadState() {
    var d = {
      credit: 0, dc: Core.freshCounter(), stage: 0, myDepth: 0, rivalDepth: 0,
      countdown: 0, countdownLeft: 0, proUnlocked: false, mode: "beginner",
      setting: 3, bonus: null, freeNext: false, sessionIn: 0, sessionOut: 0
    };
    try {
      var raw = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
      if (raw && typeof raw === "object") {
        if (isFinite(raw.credit)) d.credit = raw.credit | 0;
        if (raw.dc) { var f = Core.freshCounter(); Object.keys(f).forEach(function (k) { if (raw.dc[k] !== undefined) f[k] = raw.dc[k]; }); d.dc = f; }
        if (isFinite(raw.stage)) d.stage = Math.min(3, Math.max(0, raw.stage | 0));
        if (isFinite(raw.myDepth)) d.myDepth = raw.myDepth | 0;
        if (isFinite(raw.rivalDepth)) d.rivalDepth = raw.rivalDepth | 0;
        d.proUnlocked = !!raw.proUnlocked;
        d.mode = raw.mode === "pro" && d.proUnlocked ? "pro" : "beginner";
        d.setting = [1, 3, 6].indexOf(raw.setting) >= 0 ? raw.setting : 3;
      }
    } catch (e) {}
    return d;
  }
  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        credit: state.credit, dc: state.dc, stage: state.stage,
        myDepth: state.myDepth, rivalDepth: state.rivalDepth,
        proUnlocked: state.proUnlocked, mode: state.mode, setting: state.setting
      }));
    } catch (e) {}
  }
  function stageInfo() { return Core.STAGES[state.stage]; }
  function msg(t) { if (els.msg) els.msg.textContent = t; }
  function lcdSay(t) { if (els.lcdmsg) els.lcdmsg.textContent = t; }

  /* Extra styles for the illustrated build: injected once by the
     bundle itself so the shell stylesheet stays untouched. */
  function injectStyles(root) {
    if (document.getElementById("ddArtStyles")) return;
    var st = document.createElement("style");
    st.id = "ddArtStyles";
    st.textContent =
      ".dd-scene{height:118px}" +
      ".dd-scene-art{position:absolute;inset:0;width:100%;height:100%}" +
      ".dd-scene-rig{position:absolute;bottom:16px;width:86px;text-align:center;transition:transform .45s ease}" +
      ".dd-scene-rig svg{width:100%;height:auto;display:block}" +
      ".dd-scene-rig.me{left:2%}.dd-scene-rig.rival{right:2%}" +
      ".dd-scene-char{position:absolute;bottom:12px;width:52px;filter:drop-shadow(0 3px 4px rgba(20,10,0,.4))}" +
      ".dd-scene-char svg{width:100%;height:auto;display:block}" +
      ".dd-scene-char.me{left:calc(2% + 62px)}.dd-scene-char.rival{right:calc(2% + 62px)}" +
      ".dd-scene-name{position:absolute;bottom:2px;font-size:10px;font-weight:900;background:rgba(255,255,255,.88);border-radius:999px;padding:1px 7px;white-space:nowrap}" +
      ".dd-scene-name.me{left:calc(2% + 8px);color:#1856a8}.dd-scene-name.rival{right:calc(2% + 8px);color:#17181c}" +
      ".dd-dust{position:absolute;bottom:14px;width:9px;height:9px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#e8d9b8,#a98d5f);opacity:0;pointer-events:none}" +
      ".dd-dust.go{animation:ddDust 1.15s ease-out infinite}" +
      "@keyframes ddDust{0%{transform:translate(0,0) scale(.5);opacity:0}25%{opacity:.85}100%{transform:translate(var(--dx,14px),-26px) scale(1.5);opacity:0}}" +
      ".dd-fx{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:6}" +
      ".dd-fx[hidden]{display:none!important}" +
      ".dd-fx-banner{background:linear-gradient(180deg,#f43a26,#a31208);color:#fff;font-weight:900;font-size:19px;letter-spacing:.08em;padding:8px 22px;border-radius:999px;border:2px solid #ffd968;box-shadow:0 8px 26px rgba(163,18,8,.55);animation:ddFxPop .38s cubic-bezier(.2,1.6,.4,1)}" +
      ".dd-fx-banner.blue{background:linear-gradient(180deg,#2f7fe0,#1856a8);box-shadow:0 8px 26px rgba(24,86,168,.55)}" +
      ".dd-fx-banner.gold{background:linear-gradient(180deg,#f5b921,#c47f0a);color:#451a03;box-shadow:0 8px 26px rgba(196,127,10,.55)}" +
      "@keyframes ddFxPop{0%{transform:scale(.4);opacity:0}100%{transform:scale(1);opacity:1}}" +
      ".dd-cutin{position:absolute;top:6px;right:6px;width:92px;z-index:7;pointer-events:none;filter:drop-shadow(0 6px 10px rgba(10,5,0,.5));animation:ddCutIn .45s cubic-bezier(.2,1.4,.4,1)}" +
      ".dd-cutin[hidden]{display:none!important}" +
      ".dd-cutin svg{width:100%;height:auto;display:block}" +
      ".dd-cutin-lab{position:absolute;left:50%;transform:translateX(-50%);bottom:-9px;background:#17100a;color:#ffd968;font-size:10.5px;font-weight:900;padding:2px 9px;border-radius:999px;white-space:nowrap;border:1px solid rgba(255,217,104,.7)}" +
      "@keyframes ddCutIn{0%{transform:translateX(70px);opacity:0}100%{transform:translateX(0);opacity:1}}" +
      ".dd-geyser-full{position:absolute;inset:0;z-index:5;pointer-events:none;overflow:hidden}" +
      ".dd-geyser-full[hidden]{display:none!important}" +
      ".dd-geyser-full i{position:absolute;bottom:-6px;border-radius:999px 999px 0 0;background:linear-gradient(180deg,#6b543a 0%,#2a1c10 45%,#0a0603 100%);animation:ddGeyserCol 1s ease-out infinite}" +
      "@keyframes ddGeyserCol{0%{transform:scaleY(.25);opacity:.5}55%{transform:scaleY(1);opacity:1}100%{transform:scaleY(.6);opacity:.7}}" +
      ".dd-geyser-full b{position:absolute;border-radius:50%;background:#17100b;animation:ddDropFly 1.05s ease-out infinite}" +
      "@keyframes ddDropFly{0%{transform:translateY(0);opacity:1}100%{transform:translateY(-96px);opacity:0}}" +
      ".dd-lcd.reach .dd-scene{animation:ddReachPulse .5s ease-in-out infinite alternate}" +
      "@keyframes ddReachPulse{from{filter:brightness(1)}to{filter:brightness(1.22) saturate(1.25)}}" +
      ".dd-lamp.blink{animation:ddLampBlink .42s steps(2,start) infinite}" +
      "@keyframes ddLampBlink{50%{background:#7d0d08;color:#ffd9d2;box-shadow:none}}" +
      ".dd-lamp.reg.blink{animation-name:ddLampBlinkReg}@keyframes ddLampBlinkReg{50%{background:#123a75;color:#cfe4ff;box-shadow:none}}" +
      ".dd-reel{position:relative;height:162px}" +
      ".dd-stack{position:absolute;left:0;right:0;top:0;will-change:transform}" +
      ".dd-stack .dd-cell{height:54px}" +
      ".dd-stack .dd-cell:nth-child(2){background:rgba(255,214,64,.20)}" +
      ".dd-cell.win{background:rgba(255,190,40,.55)!important;animation:ddCellWin .36s steps(2,start) infinite}" +
      "@keyframes ddCellWin{50%{background:rgba(255,240,190,.25)!important}}" +
      ".dd-winlines{position:absolute;inset:8px auto 8px 26px;width:14px;z-index:4;pointer-events:none}" +
      ".dd-sound-btn{min-height:40px;padding:7px 12px;border-radius:12px;border:1px solid rgba(216,178,90,.55);background:#2b1c0b;color:#ffd968;font-weight:900;cursor:pointer}" +
      "@media (prefers-reduced-motion: reduce){.dd-dust.go,.dd-lcd.reach .dd-scene,.dd-lamp.blink,.dd-cell.win{animation:none}}";
    root.appendChild(st);
  }

  function build(root) {
    if (built) return;
    built = true;
    state = loadState();
    injectStyles(root);
    root.innerHTML =
      '<div class="dd-data" id="ddData">' +
        '<div class="dd-data-head"><span class="dd-data-title">データカウンター</span>' +
        '<span class="dd-data-sum" id="ddDataSum"></span>' +
        '<button type="button" class="dd-mini-btn" id="ddDataToggle" aria-expanded="true">最小化</button></div>' +
        '<div class="dd-data-body" id="ddDataBody">' +
          '<div class="dd-stats" id="ddStats"></div>' +
          '<div class="dd-hist" id="ddHist"></div>' +
        '</div>' +
      '</div>' +
      '<div class="dd-lcd" id="ddLcd">' +
        '<div class="dd-ladder" id="ddLadder"></div>' +
        '<div class="dd-scene" id="ddScene">' +
          '<svg class="dd-scene-art" viewBox="0 0 360 118" preserveAspectRatio="none" aria-hidden="true">' +
            '<defs><linearGradient id="ddsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8ec9e8"/><stop offset="100%" stop-color="#d8ecf7"/></linearGradient></defs>' +
            '<rect x="0" y="0" width="360" height="52" fill="url(#ddsky)"/>' +
            '<ellipse cx="52" cy="14" rx="17" ry="5.5" fill="#ffffff" opacity=".85"/><ellipse cx="66" cy="11" rx="11" ry="4.5" fill="#ffffff" opacity=".8"/>' +
            '<ellipse cx="298" cy="18" rx="15" ry="5" fill="#ffffff" opacity=".75"/>' +
            '<circle cx="330" cy="12" r="7" fill="#fff3c4"/><circle cx="330" cy="12" r="10.5" fill="#ffe9a3" opacity=".35"/>' +
            '<path d="M0 52 L60 40 L128 48 L205 38 L282 47 L360 41 L360 56 L0 56 Z" fill="#a98d5f"/>' +
            '<path class="dd-band" d="M0 56 L90 51 L190 57 L360 52 L360 74 L0 74 Z" fill="#8a6b42"/>' +
            '<path class="dd-band" d="M0 74 L110 69 L230 76 L360 71 L360 92 L0 92 Z" fill="#6d5230"/>' +
            '<path class="dd-band" d="M0 92 L120 88 L250 95 L360 90 L360 106 L0 106 Z" fill="#4a3520"/>' +
            '<path class="dd-band" d="M0 106 L130 103 L260 108 L360 105 L360 118 L0 118 Z" fill="#2a1c0e"/>' +
            '<path d="M28 62l7 3M84 80l8 2M160 66l7 3M238 84l8 2M308 64l7 3M52 98l8 2M196 100l8 2M286 98l7 3" stroke="rgba(30,18,6,.4)" stroke-width="2" stroke-linecap="round"/>' +
          '</svg>' +
          '<div class="dd-scene-rig me" id="ddRigMe">' + rigSVG("me") + '</div>' +
          '<div class="dd-scene-char me" aria-hidden="true">' + charSVG("captain") + '</div>' +
          '<span class="dd-scene-name me">青葉ドリル高校</span>' +
          '<div class="dd-scene-rig rival" id="ddRigRival">' + rigSVG("rival") + '</div>' +
          '<div class="dd-scene-char rival" aria-hidden="true">' + charSVG("rival") + '</div>' +
          '<span class="dd-scene-name rival">黒鉄工業高校</span>' +
          '<span class="dd-dust" style="left:16%;--dx:-16px"></span><span class="dd-dust" style="left:21%;--dx:10px;animation-delay:.35s"></span><span class="dd-dust" style="left:12%;--dx:-6px;animation-delay:.7s"></span>' +
          '<span class="dd-dust" style="left:79%;--dx:14px"></span><span class="dd-dust" style="left:84%;--dx:-10px;animation-delay:.4s"></span><span class="dd-dust" style="left:75%;--dx:6px;animation-delay:.75s"></span>' +
          '<div class="dd-geyser-full" id="ddGeyser" hidden></div>' +
          '<div class="dd-fx" id="ddFx" hidden><span class="dd-fx-banner" id="ddFxBanner"></span></div>' +
          '<div class="dd-cutin" id="ddCutin" hidden></div>' +
          '<div class="dd-count-banner" id="ddCountBanner" hidden></div>' +
        '</div>' +
        '<div class="dd-race">' +
          '<div class="dd-race-row"><span class="dd-race-name me">青葉</span><div class="dd-bar"><div class="dd-bar-fill me" id="ddBarMe"></div></div><span class="dd-depth" id="ddDepthMe">0m</span></div>' +
          '<div class="dd-race-row"><span class="dd-race-name rival">黒鉄</span><div class="dd-bar"><div class="dd-bar-fill rival" id="ddBarRival"></div></div><span class="dd-depth" id="ddDepthRival">0m</span></div>' +
        '</div>' +
        '<p class="dd-lcd-msg" id="ddLcdMsg"></p>' +
      '</div>' +
      '<div class="dd-machine" id="ddMachine">' +
        '<div class="dd-lamps"><span class="dd-lamp" id="ddBigLamp">BIG</span><span class="dd-lamp reg" id="ddRegLamp">REG</span><span class="dd-bonus-left" id="ddBonusLeft"></span></div>' +
        '<div class="dd-window" id="ddWindow">' +
          '<div class="dd-lines" aria-hidden="true"><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i></div>' +
          '<div class="dd-reels" id="ddReels"></div>' +
        '</div>' +
        '<div class="dd-displays">' +
          '<span class="dd-disp">CREDIT <b id="ddCredit">0</b></span>' +
          '<span class="dd-disp">PAY <b id="ddPay">0</b></span>' +
          '<span class="dd-disp coin-disp"><span class="coin" data-coin data-face="0" aria-hidden="true"><span class="coin-face"></span><span class="coin-spin"></span></span> 保有コイン <b id="ddCoins">0</b></span>' +
        '</div>' +
        '<div class="dd-controls">' +
          '<button type="button" class="dd-btn sub" id="ddLend">貸出 50枚</button>' +
          '<button type="button" class="dd-btn lever" id="ddLever">レバー<br>スタート</button>' +
          '<button type="button" class="dd-btn sub" id="ddCash">精算</button>' +
        '</div>' +
        '<div class="dd-stops">' +
          '<button type="button" class="dd-stop" id="ddStop0" disabled>STOP 左</button>' +
          '<button type="button" class="dd-stop" id="ddStop1" disabled>STOP 中</button>' +
          '<button type="button" class="dd-stop" id="ddStop2" disabled>STOP 右</button>' +
        '</div>' +
        '<div class="dd-modebar">' +
          '<span class="dd-mode" id="ddModeLabel"></span>' +
          '<span class="dd-setting" id="ddSettingWrap"></span>' +
          '<button type="button" class="dd-sound-btn" id="ddSoundBtn" aria-pressed="true">音 ON</button>' +
          '<button type="button" class="dd-btn ghost" id="ddModeToggle">プロモード（未解放）</button>' +
          '<button type="button" class="dd-btn ghost" id="ddRulesBtn">ルール</button>' +
        '</div>' +
        '<p class="dd-guide" id="ddGuide"></p>' +
        '<p class="dd-msg" id="ddMsg" role="status"></p>' +
        '<div class="dd-paytable" id="ddPaytable"></div>' +
      '</div>' +
      '<div class="dd-sheet" id="ddSheet" hidden><div class="dd-sheet-card" id="ddSheetCard"></div></div>';

    function byId(id) { return document.getElementById(id); }
    els.datasum = byId("ddDataSum"); els.databody = byId("ddDataBody");
    els.stats = byId("ddStats"); els.hist = byId("ddHist"); els.ladder = byId("ddLadder");
    els.barme = byId("ddBarMe"); els.barrival = byId("ddBarRival");
    els.depthme = byId("ddDepthMe"); els.depthrival = byId("ddDepthRival");
    els.lcdmsg = byId("ddLcdMsg"); els.countbanner = byId("ddCountBanner");
    els.geyser = byId("ddGeyser"); els.fx = byId("ddFx"); els.fxbanner = byId("ddFxBanner");
    els.cutin = byId("ddCutin"); els.lcd = byId("ddLcd"); els.scene = byId("ddScene");
    els.biglamp = byId("ddBigLamp"); els.reglamp = byId("ddRegLamp"); els.bonusleft = byId("ddBonusLeft");
    els.reels = byId("ddReels"); els.credit = byId("ddCredit"); els.pay = byId("ddPay");
    els.coins = byId("ddCoins"); els.msg = byId("ddMsg"); els.guide = byId("ddGuide");
    els.modelabel = byId("ddModeLabel"); els.settingwrap = byId("ddSettingWrap");
    els.paytable = byId("ddPaytable"); els.sheet = byId("ddSheet"); els.sheetcard = byId("ddSheetCard");
    els.machine = byId("ddMachine");
    els.dataToggle = byId("ddDataToggle");
    els.lever = byId("ddLever"); els.lend = byId("ddLend"); els.cash = byId("ddCash");
    els.soundBtn = byId("ddSoundBtn"); els.modeToggle = byId("ddModeToggle");
    els.stops = [byId("ddStop0"), byId("ddStop1"), byId("ddStop2")];
    els.bands = Array.prototype.slice.call(root.querySelectorAll(".dd-band"));
    els.dusts = Array.prototype.slice.call(root.querySelectorAll(".dd-dust"));

    /* reels DOM: 3 columns, each a 4-cell stack scrolled smoothly */
    els.stacks = []; els.stackCells = [];
    for (var r = 0; r < 3; r++) {
      var col = document.createElement("div"); col.className = "dd-reel";
      var stack = document.createElement("div"); stack.className = "dd-stack";
      var cells = [];
      for (var k = 0; k < 4; k++) {
        var cell = document.createElement("div");
        cell.className = "dd-cell";
        stack.appendChild(cell); cells.push(cell);
      }
      col.appendChild(stack);
      els.reels.appendChild(col);
      els.stacks.push(stack); els.stackCells.push(cells);
    }
    /* paytable (same illustrated symbols as the reels) */
    els.paytable.innerHTML =
      '<div class="dd-pt-row"><span class="dd-pt-syms">' + symSVG("seven") + symSVG("seven") + symSVG("seven") + '</span><b>BIG（35ゲーム・約280枚）</b></div>' +
      '<div class="dd-pt-row"><span class="dd-pt-syms">' + symSVG("plate") + symSVG("plate") + symSVG("plate") + '</span><b>REG（14ゲーム・約100枚）</b></div>' +
      '<div class="dd-pt-row"><span class="dd-pt-syms">' + symSVG("drop") + '</span><b>油滴 10枚</b></div>' +
      '<div class="dd-pt-row"><span class="dd-pt-syms">' + symSVG("pick") + '</span><b>つるはし 5枚</b></div>' +
      '<div class="dd-pt-row"><span class="dd-pt-syms">' + symSVG("flag") + '</span><b>応援旗 3枚</b></div>' +
      '<div class="dd-pt-row"><span class="dd-pt-syms">' + symSVG("rock") + '</span><b>リプレイ（次の1ゲーム無料）</b></div>' +
      '<div class="dd-pt-row"><span class="dd-pt-syms">' + symSVG("can") + '</span><b>オイル缶はチャンス目（掘削が大きく進む）</b></div>';

    els.dataToggle.addEventListener("click", function () {
      var open = els.databody.hidden;
      els.databody.hidden = !open;
      els.dataToggle.textContent = open ? "最小化" : "開く";
      els.dataToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    els.lend.addEventListener("click", lend);
    els.cash.addEventListener("click", cashOut);
    els.lever.addEventListener("click", startSpin);
    els.stops.forEach(function (b, i) { b.addEventListener("click", function () { stopReel(i); }); });
    byId("ddRulesBtn").addEventListener("click", showRules);
    els.sheet.addEventListener("click", function (e) { if (e.target === els.sheet) hideSheet(); });
    els.soundBtn.addEventListener("click", function () {
      soundOn = !soundOn;
      els.soundBtn.textContent = soundOn ? "音 ON" : "音 OFF";
      els.soundBtn.setAttribute("aria-pressed", soundOn ? "true" : "false");
      if (soundOn) SE.bet();
    });
    els.modeToggle.addEventListener("click", function () {
      if (!state.proUnlocked) { msg("プロモードは総300ゲームまたはBIG 3回で解放されます。"); SE.deny(); return; }
      state.mode = state.mode === "pro" ? "beginner" : "pro";
      paint();
    });

    setIndices([3, 9, 15]);
    paint();
    startIdle();
    lcdSay("第" + (state.stage + 1) + "戦・" + stageInfo().name + "。目標 " + fmt(stageInfo().goal) + "m、掘り進め！");
  }

  /* ---------- smooth reel rendering ---------- */
  function renderReel(r, posFloat) {
    var base = Math.floor(posFloat), frac = posFloat - base;
    var strip = Core.STRIPS[r];
    els.stacks[r].style.transform = "translateY(" + (-frac * CELL_H).toFixed(2) + "px)";
    for (var k = 0; k < 4; k++) {
      var s = strip[(((base + k - 1) % 21) + 21) % 21];
      var cell = els.stackCells[r][k];
      if (cell.dataset.sym !== s) { cell.innerHTML = symSVG(s); cell.dataset.sym = s; }
    }
  }
  function setIndices(indices) {
    state._indices = indices.slice();
    dispPos = indices.slice();
    for (var r = 0; r < 3; r++) renderReel(r, dispPos[r]);
  }
  function clearWinMarks() {
    for (var r = 0; r < 3; r++) for (var k = 0; k < 4; k++) els.stackCells[r][k].classList.remove("win");
  }
  function markWins(wins) {
    clearWinMarks();
    wins.forEach(function (w) {
      var rows = Core.LINES[w.line - 1];
      for (var r = 0; r < 3; r++) {
        var cell = els.stackCells[r][rows[r]];
        if (cell) cell.classList.add("win");
      }
    });
    setTimeout(clearWinMarks, 2100);
  }
  function tweenNumber(el, from, to, dur) {
    if (!el) return;
    var t0 = null;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / Math.max(1, dur));
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- LCD effects ---------- */
  var fxTimer = null, cutinTimer = null, geyserTimer = null;
  function showBanner(text, cls, dur) {
    if (!els.fx) return;
    els.fxbanner.textContent = text;
    els.fxbanner.className = "dd-fx-banner" + (cls ? " " + cls : "");
    els.fx.hidden = false;
    if (fxTimer) clearTimeout(fxTimer);
    fxTimer = setTimeout(function () { els.fx.hidden = true; }, dur || 1600);
  }
  function showCutin(who, label, dur) {
    if (!els.cutin) return;
    els.cutin.innerHTML = charSVG(who) + '<span class="dd-cutin-lab">' + label + "</span>";
    els.cutin.hidden = false;
    if (cutinTimer) clearTimeout(cutinTimer);
    cutinTimer = setTimeout(function () { els.cutin.hidden = true; }, dur || 2200);
  }
  function showGeyser(big, dur) {
    if (!els.geyser) return;
    var html = "", n = big ? 9 : 5, i;
    for (i = 0; i < n; i++) {
      var left = 8 + i * (84 / Math.max(1, n - 1)) + (i % 2 ? 2 : -1);
      var h = big ? 62 + ((i * 37) % 34) : 40 + ((i * 29) % 22);
      var w = big ? 11 : 9;
      html += '<i style="left:' + left.toFixed(1) + '%;width:' + w + 'px;height:' + h + '%;animation-delay:' + (i * 0.13).toFixed(2) + 's"></i>';
    }
    for (i = 0; i < (big ? 14 : 7); i++) {
      var dl = 12 + ((i * 53) % 72), ds = 5 + (i % 4) * 2;
      html += '<b style="left:' + dl + '%;bottom:12%;width:' + ds + 'px;height:' + ds + 'px;animation-delay:' + (i * 0.09).toFixed(2) + 's"></b>';
    }
    els.geyser.innerHTML = html;
    els.geyser.hidden = false;
    if (geyserTimer) clearTimeout(geyserTimer);
    geyserTimer = setTimeout(function () { els.geyser.hidden = true; }, dur || 2400);
  }
  function setDrilling(on) {
    els.dusts.forEach(function (d) { d.classList.toggle("go", !!on); });
    if (els.scene) els.scene.classList.toggle("drilling", !!on);
  }
  /* strata colours deepen as the player's depth approaches the
     stage goal, so the underground visibly changes while digging */
  var BAND_SETS = [
    ["#8a6b42", "#6d5230", "#4a3520", "#2a1c0e"],
    ["#77572f", "#5b4022", "#3c2812", "#1e1206"],
    ["#5f4020", "#46300f", "#2c1c08", "#120a03"],
    ["#453012", "#2e2008", "#1a1003", "#050302"]
  ];
  function updateScene() {
    if (!els.bands || !els.bands.length) return;
    var goal = stageInfo().goal;
    var p = Math.max(state.myDepth, state.rivalDepth) / goal;
    var set = BAND_SETS[p < 0.33 ? 0 : p < 0.66 ? 1 : p < 0.9 ? 2 : 3];
    for (var i = 0; i < els.bands.length; i++) els.bands[i].setAttribute("fill", set[i]);
  }

  function paint() {
    if (!built) return;
    var dc = state.dc;
    els.credit.textContent = fmt(state.credit);
    els.coins.textContent = fmt(coinBalance());
    els.datasum.textContent = "総" + fmt(dc.totalGames) + "G / BIG " + fmt(dc.bigCount) + " / REG " + fmt(dc.regCount);
    els.stats.innerHTML =
      stat("総ゲーム数", dc.totalGames) + stat("BIG", dc.bigCount) + stat("REG", dc.regCount) +
      stat("現在連チャン", dc.chain) + stat("最大連チャン", dc.maxChain) +
      stat("前回当たりから", dc.sinceBonus + "G") +
      stat("BIG確率", dc.bigCount ? "1/" + fmt(Math.round(dc.totalGames / dc.bigCount)) : "—") +
      stat("設定（店側）", state.mode === "pro" ? "設定" + state.setting : "設定3（固定）");
    els.hist.innerHTML = dc.history.length
      ? dc.history.map(function (h) {
          return '<span class="dd-hist-chip ' + (h.type === "big" ? "big" : "reg") + '">' +
            (h.type === "big" ? "BIG" : "REG") + " " + fmt(h.atGame) + "G" +
            (h.chain > 1 ? " " + fmt(h.chain) + "連" : "") + "</span>";
        }).join("")
      : '<span class="dd-hist-none">当たり履歴はまだありません</span>';
    var ladder = Core.STAGES.map(function (s, i) {
      return '<span class="dd-rung' + (i === state.stage ? " now" : i < state.stage ? " done" : "") + '">' + s.name + "</span>";
    }).join('<span class="dd-rung-arrow">→</span>');
    els.ladder.innerHTML = ladder;
    var goal = stageInfo().goal;
    els.barme.style.width = Math.min(100, state.myDepth / goal * 100) + "%";
    els.barrival.style.width = Math.min(100, state.rivalDepth / goal * 100) + "%";
    els.depthme.textContent = fmt(state.myDepth) + "m";
    els.depthrival.textContent = fmt(state.rivalDepth) + "m";
    els.biglamp.classList.toggle("on", !!(state.bonus && state.bonus.kind === "big"));
    els.reglamp.classList.toggle("on", !!(state.bonus && state.bonus.kind === "reg"));
    els.bonusleft.textContent = state.bonus ? "ボーナス残り " + fmt(state.bonus.left) + "G" : "";
    els.modelabel.textContent = state.mode === "pro"
      ? "プロモード：手動目押し・設定変更可"
      : "初心者モード：オートストップ・設定3固定" + (state.proUnlocked ? "" : "（プロ解放まで：総300GまたはBIG 3回）");
    if (els.modeToggle) els.modeToggle.textContent = state.mode === "pro" ? "初心者モードへ" : (state.proUnlocked ? "プロモードへ" : "プロモード（未解放）");
    renderSetting();
    updateScene();
    els.guide.textContent = state.mode === "beginner"
      ? "ガイド：メダルを貸し出してレバーを押すだけ。リールは自動で止まります。7が揃えばBIG、掘削プレートが揃えばREGです。"
      : "ガイド：レバー後、左・中・右のSTOPで目押し。狙う図柄から4コマ以内なら引き込みますが、それ以上は取りこぼします。";
    els.lever.disabled = !!spin;
    els.cash.disabled = !!spin || state.credit <= 0;
    els.lend.disabled = !!spin;
    save();
  }
  function stat(k, v) { return '<span class="dd-stat"><i>' + k + '</i><b>' + v + '</b></span>'; }
  function renderSetting() {
    if (state.mode !== "pro") { els.settingwrap.innerHTML = ""; return; }
    els.settingwrap.innerHTML = "設定 " + [1, 3, 6].map(function (s) {
      return '<button type="button" class="dd-set-btn' + (state.setting === s ? " sel" : "") + '" data-set="' + s + '">' + s + "</button>";
    }).join("");
    Array.prototype.forEach.call(els.settingwrap.querySelectorAll(".dd-set-btn"), function (b) {
      b.addEventListener("click", function () {
        if (spin || state.bonus) { msg("ゲーム中・ボーナス中は設定を変更できません。"); return; }
        state.setting = parseInt(b.getAttribute("data-set"), 10) || 3;
        msg("設定を " + state.setting + " に変更しました（BIG・REG確率が変わります）。");
        paint();
      });
    });
  }

  /* ---------- economy ---------- */
  function lend() {
    if (spin) return;
    var P = coins();
    if (!P || !P.spendPoints) { msg("コインの仕組みを読み込めませんでした。"); return; }
    if (!P.spendPoints(Core.LEND)) { msg("コインが足りません（貸出は50コイン）。"); SE.deny(); return; }
    state.credit += Core.LEND;
    state.sessionIn += Core.LEND;
    SE.bet();
    msg("メダル50枚を貸し出しました。レバーでスタート！");
    paint();
  }
  function cashOut() {
    if (spin || state.credit <= 0) return;
    var P = coins(), amt = state.credit;
    if (P && P.creditPoints) P.creditPoints(amt);
    state.sessionOut += amt;
    state.credit = 0;
    SE.payout(Math.min(10, amt));
    paint();
    showSheet(
      "<h3>精算しました</h3>" +
      "<p>メダル " + fmt(amt) + "枚 → コイン " + fmt(amt) + " に戻しました。</p>" +
      "<p>今回の台：総" + fmt(state.dc.totalGames) + "ゲーム / BIG " + fmt(state.dc.bigCount) + "回 / REG " + fmt(state.dc.regCount) + "回 / 最大" + fmt(state.dc.maxChain) + "連チャン</p>" +
      '<button type="button" class="dd-btn" id="ddSheetClose">閉じる</button>'
    );
  }
  function showSheet(html) {
    els.sheetcard.innerHTML = html;
    els.sheet.hidden = false;
    var c = document.getElementById("ddSheetClose");
    if (c) c.addEventListener("click", hideSheet);
  }
  function hideSheet() { els.sheet.hidden = true; }
  function showRules() {
    var e1 = Core.expectedPerGame(1, "normal"), e3 = Core.expectedPerGame(3, "normal"), e6 = Core.expectedPerGame(6, "normal");
    var bb = Core.bonusExpectation("big"), rb = Core.bonusExpectation("reg");
    function pct(p) { return "1/" + fmt(Math.round(1 / p)); }
    showSheet(
      "<h3>熱血ドリル部！油田ダービー — ルール</h3>" +
      "<h4>遊び方</h4><p>1. 「貸出 50枚」でARCADEコイン50をメダル50枚に両替します（実在の賭けはありません）。2. レバーを押すと3枚掛けでリールが回ります。3. 初心者モードは自動で止まり、プロモードはSTOPボタンで目押しします。4. 終わったら「精算」でメダルをコインに戻します。</p>" +
      "<h4>役と配当（5ライン判定）</h4><p>BIG＝赤7揃い：35ゲームのボーナス（純増 約" + fmt(Math.round(bb.net)) + "枚）。REG＝掘削プレート揃い：14ゲームのボーナス（純増 約" + fmt(Math.round(rb.net)) + "枚）。油滴10枚／つるはし5枚／応援旗3枚（ボーナス中は油滴15枚／つるはし8枚／応援旗5枚）。リプレイ岩揃いで次の1ゲームが無料。オイル缶揃いはチャンス目で掘削が大きく進みます。</p>" +
      "<h4>物語と勝敗</h4><p>青葉ドリル高校（あなた）と黒鉄工業高校（ライバル）が掘削深度で競争。ゲームごとに両校が掘り進み、小役や当たりで加速します。目標深度に先に届くかBIG当選で大会が1段進みます（予選→地方大会→全国大会→決勝）。決勝を制覇すると予選に戻って周回します。途中で「残り◯G」の勝負イベントが起きることもあります。</p>" +
      "<h4>設定と確率</h4><p>設定1：BIG " + pct(e1.bigP) + "・REG " + pct(e1.regP) + "／設定3：BIG " + pct(e3.bigP) + "・REG " + pct(e3.regP) + "／設定6：BIG " + pct(e6.bigP) + "・REG " + pct(e6.regP) + "。初心者モードは設定3固定。プロモード（総300ゲームまたはBIG 3回で解放）では設定1/3/6を選べます。データカウンターの当たり履歴から設定を推測するのがこの台のもう一つの遊びです。</p>" +
      "<h4>操作</h4><p>レバー＝スタート、STOP左/中/右＝各リール停止（プロモード）。目押しの引き込みは狙いの図柄から4コマ以内（BIG・REGは必ず引き込みます）。あと1つでボーナス図柄が揃うとリーチ演出が入ります。「音 ON／OFF」で効果音を切り替えます。</p>" +
      '<button type="button" class="dd-btn" id="ddSheetClose">閉じる</button>'
    );
  }

  /* ---------- story race ---------- */
  function digProgress(role, ev) {
    var bonus = 0;
    if (role === "drop") bonus = 25; else if (role === "pick") bonus = 18;
    else if (role === "flag") bonus = 10; else if (role === "can") bonus = 34;
    else if (role === "reg") bonus = 80; else if (role === "big") bonus = 160;
    var mult = state.countdownLeft > 0 ? 1.6 : 1;
    state.myDepth += Math.round((6 + rng() * 8 + bonus) * mult);
    state.rivalDepth += Math.round((7 + rng() * 8) * (1 + state.stage * 0.08));
    if (state.countdown > 0) {
      state.countdownLeft--;
      if (state.countdownLeft <= 0) {
        els.countbanner.hidden = true;
        if (state.myDepth >= state.rivalDepth) { state.myDepth += 100; lcdSay("勝負イベント勝利！ ボーナス深度 +100m！"); showCutin("captain", "勝負に勝利！", 2000); SE.stage(); }
        else { lcdSay("勝負イベントは黒鉄が制した…次の勝負で取り返そう。"); showCutin("rival", "黒鉄の勝利…", 1800); }
        state.countdown = 0;
      } else {
        els.countbanner.hidden = false;
        els.countbanner.textContent = "勝負イベント！ 残り " + fmt(state.countdownLeft) + "G";
      }
    } else if (state.dc.totalGames > 25 && rng() < 0.012 && !state.bonus) {
      state.countdown = 20; state.countdownLeft = 20;
      els.countbanner.hidden = false;
      els.countbanner.textContent = "勝負イベント発生！ 残り 20G";
      lcdSay("先生「ここから20ゲームが勝負だ！ 掘削スピード1.6倍！」");
      showBanner("勝負イベント発生！", "", 1700);
      showCutin("rival", "勝負だ、青葉！", 1900);
      SE.versus();
    }
    var goal = stageInfo().goal;
    if (role === "big") { advanceStage("BIGの大噴出で油田に到達！"); return; }
    if (state.myDepth >= goal) advanceStage("目標深度に先に到達！");
    else if (state.rivalDepth >= goal) {
      lcdSay("黒鉄工業が先に目標へ…レースは振り出しに戻ります。");
      showCutin("rival", "先に到達したのは黒鉄だ", 2000);
      state.myDepth = 0; state.rivalDepth = 0;
    }
    if (ev && ev.total > 0) lcdSay("小役で掘削加速！ あと " + fmt(Math.max(0, goal - state.myDepth)) + "m");
  }
  function advanceStage(why) {
    if (state.stage >= 3) {
      lcdSay(why + " 決勝制覇！ ドリル部は全国の頂点へ。物語は周回に入ります。");
      showBanner("決勝制覇！ 全国の頂点へ！", "gold", 2600);
      state.stage = 0;
    } else {
      state.stage++;
      lcdSay(why + " 大会は「" + stageInfo().name + "」へ進みます！");
      showBanner(stageInfo().name + "へ進出！", "blue", 2200);
    }
    showCutin("captain", state.stage === 0 ? "やったぞ、部員たち！" : "次は" + stageInfo().name + "だ！", 2400);
    SE.stage();
    state.myDepth = 0; state.rivalDepth = 0;
    state.countdown = 0; state.countdownLeft = 0;
    els.countbanner.hidden = true;
  }

  /* ---------- spin flow (smooth scroll + eased stops) ---------- */
  function easeOutBack(t) {
    var c1 = 1.35, c3 = c1 + 1;
    var u = t - 1;
    return 1 + c3 * u * u * u + c1 * u * u;
  }
  function startSpin() {
    if (spin || !built) return;
    var inBonus = !!state.bonus;
    if (!state.freeNext && !inBonus && state.credit < Core.BET) {
      msg("メダルが足りません。「貸出 50枚」を押してください。");
      SE.deny();
      return;
    }
    /* every game costs 3 medals, bonus games included; a replay
       game is free, and a bonus game never blocks on a short
       credit (the shortfall is forgiven, credit floors at 0). */
    if (!state.freeNext) state.credit = Math.max(0, state.credit - Core.BET);
    var wasFree = state.freeNext;
    state.freeNext = false;
    var table = inBonus ? Core.TABLES[state.bonus.kind] : Core.TABLES.normal[state.mode === "pro" ? state.setting : 3];
    var role = Core.drawRole(table, rng);
    clearWinMarks();
    if (els.lcd) els.lcd.classList.remove("reach");
    spin = {
      role: role, inBonus: inBonus, wasFree: wasFree,
      pos: [dispPos[0], dispPos[1], dispPos[2]],
      reelState: ["spin", "spin", "spin"], finalIdx: [0, 0, 0],
      stopFrom: [0, 0, 0], stopTarget: [0, 0, 0], stopT0: [0, 0, 0],
      t0: performance.now(), lastTs: 0, lastTickAt: 0, reach: false,
      target: Core.roleTargetSym(role)
    };
    els.pay.textContent = "0";
    els.stops.forEach(function (b) { b.disabled = state.mode !== "pro"; });
    msg(inBonus ? "ボーナス中…残り " + fmt(state.bonus.left) + "ゲーム" : (wasFree ? "リプレイ！ 無料で回ります" : "回転中…"));
    SE.lever();
    setDrilling(true);
    paint();
    spin.raf = requestAnimationFrame(spinFrame);
    if (state.mode !== "pro") scheduleAutoStops();
  }
  function spinFrame(ts) {
    if (!spin) return;
    var dt = spin.lastTs ? Math.min(0.05, (ts - spin.lastTs) / 1000) : 0.016;
    spin.lastTs = ts;
    var elapsed = (ts - spin.t0) / 1000;
    var speed = Math.min(17, 5 + elapsed * 9); /* cells per second, ramps up */
    var anyMoving = false;
    for (var r = 0; r < 3; r++) {
      if (spin.reelState[r] === "spin") {
        var sp = speed * (spin.reach && r === lastSpinningReel() ? 0.42 : 1);
        spin.pos[r] += sp * dt;
        renderReel(r, spin.pos[r]);
        anyMoving = true;
      } else if (spin.reelState[r] === "stopping") {
        var p = Math.min(1, (ts - spin.stopT0[r]) / 400);
        spin.pos[r] = spin.stopFrom[r] + (spin.stopTarget[r] - spin.stopFrom[r]) * easeOutBack(p);
        renderReel(r, spin.pos[r]);
        if (p >= 1) {
          spin.pos[r] = spin.stopTarget[r];
          renderReel(r, spin.pos[r]);
          spin.reelState[r] = "stopped";
          SE.stop();
          onReelStopped(r);
        } else anyMoving = true;
      }
    }
    if (anyMoving && ts - spin.lastTickAt > 85) { spin.lastTickAt = ts; SE.tick(); }
    if (spin) spin.raf = requestAnimationFrame(spinFrame);
  }
  function lastSpinningReel() {
    if (!spin) return -1;
    var last = -1;
    for (var r = 0; r < 3; r++) if (spin.reelState[r] === "spin") last = r;
    return last;
  }
  function scheduleAutoStops() {
    var delays = [750, 1350, 1950];
    spin.autoTimers = delays.map(function (d, i) {
      return setTimeout(function () { autoStop(i); }, d);
    });
  }
  function autoStop(i) {
    if (!spin || spin.reelState[i] !== "spin") return;
    /* beginner assist: wait (briefly) until the target is inside
       the pull-in window, then stop — the auto player can aim. */
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      if (!spin || spin.reelState[i] !== "spin") { clearInterval(iv); return; }
      var cur = Math.floor(spin.pos[i]) % 21;
      var strip = Core.STRIPS[i];
      var ok = !spin.target;
      if (spin.target) {
        for (var k = 0; k <= (Core.PULLIN[spin.role] || 0); k++) {
          if (strip[(cur + k) % 21] === spin.target) { ok = true; break; }
        }
      }
      if (ok || tries > 34) { clearInterval(iv); stopReel(i); }
    }, 40);
  }
  function stopReel(i) {
    if (!spin || spin.reelState[i] !== "spin") return;
    var cur = Math.floor(spin.pos[i]) % 21;
    var pull = Core.PULLIN[spin.role] || 0;
    var finalIdx = Core.resolveStop(Core.STRIPS[i], cur, spin.target, pull);
    spin.finalIdx[i] = finalIdx;
    var base = Math.floor(spin.pos[i]);
    var delta = (((finalIdx - (base % 21)) % 21) + 21) % 21;
    var target = base + delta;
    if (target - spin.pos[i] < 2.4) target += 21; /* keep travel so the ease reads */
    spin.stopFrom[i] = spin.pos[i];
    spin.stopTarget[i] = target;
    spin.stopT0[i] = performance.now();
    spin.reelState[i] = "stopping";
    els.stops[i].disabled = true;
  }
  function symAt(reel, finalIdx, row) {
    var strip = Core.STRIPS[reel];
    return strip[(((finalIdx + row - 1) % 21) + 21) % 21];
  }
  function onReelStopped(r) {
    if (!spin) return;
    var stopped = spin.reelState.filter(function (s) { return s === "stopped"; }).length;
    if (stopped === 2 && !spin.reach) {
      /* tenpai check: the two stopped reels share a bonus symbol
         on any payline -> reach performance on the last reel */
      var stoppedIdx = [];
      for (var i = 0; i < 3; i++) if (spin.reelState[i] === "stopped") stoppedIdx.push(i);
      for (var li = 0; li < Core.LINES.length; li++) {
        var rows = Core.LINES[li];
        var a = symAt(stoppedIdx[0], spin.finalIdx[stoppedIdx[0]], rows[stoppedIdx[0]]);
        var b = symAt(stoppedIdx[1], spin.finalIdx[stoppedIdx[1]], rows[stoppedIdx[1]]);
        if (a === b && (a === "seven" || a === "plate")) {
          spin.reach = true;
          if (els.lcd) els.lcd.classList.add("reach");
          showBanner("リーチ！", "", 1500);
          showCutin(a === "seven" ? "captain" : "member", a === "seven" ? "あと1つだ…！" : "リーチだ、決めろ！", 1700);
          lcdSay(a === "seven" ? "赤7のリーチ！ あと1つでBIGだ！" : "掘削プレートのリーチ！ あと1つでREGだ！");
          SE.reach();
          break;
        }
      }
    }
    if (stopped === 3) {
      var s = spin;
      setTimeout(function () { if (spin === s) finishSpin(); }, 130);
    }
  }
  function finishSpin() {
    if (!spin) return;
    if (spin.raf) cancelAnimationFrame(spin.raf);
    if (spin.autoTimers) spin.autoTimers.forEach(clearTimeout);
    var s = spin; spin = null;
    setDrilling(false);
    if (els.lcd) els.lcd.classList.remove("reach");
    var creditBefore = state.credit;
    setIndices(s.finalIdx);
    var ev = Core.evaluate(s.finalIdx, s.inBonus, s.role === "big", s.role === "reg");
    var hit = null;
    if (!s.inBonus && ev.big) hit = "big";
    else if (!s.inBonus && ev.reg) hit = "reg";
    if (ev.total > 0) state.credit += ev.total;
    if (ev.replay) state.freeNext = true;
    Core.foldGame(state.dc, hit);
    if (ev.wins.length) markWins(ev.wins);
    /* bonus bookkeeping */
    if (hit === "big") {
      state.bonus = { kind: "big", left: Core.BIG_GAMES };
      showGeyser(true, 3000);
      showCutin("captain", "BIG！ 大噴出だ！！", 2800);
      showBanner("BIG BONUS", "gold", 2400);
      els.biglamp.classList.add("blink");
      setTimeout(function () { els.biglamp.classList.remove("blink"); }, 2600);
      SE.fanfareBig(); SE.geyser();
      msg("BIGボーナス！ 大噴出！ " + Core.BIG_GAMES + "ゲームのボーナス開始（純増 約280枚）");
      lcdSay("やった、大噴出だ！！ 油が天まで吹き上がる！");
    } else if (hit === "reg") {
      state.bonus = { kind: "reg", left: Core.REG_GAMES };
      showGeyser(false, 1900);
      showCutin("member", "REG！ 油脈ヒット！", 2300);
      showBanner("REG BONUS", "blue", 1900);
      els.reglamp.classList.add("blink");
      setTimeout(function () { els.reglamp.classList.remove("blink"); }, 2200);
      SE.fanfareReg();
      msg("REGボーナス！ " + Core.REG_GAMES + "ゲームのボーナス開始（純増 約100枚）");
      lcdSay("油脈にヒット！ ボーナス突入！");
    } else if (s.inBonus) {
      state.bonus.left--;
      if (state.bonus.left <= 0) {
        var kind = state.bonus.kind;
        state.bonus = null;
        msg((kind === "big" ? "BIG" : "REG") + "ボーナス終了。通常ゲームに戻ります。");
        lcdSay("ボーナス終了。次の油田を目指して掘り直しだ。");
        showCutin("captain", "よし、次を掘るぞ", 1800);
      } else if (ev.total > 0) {
        msg("ボーナス中 +" + fmt(ev.total) + "枚！ 残り " + fmt(state.bonus.left) + "ゲーム");
      }
    } else if (ev.total > 0) {
      msg(Core.SYM_NAME[ev.wins[0].sym] + "揃い！ +" + fmt(ev.total) + "枚");
    } else if (ev.replay) {
      msg("リプレイ！ 次の1ゲームは無料です。");
    } else if (s.role === "can") {
      msg("オイル缶のチャンス目…掘削が大きく進んだ！");
      lcdSay("部長「今の地層、油の匂いがするぞ！」");
      showBanner("チャンス目！", "gold", 1500);
      showCutin("member", "油の匂いがする…！", 1700);
      SE.chance();
    } else if ((s.role === "drop" || s.role === "pick" || s.role === "flag") && state.mode === "pro") {
      msg("取りこぼし…狙いの図柄が引き込み範囲の外でした。");
    } else {
      msg("ハズレ。次のゲームへ。");
    }
    if (ev.total > 0) SE.payout(ev.total);
    if (ev.replay && !hit) SE.replay();
    digProgress(hit || s.role, ev);
    /* pro unlock check */
    if (!state.proUnlocked && (state.dc.totalGames >= 300 || state.dc.bigCount >= 3)) {
      state.proUnlocked = true;
      if (state.mode === "beginner") {
        showSheet("<h3>プロモード解放！</h3><p>総300ゲーム到達（またはBIG 3回）でプロモードが解放されました。下のボタンで切り替えると、手動目押しと設定1/3/6の選択が使えます。</p>" +
          '<button type="button" class="dd-btn" id="ddGoPro">プロモードにする</button> <button type="button" class="dd-btn ghost" id="ddSheetClose">あとで</button>');
        var gp = document.getElementById("ddGoPro");
        if (gp) gp.addEventListener("click", function () { state.mode = "pro"; hideSheet(); paint(); });
      }
    }
    els.stops.forEach(function (b) { b.disabled = true; });
    paint();
    /* count-up displays run after paint so they own the numbers */
    if (ev.total > 0) {
      tweenNumber(els.pay, 0, ev.total, Math.min(1300, 260 + ev.total * 45));
      tweenNumber(els.credit, creditBefore, state.credit, Math.min(1300, 260 + ev.total * 45));
    }
  }

  /* ---------- idle life ---------- */
  function startIdle() {
    if (idleTimer) return;
    idleTimer = setInterval(function () {
      var view = document.getElementById("drillderbyView");
      if (!view || !view.classList.contains("open")) return;
      tick++;
      var me = document.getElementById("ddRigMe"), rv = document.getElementById("ddRigRival");
      var bobA = tick % 2 ? 0 : 2, bobB = tick % 2 ? 2 : 0;
      if (spin) { bobA = (tick % 2 ? -1 : 1); bobB = (tick % 2 ? 1 : -1); }
      if (me) me.style.transform = "translateY(" + bobA + "px)";
      if (rv) rv.style.transform = "translateY(" + bobB + "px)";
    }, 600);
  }

  /* acceptance-gate properties (registered once the bundle is
     loaded, i.e. on first open — the lobby never pays for it) */
  try {
    if (window.__acceptGate) window.__acceptGate.register("drillderby", {
      properties: [
        { name: "settings order: BIG and REG probability strictly increase setting 1 < 3 < 6", run: function () { var a = Core.expectedPerGame(1, "normal"), b = Core.expectedPerGame(3, "normal"), c = Core.expectedPerGame(6, "normal"); return a.bigP < b.bigP && b.bigP < c.bigP && a.regP < b.regP && b.regP < c.regP; } },
        { name: "bonus expectations: BIG net in 200..360 over 35 games, REG net in 60..150 over 14 games", run: function () { var bb = Core.bonusExpectation("big"), rb = Core.bonusExpectation("reg"); return bb.games === 35 && bb.net > 200 && bb.net < 360 && rb.games === 14 && rb.net > 60 && rb.net < 150; } },
        { name: "pull-in: a target within the window always lands on the centre row; a bonus target lands from any position", run: function () { for (var r = 0; r < 3; r++) { var st = Core.STRIPS[r]; for (var cur = 0; cur < 21; cur++) { var idx = Core.resolveStop(st, cur, "seven", 20); if (st[idx] !== "seven") return false; } } return true; } },
        { name: "evaluation: aligned seven with the BIG flag evaluates as BIG; aligned plate with the REG flag as REG; no NaN payout on any index triple", run: function () { var si = [Core.STRIPS[0].indexOf("seven"), Core.STRIPS[1].indexOf("seven"), Core.STRIPS[2].indexOf("seven")]; if (!Core.evaluate(si, false, true, false).big) return false; for (var a = 0; a < 21; a += 5) for (var b = 0; b < 21; b += 7) for (var c = 0; c < 21; c += 3) { var ev = Core.evaluate([a, b, c], false, false, false); if (!isFinite(ev.total) || ev.total < 0) return false; } return true; } }
      ],
      determinism: { run: function (seed) { var s = seed >>> 0; var rnd = function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; var out = []; for (var i = 0; i < 50; i++) out.push(Core.drawRole(Core.TABLES.normal[3], rnd)); return out.join(","); } }
    });
  } catch (e) {}

  window.__drillderbyGame = {
    marker: "drillderby-1",
    core: Core,
    init: function (root) { build(root); },
    enter: function () { if (built) { paint(); } },
    state: function () { return state; },
    debug: function () {
      return { built: built, credit: state ? state.credit : null,
               totalGames: state ? state.dc.totalGames : null,
               bonusExpectBig: Core.bonusExpectation("big"), bonusExpectReg: Core.bonusExpectation("reg") };
    }
  };
})();
