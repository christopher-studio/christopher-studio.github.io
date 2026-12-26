/* LayerSpeedBoost — 先読み共通部品（STUDIO 表示速度プログラム 段階1、2026-12-26）
 *
 * 役割：ページが落ち着いた後（load＋アイドル）に、次の遷移先の「文書」を
 * 低優先で先読みして SW／HTTP キャッシュを温める。読み直しの待ちを
 * 「押す前」に済ませるための部品で、表示内容・デザインには一切触らない。
 *
 * 動く場所：
 *   - 部屋ページ：ポータル文書（部屋の「戻る」リンクの href）を先読みする
 *   - ポータル：カード先頭の部屋文書（最大4件）を先読みする
 *   - どちらの面でも、カード／戻るリンクへの pointerenter・touchstart で
 *     その遷移先を即時先読みする（意図の先読み）
 *
 * 制御（先読みが本読み込みを邪魔しないための作法）：
 *   - window load の後、アイドル（requestIdleCallback、無ければ 3 秒）まで待つ
 *   - 画面が見えている時だけ始める（hidden の間は visibilitychange を待つ）
 *   - セッションに1回だけ（sessionStorage）。キューは直列・1件ずつ
 *   - Save-Data／2G では動かない。失敗は無言で諦める（本体の邪魔をしない）
 *   - 文書のみを対象にする（データ・画像は SW の CORE／FULL が担う）
 *
 * 読み込み方：shared/app-install.js の末尾ローダが本ファイルを async で
 * 読み込む（app-install を読み込まない面には出ない）。
 */
(function () {
  'use strict';
  if (window.LayerSpeedBoost) return;
  window.LayerSpeedBoost = { version: '1.0.0' };

  try { if (sessionStorage.getItem('sb1-ran')) return; } catch (e) {}
  var conn = navigator.connection || {};
  if (conn.saveData) return;
  if (/^(slow-2g|2g)$/.test(conn.effectiveType || '')) return;

  function abs(href) {
    try { return new URL(href, location.href).href; } catch (e) { return null; }
  }
  function sameOrigin(u) {
    try { return new URL(u).origin === location.origin; } catch (e) { return false; }
  }

  var seen = {};
  function fetchDoc(u) {
    if (!u || seen[u] || !sameOrigin(u)) return;
    seen[u] = 1;
    try {
      var p = fetch(u, { priority: 'low', credentials: 'same-origin' });
      if (p && p.catch) p.catch(function () {});
    } catch (e) {
      try { fetch(u, { credentials: 'same-origin' }).catch(function () {}); } catch (e2) {}
    }
  }

  /* 意図の先読み：リンクに触れた／乗った瞬間にその文書を温める */
  function intent(e) {
    var t = e.target;
    while (t && t !== document) {
      if (t.tagName === 'A' && t.getAttribute('href')) { fetchDoc(abs(t.getAttribute('href'))); return; }
      t = t.parentNode;
    }
  }
  document.addEventListener('pointerenter', intent, { capture: true, passive: true });
  document.addEventListener('touchstart', intent, { capture: true, passive: true });

  function queue() {
    var out = [];
    var segs = location.pathname.split('/').filter(Boolean);
    if (segs.length === 0 || /index\.html$/.test(location.pathname)) {
      /* ポータル：カード先頭の部屋（DOM 順＝利用者の目に触れる順） */
      var as = document.querySelectorAll('a.card[href]');
      for (var i = 0; i < as.length && out.length < 4; i++) {
        var h = as[i].getAttribute('href');
        if (h && !/^(https?:|#|mailto:)/.test(h)) out.push(abs(h));
      }
    } else {
      /* 部屋：ポータル文書（戻るリンクの実 href を正とする） */
      var back = document.querySelector('a[href="../"], a[href="../index.html"], a[href="./"], a[href="/"]');
      out.push(back ? abs(back.getAttribute('href')) : abs('../'));
    }
    return out.filter(Boolean);
  }

  function run() {
    try { sessionStorage.setItem('sb1-ran', '1'); } catch (e) {}
    var q = queue();
    (function next() {
      var u = q.shift();
      if (!u) return;
      fetchDoc(u);
      setTimeout(next, 900); /* 直列＋間隔：本読み込みと競合しない */
    })();
  }

  function arm() {
    if (document.visibilityState !== 'visible') {
      document.addEventListener('visibilitychange', function h() {
        if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', h); arm(); }
      });
      return;
    }
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 4000 });
    else setTimeout(run, 3000);
  }
  if (document.readyState === 'complete') arm();
  else window.addEventListener('load', arm);
})();
