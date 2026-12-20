/* ===== BN-621: RemoteCoreV2 =====
   Pure core for the remote-connection family.
   Marker bn621-core-1.
   Canonical home of: (1) display-state derivation
   from module 10's 13 raw states for the three
   faces (display / remote / home), including the
   errType -> plain-text table verbatim from module
   11's rErrText; (2) the Hub message ledger (types
   that exist today, direction, required fields, seq
   use -- unknown types pass through untouched);
   (3) the seq rules (one shared counter, dedupe at
   or below the watermark, hello resets the
   watermark and adopts its own seq); (4) the room
   code rules (31-char set without I/L/O/0/1, exactly
   4 chars); (5) the system -> pad-layout derivation
   (sysFromCore / LAYOUT_BY_SYS / button visibility /
   gg glyphs), verbatim from module 11.
   Lane decisions (spec section 4, recorded in
   STATUS-BN621 before any remote state was
   touched): (1) Core scope is the five points
   above; the Registrar and the PeerJS connection
   itself stay OUT of the core (frozen side).
   (2) Face differences are absorbed by the `side`
   argument of deriveDisplayState: display keeps
   its openedOnce gate for unreachable and its
   reregistering flip on probe-failed, home keeps
   its 3-class clean status, remote keeps its
   phase / attempt wording and sticky-error
   suppression. (3) The ledger was measured from
   module 12's real dispatch branches (grep) plus
   module 11's pad / sys / hello. (4) Module 42's
   ICE copy stays untouched (separate family); the
   core never reads ICE_SERVERS. (5) Error / status
   wording is the current ja text verbatim (en is
   module 11/12's own existing fallback path); other
   languages stay module 31's separate decision.
   (6) Rule wording re-checked: module 38 has no
   dedicated remote screen; the remote notes live
   in the retro / lobby panels of modules 11/12 and
   match the implementation (pair once, 4-char code,
   supported games list) -- unchanged.
   Spec section 6: (1) the 3-stage lamps are the
   existing display, now fed by the core derivation
   (stages pass through verbatim, no new text);
   (2) the connected remote already shows the
   current game in one line (module 12, the
   hub remote readout) -- recorded as satisfied by
   the existing display, nothing added.
   The core never connects, never writes storage,
   points or ownership. Its only randomness is
   genCode's fallback when no next() is injected
   (display-only, never affects matches or records;
   spec section 5). Frozen (spec section 3): the
   whole connection spec (PeerJS + public broker,
   prefix arcade-retro-, ICE_SERVERS, every
   Registrar constant and rule, self-probe, ping /
   pong, retry, first-connection + handover), every
   save key and shape, the code format, message
   types and semantics, seq rules, stuck-input
   defences, per-system layouts, every public face,
   modules 42 and 225 untouched. */
(function (global) {
"use strict";
var MARKER = "bn621-core-1";
var RAW_STATES = ["connecting", "waiting", "connected", "closed", "reconnecting", "unreachable", "unstable", "error", "diag", "code-remade", "note", "retrying", "probe-failed"];
var CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
var CODE_RE = /^[A-HJ-KM-NP-Z2-9]{4}$/;
function validCode(c) { return typeof c === "string" && CODE_RE.test(c); }
function genCode(next) {
  var c = "";
  for (var i = 0; i < 4; i++) {
    var r = typeof next === "function" ? next() : Math.random();
    var idx = Math.floor(r * CODE_CHARS.length);
    if (idx < 0) idx = 0;
    if (idx >= CODE_CHARS.length) idx = CODE_CHARS.length - 1;
    c += CODE_CHARS[idx];
  }
  return c;
}
/* ---- error text table (module 11 rErrText verbatim) ---- */
function errTextKey(type) {
  switch (type) {
    case "server-error": case "socket-error": case "socket-closed": case "network": case "disconnected": return "network";
    case "peer-unavailable": return "peer-unavailable";
    case "connect-timeout": case "connect-failed": case "connection-closed": return "reach";
    default: return "other";
  }
}
function errText(type) {
  switch (errTextKey(type)) {
    case "network": return "接続サービスに届いてないみたい。ネット接続を確認して、もう一度つないでね。";
    case "peer-unavailable": return "表示側の受付が切れているみたい。表示側でARCADEを開き直してね";
    case "reach": return "相手に届かなかった。両方の回線を確認して、もう一度試してね";
    default: return "つなげなかった（" + type + "）。時間をおいてもう一度試してね。";
  }
}
/* ---- layout derivation (module 11 verbatim) ---- */
function sysFromCore(core, ext) {
  switch (core) {
    case "desmume2015": return "ds";
    case "segaMD": return "md";
    case "segaGG": case "segaMS": return "gg";
    case "gba": case "n64": return "gba";
    case "psx": case "snes": return "snes";
    case "gb": return "gb";
    case "nes": return "nes";
  }
  switch (ext) {
    case "gb": case "gbc": return "gb";
    case "nes": return "nes";
    case "gba": return "gba";
    case "md": case "gen": case "smd": return "md";
    case "gg": case "sms": return "gg";
    case "nds": return "ds";
    default: return "snes";
  }
}
var SYS_LABEL = { gb: "ゲームボーイ", nes: "ファミコン", gba: "ゲームボーイアドバンス", snes: "スーパーファミコン", ds: "ニンテンドーDS", md: "メガドライブ", gg: "ゲームギア" };
var LAYOUT_BY_SYS = { gb: "ab", nes: "ab", gba: "gba", snes: "snes", ds: "ds", md: "md", gg: "gg" };
function layoutFor(sys) { return LAYOUT_BY_SYS[sys] || "snes"; }
function buttonVisible(layout, role) {
  var showLR = layout === "snes" || layout === "ds" || layout === "gba";
  if (role === "a" || role === "b") return true;
  if ((role === "x" || role === "y") && (layout === "snes" || layout === "ds")) return true;
  if (role === "c" && layout === "md") return true;
  if ((role === "l" || role === "r") && showLR) return true;
  if (role === "select-wrap" && layout !== "md" && layout !== "gg") return true;
  return false;
}
function glyphFor(layout, role) {
  if (role === "a") return layout === "gg" ? "1" : "A";
  if (role === "b") return layout === "gg" ? "2" : "B";
  return role ? String(role).toUpperCase() : "";
}
/* ---- seq rules (module 11 display inlet verbatim semantics) ---- */
function seqAccept(state, msg) {
  var wm = state && typeof state.watermark === "number" ? state.watermark : 0;
  if (!msg) return { accept: false, watermark: wm, reset: false };
  if (msg.t === "hello") return { accept: true, watermark: typeof msg.seq === "number" ? msg.seq : 0, reset: true };
  if (typeof msg.seq === "number") {
    if (msg.seq <= wm) return { accept: false, watermark: wm, reset: false };
    return { accept: true, watermark: msg.seq, reset: false };
  }
  return { accept: true, watermark: wm, reset: false };
}
/* ---- Hub message ledger (measured from module 12 dispatch) ---- */
var LEDGER = {
  hello: { dir: "remote->display", seq: true, fields: ["t", "seq"] },
  ping: { dir: "both", seq: false, fields: ["t"] },
  pong: { dir: "both", seq: false, fields: ["t"] },
  pad: { dir: "remote->display", seq: true, fields: ["t", "i", "v", "seq"] },
  sys: { dir: "display->remote", seq: false, fields: ["t", "sys"] },
  game: { dir: "display->remote", seq: false, fields: ["t", "game"] },
  pair: { dir: "display->remote", seq: false, fields: ["t", "v", "lang", "prof"] },
  scene: { dir: "display->remote", seq: false, fields: ["t", "kind", "items"] },
  scenefocus: { dir: "display->remote", seq: false, fields: ["t", "i", "label", "kind"] },
  ui: { dir: "remote->display", seq: true, fields: ["t", "a"] },
  cur: { dir: "remote->display", seq: true, fields: ["t", "a"] },
  dstouch: { dir: "remote->display", seq: true, fields: ["t", "ph", "x", "y"] },
  chess: { dir: "remote->display", seq: true, fields: ["t", "a"] },
  mj: { dir: "remote->display", seq: true, fields: ["t"] },
  rubik: { dir: "remote->display", seq: true, fields: ["t"] },
  cubefall: { dir: "remote->display", seq: true, fields: ["t"] },
  kartgp: { dir: "remote->display", seq: true, fields: ["t"] },
  planet: { dir: "remote->display", seq: true, fields: ["t"] },
  chessstate: { dir: "display->remote", seq: false, fields: ["t", "chess"] },
  mjstate: { dir: "display->remote", seq: false, fields: ["t", "actions", "mj"] },
  planetstate: { dir: "display->remote", seq: false, fields: ["t", "active", "place", "near"] },
  cfstate: { dir: "display->remote", seq: false, fields: ["t", "status"] },
  kartstate: { dir: "display->remote", seq: false, fields: ["t", "mode"] }
};
function ledgerEntry(t) { var e = LEDGER[t]; if (!e) return null; return { dir: e.dir, seq: e.seq, fields: e.fields.slice() }; }
function ledgerTypes() { return Object.keys(LEDGER); }
/* ---- display-state derivation ---- */
function stagesOf(info) {
  var st = (info && info.stages) || {};
  return { svc: !!st.svc, mid: !!st.mid, data: !!st.data };
}
function deriveDisplay(info, prev) {
  prev = prev || {};
  var out = {
    state: prev.state || "idle", connected: !!prev.connected, openedOnce: !!prev.openedOnce,
    stages: stagesOf(info), errType: (info && info.errType) || null,
    releaseInputs: false, resetSeq: false, sendSys: false, codeRemade: false
  };
  switch (info && info.state) {
    case "connected":
      out.state = "connected"; out.connected = true; out.openedOnce = true; out.resetSeq = true; out.sendSys = true; break;
    case "waiting":
      out.connected = false; out.openedOnce = true; out.state = "waiting"; out.resetSeq = true;
      if (prev.connected) out.releaseInputs = true; break;
    case "probe-failed":
      out.connected = false; out.state = "reregistering";
      if (prev.connected) out.releaseInputs = true; break;
    case "unstable":
      out.state = "unstable"; out.releaseInputs = true; break;
    case "unreachable":
      if (!prev.openedOnce) out.state = "unreachable"; break;
    case "reconnecting":
      out.releaseInputs = true;
      if (prev.state !== "connected" && prev.state !== "unstable" && prev.state !== "unreachable") out.state = "reconnecting"; break;
    case "code-remade":
      out.codeRemade = true; break;
    case "connecting":
      out.state = "connecting"; break;
    default: break;
  }
  return out;
}
function deriveHome(D) {
  if (!D) return { cls: "err", labelKey: "load-failed", label: "エラー：接続サービスを読み込めませんでした。" };
  if (D.connected) return { cls: "ok", labelKey: "connected", label: "接続中：このままゲームを開いて遊べます。" };
  if (D.probeOk === false && D.state !== "reregistering" && D.state !== "unreachable" && D.state !== "error")
    return { cls: "wait", labelKey: "reconnecting", label: "接続中：つなぎ直しています…" };
  switch (D.state) {
    case "ready": case "waiting": return { cls: "wait", labelKey: "waiting", label: "待機中：スマホ側でコードを入れてください。" };
    case "connecting": case "hosting": return { cls: "wait", labelKey: "preparing", label: "接続中：準備をしています…" };
    case "reregistering": case "reconnecting": case "code-remade": case "unstable": return { cls: "wait", labelKey: "reconnecting", label: "接続中：つなぎ直しています…" };
    case "unreachable": return { cls: "err", labelKey: "unreachable", label: "エラー：接続サービスに届いていません。通信状態を確認してください。" };
    case "error": return { cls: "err", labelKey: "error", label: "エラー：接続で問題が起きました。再読み込みすると直ることがあります。" };
    default: return { cls: "wait", labelKey: "waiting", label: "待機中：スマホ側でコードを入れてください。" };
  }
}
function deriveRemote(info, prev) {
  prev = prev || {};
  var conn = !!prev.connected, sticky = !!prev.errSticky;
  var out = { labelKey: "none", attempt: 0, max: 0, errKey: null, errType: null, stages: stagesOf(info) };
  switch (info && info.state) {
    case "connecting":
      if (!conn && !sticky) {
        out.labelKey = info.phase === "connect" ? "searching" : info.phase === "found" ? "found" : info.phase === "register-done" ? "register-done" : "registering";
      } break;
    case "connected": out.labelKey = "connected"; break;
    case "closed": out.labelKey = "closed"; break;
    case "reconnecting":
      if (!conn && !sticky) { out.labelKey = "reconnecting"; out.attempt = Math.max(1, info.attempt || 1); } break;
    case "retrying":
      out.labelKey = "retrying"; out.attempt = info.attempt || 1; out.max = info.max || 3; break;
    case "diag":
      if (!conn && !sticky) {
        if (info.phase === "ice" || info.errType === "ice-failed" || info.errType === "ice-disconnected" || info.errType === "negotiation-failed") out.labelKey = "relay";
        else if (info.phase === "connect" || info.phase === "data") out.labelKey = "trying";
      } break;
    case "unstable": out.labelKey = "unstable"; break;
    case "error":
      if (!conn) {
        out.labelKey = "error";
        out.errType = info.origErrType || info.errType || "unknown";
        out.errKey = errTextKey(out.errType);
      } break;
    default: break;
  }
  return out;
}
function deriveDisplayState(side, info, prev) {
  if (side === "home") { var h = deriveHome(info); h.stages = stagesOf(info); return h; }
  if (side === "remote") return deriveRemote(info, prev);
  return deriveDisplay(info, prev);
}
function stableStringify(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(stableStringify).join(",") + "]";
  return "{" + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ":" + stableStringify(v[k]); }).join(",") + "}";
}
function selfTest() {
  var checks = [];
  function ck(name, ok) { checks.push({ name: name, ok: !!ok }); }
  ck("code-charset", CODE_CHARS.length === 31 && !/[ILO01]/.test(CODE_CHARS) && validCode("ABCD") && !validCode("ABC") && !validCode("ABCI") && !validCode("abcd"));
  var seed = 621;
  function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
  var genOk = true;
  for (var i = 0; i < 1000; i++) if (!validCode(genCode(rnd))) genOk = false;
  ck("code-gen-1000-valid", genOk && genCode(function () { return 0; }) === "AAAA" && genCode(function () { return 0.999; }) === "9999");
  ck("layout-vectors", layoutFor("gb") === "ab" && layoutFor("nes") === "ab" && layoutFor("gba") === "gba" && layoutFor("snes") === "snes" && layoutFor("ds") === "ds" && layoutFor("md") === "md" && layoutFor("gg") === "gg" && layoutFor("unknown") === "snes");
  ck("sysFromCore-vectors", sysFromCore("desmume2015") === "ds" && sysFromCore("segaMD") === "md" && sysFromCore("segaGG") === "gg" && sysFromCore("gba") === "gba" && sysFromCore("psx") === "snes" && sysFromCore(null, "nds") === "ds" && sysFromCore(null, "sfc") === "snes" && sysFromCore(null, "gbc") === "gb");
  ck("gg-glyphs-and-buttons", glyphFor("gg", "a") === "1" && glyphFor("gg", "b") === "2" && glyphFor("snes", "a") === "A" && buttonVisible("gg", "a") && !buttonVisible("gg", "select-wrap") && buttonVisible("md", "c") && !buttonVisible("md", "l") && buttonVisible("snes", "x"));
  var s = { watermark: 0 };
  var a1 = seqAccept(s, { t: "pad", seq: 1 }); s.watermark = a1.watermark;
  var a2 = seqAccept(s, { t: "pad", seq: 1 });
  var a3 = seqAccept(s, { t: "pad", seq: 5 }); s.watermark = a3.watermark;
  var a4 = seqAccept(s, { t: "hello", seq: 1 }); s.watermark = a4.watermark;
  var a5 = seqAccept(s, { t: "pad", seq: 2 });
  var a6 = seqAccept(s, { t: "ui" });
  ck("seq-rules", a1.accept && !a2.accept && a3.accept && a3.watermark === 5 && a4.reset && a4.watermark === 1 && a5.accept && a6.accept);
  ck("display-derive", deriveDisplayState("display", { state: "connected" }, {}).state === "connected" &&
    deriveDisplayState("display", { state: "probe-failed" }, { connected: true }).state === "reregistering" &&
    deriveDisplayState("display", { state: "unreachable" }, { openedOnce: true, state: "waiting" }).state === "waiting" &&
    deriveDisplayState("display", { state: "unreachable" }, { openedOnce: false }).state === "unreachable" &&
    deriveDisplayState("display", { state: "reconnecting" }, { state: "connected", connected: true }).state === "connected" &&
    deriveDisplayState("display", { state: "mystery" }, { state: "waiting" }).state === "waiting");
  ck("home-derive", deriveDisplayState("home", { connected: true }).cls === "ok" &&
    deriveDisplayState("home", { state: "waiting" }).labelKey === "waiting" &&
    deriveDisplayState("home", { state: "unreachable" }).cls === "err" &&
    deriveDisplayState("home", { state: "hosting" }).labelKey === "preparing" &&
    deriveDisplayState("home", null).cls === "err" &&
    deriveDisplayState("home", { probeOk: false, state: "waiting" }).labelKey === "reconnecting");
  ck("remote-derive", deriveDisplayState("remote", { state: "connecting", phase: "found" }, {}).labelKey === "found" &&
    deriveDisplayState("remote", { state: "diag", phase: "ice" }, {}).labelKey === "relay" &&
    deriveDisplayState("remote", { state: "retrying", attempt: 2, max: 3 }, {}).attempt === 2 &&
    deriveDisplayState("remote", { state: "error", origErrType: "peer-unavailable" }, {}).errKey === "peer-unavailable" &&
    deriveDisplayState("remote", { state: "connecting", phase: "connect" }, { connected: true }).labelKey === "none");
  ck("err-text-table", errTextKey("network") === "network" && errTextKey("peer-unavailable") === "peer-unavailable" && errTextKey("connect-timeout") === "reach" && errTextKey("whatever") === "other" && errText("peer-unavailable").indexOf("表示側の受付") === 0);
  ck("ledger-coverage", ["hello", "ping", "pong", "game", "pair", "scene", "scenefocus", "cur", "ui", "dstouch", "pad", "sys", "chess", "mj", "rubik", "cubefall", "kartgp", "planet", "chessstate", "mjstate", "planetstate", "cfstate", "kartstate"].every(function (t) { return !!ledgerEntry(t); }) && ledgerEntry("no-such-type") === null);
  ck("raw-states-13", RAW_STATES.length === 13);
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { total: checks.length, passed: passed, ok: passed === checks.length, checks: checks };
}
global.RemoteCoreV2 = {
  marker: MARKER, RAW_STATES: RAW_STATES.slice(),
  CODE_CHARS: CODE_CHARS, CODE_RE: CODE_RE, validCode: validCode, genCode: genCode,
  errTextKey: errTextKey, errText: errText,
  sysFromCore: sysFromCore, SYS_LABEL: SYS_LABEL, LAYOUT_BY_SYS: LAYOUT_BY_SYS, layoutFor: layoutFor,
  buttonVisible: buttonVisible, glyphFor: glyphFor,
  seqAccept: seqAccept, ledgerEntry: ledgerEntry, ledgerTypes: ledgerTypes,
  deriveDisplayState: deriveDisplayState, stableStringify: stableStringify, selfTest: selfTest
};
})(typeof window !== "undefined" ? window : globalThis);
