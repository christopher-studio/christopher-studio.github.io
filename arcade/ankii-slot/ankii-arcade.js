// ankii-arcade.js — ARCADE integration for the GitHub Pages copy of
// 『太古決戦 アンキィ覚醒』 (BN-818). Ships only inside
// arcade/ankii-slot/; the canonical standalone build
// (~/workspace/new-slot-2026-12-23/index.html) never sees this file.
//
// Mirrors the Buzan slot's GitHub integration (buzan_gh_shim.js +
// COIN-SYNC.md), adapted to this game's shape:
//   - The game has no server save and no wallet of its own, so the
//     wallet IS ARCADE's localStorage "arcade-points-v1"
//     (balance / balTs), read and written directly on this origin.
//     Other fields of the store are preserved untouched; malformed
//     values are skipped silently; no path ever zeroes or resets a
//     balance (COIN-SYNC.md §4 failure discipline).
//   - ?coinsync=&cst= intake on load, same rules as the lobby's own
//     intake (module 26): first link adopts MAX once, latched by
//     coinSyncSeen; afterwards last-writer-wins by cst; a stamp more
//     than 24h in the future is treated as "now"; params are
//     stripped after intake so a reload never re-applies them.
//   - CREDIT （枚） <-> coin conversion at the Buzan medal rate
//     (COIN-SYNC.md §1): 10 coins -> 25 medals (1 medal = 0.4
//     coins), round-trip equal. Lend charges coins up front
//     （貸出 50/100/500 枚 = 20/40/200 コイン; insufficient balance
//     blocks the lend, like Buzan's 「コインが足りません」). Cashout
//     （精算） returns floor(max(0, credit - 100) * 0.4) coins: the
//     session's free 100-medal starting stack is the game's own
//     grant, so it is excluded from the conversion — a player is
//     never charged for it, and every lent medal is refundable at
//     the same rate. Sub-coin remainders (< 2.5 medals) stay with
//     the house, the same floor Buzan's settle applies.
//   - Header bar in the Buzan grammar: an "ARCADEへ戻る" pill
//     (Buzan's exact colours: black/50 bg, #8fd0ff text, #3d5875
//     ring) that navigates to the ARCADE lobby carrying the current
//     balance as ?coinsync=&cst=, plus a wallet chip showing the
//     shared coin balance. The bar is also the boot overlay's
//     escape route while the 4.69 MB document loads.
//
// Exposes window.ANKII_ARCADE for the two one-line hooks inside the
// game file (lend guard/charge, cashout settle). Every hook is
// guarded by the game with `window.ANKII_ARCADE &&`, so if this
// file is missing the game plays standalone exactly as before.
(function () {
  "use strict";
  var ARCADE_KEY = "arcade-points-v1";
  var LOBBY_URL = "https://christopher-studio.github.io/arcade/";
  var COIN_PER_MEDAL = 0.4; // 10 coins -> 25 medals (Buzan rate)
  var FREE_STACK = 100;     // the game's own per-session grant （枚）

  function isInt(n) { return typeof n === "number" && isFinite(n) && Math.floor(n) === n; }

  function readStore() {
    try {
      var s = localStorage.getItem(ARCADE_KEY);
      if (!s) return null;
      var o = JSON.parse(s);
      return o && typeof o === "object" ? o : null;
    } catch (e) { return null; }
  }
  function writeStore(o) {
    try { localStorage.setItem(ARCADE_KEY, JSON.stringify(o)); } catch (e) {}
  }
  function balanceOf(o) { return o && isInt(o.balance) && o.balance >= 0 ? o.balance : null; }

  /* ---- ?coinsync intake (COIN-SYNC.md §4) ---- */
  (function intake() {
    var params;
    try { params = new URLSearchParams(location.search); } catch (e) { return; }
    if (params.get("coinsync") === null && params.get("cst") === null) return;
    var csRaw = params.get("coinsync"), cstRaw = params.get("cst");
    var bal = null, ts = null;
    if (csRaw !== null && /^\d+$/.test(csRaw)) bal = parseInt(csRaw, 10);
    if (cstRaw !== null && /^\d+$/.test(cstRaw)) ts = parseInt(cstRaw, 10);
    if (bal !== null && ts !== null && isFinite(bal) && isFinite(ts)) {
      if (ts > Date.now() + 86400000) ts = Date.now();
      var o = readStore() || {};
      var cur = balanceOf(o);
      var curTs = isInt(o.balTs) && o.balTs > 0 ? o.balTs : 0;
      var applied = false;
      if (!o.coinSyncSeen) {
        if (cur === null || bal > cur) o.balance = bal;
        o.coinSyncSeen = true;
        if (ts > curTs) o.balTs = ts;
        applied = true;
      } else if (ts > curTs) {
        o.balance = bal;
        o.balTs = ts;
        applied = true;
      }
      if (applied) writeStore(o);
    }
    try {
      params.delete("coinsync");
      params.delete("cst");
      var qs = params.toString();
      history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
    } catch (e) {}
  })();

  /* ---- wallet operations ---- */
  function balance() { return balanceOf(readStore()); }

  function setBalance(next) {
    var o = readStore() || {};
    o.balance = next;
    o.balTs = Date.now();
    writeStore(o);
    renderWallet();
  }

  // Charge a lend of n medals. Returns true when the lend may
  // proceed (coins deducted), false when the balance cannot cover
  // it. A missing/unreadable store is balance 0: the free stack
  // still plays, lends simply stay blocked until coins exist.
  function chargeLend(n) {
    var cost = Math.round(n * COIN_PER_MEDAL);
    var bal = balance();
    if (bal === null) bal = 0;
    if (bal < cost) return false;
    setBalance(bal - cost);
    return true;
  }

  // Cashout conversion: the stack above the free grant converts
  // back to coins at the same rate (floor; remainder stays).
  // Returns the coins credited (0 when nothing converts).
  function settleCredit(credit) {
    var over = Math.max(0, Math.floor(credit) - FREE_STACK);
    var coins = Math.floor(over * COIN_PER_MEDAL);
    var row = document.getElementById("cArcCoins");
    if (coins > 0) {
      var bal = balance();
      setBalance((bal === null ? 0 : bal) + coins);
    }
    if (row) row.textContent = coins > 0 ? "+" + coins + " コイン" : "±0 コイン";
    return coins;
  }

  /* ---- header bar (back button + wallet chip) ---- */
  function lobbyHref() {
    var o = readStore();
    var bal = balanceOf(o);
    var ts = o && isInt(o.balTs) && o.balTs > 0 ? o.balTs : 0;
    if (bal !== null && ts > 0) return LOBBY_URL + "?coinsync=" + bal + "&cst=" + ts;
    return LOBBY_URL;
  }
  function renderWallet() {
    var el = document.getElementById("ankiiWalletVal");
    if (!el) return;
    var bal = balance();
    el.textContent = bal === null ? "—" : String(bal);
  }
  function buildBar() {
    if (document.getElementById("ankiiArcadeBar")) return;
    var bar = document.createElement("div");
    bar.id = "ankiiArcadeBar";
    bar.innerHTML =
      '<a id="ankiiBack" href="' + LOBBY_URL + '">ARCADEへ戻る</a>' +
      '<span id="ankiiWallet">ARCADEコイン <b id="ankiiWalletVal">—</b></span>';
    var layout = document.querySelector(".layout");
    if (layout && layout.parentNode) layout.parentNode.insertBefore(bar, layout);
    else document.body.appendChild(bar);
    var back = document.getElementById("ankiiBack");
    // Build the handoff URL at click time (COIN-SYNC.md §3): the
    // balance may have changed since the bar was rendered.
    back.addEventListener("click", function () { back.href = lobbyHref(); });
    // The boot overlay's escape link gets the same live href.
    var bootBack = document.getElementById("ankiiBootBack");
    if (bootBack) bootBack.addEventListener("click", function () { bootBack.href = lobbyHref(); });
    renderWallet();
  }
  // Cashout modal: add the ARCADE coin row under 獲得 Pt.
  function buildCashRow() {
    var pt = document.getElementById("cPt");
    if (!pt || document.getElementById("cArcCoins")) return;
    var tr = pt.closest ? pt.closest("tr") : null;
    if (!tr || !tr.parentNode) return;
    var row = document.createElement("tr");
    row.innerHTML = '<td><b>ARCADEコイン</b></td><td class="n" id="cArcCoins">—</td>';
    tr.parentNode.insertBefore(row, tr.nextSibling);
  }

  function init() {
    buildBar();
    buildCashRow();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.ANKII_ARCADE = {
    balance: balance,
    chargeLend: chargeLend,
    settleCredit: settleCredit
  };
})();
