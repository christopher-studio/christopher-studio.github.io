/* PHOTO REVIEW — the lightbox layer (PH-02/PH-04/PH-07/PH-10).
   What lives here now:
   - a factual note inside the lightbox, from the camera roll
     (capture date/time, run of shooting, contest entry + verified result)
   - the on-device favourites star (localStorage "pw-my-wall-v1" only)
   - slow looking: one frame, minimal words, manual steps only
   The hub of sections that once stood ahead of the chapters (PH-01
   routes / PH-05 on-this-day / PH-06 colour & light finder / PH-03 lens
   doors / PH-04 crate block / PH-09 walked lines / PH-08 framing
   preview / PH-10 my-wall block, under the "Ways into the wall"
   heading) was removed whole on 2026-12-22 at the owner's direction —
   the page is door -> wall now. Data: photo-review-data.js (album
   records; GPS rounded to ~1km before shipping, never printed). */
(function () { function init() {
  var S_ALL = {"en":{"close":"Close","favAdd":"Keep on my wall","favRemove":"On my wall","next":"Next","noteAs":"as","noteCrate":"Entered in","noteRun":"frames within the same half hour — one run of shooting.","noteShot":"Shot","noteTitle":"From the camera roll","prev":"Previous","slowBtn":"Look slowly","slowHint":"One frame at a time. Nothing moves until you ask.","resRank":"Rank","resVotes":"votes","resFinal":"final result","resLast":"at the last recorded check"},"ja":{"close":"閉じる","favAdd":"自分の壁に残す","favRemove":"自分の壁にあります","next":"次へ","noteAs":"題名","noteCrate":"出場","noteRun":"枚が同じ30分以内 — ひと続きの撮影。","noteShot":"撮影","noteTitle":"撮影メモ","prev":"前へ","slowBtn":"ゆっくり見る","slowHint":"1枚だけ、全画面で。あなたが操作するまで、何も動きません。","resRank":"順位","resVotes":"票","resFinal":"最終結果","resLast":"記録にある最後の確認時点"},"de":{"close":"Schließen","favAdd":"An meiner Pinnwand behalten","favRemove":"An meiner Wand","next":"Weiter","noteAs":"als","noteCrate":"Eingetragen am","noteRun":"Bilder innerhalb derselben halben Stunde – eine einzige Aufnahme.","noteShot":"Schuss","noteTitle":"Aus der Fotogalerie","prev":"Zurück","slowBtn":"Schau dir das in Ruhe an","slowHint":"Ein Bild nach dem anderen. Nichts bewegt sich, bis du es befiehlst.","resRank":"Rang","resVotes":"Stimmen","resFinal":"Endergebnis","resLast":"bei der letzten erfassten Überprüfung"},"es":{"close":"Cerrar","favAdd":"Lo voy a guardar en mi muro","favRemove":"En mi muro","next":"Siguiente","noteAs":"como","noteCrate":"Inscrito en","noteRun":"fotogramas en la misma media hora: una sola sesión de rodaje.","noteShot":"Tiro","noteTitle":"Del carrete","prev":"Anterior","slowBtn":"Mira despacio","slowHint":"Un fotograma tras otro. Nada se mueve hasta que tú lo pidas.","resRank":"Clasificación","resVotes":"votos","resFinal":"resultado final","resLast":"en la última comprobación registrada"},"fr":{"close":"Fermer","favAdd":"À accrocher sur mon mur","favRemove":"Sur mon mur","next":"Suivant","noteAs":"comme","noteCrate":"Enregistré dans","noteRun":"images tournées au cours de la même demi-heure — en une seule prise.","noteShot":"Coup","noteTitle":"Depuis la galerie photos","prev":"Précédent","slowBtn":"Regarde tranquillement","slowHint":"Une image à la fois. Rien ne bouge tant que vous ne le demandez pas.","resRank":"Classement","resVotes":"votes","resFinal":"résultat final","resLast":"lors du dernier contrôle enregistré"},"it":{"close":"Chiudi","favAdd":"Da tenere sulla mia bacheca","favRemove":"Sulla mia bacheca","next":"Avanti","noteAs":"come","noteCrate":"Inserito in","noteRun":"scene girate tutte nella stessa mezz’ora — in un’unica ripresa.","noteShot":"Colpo","noteTitle":"Dal rullino fotografico","prev":"Precedente","slowBtn":"Guarda con calma","slowHint":"Un fotogramma alla volta. Nulla si muove finché non lo chiedi.","resRank":"Classifica","resVotes":"voti","resFinal":"risultato finale","resLast":"all'ultimo controllo registrato"},"ko":{"close":"닫기","favAdd":"내 벽에 계속 걸어둘게","favRemove":"내 벽에","next":"다음","noteAs":"~처럼","noteCrate":"등록일","noteRun":"같은 30분 동안 촬영된 장면들 — 한 번의 촬영 분량.","noteShot":"샷","noteTitle":"사진첩에서","prev":"이전","slowBtn":"천천히 보세요","slowHint":"한 프레임씩. 사용자가 지시할 때까지는 아무것도 움직이지 않습니다.","resRank":"순위","resVotes":"투표 수","resFinal":"최종 결과","resLast":"마지막으로 기록된 점검 시점"},"zht":{"close":"關閉","favAdd":"掛在我的牆上","favRemove":"在我牆上","next":"下一頁","noteAs":"作為","noteCrate":"已登錄於","noteRun":"在同一半小時內拍攝的畫面——一次拍攝。","noteShot":"鏡頭","noteTitle":"來自相簿","prev":"上一頁","slowBtn":"慢慢看","slowHint":"一幀一幀地進行。除非您下達指令，否則一切保持靜止。","resRank":"排名","resVotes":"票數","resFinal":"最終結果","resLast":"根據最近一次記錄的檢查結果"},"pt":{"close":"Fechar","favAdd":"Manter no meu mural","favRemove":"No meu mural","next":"Próximo","noteAs":"como","noteCrate":"Registrado em","noteRun":"quadros dentro da mesma meia hora — uma única sessão de filmagem.","noteShot":"Tiro","noteTitle":"Do rolo da câmera","prev":"Anterior","slowBtn":"Olhe devagar","slowHint":"Um quadro de cada vez. Nada se move até você pedir.","resRank":"Classificação","resVotes":"votos","resFinal":"resultado final","resLast":"na última verificação registrada"},"zh":{"close":"关闭","favAdd":"挂在我的墙上","favRemove":"在我的墙上","next":"下一页","noteAs":"作为","noteCrate":"已录入","noteRun":"同一半小时内的镜头——一次拍摄。","noteShot":"镜头","noteTitle":"来自相册","prev":"上一页","slowBtn":"慢慢看","slowHint":"一帧一帧地进行。除非您下达指令，否则一切保持静止。","resRank":"排名","resVotes":"票数","resFinal":"最终结果","resLast":"在最近一次记录的检查时"}};
  var LANG = 'ja';
  try { LANG = localStorage.getItem('studio-lang') || 'ja'; } catch (e) {}
  if (!S_ALL[LANG]) LANG = 'en';
  var S = S_ALL[LANG];
  var D = window.__PHOTO_REVIEW__ || { when: {}, look: {}, days: [], crate: [], res: {} };
  var photos = window.__PHOTOS__ || [];
  var byFile = {}, chapFirst = {};
  photos.forEach(function (p, i) { byFile[p.file] = i; if (!chapFirst[p.chapter]) chapFirst[p.chapter] = p; });
  function xs(f) { return f.replace('assets/', 'assets-xs-webp/').replace(/\.jpg$/i, '.webp'); }
  function sm(f) { return f.replace('assets/', 'assets-sm-webp/').replace(/\.jpg$/i, '.webp'); }
  function lg(f) { return f.replace('assets/', 'assets-lg-webp/').replace(/\.jpg$/i, '.webp'); }
  function title(p) { var T = window.__PW_I18N__ && window.__PW_I18N__.tags; if (T && T[p.file]) return T[p.file]; var t = p.tag || ''; if (!t || /^(img_\d+|photo[-_]?\d|dsc)/i.test(t) || t.indexOf('_') >= 0) return (T && T['__untitled__']) || 'untitled'; return t.replace(/-/g, ' '); }
  function openPhoto(file) {
    var i = byFile[file];
    if (i == null) return;
    if (typeof window.openLB === 'function') { window.openLB(i); return; }
    /* Fallback: click the photo wherever the wall already shows it. Some
       surfaces need two taps (the crate pulls a print out first), so retry
       a few times until the lightbox actually opens. */
    var webp = file.split('/').pop().replace(/\.jpg$/i, '.webp');
    var tries = 0;
    (function attempt() {
      var lb = document.getElementById('lightbox');
      if (lb && lb.classList.contains('open')) return;
      var imgs = document.querySelectorAll('.tile img, figure img, .ph img');
      for (var k = 0; k < imgs.length; k++) {
        var u = imgs[k].getAttribute('data-dsrc') || imgs[k].getAttribute('src') || '';
        if (u.split('/').pop() === webp) {
          imgs[k].click();
          if (++tries < 4) setTimeout(attempt, 380);
          return;
        }
      }
    })();
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* ---------- styles ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '#prSlow{position:fixed;inset:0;z-index:300;background:#14100c;display:none;flex-direction:column;align-items:center;justify-content:center}',
    '#prSlow.open{display:flex}',
    '#prSlow img{max-width:94vw;max-height:76svh;border-radius:10px}',
    '#prSlow .pr-slow-cap{color:#f3efe3;font-family:Georgia,serif;font-style:italic;font-size:17px;margin-top:16px;text-align:center;padding:0 18px}',
    '#prSlow .pr-slow-hint{color:rgba(243,239,227,.55);font-size:11.5px;margin-top:6px;letter-spacing:.05em}',
    '.pr-slow-bar{display:flex;gap:10px;margin-top:18px}',
    '.pr-slow-bar button{background:rgba(243,239,227,.1);color:#f3efe3;border:1px solid rgba(243,239,227,.3);border-radius:999px;padding:9px 18px;font-size:13px;cursor:pointer}',
    '.pr-slow-bar button.on{background:var(--pop);border-color:var(--pop);color:#211511}',
    '#prLbNote{margin-top:12px;color:#f3efe3;font-size:12.5px;line-height:1.65;letter-spacing:.02em;text-transform:none;max-width:640px;margin-left:auto;margin-right:auto}',
    '#prLbNote .pr-note-h{display:block;font-size:10px;font-weight:700;letter-spacing:.24em;text-transform:uppercase;color:rgba(243,239,227,.55);margin-bottom:3px}',
    '#prLbBar{display:flex;gap:8px;justify-content:center;margin-top:10px}',
    '#prLbBar button{background:rgba(243,239,227,.1);color:#f3efe3;border:1px solid rgba(243,239,227,.3);border-radius:999px;padding:7px 15px;font-size:12px;cursor:pointer;letter-spacing:.04em}',
    '#prLbBar button.on{background:var(--pop);border-color:var(--pop);color:#211511}',
  ].join('');
  document.head.appendChild(css);

  /* ---------- crate index + favourites (kept for the lightbox) -------
     The hub sections are gone (see the header note); what remains in
     this file is only what the lightbox and slow looking still use. */
  var crateByFile = {};
  D.crate.forEach(function (e) { crateByFile[e[0]] = e; });
  function resultText(file) {
    var r = (D.res || {})[file]; if (!r) return '';
    var t = S.resRank + ' ' + r[0] + ' · ' + r[1] + ' ' + S.resVotes + (r[2] ? ' · ' + r[2] : '');
    return t + ' (' + (r[3] ? S.resFinal : S.resLast) + ')';
  }
  var FAV_KEY = 'pw-my-wall-v1';
  function favs() { try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch (e) { return []; } }
  function setFavs(list) { try { localStorage.setItem(FAV_KEY, JSON.stringify(list)); } catch (e) {} syncFavButtons(); }
  function toggleFav(file) {
    var list = favs();
    var i = list.indexOf(file);
    if (i >= 0) list.splice(i, 1); else list.push(file);
    setFavs(list);
  }

  /* PH-07: slow looking — one frame, minimal words, manual steps only */
  var slow = el('div'); slow.id = 'prSlow';
  var slowImg = el('img'), slowCap = el('div', 'pr-slow-cap'), slowHint = el('div', 'pr-slow-hint', S.slowHint);
  var slowBar = el('div', 'pr-slow-bar');
  var sPrev = el('button', null, '← ' + S.prev), sStar = el('button'), sNext = el('button', null, S.next + ' →'), sClose = el('button', null, S.close);
  [sPrev, sStar, sNext, sClose].forEach(function (x) { x.type = 'button'; slowBar.appendChild(x); });
  slow.appendChild(slowImg); slow.appendChild(slowCap); slow.appendChild(slowHint); slow.appendChild(slowBar);
  document.body.appendChild(slow);
  var slowList = photos.map(function (p) { return p.file; }), slowIdx = 0;
  function syncFavButtons() {
    var list = favs();
    var cur = slowList[slowIdx];
    sStar.textContent = (list.indexOf(cur) >= 0 ? '★ ' : '☆ ') + (list.indexOf(cur) >= 0 ? S.favRemove : S.favAdd);
    sStar.classList.toggle('on', list.indexOf(cur) >= 0);
    var lbStar = document.getElementById('prLbStar');
    var lbImgEl = document.getElementById('lbImg');
    var curFile = lbCurrent;
    if (lbImgEl) {
      var nm = (lbImgEl.getAttribute('src') || '').split('/').pop().replace(/\.webp$/i, '.jpg');
      if (byFile['assets/' + nm] != null) curFile = 'assets/' + nm;
    }
    if (lbStar && curFile) {
      var on = list.indexOf(curFile) >= 0;
      lbStar.textContent = (on ? '★ ' : '☆ ') + (on ? S.favRemove : S.favAdd);
      lbStar.classList.toggle('on', on);
    }
  }
  function showSlow() {
    var f = slowList[slowIdx], p = photos[byFile[f]];
    slowImg.src = lg(f); slowImg.alt = title(p); slowCap.textContent = title(p);
    syncFavButtons();
  }
  function openSlow(file) { var i = slowList.indexOf(file); if (i >= 0) slowIdx = i; showSlow(); slow.classList.add('open'); }
  sPrev.addEventListener('click', function () { slowIdx = (slowIdx - 1 + slowList.length) % slowList.length; showSlow(); });
  sNext.addEventListener('click', function () { slowIdx = (slowIdx + 1) % slowList.length; showSlow(); });
  sStar.addEventListener('click', function () { toggleFav(slowList[slowIdx]); });
  sClose.addEventListener('click', function () { slow.classList.remove('open'); });
  document.addEventListener('keydown', function (e) {
    if (!slow.classList.contains('open')) return;
    if (e.key === 'Escape') slow.classList.remove('open');
    if (e.key === 'ArrowLeft') sPrev.click();
    if (e.key === 'ArrowRight') sNext.click();
  });

  /* PH-02 + PH-04 + PH-10 inside the lightbox: a factual note from the
     camera roll (date/time/run of shooting/contest entry), a star, and a
     door into slow looking. Quotes stay exactly as they were. */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCurrent = null;
  if (lb && lbImg) {
    var note = el('div'); note.id = 'prLbNote';
    var bar = el('div'); bar.id = 'prLbBar';
    var lbStar = el('button'); lbStar.id = 'prLbStar'; lbStar.type = 'button';
    var lbSlow = el('button', null, S.slowBtn); lbSlow.id = 'prLbSlow'; lbSlow.type = 'button';
    bar.appendChild(lbStar); bar.appendChild(lbSlow);
    var figure = lb.querySelector('figure');
    var lens2 = document.getElementById('lbLens2');
    if (figure) {
      if (lens2 && lens2.parentNode === figure) { figure.insertBefore(note, lens2.nextSibling); figure.insertBefore(bar, note.nextSibling); }
      else { figure.appendChild(note); figure.appendChild(bar); }
    }
    function currentFile() {
      var src = lbImg.getAttribute('src') || '';
      var name = src.split('/').pop().replace(/\.webp$/i, '.jpg');
      var f = 'assets/' + name;
      return byFile[f] != null ? f : lbCurrent;
    }
    lbStar.addEventListener('click', function (e) { e.stopPropagation(); var f = currentFile(); if (f) toggleFav(f); });
    lbSlow.addEventListener('click', function (e) { e.stopPropagation(); var f = currentFile(); if (f) openSlow(f); });
    /* run-of-shooting sizes, from the measured timeline */
    var dated = Object.keys(D.when).map(function (f) { return [D.when[f][0], f]; }).sort(function (a, c) { return a[0] - c[0]; });
    var runOf = {};
    for (var i = 0; i < dated.length; i++) {
      var n = 1, j;
      for (j = i - 1; j >= 0 && dated[i][0] - dated[j][0] <= 1800000; j--) n++;
      for (j = i + 1; j < dated.length && dated[j][0] - dated[i][0] <= 1800000; j++) n++;
      runOf[dated[i][1]] = n;
    }
    function fillNote() {
      var src = lbImg.getAttribute('src') || '';
      var name = src.split('/').pop().replace(/\.webp$/i, '.jpg');
      var file = 'assets/' + name;
      if (!byFile[file] && byFile[name]) file = name;
      if (byFile[file] == null) { note.innerHTML = ''; return; }
      lbCurrent = file;
      var lines = [];
      var w = D.when[file];
      if (w) {
        var opts = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        if (w[1]) opts.timeZone = w[1];
        var when = '';
        try { when = new Intl.DateTimeFormat(LANG, opts).format(new Date(w[0])); } catch (e) { when = new Date(w[0]).toLocaleString(); }
        lines.push(S.noteShot + ' ' + when);
        if (runOf[file] >= 3) lines.push(runOf[file] + ' ' + S.noteRun);
      }
      var ce = crateByFile[file];
      if (ce) {
        var line = S.noteCrate + ': ' + ce[2] + ' — ' + S.noteAs + ' “' + ce[1] + '”';
        var rt = resultText(file);
        if (rt) line += ' · ' + rt;
        lines.push(line);
      }
      if (!lines.length) { note.innerHTML = ''; }
      else {
        note.innerHTML = '';
        note.appendChild(el('span', 'pr-note-h', S.noteTitle));
        lines.forEach(function (t) { note.appendChild(document.createTextNode(t)); note.appendChild(el('br')); });
      }
      syncFavButtons();
    }
    new MutationObserver(fillNote).observe(lbImg, { attributes: true, attributeFilter: ['src'] });
    if (lbImg.getAttribute('src')) fillNote();
  }
}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
