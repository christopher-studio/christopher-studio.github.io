/* SOUND smartlink addon — SEPARATE file. Does not modify canonical SOUND code/data.
   Adds a "Listen" section (smartlink page button) inside the song detail view,
   by wrapping SoundElements.songDetailHTML. Data: window.SOUND_LISTEN (listen-data.js). */
(function () {
  'use strict';
  var L = {
    ja: { listen: '聴く', note: 'スマートリンク：お使いの音楽アプリでこの曲を開けます。', open: '聴くページを開く' },
    en: { listen: 'Listen', note: 'Smart link: open this song in your music app.', open: 'Open the listen page' },
    ko: { listen: '듣기', note: '스마트 링크: 사용 중인 음악 앱에서 이 곡을 열 수 있습니다.', open: '듣기 페이지 열기' },
    es: { listen: 'Escuchar', note: 'Enlace inteligente: abre esta canción en tu app de música.', open: 'Abrir la página de escucha' },
    fr: { listen: 'Écouter', note: "Lien intelligent : ouvrez ce titre dans votre app de musique.", open: "Ouvrir la page d'écoute" },
    zh: { listen: '听', note: '智能链接：在你的音乐应用中打开这首歌。', open: '打开收听页面' },
    zht: { listen: '聽', note: '智慧連結：在你的音樂應用程式中開啟這首歌。', open: '開啟收聽頁面' },
    pt: { listen: 'Ouvir', note: 'Link inteligente: abra esta música no seu app de música.', open: 'Abrir a página de escuta' },
    de: { listen: 'Anhören', note: 'Smart Link: diesen Song in deiner Musik-App öffnen.', open: 'Anhör-Seite öffnen' },
    it: { listen: 'Ascolta', note: 'Smart link: apri questo brano nella tua app di musica.', open: 'Apri la pagina di ascolto' }
  };
  function lang() {
    var l = window.__SOUND_LANG__ || null;
    if (!l) { try { l = localStorage.getItem('studio-lang'); } catch (e) {} }
    if (!l) l = document.documentElement.lang || 'ja';
    l = String(l).toLowerCase();
    if (L[l]) return l;
    var two = l.slice(0, 2);
    return L[two] ? two : 'en';
  }
  function t(k) { var l = lang(); return (L[l] && L[l][k]) || L.en[k] || k; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>\"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function listenHTML(songId) {
    var slug = (window.SOUND_LISTEN || {})[String(songId)];
    if (!slug) return '';
    return '<section class="snd-el snd-el-listen"><h3 class="snd-el-title">' + esc(t('listen')) + '</h3>' +
      '<p class="snd-el-note">' + esc(t('note')) + '</p>' +
      '<p><a class="snd-el-official" href="../listen/' + encodeURIComponent(slug) + '/">' + esc(t('open')) + '</a></p></section>';
  }
  function wrap() {
    if (!window.SoundElements || !window.SoundElements.songDetailHTML || window.SoundElements.__listenWrapped) return false;
    var orig = window.SoundElements.songDetailHTML;
    window.SoundElements.songDetailHTML = function (songId, singerId) {
      return orig(songId, singerId) + listenHTML(songId);
    };
    window.SoundElements.__listenWrapped = true;
    return true;
  }
  if (!wrap()) {
    var n = 0, tm = setInterval(function () { n++; if (wrap() || n > 40) clearInterval(tm); }, 250);
  }
  window.SoundListen = { listenHTML: listenHTML };
})();
