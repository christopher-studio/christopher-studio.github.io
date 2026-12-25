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
      + 'cursor:pointer;backdrop-filter:blur(6px);}'
      + '.ll-back:hover{background:rgba(40,40,48,.9);}';
    document.head.appendChild(s);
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
      if (!b) {
        injectCss();
        b = document.createElement('button');
        b.type = 'button';
        b.className = 'll-back';
        document.body.appendChild(b);
      }
      b.textContent = label;
      b.addEventListener('click', onClick);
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
