/* LayerLanding — 着地ヘルパー（共通レイヤーライブラリ nav/）
 *
 * 「情報に飛ぶ操作は、着地でその情報が見えているまでが仕様」の共通実装。
 * 飛ぶ側はレコードの住所（URL パラメータ／ハッシュ）を作り、来た場所
 * （元のページ＋元のカード＋スクロール位置）を運ぶ。着地側はこのヘルパーで
 *   (1) 詳細を開く
 *   (2) 関係する節・箇所まで1回だけスクロールして見せる
 *       （タブ切替・アコーディオン展開・ページ送り・モード切替が要る場合は
 *        それも着地側が行う。その後の利用者のスクロールは奪わない）
 *   (3) 戻り先を名指しする戻るボタンを出し、元の状態を復元して戻す
 * を行う。ブラウザ履歴任せにはしない。
 *
 * 既存の実証済みの作法（FILM の #a=／EARTH・CIV の ?card=／各室の
 * elements-addon の節スクロール）に揃えてある：
 *   - 受け口はデータ準備ができるまでポーリングで待ち、上限で諦める
 *   - 節スクロールは scrollTop を直接設定し、詳細の段階的再描画に負けない
 *     よう着地ウィンドウの間だけ再主張する。安定したら永久に止める
 *   - 利用者のスクロール入力が来たら再主張は即座に打ち切る
 *
 * 依存なし（素の JS）。読み込みは script タグで1本。
 * window.LayerLanding として公開する。
 *
 * 注意（欠陥クラス）：このファイルのコメントや文字列の中に、script 要素の
 * 開始タグに当たる文字列を書かないこと。HTML へインライン展開した時に
 * パーサがそこでブロックを閉じて全体が壊れる（motion/spring.js の教訓）。
 */
(function (global) {
  'use strict';

  var SS_PREFIX = 'layer-landing:';

  /* ================= 住所（レコードの居場所） ================= */

  // URL から着地の住所を読む。?card= / ?sec= / ?tab= / ?page= / ?mode= と、
  // ハッシュ形式（#a=<id> 等の FILM 形式、#card= 形式）の両対応。
  // ret = 戻りトークン、from = 戻り先の表示名（フォールバック用）。
  function parse(loc) {
    loc = loc || global.location;
    var qs = new URLSearchParams(loc.search || '');
    var hash = String(loc.hash || '').replace(/^#/, '');
    var hp = new URLSearchParams(hash.indexOf('=') >= 0 ? hash : '');
    function get(k) {
      var v = qs.get(k);
      if (v == null || v === '') v = hp.get(k);
      return v;
    }
    return {
      card: get('card') || get('a') || get('id') || null,
      sec: get('sec'),
      tab: get('tab'),
      page: get('page'),
      mode: get('mode'),
      ret: get('ret'),
      from: get('from'),
      restore: get('restore'),
      params: qs
    };
  }

  // 飛ぶ側：レコードへのリンク URL を作る。
  // opts: { card, sec, tab, page, mode, ret, from }
  function href(base, opts) {
    opts = opts || {};
    var u = new URL(base, global.location.href);
    ['card', 'sec', 'tab', 'page', 'mode', 'ret', 'from'].forEach(function (k) {
      if (opts[k] != null && opts[k] !== '') u.searchParams.set(k, String(opts[k]));
    });
    return u.toString();
  }

  /* ================= 来た場所（戻り先の状態） ================= */

  // 飛ぶ直前に、元のページの状態を sessionStorage へ保存し、トークンを返す。
  // opts: { name（戻り先の表示名）, url（省略時は現在地）, getCard()（開いている
  //        レコードの id）, containers（スクロール位置を保存する要素の
  //        セレクタ配列）, extra（ページ固有の復元情報） }
  function saveOrigin(opts) {
    opts = opts || {};
    var token = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    var scrolls = [{ target: 'window', y: global.scrollY || 0 }];
    (opts.containers || []).forEach(function (sel) {
      var el = document.querySelector(sel);
      if (el) scrolls.push({ target: sel, y: el.scrollTop || 0 });
    });
    var state = {
      v: 1,
      name: opts.name || document.title || '',
      url: opts.url || (global.location.pathname + global.location.search + global.location.hash),
      card: typeof opts.getCard === 'function' ? opts.getCard() : (opts.card || null),
      extra: opts.extra || null,
      scrolls: scrolls,
      ts: Date.now()
    };
    try { global.sessionStorage.setItem(SS_PREFIX + token, JSON.stringify(state)); } catch (e) {}
    return token;
  }

  function loadOrigin(token) {
    if (!token) return null;
    try {
      var raw = global.sessionStorage.getItem(SS_PREFIX + token);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function dropOrigin(token) {
    try { global.sessionStorage.removeItem(SS_PREFIX + token); } catch (e) {}
  }

  // リンク要素に「飛ぶ時に来た場所を運ぶ」を仕込む。クリックの瞬間に
  // saveOrigin し、href へ ret/from を付けてから通常遷移させる。
  // opts は saveOrigin の opts ＋ { name }（from 表示名にも使う）。
  function bindOrigin(linkEl, opts) {
    if (!linkEl) return;
    opts = opts || {};
    linkEl.addEventListener('click', function () {
      var token = saveOrigin(opts);
      var name = opts.name || document.title || '';
      var base = linkEl.getAttribute('href') || '';
      if (base) linkEl.setAttribute('href', href(base, { ret: token, from: name }));
    });
  }

  /* ================= スクロールの型 ================= */

  function findScroller(el) {
    var p = el;
    while (p && p !== document.body) {
      var cs = getComputedStyle(p);
      if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && p.scrollHeight > p.clientHeight) return p;
      p = p.parentElement;
    }
    return null;
  }

  function inView(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.top >= -40 && r.top < global.innerHeight * 0.75 && r.bottom > 0;
  }

  // 対象要素へ1回だけスクロールする。再描画で位置がずれても、着地
  // ウィンドウ（上限 maxMs）の間は「安定して画面内」を数回連続で確認する
  // まで再主張する。利用者のスクロール入力（wheel / touchmove / スクロール
  // キー）が来たら即座に打ち切る（その後のスクロールは絶対に奪わない）。
  function scrollOnceTo(el, opts) {
    opts = opts || {};
    var maxMs = opts.maxMs || 28000;
    var stepMs = opts.stepMs || 300;
    var offset = opts.offset != null ? opts.offset : 12;
    return new Promise(function (resolve) {
      var cancelled = false;
      function cancel() { cancelled = true; cleanup(); resolve(false); }
      function onKey(e) {
        if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].indexOf(e.key) >= 0) cancel();
      }
      function cleanup() {
        global.removeEventListener('wheel', cancel);
        global.removeEventListener('touchmove', cancel);
        global.removeEventListener('keydown', onKey);
      }
      global.addEventListener('wheel', cancel, { passive: true });
      global.addEventListener('touchmove', cancel, { passive: true });
      global.addEventListener('keydown', onKey);
      var started = Date.now();
      var stable = 0;
      var t = setInterval(function () {
        if (cancelled) { clearInterval(t); return; }
        if (!document.contains(el)) { clearInterval(t); cleanup(); resolve(false); return; }
        if (inView(el)) {
          stable++;
          if (stable >= 3 && Date.now() - started > 900) { clearInterval(t); cleanup(); resolve(true); return; }
        } else {
          stable = 0;
          var sc = findScroller(el);
          var r = el.getBoundingClientRect();
          if (sc) sc.scrollTop += r.top - offset; else global.scrollBy(0, r.top - offset);
        }
        if (Date.now() - started > maxMs) { clearInterval(t); cleanup(); resolve(inView(el)); }
      }, stepMs);
    });
  }

  // アコーディオン等の「閉じた入れ物」を汎用に開く：details 祖先を開き、
  // hidden 祖先を外す。ページ固有の開き方は config.expand が優先される。
  function expandAncestors(el) {
    var p = el;
    while (p && p !== document.body) {
      if (p.tagName === 'DETAILS') p.open = true;
      if (p.hidden) p.hidden = false;
      p = p.parentElement;
    }
  }

  /* ================= 着地 ================= */

  function poll(fn, timeoutMs, stepMs) {
    return new Promise(function (resolve) {
      var started = Date.now();
      (function tick() {
        var v;
        try { v = fn(); } catch (e) { v = false; }
        if (v) { resolve(true); return; }
        if (Date.now() - started > timeoutMs) { resolve(false); return; }
        setTimeout(tick, stepMs);
      })();
    });
  }

  function asPromise(v) { return v && typeof v.then === 'function' ? v : Promise.resolve(v); }

  // 着地の本体。ページ側は「自分の開き方」をコールバックで渡す。
  // config: {
  //   address        parse() の結果（省略時は現在地から読む）
  //   ready()        データ・DOM の準備ができたか（ポーリングされる）
  //   open(card, address)      詳細を開く（ページ固有）。真を返したら開いた扱い
  //   isOpen(card)   詳細が実際に開いているかの検証（省略時は open の戻り値で代用）
  //   switchTab(tab, address)  タブ切替（ページ固有）
  //   gotoPage(page, address)  ページ送り（ページ固有）
  //   setMode(mode, address)   モード切替（ページ固有）
  //   section(sec, address)    節の要素を返す（タブ切替等の後に呼ばれる）
  //   expand(el)     ページ固有のアコーディオン展開（汎用展開の後に呼ばれる）
  //   timeoutMs      準備待ちの上限（既定 30000）
  // }
  // 戻り値: { ok, opened, section: 'shown'|'missing'|'none', reason }
  function land(config) {
    config = config || {};
    var addr = config.address || parse();
    var timeoutMs = config.timeoutMs || 30000;
    var result = { ok: false, opened: false, section: 'none', reason: '' };
    if (!addr.card && !addr.sec && !addr.tab && !addr.page && !addr.mode) {
      result.reason = 'no-address';
      return Promise.resolve(result);
    }
    var readyFn = config.ready || function () { return true; };
    return poll(readyFn, timeoutMs, 300).then(function (ready) {
      if (!ready) { result.reason = 'not-ready'; return result; }
      var chain = Promise.resolve();
      if (addr.mode && config.setMode) chain = chain.then(function () { return asPromise(config.setMode(addr.mode, addr)); });
      if (addr.tab && config.switchTab) chain = chain.then(function () { return asPromise(config.switchTab(addr.tab, addr)); });
      if (addr.page && config.gotoPage) chain = chain.then(function () { return asPromise(config.gotoPage(addr.page, addr)); });
      if (addr.card && config.open) {
        chain = chain.then(function () { return asPromise(config.open(addr.card, addr)); })
          .then(function (opened) {
            result.opened = !!opened;
            if (config.isOpen) {
              return poll(function () { return config.isOpen(addr.card); }, Math.min(timeoutMs, 8000), 250)
                .then(function (v) { result.opened = v; });
            }
          });
      }
      return chain.then(function () {
        if (addr.card && !result.opened && config.open) { result.reason = 'open-failed'; return result; }
        if (!addr.sec || !config.section) { result.ok = result.opened || !addr.card; return result; }
        // 節は詳細の段階的再描画で遅れて現れることがあるためポーリングで拾う
        var secEl = null;
        return poll(function () {
          secEl = config.section(addr.sec, addr);
          return !!secEl;
        }, Math.min(timeoutMs, 10000), 250).then(function (found) {
          if (!found) { result.section = 'missing'; result.ok = result.opened; result.reason = 'section-missing'; return result; }
          expandAncestors(secEl);
          if (config.expand) { try { config.expand(secEl); } catch (e) {} }
          return scrollOnceTo(secEl).then(function (shown) {
            result.section = shown ? 'shown' : 'missing';
            result.ok = result.opened || !addr.card;
            if (!shown) result.reason = 'section-not-in-view';
            return result;
          });
        });
      });
    }).catch(function (e) {
      result.reason = 'error:' + (e && e.message ? e.message : e);
      return result;
    });
  }

  /* ================= 戻る ================= */

  var CSS_ID = 'layer-landing-css';
  function injectCss() {
    if (document.getElementById(CSS_ID)) return;
    var s = document.createElement('style');
    s.id = CSS_ID;
    s.textContent = '.ll-back{position:fixed;left:12px;top:12px;z-index:2147483000;'
      + 'padding:8px 14px;border-radius:999px;border:1px solid rgba(128,128,128,.45);'
      + 'background:rgba(20,20,24,.82);color:#f2f2f2;font-size:13px;line-height:1.2;'
      + 'cursor:pointer;backdrop-filter:blur(6px);'
      + 'max-width:calc(100vw - 24px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}'
      + '.ll-back:hover{background:rgba(40,40,48,.9);}'
      + '.ll-spacer{display:block;width:100%;flex:none;padding:0;margin:0;border:0;}';
    document.head.appendChild(s);
  }

  // 自動生成した戻るボタンが、ページ側の上部要素に重ならないようにする
  // （欠陥クラス DC-A1 の再発防止。2026-12-25、EARTH で STUDIO リンクと
  // タイトルにボタンが重なって両方が隠れた件の是正）。
  // (1) 固定／sticky の上部クロームがボタンの帯にあれば、その下へ逃がす。
  // (2) 通常フローの先頭コンテンツがボタンの下端より上から始まっていれば、
  //     不足分だけスペーサーを挿んで押し下げる（内容を覆わない）。
  // (3) 画面の大半を覆う固定オーバーレイ（詳細・モーダル・全画面）が
  //     出ている間はボタンが譲って隠れ、閉じたら戻る（オーバーレイ側の
  //     戻る／閉じると重ならないため）。
  // ページ側が mount で既存要素を渡した場合は、その要素の配置が正であり
  // ここでは何もしない。
  function dockButton(b) {
    var st = b.__llDock || (b.__llDock = { spacer: null, padBase: null, padEl: null, overlayHidden: false, mountSnapDone: false, stamped: [] });
    function vis(el) {
      if (!el) return false;
      var cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      // 完全透明な要素は何も隠さない（BGM の色調ティント層 #bgmTint 等が
      // 全面を覆っていても、それは「覆い」ではない）。透明な全面層を
      // オーバーレイと誤判定すると、昇格タイマーが切れるまでボタンが
      // 出てこない（2026-12-25 tobacco／manner／photo-wall で実測）。
      if (parseFloat(cs.opacity) === 0) return false;
      var r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    }
    // 装飾ウォッシュ（クリックを受けず、薄く透ける全面レイヤー）は
    // 情報を隠すオーバーレイではない。色調ティント（opacity .05〜.09、
    // pointer-events:none）が常駐する部屋でボタンが遅れて出るのを防ぐ。
    function isWash(cs) {
      return cs.pointerEvents === 'none' && parseFloat(cs.opacity) < 0.5;
    }
    // 画面の大半を覆う固定オーバーレイ（詳細・モーダル・全画面・ローダー）が
    // 現れているか。判定：自身がスクロールする層（overflow-y:auto/scroll）は
    // 常にオーバーレイとみなす（着地で詳細が先に開く部屋があるため）。
    // スクロールしない全面要素は、現れてから 5 秒間はオーバーレイとして扱い
    // （ローダーはこの間に消える）、5 秒を超えて残り続けるものだけを
    // ページの基盤（ルートコンテナ）とみなして数えない。
    var ROOT_PROMOTE_MS = 5000;
    function stamp(el, now) {
      if (!el.__llSeenAt) { el.__llSeenAt = now; st.stamped.push(el); }
    }
    // 要素の矩形がビューポートと重なる面積（画面外へ退場した要素は 0）。
    function viewCover(el) {
      var r = el.getBoundingClientRect();
      var w = Math.min(r.right, global.innerWidth) - Math.max(r.left, 0);
      var h = Math.min(r.bottom, global.innerHeight) - Math.max(r.top, 0);
      return (w > 0 && h > 0) ? w * h : 0;
    }
    function coversScreen(el) {
      return viewCover(el) >= global.innerWidth * global.innerHeight * 0.81;
    }
    function overlayNow(shallow) {
      if (!document.body) return false;
      var now = Date.now();
      var pool = [];
      if (shallow) {
        // オーバーレイは通常 body 直下の層なので、監視駆動の再計測では
        // 2階層だけを見る（重いページでの走査コストを抑える）。
        var kids = document.body.children;
        for (var a = 0; a < kids.length; a++) {
          pool.push(kids[a]);
          var sub = kids[a].children || [];
          for (var c = 0; c < sub.length; c++) pool.push(sub[c]);
        }
      } else {
        pool = document.body.querySelectorAll('*');
      }
      var covering = [];
      for (var i = 0; i < pool.length; i++) {
        var el = pool[i];
        if (el === b || el === st.spacer || el.contains(b)) continue;
        var cs = getComputedStyle(el);
        if (cs.position !== 'fixed') continue;
        if (!vis(el)) continue;
        if (!coversScreen(el)) continue;
        if (isWash(cs)) continue;
        covering.push(el);
        if (cs.overflowY === 'auto' || cs.overflowY === 'scroll') return true;
        stamp(el, now);
        if (now - el.__llSeenAt >= ROOT_PROMOTE_MS) continue; // 基盤として定着
        return true;
      }
      // オーバーレイが無い時だけ、いなくなった要素のスタンプを掃除する
      // （閉じて開き直したオーバーレイが即「基盤」扱いにならないように）。
      for (var s = st.stamped.length - 1; s >= 0; s--) {
        var sel = st.stamped[s];
        if (!sel.isConnected || covering.indexOf(sel) < 0) { sel.__llSeenAt = 0; st.stamped.splice(s, 1); }
      }
      return false;
    }
    function snapshotOverlays() {
      // マウント時点で見えている全面要素にスタンプを押し、5 秒の計測を始める。
      if (!document.body) return;
      var now = Date.now();
      var all = document.body.querySelectorAll('*');
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (el === b || el === st.spacer || el.contains(b)) continue;
        var cs = getComputedStyle(el);
        if (cs.position !== 'fixed' || !vis(el)) continue;
        if (cs.overflowY === 'auto' || cs.overflowY === 'scroll') continue;
        if (isWash(cs)) continue;
        if (coversScreen(el)) stamp(el, now);
      }
    }
    function run(shallow) {
      try {
        if (!document.body) return;
        if (!st.mountSnapDone) { st.mountSnapDone = true; snapshotOverlays(); }
        // オーバーレイが出ている間は、その閉じる導線に譲って隠れる。
        // 消えたら戻して再ドックする。
        if (overlayNow(shallow)) {
          if (!st.overlayHidden) { st.overlayHidden = true; b.style.display = 'none'; }
          return;
        }
        if (st.overlayHidden) { st.overlayHidden = false; b.style.display = ''; }
        if (!vis(b)) return;
        // 監視駆動の軽い再計測では、ドック済みなら重なり判定だけに留める
        if (shallow && st.dockedOnce) return;
        var GAP = 10;
        var sy = global.scrollY || 0;
        var br = b.getBoundingClientRect();
        // --- (1) fixed/sticky blockers in the top band ---
        var top = 12;
        var all = document.body.querySelectorAll('*');
        for (var i = 0; i < all.length; i++) {
          var el = all[i];
          if (el === b || el === st.spacer || el.contains(b) || b.contains(el)) continue;
          if (!vis(el)) continue;
          var pos = getComputedStyle(el).position;
          if (pos !== 'fixed' && pos !== 'sticky') continue;
          var r = el.getBoundingClientRect();
          if (r.width >= global.innerWidth * 0.9 && r.height >= global.innerHeight * 0.9) continue;
          if (r.left < br.right + GAP && r.right > br.left - GAP && r.top < top + br.height + GAP) {
            top = Math.max(top, Math.ceil(r.bottom) + GAP);
          }
        }
        var wantTop = top !== 12 ? top + 'px' : '';
        if (b.style.top !== wantTop) b.style.top = wantTop;
        br = b.getBoundingClientRect();
        // --- (2) reserve in-flow space (document coordinates) ---
        var bandBottom = (br.top + sy) + br.height + GAP;
        var firstTop = Infinity;
        var kids = document.body.children;
        for (var j = 0; j < kids.length; j++) {
          var k = kids[j];
          if (k === b || k === st.spacer) continue;
          if (k.tagName === 'SCRIPT' || k.tagName === 'STYLE' || k.tagName === 'LINK' || k.tagName === 'TEMPLATE') continue;
          if (!vis(k)) continue;
          var kp = getComputedStyle(k).position;
          if (kp === 'fixed' || kp === 'absolute') continue;
          var kt = k.getBoundingClientRect().top + sy;
          if (kt < firstTop) firstTop = kt;
        }
        if (firstTop === Infinity) return;
        // スペーサー／パディングで既に押し下げた分を差し引いた「素の先頭位置」
        // を基準に不足分を出す（入れ直すたびに測り直しても振動しない）。
        var already = 0;
        if (st.spacer) already = st.spacer.offsetHeight || 0;
        else if (st.padEl) already = Math.max(0, (parseFloat(getComputedStyle(st.padEl).paddingTop) || 0) - (st.padBase || 0));
        var shift = Math.max(0, Math.ceil(bandBottom - (firstTop - already)));
        var bcs = getComputedStyle(document.body);
        var canSpacer = bcs.display === 'block' || bcs.display === 'flow-root'
          || ((bcs.display === 'flex' || bcs.display === 'inline-flex')
            && (bcs.flexDirection === 'column' || bcs.flexDirection === 'column-reverse'));
        if (canSpacer) {
          if (!st.spacer) {
            if (!shift) return;
            st.spacer = document.createElement('div');
            st.spacer.className = 'll-spacer';
            st.spacer.setAttribute('aria-hidden', 'true');
            document.body.insertBefore(st.spacer, document.body.firstChild);
          }
          if (st.spacer.style.height !== shift + 'px') st.spacer.style.height = shift + 'px';
        } else {
          // スペーサーを挟めないレイアウトでは body の padding-top で確保する
          if (st.padBase == null) {
            st.padEl = document.body;
            st.padBase = parseFloat(bcs.paddingTop) || 0;
          }
          var wantPad = (st.padBase + shift) + 'px';
          if (st.padEl.style.paddingTop !== wantPad) st.padEl.style.paddingTop = wantPad;
        }
        st.dockedOnce = true;
      } catch (e) {}
    }
    run();
    // フォント読み込みや遅延描画で上部レイアウトが変わる場合に備え、
    // 短い間だけ再計測する（利用者の操作を奪うものではない）。
    var n = 0;
    var t = setInterval(function () { run(); if (++n >= 6) clearInterval(t); }, 700);
    // 全面要素が「基盤」へ昇格する境界（5秒）も跨いで再計測する
    // （ローダーが消えた／基盤が定着した、のどちらにも追随するため）。
    setTimeout(function () { run(); }, 5400);
    setTimeout(function () { run(); }, 8200);
    var rz = null;
    global.addEventListener('resize', function () {
      if (rz) clearTimeout(rz);
      rz = setTimeout(run, 200);
    });
    // 詳細・モーダル等のオーバーレイの開閉に追随する（開いたら譲り、
    // 閉じたら戻る）。属性と子要素の変化だけを見る軽い監視。
    if (global.MutationObserver && document.body) {
      var pending = null;
      var mo = new MutationObserver(function () {
        if (pending) return;
        pending = setTimeout(function () { pending = null; run(true); }, 250);
      });
      mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
    }
  }

  // 戻り先を名指しする戻るボタンを出す。
  // config: {
  //   mount       既存要素（セレクタ可）。省略時は固定配置のボタンを生成
  //   roomName    部屋の名前（フォールバック表示用）
  //   roomTopUrl  部屋トップの URL（フォールバック先）
  //   fallback    'room' | 'none'（既定：roomTopUrl があれば 'room'、無ければ 'none'）
  //   labelFor(name)  戻り先名からのラベル生成（省略時は「← <name>に戻る」）
  //   roomLabel   部屋トップへ戻るボタンのラベル（省略時は「← <roomName>のトップへ」）
  // }
  // 戻り先がある場合：押すと元の URL へ restore トークン付きで遷移し、
  // 元のページ側の Landing.restore() が状態（詳細＋スクロール）を復元する。
  function mountReturn(config) {
    config = config || {};
    var addr = config.address || parse();
    var state = addr.ret ? loadOrigin(addr.ret) : null;
    var fallback = config.fallback || (config.roomTopUrl ? 'room' : 'none');
    var el = null;
    if (typeof config.mount === 'string') el = document.querySelector(config.mount);
    else if (config.mount && config.mount.nodeType === 1) el = config.mount;
    function makeButton(label, onClick) {
      var b = el;
      var auto = false;
      if (!b) {
        injectCss();
        b = document.createElement('button');
        b.type = 'button';
        b.className = 'll-back';
        document.body.appendChild(b);
        auto = true;
      }
      b.textContent = label;
      b.addEventListener('click', onClick);
      if (auto) dockButton(b);
      return b;
    }
    if (state && state.url) {
      var name = state.name || addr.from || '';
      var label = config.labelFor ? config.labelFor(name) : ('← ' + name + 'に戻る');
      var token = addr.ret;
      return makeButton(label, function () {
        var u = new URL(state.url, global.location.href);
        u.searchParams.set('restore', token);
        global.location.href = u.toString();
      });
    }
    if (addr.from && fallback === 'room' && config.roomTopUrl) {
      // 戻り先名は分かるが状態が無い（別タブ等）場合は部屋トップへ
      return makeButton(config.roomLabel || ('← ' + (config.roomName || '') + 'のトップへ'), function () {
        global.location.href = config.roomTopUrl;
      });
    }
    if (fallback === 'room' && config.roomTopUrl) {
      return makeButton(config.roomLabel || ('← ' + (config.roomName || '') + 'のトップへ'), function () {
        global.location.href = config.roomTopUrl;
      });
    }
    return null;
  }

  // 元のページ側：戻ってきた時に状態を復元する。URL の restore トークンを
  // 読み、保存された詳細を開き直し、スクロール位置を復元する。
  // config: { ready(), open(card), timeoutMs }
  // 復元後はトークンを URL と保存領域から消す（再訪時に再発しない）。
  function restore(config) {
    config = config || {};
    var addr = parse();
    var token = addr.restore;
    var none = { restored: false };
    if (!token) return Promise.resolve(none);
    var state = loadOrigin(token);
    if (!state) return Promise.resolve(none);
    var readyFn = config.ready || function () { return true; };
    return poll(readyFn, config.timeoutMs || 30000, 300).then(function (ready) {
      if (!ready) return { restored: false, reason: 'not-ready' };
      var chain = Promise.resolve();
      if (state.card && config.open) chain = chain.then(function () { return asPromise(config.open(state.card, state)); });
      return chain.then(function () {
        // スクロール復元：レイアウトが落ち着くまで再主張（着地と同じ型）
        var scrolls = state.scrolls || [];
        var started = Date.now();
        return new Promise(function (resolve) {
          var t = setInterval(function () {
            scrolls.forEach(function (s) {
              if (s.target === 'window') global.scrollTo(0, s.y);
              else { var el = document.querySelector(s.target); if (el) el.scrollTop = s.y; }
            });
            var w = scrolls.filter(function (s) { return s.target === 'window'; })[0];
            var okY = !w || Math.abs((global.scrollY || 0) - w.y) < 4;
            if ((okY && Date.now() - started > 900) || Date.now() - started > 6000) {
              clearInterval(t);
              resolve({ restored: true, card: state.card || null });
            }
          }, 250);
        });
      });
    }).then(function (res) {
      // 後片付け：URL から restore を消し、保存状態も消す
      try {
        var u = new URL(global.location.href);
        u.searchParams.delete('restore');
        global.history.replaceState(null, '', u.toString());
      } catch (e) {}
      dropOrigin(token);
      return res;
    });
  }

  global.LayerLanding = {
    parse: parse,
    href: href,
    saveOrigin: saveOrigin,
    loadOrigin: loadOrigin,
    bindOrigin: bindOrigin,
    findScroller: findScroller,
    scrollOnceTo: scrollOnceTo,
    expandAncestors: expandAncestors,
    land: land,
    mountReturn: mountReturn,
    restore: restore
  };
})(window);
