/* SOUND sociology lens addon — SEPARATE file. Does not modify canonical SOUND code/data.
   Adds a "Sociology Lens" section inside the song / singer detail views, by
   wrapping SoundElements.songDetailHTML / singerDetailHTML (the same pattern
   as listen-addon.js). Data: window.__SOUND_SOC__ (soc-lens-data.js).
   Section grammar reuses the room's existing .snd-el / .snd-el-title classes. */
(function () {
  'use strict';
  var HEADING = {
    ja: '社会学の視点', en: 'A Sociology Lens', ko: '사회학의 시점', zh: '社会学的视角', zht: '社會學的視角',
    es: 'Una mirada sociológica', fr: 'Un regard sociologique', de: 'Ein soziologischer Blick',
    pt: 'Um olhar sociológico', it: 'Uno sguardo sociologico'
  };
  function lang() {
    var l = window.__SOUND_LANG__ || null;
    if (!l) { try { l = localStorage.getItem('studio-lang'); } catch (e) {} }
    if (!l) l = document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (HEADING[l]) return l;
    var two = l.slice(0, 2);
    return HEADING[two] ? two : 'en';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function socHTML(kind, id) {
    var all = window.__SOUND_SOC__ || {};
    var rec = (all[kind] || {})[String(id)];
    if (!rec) return '';
    var l = lang();
    var text = rec[l] || rec.en || rec.ja || '';
    if (!text) return '';
    return '<section class="snd-el snd-el-soc"><h3 class="snd-el-title">' + esc(HEADING[l] || HEADING.en) + '</h3>' +
      '<p class="snd-el-note">' + esc(text) + '</p></section>';
  }
  function wrap() {
    if (!window.SoundElements || window.SoundElements.__socWrapped) return false;
    if (window.SoundElements.songDetailHTML) {
      var origSong = window.SoundElements.songDetailHTML;
      window.SoundElements.songDetailHTML = function (songId, singerId) {
        return origSong(songId, singerId) + socHTML('song', songId);
      };
    }
    if (window.SoundElements.singerDetailHTML) {
      var origSinger = window.SoundElements.singerDetailHTML;
      window.SoundElements.singerDetailHTML = function (singerId) {
        return origSinger(singerId) + socHTML('singer', singerId);
      };
    }
    window.SoundElements.__socWrapped = true;
    return true;
  }
  if (!wrap()) {
    var n = 0, tm = setInterval(function () { n++; if (wrap() || n > 40) clearInterval(tm); }, 250);
  }
  window.SoundSoc = { socHTML: socHTML };
})();
