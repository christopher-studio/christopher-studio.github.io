/* LayerArtFit — 作品ヒーロー画像の「全体表示（contain）＋作品自身のぼかし背景」共通部品。
   2026-12-25 登録。発端：ART「今日の1枚」で縦長の絵が横長枠の cover で上下を切られた件
   （欠陥クラス DC-C8「作品画像の枠切り取り」）。本人の決定「全体表示＋ぼかし背景で全面直す」。

   使い方（2形）:
   A) <img> ヒーロー: 既存のヒーロー枠（コンテナ）に class="afit" を付け、中の <img> は
      object-fit:contain で表示する。本部品が <img> の実URLをコンテナの --afit-url へ同期し、
      ::before が同じ画像を cover＋blur＋減光で敷く（美術館のマット）。img の差し替え
      （src 変更・load）にも追随する。
   B) 背景divヒーロー: 要素に class="afit-bg" を付け、ページ側JSが
      LayerArtFit.setBg(el, url) で --afit-url を設定する。::before=ぼかし背景、
      ::after=contain 本体。要素自身の background は使わない。

   枠のサイズ・レイアウトは制作物側の従来CSSが決める（本部品は変えない）。
   読み込み: <script src="/shared/artfit.js"></script>（サイト配信名。ライブラリ正本は本ファイル）。
   依存なし。JSが読めない環境では従来表示のまま（劣化しない）。 */
(function () {
  "use strict";
  var CSS = [
    ".afit{position:relative;overflow:hidden}",
    ".afit::before,.afit-bg::before{content:\"\";position:absolute;inset:0;background-image:var(--afit-url,none);background-size:cover;background-position:center;filter:blur(24px) brightness(.5) saturate(1.25);transform:scale(1.18);pointer-events:none}",
    ".afit>img{object-fit:contain}",
    ".afit>*,.afit-bg>*{position:relative;z-index:1}",
    ".afit-bg{position:relative;overflow:hidden}",
    ".afit-bg::after{content:\"\";position:absolute;inset:0;background-image:var(--afit-url,none);background-size:contain;background-position:center;background-repeat:no-repeat;pointer-events:none}"
  ].join("\n");
  var style = document.createElement("style");
  style.setAttribute("data-layer", "artfit");
  style.textContent = CSS;
  (document.head || document.documentElement).appendChild(style);

  function syncBox(box) {
    var img = box.querySelector(":scope > img");
    if (!img) return;
    var src = img.currentSrc || img.getAttribute("src") || "";
    if (src) box.style.setProperty("--afit-url", "url(\"" + src + "\")");
    if (!img.__afitBound) {
      img.__afitBound = 1;
      img.addEventListener("load", function () { syncBox(box); });
    }
  }
  function scan(root) {
    var scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll(".afit").forEach(syncBox);
  }
  var queued = false;
  function rescan() {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; scan(document); }, 120);
  }
  function init() {
    scan(document);
    if (window.MutationObserver) {
      new MutationObserver(rescan).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.LayerArtFit = {
    scan: scan,
    setBg: function (el, url) { if (el) el.style.setProperty("--afit-url", "url(\"" + url + "\")"); }
  };
})();
