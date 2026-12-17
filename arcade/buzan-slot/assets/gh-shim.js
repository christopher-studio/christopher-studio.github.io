// gh-shim.js — GitHub Pages export shim for the Buzan slot.
//
// Injected by buzan_export.py into the GitHub copy only; the Muse space
// build never sees this file. It runs before the app bundle and:
//   1. Replaces the artifact server save (the getSave / putSave actions,
//      the game's ONLY server dependency) with localStorage on this
//      origin, key "buzan-slot-save-v1".
//   2. Keeps the wallet in sync with ARCADE on the same origin
//      (christopher-studio.github.io): the slot save's wallet/walletTs
//      and ARCADE's "arcade-points-v1" balance/balTs are reconciled
//      with the COIN-SYNC.md §4 discipline — first link adopts the
//      larger balance exactly once (coinSyncSeen latch), afterwards
//      last-writer-wins by timestamp. No path ever zeroes or resets a
//      balance; unknown or malformed values are skipped silently.
(function () {
  "use strict";
  var SAVE_KEY = "buzan-slot-save-v1";
  var ARCADE_KEY = "arcade-points-v1";

  function readJSON(key) {
    try {
      var s = localStorage.getItem(key);
      return s ? JSON.parse(s) : null;
    } catch (e) {
      return null;
    }
  }
  function writeJSON(key, obj) {
    try {
      localStorage.setItem(key, JSON.stringify(obj));
    } catch (e) {}
  }
  function isInt(n) {
    return typeof n === "number" && isFinite(n) && Math.floor(n) === n;
  }

  // First-link MAX merge (once, latched by coinSyncSeen). Returns true
  // when the two stores were merged.
  function firstLinkMerge(save, arc) {
    var merged = Math.max(save.wallet, arc.balance);
    var mergedTs = Math.max(
      isInt(save.walletTs) ? save.walletTs : 0,
      isInt(arc.balTs) ? arc.balTs : 0
    );
    save.wallet = merged;
    save.walletTs = mergedTs;
    save.coinSyncSeen = true;
    if (arc.balance !== merged || arc.balTs !== mergedTs) {
      arc.balance = merged;
      arc.balTs = mergedTs;
      writeJSON(ARCADE_KEY, arc);
    }
    return true;
  }

  // Reconcile before the app reads its save (getSave path).
  function reconcileSave(save) {
    if (!save || typeof save !== "object" || !isInt(save.wallet)) return save;
    var arc = readJSON(ARCADE_KEY);
    if (!arc || !isInt(arc.balance)) return save;
    var balTs = isInt(arc.balTs) ? arc.balTs : 0;
    var walletTs = isInt(save.walletTs) ? save.walletTs : 0;
    if (!save.coinSyncSeen) {
      firstLinkMerge(save, arc);
    } else if (balTs > walletTs) {
      save.wallet = arc.balance;
      save.walletTs = balTs;
    } else if (walletTs > balTs) {
      arc.balance = save.wallet;
      arc.balTs = walletTs;
      writeJSON(ARCADE_KEY, arc);
    }
    return save;
  }

  // After the app writes its save (putSave path): converge the stored
  // state with ARCADE. If the first link has not happened yet, merge
  // MAX into the stored save (takes effect on the app's next load; the
  // card URL handoff remains the same-session bootstrap). Otherwise
  // write the wallet through to ARCADE only when the save's timestamp
  // is at least as new as ARCADE's — a stale wallet never overwrites a
  // newer ARCADE balance.
  function convergeAfterPut(save) {
    if (!save || typeof save !== "object" || !isInt(save.wallet)) return save;
    var arc = readJSON(ARCADE_KEY);
    if (!arc || !isInt(arc.balance)) return save;
    if (!save.coinSyncSeen) {
      firstLinkMerge(save, arc);
      return save;
    }
    var walletTs = isInt(save.walletTs) ? save.walletTs : 0;
    var balTs = isInt(arc.balTs) ? arc.balTs : 0;
    if (walletTs >= balTs && arc.balance !== save.wallet) {
      arc.balance = save.wallet;
      arc.balTs = walletTs;
      writeJSON(ARCADE_KEY, arc);
    }
    return save;
  }

  function handleAction(action, args) {
    if (action === "getSave") {
      var raw = null;
      try {
        raw = localStorage.getItem(SAVE_KEY);
      } catch (e) {}
      if (raw === null) return { data: null };
      var save = null;
      try {
        save = JSON.parse(raw);
      } catch (e) {
        return { data: raw };
      }
      var before = JSON.stringify(save);
      reconcileSave(save);
      var after = JSON.stringify(save);
      if (after !== before) {
        try {
          localStorage.setItem(SAVE_KEY, after);
        } catch (e) {}
      }
      return { data: after };
    }
    if (action === "putSave") {
      var data = args && typeof args.data === "string" ? args.data : null;
      if (data !== null) {
        var parsed = null;
        try {
          parsed = JSON.parse(data);
        } catch (e) {}
        if (parsed) {
          var beforePut = JSON.stringify(parsed);
          convergeAfterPut(parsed);
          var afterPut = JSON.stringify(parsed);
          if (afterPut !== beforePut) data = afterPut;
        }
        try {
          localStorage.setItem(SAVE_KEY, data);
        } catch (e) {}
      }
      return { ok: true };
    }
    return null; // unknown action: fall through to the real fetch
  }

  var realFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    try {
      var url =
        typeof input === "string" ? input : (input && input.url) || "";
      var method =
        (init && init.method) ||
        (typeof input === "object" && input && input.method) ||
        "GET";
      if (method === "POST" && /(^|\/)actions([?#]|$)/.test(url)) {
        var bodyText =
          init && typeof init.body === "string" ? init.body : null;
        if (bodyText) {
          var payload = JSON.parse(bodyText);
          var result = handleAction(payload.action, payload.args || {});
          if (result !== null) {
            return Promise.resolve(
              new Response(JSON.stringify({ data: result }), {
                status: 200,
                headers: { "content-type": "application/json" },
              })
            );
          }
        }
      }
    } catch (e) {
      /* any shim error: fall through to the real fetch */
    }
    return realFetch(input, init);
  };
})();
