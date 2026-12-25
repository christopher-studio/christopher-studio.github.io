/* LayerAppInstall — 「アプリ化できることの表示」共通部品（2026-12-25）
 *
 * 役割：STUDIO の各部屋に「ホーム画面に追加」ボタン＋手順シートを共通の見た目・
 * 共通の場所（最初の header の直後）で出す。文言は10言語内蔵（英語フォールバックなし）。
 *
 * standalone 共通仕様（2026-12-25 本人指示の一般化）：
 * アプリ化した状態（ホーム画面から起動した standalone 表示）では、アプリ化の
 * 案内要素は意味がないため一切出さない。検出は display-mode: standalone /
 * navigator.standalone / android-app:// リファラ。本ファイルが読み込まれた時点で
 * standalone なら <html> に lai-standalone を付け、案内要素の共通クラス
 * 「lai-guide」を一括で隠す CSS を注入する（ポータルカードの印など、他所で
 * 描かれる案内要素も lai-guide を持てば同じ仕様で消える）。
 * mount() も standalone では何も生成しない。appinstalled でも即時撤去する。
 *
 * 使い方（部屋側は script 2行だけ）：
 *   <script src="../shared/app-install.js"></script>
 *   <script>LayerAppInstall.mount({});</script>
 * オプション：{ name:{ja,en,...}|string, icon:'path', shortcuts:'../shortcuts/',
 *              mountInto:'#topbar' }（universe のような HUD 型の面用）
 * name を省略すると、開く時点の h1 テキスト→document.title の順で部屋名を取る
 * （部屋自身の i18n で表示されている名前が正）。
 * アイコンは head の apple-touch-icon リンク→無ければ相対 apple-touch-icon.png、
 * 読み込み失敗時はルートの /apple-touch-icon.png へ自動フォールバックする。
 *
 * 注意：このファイル内では script 終了タグの文字列を書かない（インライン展開時の
 * パーサ事故防止、motion/spring.js と同じ作法）。
 */
(function () {
  'use strict';
  if (window.LayerAppInstall) return;

  var LANGS = ['ja', 'en', 'ko', 'es', 'fr', 'zh', 'zht', 'pt', 'de', 'it'];
  var STR = {
    btn: { ja: 'ホーム画面に追加', en: 'Add to Home Screen', ko: '홈 화면에 추가', es: 'Añadir a la pantalla de inicio', fr: "Ajouter à l'écran d'accueil", zh: '添加到主屏幕', zht: '加到主畫面', pt: 'Adicionar à tela inicial', de: 'Zum Home-Bildschirm hinzufügen', it: 'Aggiungi a schermata Home' },
    title: { ja: '{name}をアプリとして使う', en: 'Use {name} as an app', ko: '{name} 앱으로 사용하기', es: 'Usar {name} como una app', fr: 'Utiliser {name} comme une app', zh: '把{name}当作应用使用', zht: '把{name}當作應用程式使用', pt: 'Usar {name} como um app', de: '{name} als App verwenden', it: "Usa {name} come un'app" },
    intro: { ja: 'この部屋をホーム画面に追加すると、アプリのようにすぐ開けます。', en: 'Add this room to your home screen and it opens right away, just like an app.', ko: '이 방을 홈 화면에 추가하면 앱처럼 바로 열립니다.', es: 'Añade esta sala a tu pantalla de inicio y se abrirá al instante, como una app.', fr: "Ajoutez cette salle à votre écran d'accueil : elle s'ouvrira aussitôt, comme une app.", zh: '把这个房间添加到主屏幕，就能像应用一样立即打开。', zht: '把這個房間加到主畫面，就能像應用程式一樣立即開啟。', pt: 'Adicione esta sala à sua tela inicial e ela abre na hora, como um app.', de: 'Füge diesen Raum zu deinem Startbildschirm hinzu, und er öffnet sich sofort — wie eine App.', it: "Aggiungi questa stanza alla schermata Home e si aprirà subito, come un'app." },
    iosH: { ja: 'iPhone / iPad（Safari）', en: 'iPhone / iPad (Safari)', ko: 'iPhone / iPad (Safari)', es: 'iPhone / iPad (Safari)', fr: 'iPhone / iPad (Safari)', zh: 'iPhone / iPad（Safari）', zht: 'iPhone / iPad（Safari）', pt: 'iPhone / iPad (Safari)', de: 'iPhone / iPad (Safari)', it: 'iPhone / iPad (Safari)' },
    ios1: { ja: '画面の下（iPadでは上）にある共有ボタンをタップします。', en: 'Tap the Share button (at the bottom of the screen, or the top on iPad).', ko: '화면 아래쪽(iPad에서는 위쪽)에 있는 공유 버튼을 탭하세요.', es: 'Toca el botón Compartir (abajo en la pantalla, o arriba en iPad).', fr: "Touchez le bouton Partager (en bas de l'écran, ou en haut sur iPad).", zh: '点按屏幕下方（iPad 上为上方）的“共享”按钮。', zht: '點按畫面下方（iPad 上為上方）的「分享」按鈕。', pt: 'Toque no botão Compartilhar (embaixo na tela, ou em cima no iPad).', de: 'Tippe auf die Teilen-Schaltfläche (unten auf dem Bildschirm, beim iPad oben).', it: 'Tocca il pulsante Condividi (in basso sullo schermo, o in alto su iPad).' },
    ios2: { ja: '「ホーム画面に追加」を選びます。', en: 'Choose “Add to Home Screen”.', ko: '“홈 화면에 추가”를 선택하세요.', es: 'Elige «Añadir a pantalla de inicio».', fr: "Choisissez « Ajouter à l'écran d'accueil ».", zh: '选择“添加到主屏幕”。', zht: '選擇「加到主畫面」。', pt: 'Escolha “Adicionar à Tela de Início”.', de: 'Wähle „Zum Home-Bildschirm“.', it: 'Scegli «Aggiungi a schermata Home».' },
    ios3: { ja: '右上の「追加」を押すと、この部屋のアイコンがホーム画面に並びます。', en: 'Tap “Add” at the top right — this room’s icon now sits on your home screen.', ko: '오른쪽 위의 “추가”를 누르면 이 방의 아이콘이 홈 화면에 놓입니다.', es: 'Toca «Añadir» arriba a la derecha: el icono de esta sala quedará en tu pantalla de inicio.', fr: "Touchez « Ajouter » en haut à droite : l'icône de cette salle apparaît sur votre écran d'accueil.", zh: '点按右上角的“添加”，这个房间的图标就会出现在主屏幕上。', zht: '點按右上角的「加」，這個房間的圖像就會出現在主畫面上。', pt: 'Toque em “Adicionar” no canto superior direito — o ícone desta sala fica na sua tela inicial.', de: 'Tippe oben rechts auf „Hinzufügen“ — das Symbol dieses Raums liegt nun auf deinem Home-Bildschirm.', it: "Tocca «Aggiungi» in alto a destra: l'icona di questa stanza sarà sulla schermata Home." },
    andH: { ja: 'Android（Chrome）', en: 'Android (Chrome)', ko: 'Android (Chrome)', es: 'Android (Chrome)', fr: 'Android (Chrome)', zh: 'Android（Chrome）', zht: 'Android（Chrome）', pt: 'Android (Chrome)', de: 'Android (Chrome)', it: 'Android (Chrome)' },
    and1: { ja: '右上のメニューを開きます。', en: 'Open the menu at the top right.', ko: '오른쪽 위 메뉴를 여세요.', es: 'Abre el menú de arriba a la derecha.', fr: 'Ouvrez le menu en haut à droite.', zh: '打开右上角的菜单。', zht: '開啟右上角的選單。', pt: 'Abra o menu no canto superior direito.', de: 'Öffne das Menü oben rechts.', it: 'Apri il menu in alto a destra.' },
    and2: { ja: '「アプリをインストール」（または「ホーム画面に追加」）を選ぶと、この部屋のアイコンがホーム画面に並びます。', en: 'Choose “Install app” (or “Add to Home screen”) — this room’s icon now sits on your home screen.', ko: '“앱 설치”(또는 “홈 화면에 추가”)를 선택하면 이 방의 아이콘이 홈 화면에 놓입니다.', es: 'Elige «Instalar app» (o «Añadir a pantalla de inicio»): el icono de esta sala quedará en tu pantalla de inicio.', fr: "Choisissez « Installer l'application » (ou « Ajouter à l'écran d'accueil ») : l'icône de cette salle apparaît sur votre écran d'accueil.", zh: '选择“安装应用”（或“添加到主屏幕”），这个房间的图标就会出现在主屏幕上。', zht: '選擇「安裝應用程式」（或「加到主畫面」），這個房間的圖像就會出現在主畫面上。', pt: 'Escolha “Instalar app” (ou “Adicionar à tela inicial”) — o ícone desta sala fica na sua tela inicial.', de: 'Wähle „App installieren“ (oder „Zum Startbildschirm hinzufügen“) — das Symbol dieses Raums liegt nun auf deinem Startbildschirm.', it: "Scegli «Installa app» (o «Aggiungi a schermata Home»): l'icona di questa stanza sarà sulla schermata Home." },
    pcH: { ja: 'パソコン（Chrome / Edge）', en: 'Computer (Chrome / Edge)', ko: '컴퓨터 (Chrome / Edge)', es: 'Ordenador (Chrome / Edge)', fr: 'Ordinateur (Chrome / Edge)', zh: '电脑（Chrome / Edge）', zht: '電腦（Chrome / Edge）', pt: 'Computador (Chrome / Edge)', de: 'Computer (Chrome / Edge)', it: 'Computer (Chrome / Edge)' },
    pc1: { ja: 'アドレスバーの右端にあるインストールのアイコンをクリックすると、アプリとして追加できます。', en: 'Click the install icon at the right end of the address bar to add it as an app.', ko: '주소창 오른쪽 끝에 있는 설치 아이콘을 클릭하면 앱으로 추가할 수 있습니다.', es: 'Haz clic en el icono de instalación al final de la barra de direcciones para añadirla como app.', fr: "Cliquez sur l'icône d'installation à droite de la barre d'adresse pour l'ajouter comme app.", zh: '点击地址栏右端的安装图标，即可将其添加为应用。', zht: '點擊網址列右端的安裝圖像，即可將其加為應用程式。', pt: 'Clique no ícone de instalação no fim da barra de endereços para adicioná-la como app.', de: 'Klicke auf das Installationssymbol am rechten Ende der Adressleiste, um die Seite als App hinzuzufügen.', it: "Fai clic sull'icona di installazione all'estremità destra della barra degli indirizzi per aggiungerla come app." },
    installNow: { ja: 'アプリをインストール', en: 'Install the app', ko: '앱 설치', es: 'Instalar la app', fr: "Installer l'app", zh: '安装应用', zht: '安裝應用程式', pt: 'Instalar o app', de: 'App installieren', it: "Installa l'app" },
    scH: { ja: 'ショートカットで開く', en: 'Open with a shortcut', ko: '단축어로 열기', es: 'Abrir con un atajo', fr: 'Ouvrir avec un raccourci', zh: '用快捷指令打开', zht: '用捷徑開啟', pt: 'Abrir com um atalho', de: 'Per Kurzbefehl öffnen', it: 'Apri con un comando rapido' },
    scNote: { ja: 'iPhone の「ショートカット」アプリの「URLを開く」でも、この部屋を直接開けます。', en: 'In the iPhone Shortcuts app, the “Open URL” action can open this room directly, too.', ko: 'iPhone의 “단축어” 앱에서 “URL 열기” 동작으로도 이 방을 바로 열 수 있습니다.', es: 'En la app Atajos del iPhone, la acción «Abrir URL» también puede abrir esta sala directamente.', fr: "Dans l'app Raccourcis de l'iPhone, l'action « Ouvrir l'URL » peut aussi ouvrir cette salle directement.", zh: '在 iPhone 的“快捷指令”应用中，使用“打开 URL”操作也可以直接打开这个房间。', zht: '在 iPhone 的「捷徑」應用中，使用「打開 URL」動作也可以直接開啟這個房間。', pt: 'No app Atalhos do iPhone, a ação “Abrir URL” também pode abrir esta sala diretamente.', de: 'In der iPhone-App „Kurzbefehle“ kann auch die Aktion „URL öffnen“ diesen Raum direkt öffnen.', it: "Nell'app Comandi Rapidi dell'iPhone, anche l'azione «Apri URL» può aprire direttamente questa stanza." },
    copy: { ja: 'この部屋のURLをコピー', en: 'Copy this room’s URL', ko: '이 방의 URL 복사', es: 'Copiar la URL de esta sala', fr: "Copier l'URL de cette salle", zh: '复制这个房间的网址', zht: '複製這個房間的網址', pt: 'Copiar o URL desta sala', de: 'URL dieses Raums kopieren', it: "Copia l'URL di questa stanza" },
    copied: { ja: 'コピーしました', en: 'Copied', ko: '복사했습니다', es: 'Copiado', fr: 'Copié', zh: '已复制', zht: '已複製', pt: 'Copiado', de: 'Kopiert', it: 'Copiato' },
    kbdOpen: { ja: 'キーボードショートカット集を開く', en: 'Open the keyboard shortcuts page', ko: '키보드 단축키 모음 열기', es: 'Abrir la página de atajos de teclado', fr: 'Ouvrir la page des raccourcis clavier', zh: '打开键盘快捷键页面', zht: '開啟鍵盤快捷鍵頁面', pt: 'Abrir a página de atalhos de teclado', de: 'Seite mit Tastaturkürzeln öffnen', it: 'Apri la pagina delle scorciatoie da tastiera' },
    close: { ja: '閉じる', en: 'Close', ko: '닫기', es: 'Cerrar', fr: 'Fermer', zh: '关闭', zht: '關閉', pt: 'Fechar', de: 'Schließen', it: 'Chiudi' }
  };
  /* ポータルカードの印の文言（申し送りスニペットと共有する正本） */
  var BADGE = { ja: 'アプリにできます', en: 'Can be added as an app', ko: '앱으로 추가 가능', es: 'Se puede añadir como app', fr: 'Peut devenir une app', zh: '可添加为应用', zht: '可加為應用程式', pt: 'Pode virar um app', de: 'Als App hinzufügbar', it: "Può diventare un'app" };

  var CSS = [
    'html.lai-standalone .lai-guide{display:none!important}',
    '.lai-bar{display:flex;justify-content:center;padding:10px 12px 4px;margin:0 auto}',
    '.lai-btn{display:inline-flex;align-items:center;gap:8px;padding:9px 16px;border-radius:999px;border:1px solid rgba(148,156,178,.45);background:rgba(16,19,27,.88);color:#f2eee1;font:600 13px/1.2 system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;letter-spacing:.02em;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.28);-webkit-tap-highlight-color:transparent}',
    '.lai-btn:active{transform:scale(.97)}',
    '.lai-btn svg{flex:none;display:block}',
    '.lai-hud{display:inline-flex;margin:6px 0 0;vertical-align:middle}',
    '.lai-ov{position:fixed;inset:0;z-index:99990;background:rgba(5,7,12,.58);display:flex;align-items:flex-end;justify-content:center}',
    '@media(min-width:640px){.lai-ov{align-items:center;padding:20px}}',
    '.lai-panel{background:#171a21;color:#f2eee1;width:100%;max-width:440px;max-height:88vh;overflow:auto;border-radius:20px 20px 0 0;padding:20px 20px 26px;box-shadow:0 -12px 44px rgba(0,0,0,.45);font:400 14px/1.65 system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif}',
    '@media(min-width:640px){.lai-panel{border-radius:20px}}',
    '.lai-head{display:flex;align-items:center;gap:14px;margin-bottom:6px;padding-right:36px}',
    '.lai-icon{width:58px;height:58px;border-radius:14px;flex:none;object-fit:cover;background:#232733;box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}',
    '.lai-title{font-size:17px;font-weight:700;line-height:1.35;margin:0}',
    '.lai-intro{margin:4px 0 14px;color:#cfd3e0;font-size:13.5px}',
    '.lai-sec{font-size:12px;font-weight:700;letter-spacing:.09em;color:#9fb4d8;margin:16px 0 6px;text-transform:uppercase}',
    '.lai-steps{margin:0;padding-left:1.35em;color:#e8e6da}',
    '.lai-steps li{margin:3px 0}',
    '.lai-install{display:block;width:100%;margin:14px 0 2px;padding:12px;border:0;border-radius:12px;background:#e8b34b;color:#191407;font:700 14px/1.2 system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;cursor:pointer}',
    '.lai-row{display:flex;align-items:center;gap:10px;width:100%;margin-top:8px;padding:11px 13px;border-radius:12px;border:1px solid rgba(148,156,178,.4);background:rgba(255,255,255,.04);color:#f2eee1;font:600 13.5px/1.3 system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;cursor:pointer;text-align:left;text-decoration:none;box-sizing:border-box}',
    '.lai-note{color:#b9bdca;font-size:12.5px;margin:8px 0 0}',
    '.lai-x{position:absolute;top:10px;right:12px;width:36px;height:36px;border-radius:50%;border:1px solid rgba(148,156,178,.4);background:rgba(255,255,255,.05);color:#f2eee1;font-size:16px;line-height:1;cursor:pointer}',
    '.lai-wrap{position:relative}'
  ].join('\n');

  var styleInjected = false;
  function injectStyle() {
    if (styleInjected) return; styleInjected = true;
    var s = document.createElement('style');
    s.id = 'lai-style'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function isStandalone() {
    try {
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
    } catch (e) {}
    if (window.navigator && window.navigator.standalone === true) return true;
    try { if (document.referrer && document.referrer.indexOf('android-app://') === 0) return true; } catch (e) {}
    return false;
  }

  function applyStandaloneClass() {
    if (isStandalone()) {
      document.documentElement.classList.add('lai-standalone');
      injectStyle();
      return true;
    }
    return false;
  }

  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
  });
  window.addEventListener('appinstalled', function () {
    document.documentElement.classList.add('lai-standalone');
    injectStyle();
    var els = document.querySelectorAll('.lai-guide');
    for (var i = 0; i < els.length; i++) els[i].style.display = 'none';
    closeSheet();
  });
  try {
    var mq = window.matchMedia('(display-mode: standalone)');
    var onMq = function () { if (applyStandaloneClass()) { var els = document.querySelectorAll('.lai-bar'); for (var i = 0; i < els.length; i++) els[i].remove(); closeSheet(); } };
    if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
  } catch (e) {}

  function lang() {
    var l = null;
    try { l = localStorage.getItem('studio-lang'); } catch (e) {}
    if (!l) l = (document.documentElement.getAttribute('lang') || 'ja').toLowerCase();
    if (l === 'zh-tw' || l === 'zht-tw') l = 'zht';
    if (l.indexOf('zh') === 0 && l !== 'zht') l = 'zh';
    return LANGS.indexOf(l) >= 0 ? l : 'ja';
  }
  function t(key) { var d = STR[key]; var l = lang(); return d[l] || d.ja; }

  function platform() {
    var ua = navigator.userAgent || '';
    if (/iphone|ipad|ipod/i.test(ua)) return 'ios';
    if (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return 'ios';
    if (/android/i.test(ua)) return 'android';
    return 'pc';
  }

  function roomName(cfg) {
    if (cfg && cfg.name) {
      if (typeof cfg.name === 'string') return cfg.name;
      return cfg.name[lang()] || cfg.name.ja || cfg.name.en || '';
    }
    var h1 = document.querySelector('h1');
    if (h1 && h1.textContent.trim()) return h1.textContent.trim().replace(/\s+/g, ' ').slice(0, 48);
    return (document.title || 'STUDIO').replace(/\s*[—|·-]\s*Christopher Studio.*$/i, '').trim() || 'STUDIO';
  }

  function iconSrc(cfg) {
    if (cfg && cfg.icon) return cfg.icon;
    var link = document.querySelector('link[rel="apple-touch-icon"]') || document.querySelector('link[rel="apple-touch-icon-precomposed"]');
    if (link && link.getAttribute('href')) return link.getAttribute('href');
    return 'apple-touch-icon.png';
  }

  var ICON_PLUS = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M12 8v8M8 12h8"/></svg>';
  var ICON_LINK = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7.1 0l2.4-2.4a5 5 0 0 0-7.1-7.1l-1.7 1.7"/><path d="M14 10a5 5 0 0 0-7.1 0l-2.4 2.4a5 5 0 0 0 7.1 7.1l1.7-1.7"/></svg>';
  var ICON_KEYS = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M7 10h.01M11 10h.01M15 10h.01M17.5 10h.01M7 14h.01M17.5 14h.01M10 14h4"/></svg>';

  var sheet = null, lastFocus = null, curCfg = null;

  function closeSheet() {
    if (!sheet) return;
    sheet.remove(); sheet = null;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
    document.removeEventListener('keydown', onKey, true);
  }
  function onKey(e) { if (e.key === 'Escape' || e.keyCode === 27) closeSheet(); }

  function openSheet(cfg) {
    if (isStandalone()) return;
    closeSheet();
    curCfg = cfg || {};
    lastFocus = document.activeElement;
    var L = lang();
    var name = roomName(curCfg);
    var pf = platform();
    var ov = document.createElement('div');
    ov.className = 'lai-ov lai-guide';
    ov.setAttribute('role', 'presentation');
    var html = '<div class="lai-panel lai-wrap" role="dialog" aria-modal="true" aria-label="' + esc(t('title').replace('{name}', name)) + '">'
      + '<button type="button" class="lai-x" data-lai-close aria-label="' + esc(t('close')) + '">✕</button>'
      + '<div class="lai-head"><img class="lai-icon" alt="" width="58" height="58"><div><p class="lai-title"></p></div></div>'
      + '<p class="lai-intro"></p>';
    if (deferredPrompt) html += '<button type="button" class="lai-install" data-lai-install></button>';
    if (pf === 'ios') {
      html += '<p class="lai-sec"></p><ol class="lai-steps"><li data-k="ios1"></li><li data-k="ios2"></li><li data-k="ios3"></li></ol>';
    } else if (pf === 'android') {
      html += '<p class="lai-sec"></p><ol class="lai-steps"><li data-k="and1"></li><li data-k="and2"></li></ol>';
    } else {
      html += '<p class="lai-sec"></p><ol class="lai-steps"><li data-k="pc1"></li></ol>';
    }
    html += '<p class="lai-sec" data-k="scH"></p>'
      + '<p class="lai-note" data-k="scNote"></p>'
      + '<button type="button" class="lai-row" data-lai-copy>' + ICON_LINK + '<span data-k="copy"></span></button>';
    var onShortcutsPage = /\/shortcuts\/?($|index\.html)/.test(location.pathname);
    if (!onShortcutsPage) {
      html += '<a class="lai-row" data-lai-kbd href="' + esc(curCfg.shortcuts || '../shortcuts/') + '">' + ICON_KEYS + '<span data-k="kbdOpen"></span></a>';
    }
    html += '</div>';
    ov.innerHTML = html;
    ov.querySelector('.lai-title').textContent = t('title').replace('{name}', name);
    ov.querySelector('.lai-intro').textContent = t('intro');
    var sec = ov.querySelector('.lai-sec');
    if (sec) sec.textContent = pf === 'ios' ? t('iosH') : (pf === 'android' ? t('andH') : t('pcH'));
    var ks = ov.querySelectorAll('[data-k]');
    for (var i = 0; i < ks.length; i++) ks[i].textContent = t(ks[i].getAttribute('data-k'));
    var inst = ov.querySelector('[data-lai-install]');
    if (inst) {
      inst.textContent = t('installNow');
      inst.addEventListener('click', function () { promptInstall(); });
    }
    var img = ov.querySelector('.lai-icon');
    img.onerror = function () {
      if (!img.dataset.fb) { img.dataset.fb = '1'; img.src = rootIcon(); }
      else { img.style.visibility = 'hidden'; }
    };
    img.src = iconSrc(curCfg);
    ov.querySelector('[data-lai-close]').addEventListener('click', closeSheet);
    ov.addEventListener('click', function (e) { if (e.target === ov) closeSheet(); });
    var copyBtn = ov.querySelector('[data-lai-copy]');
    copyBtn.addEventListener('click', function () {
      var url = location.origin + location.pathname;
      var done = function () {
        var sp = copyBtn.querySelector('[data-k="copy"]');
        if (sp) { sp.textContent = t('copied'); setTimeout(function () { sp.textContent = t('copy'); }, 1800); }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, function () { legacyCopy(url); done(); });
      } else { legacyCopy(url); done(); }
    });
    document.body.appendChild(ov);
    sheet = ov;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey, true);
    var x = ov.querySelector('[data-lai-close]');
    if (x) { try { x.focus(); } catch (e) {} }
  }
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove();
    } catch (e) {}
  }
  function rootIcon() {
    var p = location.pathname;
    var depth = p.endsWith('/') ? (p.split('/').length - 2) : (p.split('/').length - 2);
    if (depth <= 0) return 'apple-touch-icon.png';
    var up = '';
    for (var i = 0; i < depth; i++) up += '../';
    return up + 'apple-touch-icon.png';
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

  function promptInstall() {
    if (!deferredPrompt) return false;
    var dp = deferredPrompt; deferredPrompt = null;
    dp.prompt();
    if (dp.userChoice && dp.userChoice.then) {
      dp.userChoice.then(function (c) { if (c && c.outcome === 'accepted') closeSheet(); });
    }
    return true;
  }

  function mount(cfg) {
    cfg = cfg || {};
    if (applyStandaloneClass()) return null;
    injectStyle();
    if (document.querySelector('.lai-bar')) return null;
    var bar = document.createElement('div');
    bar.className = 'lai-bar lai-guide';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lai-btn';
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.innerHTML = ICON_PLUS + '<span></span>';
    btn.querySelector('span').textContent = t('btn');
    btn.addEventListener('click', function () {
      if (!promptInstall()) openSheet(cfg);
    });
    bar.appendChild(btn);
    var host = null;
    if (cfg.mountInto) host = document.querySelector(cfg.mountInto);
    if (host) {
      btn.classList.add('lai-hud');
      host.appendChild(btn);
      return btn;
    }
    var sels = ['header', '.mast', 'nav.topbar', '.topbar'];
    var anchor = null;
    for (var i = 0; i < sels.length; i++) {
      var cand = document.querySelector(sels[i]);
      if (!cand) continue;
      if (!anchor) { anchor = cand; continue; }
      if (anchor.compareDocumentPosition(cand) & 2) anchor = cand; /* cand が anchor より前 */
    }
    if (anchor && anchor.parentNode) { anchor.parentNode.insertBefore(bar, anchor.nextSibling); return bar; }
    var main = document.querySelector('main');
    if (main) { main.insertBefore(bar, main.firstChild); return bar; }
    if (document.body) document.body.insertBefore(bar, document.body.firstChild);
    return bar;
  }

  function refresh() {
    var btn = document.querySelector('.lai-btn span');
    if (btn) btn.textContent = t('btn');
    if (sheet) { var cfg = curCfg; closeSheet(); openSheet(cfg); }
  }
  window.addEventListener('studio-lang-change', refresh);
  window.addEventListener('storage', function (e) { if (e.key === 'studio-lang') refresh(); });
  /* 言語を後から確定させる面（初期表示後に localStorage / html lang を書き直す面）
     に追随するため、DOMContentLoaded と load でも再同期し、html の lang 属性の
     変化も監視する。 */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh);
  window.addEventListener('load', refresh);
  try {
    new MutationObserver(function () { refresh(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  } catch (e) {}

  applyStandaloneClass();

  window.LayerAppInstall = {
    mount: mount,
    open: openSheet,
    close: closeSheet,
    isStandalone: isStandalone,
    badgeText: function () { return BADGE[lang()] || BADGE.ja; },
    STR: STR,
    BADGE: BADGE,
    version: '1.0.0'
  };
})();
