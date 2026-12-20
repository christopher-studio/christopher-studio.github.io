/* ===== BN-607: RetroCoreV2 =====
   Pure core for the retro game tile (marker bn607-core-1).
   Canonical home of: the extension -> EmulatorJS core table
   (18 extensions -> 10 cores, values verbatim from the former
   module 05 CORES table), the shelf table (verbatim from the
   former module 06 SYS table), the .bin byte sniff, the boot
   descriptor (skin / layout / aspect / BIOS need / EJS key
   ledger), the save-backup signature, the lab system table
   and the room-code generator.
   The core is pure: no DOM, no storage, no IndexedDB, no
   coins, no clock, and no direct random source - the room
   code generator receives its next() function from the shell
   (which supplies an ARCADE_RNG stream). */
(function () {
"use strict";
var EXT_TABLE = Object.freeze({
  nes: Object.freeze({ core: "nes", label: "ファミコン" }),
  smc: Object.freeze({ core: "snes", label: "スーパーファミコン" }),
  sfc: Object.freeze({ core: "snes", label: "スーパーファミコン" }),
  gb: Object.freeze({ core: "gb", label: "ゲームボーイ" }),
  gbc: Object.freeze({ core: "gb", label: "ゲームボーイカラー" }),
  gba: Object.freeze({ core: "gba", label: "ゲームボーイアドバンス" }),
  md: Object.freeze({ core: "segaMD", label: "メガドライブ" }),
  gen: Object.freeze({ core: "segaMD", label: "メガドライブ" }),
  smd: Object.freeze({ core: "segaMD", label: "メガドライブ" }),
  sms: Object.freeze({ core: "segaMS", label: "マスターシステム" }),
  gg: Object.freeze({ core: "segaGG", label: "ゲームギア" }),
  n64: Object.freeze({ core: "n64", label: "Nintendo 64（実験的）" }),
  z64: Object.freeze({ core: "n64", label: "Nintendo 64（実験的）" }),
  v64: Object.freeze({ core: "n64", label: "Nintendo 64（実験的）" }),
  bin: Object.freeze({ core: "psx", label: "PlayStation（実験的）" }),
  cue: Object.freeze({ core: "psx", label: "PlayStation（実験的）" }),
  chd: Object.freeze({ core: "psx", label: "PlayStation（実験的）" }),
  nds: Object.freeze({ core: "desmume2015", label: "ニンテンドーDS" })
});
var SHELF_TABLE = Object.freeze({
  nes: Object.freeze(["nes", "ファミコン"]), smc: Object.freeze(["snes", "スーパーファミコン"]), sfc: Object.freeze(["snes", "スーパーファミコン"]),
  gb: Object.freeze(["gb", "ゲームボーイ"]), gbc: Object.freeze(["gb", "ゲームボーイカラー"]), gba: Object.freeze(["gba", "ゲームボーイアドバンス"]),
  md: Object.freeze(["segaMD", "メガドライブ"]), gen: Object.freeze(["segaMD", "メガドライブ"]), smd: Object.freeze(["segaMD", "メガドライブ"]),
  bin: Object.freeze(["segaMD", "メガドライブ"]), sms: Object.freeze(["segaMS", "マスターシステム"]), gg: Object.freeze(["segaGG", "ゲームギア"]),
  n64: Object.freeze(["n64", "Nintendo 64"]), z64: Object.freeze(["n64", "Nintendo 64"]), v64: Object.freeze(["n64", "Nintendo 64"]),
  nds: Object.freeze(["desmume2015", "ニンテンドーDS"])
});
var SKIN_BY_EXT = Object.freeze({
  gb: "gb", gbc: "gb", nes: "nes", sfc: "snes", smc: "snes", gba: "gba",
  md: "md", gen: "md", smd: "md", gg: "gg", sms: "gg", nds: "ds"
});
var SKIN_BY_CORE = Object.freeze({ nes: "nes", gb: "gb", snes: "snes", gba: "gba", segaMD: "md", segaMS: "gg", segaGG: "gg", desmume2015: "ds" });
var LAB_SYSTEMS = Object.freeze([
  Object.freeze({ exts: Object.freeze(["gb", "gbc"]), id: "gb", ja: "ゲームボーイ" }),
  Object.freeze({ exts: Object.freeze(["gba"]), id: "gba", ja: "ゲームボーイアドバンス" }),
  Object.freeze({ exts: Object.freeze(["nes", "fds"]), id: "nes", ja: "ファミコン" }),
  Object.freeze({ exts: Object.freeze(["smc", "sfc"]), id: "snes", ja: "スーパーファミコン" }),
  Object.freeze({ exts: Object.freeze(["nds"]), id: "nds", ja: "ニンテンドーDS" }),
  Object.freeze({ exts: Object.freeze(["bin", "md", "gen", "smd"]), id: "md", ja: "メガドライブ" }),
  Object.freeze({ exts: Object.freeze(["zip", "7z"]), id: "archive", ja: "アーカイブ" })
]);
var EJS_KEYS = Object.freeze([
  "EJS_player", "EJS_core", "EJS_gameUrl", "EJS_gameName", "EJS_pathtodata",
  "EJS_color", "EJS_startOnLoaded", "EJS_volume", "EJS_biosUrl",
  "EJS_disableDatabases", "EJS_cheats", "EJS_defaultOptions",
  "EJS_defaultControls", "EJS_ready", "EJS_onGameStart"
]);
var CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
function extOf(name) {
  var m = /\.([a-z0-9]+)$/i.exec(name || "");
  return m ? m[1].toLowerCase() : "";
}
/* .bin sniff, verbatim rules: "SEGA" at 0x100 wins; otherwise a
   SNES internal header (LoROM 0x7FC0 / HiROM 0xFFC0, +0x200 with
   a copier header) whose checksum XOR complement is 0xFFFF with
   a non-zero checksum; otherwise the Mega Drive default. */
function sniffBin(buf) {
  try {
    var u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf || []);
    if (u8.length > 0x110) {
      var s = "";
      for (var i = 0x100; i < 0x104; i++) s += String.fromCharCode(u8[i]);
      if (s === "SEGA") return { core: "segaMD", reason: "bin-sniff-sega" };
    }
    var offs = [0x7FC0, 0xFFC0, 0x81C0, 0x101C0];
    for (var j = 0; j < offs.length; j++) {
      var off = offs[j];
      if (off + 32 <= u8.length) {
        var comp = u8[off + 0x1C] | (u8[off + 0x1D] << 8);
        var chk = u8[off + 0x1E] | (u8[off + 0x1F] << 8);
        if (chk !== 0 && (chk ^ comp) === 0xFFFF) return { core: "snes", reason: "bin-sniff-snes" };
      }
    }
  } catch (e) {}
  return { core: "segaMD", reason: "bin-sniff-default" };
}
function coreInfoFor(name, bytes) {
  var ext = extOf(name);
  if (ext === "bin" && bytes) {
    var sn = sniffBin(bytes);
    return { core: sn.core, label: sn.core === "snes" ? "スーパーファミコン" : "メガドライブ", ext: ext, reason: sn.reason };
  }
  var t = EXT_TABLE[ext];
  if (!t) return null;
  return { core: t.core, label: t.label, ext: ext, reason: ext === "bin" ? "bin-default-psx" : "ext-table" };
}
function shelfInfoFor(name, buf) {
  var ext = extOf(name);
  if (ext === "bin") {
    var sn = sniffBin(buf);
    return { core: sn.core, label: sn.core === "snes" ? "スーパーファミコン" : "メガドライブ", ext: ext, reason: sn.reason };
  }
  var s = SHELF_TABLE[ext];
  return s ? { core: s[0], label: s[1], ext: ext, reason: "ext-table" } : null;
}
function sysLabel(name) {
  var ext = extOf(name);
  if (ext === "bin") return "MD／SFC（起動時に判定）";
  var s = SHELF_TABLE[ext];
  return s ? s[1] : (ext.toUpperCase() || "ファイル");
}
function bootDescriptor(info, ext) {
  if (!info || !info.core) return null;
  var core = info.core;
  ext = ext || info.ext || "";
  var skin = SKIN_BY_EXT[ext] || SKIN_BY_CORE[core] || "snes";
  var layout = "ab";
  if (core === "desmume2015") layout = "ds";
  else if (core === "snes" || core === "psx") layout = "xyba";
  else if (core === "gba") layout = "ab-lr";
  else if (core === "segaMD") layout = "abc";
  else if (core === "n64") layout = "ab-lr";
  var aspect = "4 / 3", aspectNum = 1.3333;
  if (core === "desmume2015") { aspect = "2 / 3"; aspectNum = 0.6667; }
  else if (ext === "gb" || ext === "gbc" || ext === "gg" || core === "gb" || core === "segaGG") { aspect = "10 / 9"; aspectNum = 1.1111; }
  else if (ext === "gba" || core === "gba") { aspect = "3 / 2"; aspectNum = 1.5; }
  return {
    core: core, ext: ext, skin: skin, layout: layout,
    aspect: aspect, aspectNum: aspectNum,
    needsBios: core === "psx", ds: core === "desmume2015",
    color: core === "desmume2015" ? "#64798c" : "#e8503a",
    reason: info.reason || "ext-table",
    ejsKeys: EJS_KEYS.slice()
  };
}
function verifyBootKeys(keys) {
  var have = {};
  (keys || []).forEach(function (k) { have[k] = 1; });
  var missing = EJS_KEYS.filter(function (k) { return !have[k]; });
  var extra = (keys || []).filter(function (k) { return EJS_KEYS.indexOf(k) < 0; });
  return { ok: missing.length === 0 && extra.length === 0, missing: missing, extra: extra };
}
function saveSig(bytes) {
  var u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
  var h = 0;
  for (var i = 0; i < u8.length; i++) h = (h * 31 + u8[i]) >>> 0;
  return { hash: h, len: u8.length, sig: h + ":" + u8.length };
}
function needsRestore(live, backup) {
  if (!backup) return false;
  if (!live) return true;
  return live.hash !== backup.hash || live.len !== backup.len;
}
function fnv1a36(str) {
  var h = 0x811c9dc5;
  str = String(str || "");
  for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return (h >>> 0).toString(36);
}
function labSystemOf(name) {
  var ext = extOf(name);
  for (var i = 0; i < LAB_SYSTEMS.length; i++) if (LAB_SYSTEMS[i].exts.indexOf(ext) >= 0) return LAB_SYSTEMS[i].id;
  return "other";
}
function genCode(next) {
  var c = "";
  for (var i = 0; i < 4; i++) c += CODE_CHARS[Math.floor(next() * CODE_CHARS.length)];
  return c;
}
function reasonJa(reason) {
  switch (reason) {
    case "bin-sniff-sega": return ".bin をバイト判定でメガドライブとして起動";
    case "bin-sniff-snes": return ".bin をバイト判定でスーパーファミコンとして起動";
    case "bin-sniff-default": return ".bin をバイト判定でメガドライブとして起動";
    default: return "";
  }
}
function fixedVector() {
  var sega = new Uint8Array(1024); sega[0x100] = 83; sega[0x101] = 69; sega[0x102] = 71; sega[0x103] = 65;
  var snes = new Uint8Array(0x8000); var comp = 0x1111, chk = 0xFFFF ^ comp;
  snes[0x7FC0 + 0x1C] = comp & 255; snes[0x7FC0 + 0x1D] = comp >> 8;
  snes[0x7FC0 + 0x1E] = chk & 255; snes[0x7FC0 + 0x1F] = chk >> 8;
  var plain = new Uint8Array(1024);
  var table = {};
  Object.keys(EXT_TABLE).forEach(function (k) { table[k] = EXT_TABLE[k].core; });
  var skins = {};
  ["gb", "nes", "sfc", "gba", "md", "gg", "nds"].forEach(function (e) {
    var d = bootDescriptor(coreInfoFor("x." + e), e); skins[e] = { skin: d.skin, aspect: d.aspect, layout: d.layout };
  });
  return {
    sniffSega: sniffBin(sega), sniffSnes: sniffBin(snes), sniffPlain: sniffBin(plain),
    sigEmpty: saveSig(new Uint8Array(0)), sigAbc: saveSig(new Uint8Array([97, 98, 99])),
    labSessionId: "s" + fnv1a36("a.gbc|1000|5"),
    table: table, skins: skins, ejsKeyCount: EJS_KEYS.length
  };
}
function selfTest() {
  var checks = [];
  function ck(name, ok) { checks.push({ name: name, ok: !!ok }); }
  var v = fixedVector();
  var exts = Object.keys(EXT_TABLE);
  ck("18 extensions each map to exactly one core; unknown ext is null", exts.length === 18 && exts.every(function (e) { var i = coreInfoFor("x." + e); return !!i && !!i.core; }) && coreInfoFor("x.xyz") === null && coreInfoFor("noext") === null);
  ck("10 distinct cores", (function () { var s = {}; exts.forEach(function (e) { s[EXT_TABLE[e].core] = 1; }); return Object.keys(s).length === 10; })());
  ck("sniff SEGA -> segaMD", v.sniffSega.core === "segaMD" && v.sniffSega.reason === "bin-sniff-sega");
  ck("sniff SNES header -> snes", v.sniffSnes.core === "snes" && v.sniffSnes.reason === "bin-sniff-snes");
  ck("sniff plain 1024B -> segaMD default", v.sniffPlain.core === "segaMD" && v.sniffPlain.reason === "bin-sniff-default");
  ck("SEGA priority over SNES header", (function () { var b = new Uint8Array(0x8000); b[0x100] = 83; b[0x101] = 69; b[0x102] = 71; b[0x103] = 65; var c = 0x1111, k = 0xFFFF ^ c; b[0x7FC0 + 0x1C] = c & 255; b[0x7FC0 + 0x1D] = c >> 8; b[0x7FC0 + 0x1E] = k & 255; b[0x7FC0 + 0x1F] = k >> 8; return sniffBin(b).core === "segaMD"; })());
  ck("bin without bytes keeps the picker psx default", coreInfoFor("x.bin").core === "psx" && coreInfoFor("x.bin").reason === "bin-default-psx");
  ck("sig empty = 0, abc = 96354", v.sigEmpty.hash === 0 && v.sigEmpty.sig === "0:0" && v.sigAbc.hash === 96354 && v.sigAbc.sig === "96354:3");
  ck("needsRestore: same sig no, different yes, missing live yes", !needsRestore({ hash: 5, len: 3 }, { hash: 5, len: 3 }) && needsRestore({ hash: 6, len: 3 }, { hash: 5, len: 3 }) && needsRestore(null, { hash: 5, len: 3 }) && !needsRestore({ hash: 5, len: 3 }, null));
  ck("lab session id vector", v.labSessionId === "s1hgrr62");
  ck("labSystemOf vectors", labSystemOf("a.gbc") === "gb" && labSystemOf("x.zip") === "archive" && labSystemOf("y.fds") === "nes" && labSystemOf("z.sms") === "other" && labSystemOf("w.bin") === "md");
  ck("skin/aspect vectors", v.skins.gb.skin === "gb" && v.skins.gb.aspect === "10 / 9" && v.skins.nds.skin === "ds" && v.skins.nds.aspect === "2 / 3" && v.skins.gba.aspect === "3 / 2" && v.skins.nes.aspect === "4 / 3" && v.skins.md.layout === "abc");
  ck("boot ledger: 15 keys, full set verifies, a missing key is reported", EJS_KEYS.length === 15 && verifyBootKeys(EJS_KEYS.slice()).ok && verifyBootKeys(EJS_KEYS.slice(1)).missing.length === 1);
  ck("genCode is a pure function of next()", genCode(function () { return 0; }) === "AAAA" && genCode(function () { return 0.999; }) === "9999" && /^[A-HJ-KM-NP-Z2-9]{4}$/.test(genCode(function () { return 0.42; })));
  ck("core never touches coins", !("earn" in window.RetroCoreV2 || "settle" in window.RetroCoreV2 || "ledger" in window.RetroCoreV2));
  var passed = checks.filter(function (c) { return c.ok; }).length;
  return { passed: passed, total: checks.length, checks: checks };
}
window.RetroCoreV2 = {
  marker: "bn607-core-1",
  EXT_TABLE: EXT_TABLE, SHELF_TABLE: SHELF_TABLE, EJS_KEYS: EJS_KEYS,
  LAB_SYSTEMS: LAB_SYSTEMS, CODE_CHARS: CODE_CHARS,
  extOf: extOf, sniffBin: sniffBin, coreInfoFor: coreInfoFor,
  shelfInfoFor: shelfInfoFor, sysLabel: sysLabel,
  bootDescriptor: bootDescriptor, verifyBootKeys: verifyBootKeys,
  saveSig: saveSig, needsRestore: needsRestore,
  fnv1a36: fnv1a36, labSystemOf: labSystemOf, genCode: genCode,
  reasonJa: reasonJa, fixedVector: fixedVector, selfTest: selfTest
};
})();
