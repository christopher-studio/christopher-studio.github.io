/* cross-links-addon.js — ANIME ⇔ 他室 cross-room chips (2026-12-26 programme)
 * Data: cross-links-data.js (window.ANIME_CROSS_LINKS, keyed by ANIME w-number).
 * Follows the fictiontech-addon pattern (MCUR + #modal-body observer) and the
 * room's chip grammar (.re-chip pill). Canonical records:
 * ~/workspace/cross-room-links-2026-12-26/work/pair-02/03/06/07/08.json
 * Deep links: FILM ../film/#a=<signed base36 addrCodeOf(tmdb)>,
 * GAMES ../games/?card=<rawg id>, TRAVEL ../travel/?card=<cc>[&sec=<region>],
 * ART ../art/?work=<key>, COCKTAILS/TOBACCO room top (no inbound receiver). */
(function () {
  "use strict";
  var HEADING = {
    ja: "他の部屋でも", en: "In other rooms", ko: "다른 방에서도",
    es: "En otras salas", fr: "Dans d'autres salles", zh: "在其他房间",
    zht: "在其他房間", pt: "Em outras salas", de: "In anderen Räumen",
    it: "In altre stanze"
  };
  var ROOMNAME = { film: "FILM", games: "GAMES", travel: "TRAVEL", art: "ART", cocktails: "COCKTAILS", tobacco: "TOBACCO" };
  function lang() {
    try { return localStorage.getItem("studio-lang") || document.documentElement.lang || "ja"; }
    catch (e) { return document.documentElement.lang || "ja"; }
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pick(o) { var l = lang(); return (o && (o[l] || o.en || o.ja)) || ""; }
  var style = document.createElement("style");
  style.textContent = [
    ".xr-chips{display:flex;flex-wrap:wrap;gap:.35em;margin-top:2px}",
    ".xr-chip{border:1px solid rgba(128,128,128,.45);border-radius:999px;padding:.12em .6em;font-size:.88em;color:inherit;text-decoration:none;display:inline-block}",
    ".xr-chip .xr-room{font-size:.82em;letter-spacing:.08em;opacity:.75;margin-right:.45em}"
  ].join("\n");
  document.head.appendChild(style);
  function build(id) {
    var d = window.ANIME_CROSS_LINKS || {};
    var list = d[String(id)]; if (!list || !list.length) return "";
    var html = '<div class="xr-chips">' + list.map(function (e) {
      return '<a class="xr-chip" href="' + esc(e.href) + '"><span class="xr-room">' +
        esc(ROOMNAME[e.room] || e.room) + "</span>" + esc(pick(e.label)) + "</a>";
    }).join("") + "</div>";
    return '<div class="m-sec xr-sec"><h3>' + esc(pick(HEADING)) + "</h3>" + html + "</div>";
  }
  function tryRender() {
    var cur = (typeof MCUR !== "undefined") ? MCUR : null;
    var body = document.querySelector("#modal-body");
    if (!cur || cur.kind !== "work" || !body) return;
    if (body.querySelector(".xr-sec")) return;
    var html = build(cur.id);
    if (!html) return;
    var tmp = document.createElement("div");
    tmp.innerHTML = html;
    body.appendChild(tmp.firstChild);
  }
  var mo = new MutationObserver(function () { tryRender(); });
  function boot() {
    var body = document.querySelector("#modal-body");
    if (body) mo.observe(body, { childList: true });
    setInterval(tryRender, 900);
    document.addEventListener("studio-lang-change", function () {
      var b = document.querySelector("#modal-body");
      var sec = b && b.querySelector(".xr-sec");
      if (sec) { sec.remove(); tryRender(); }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
