/* STUDIO icon picker (2026-12-22, Ryuichi order): preset icon variants +
   a custom photo icon maker, shared by every STUDIO home-screen app.
   - Presets swap the page's apple-touch-icon / manifest to hosted variant
     files (real URLs, so "Add to Home Screen" picks them up). The choice
     persists in localStorage "studio-icon-<room>".
   - The custom maker processes the photo ONLY on this device (canvas).
     Nothing is uploaded. A photo cannot be written into the site's icon
     files, so the exported PNG is applied through the iOS Shortcuts
     home-screen route, explained in the panel (all 10 studio languages).
   Include with: <script src="icon-picker.js" data-room="brain"
     data-name="BRAIN" defer></script> before </body>. */
(function () {
  "use strict";
  var script = document.currentScript;
  if (!script) { var ss = document.querySelectorAll('script[src*="icon-picker.js"]'); script = ss[ss.length - 1]; }
  if (!script) return;
  var ROOM = script.getAttribute("data-room") || "studio";
  var APPNAME = script.getAttribute("data-name") || document.title || "STUDIO";
  var BASE = (script.getAttribute("src") || "icon-picker.js").replace(/[^\/]*$/, "");
  var KEY = "studio-icon-" + ROOM;

  var STR = {
    ja: { title: "アプリアイコン", a: "クラシック", b: "エンブレム", c: "ポスター",
      note: "デザインを選んだら、このページをホーム画面に追加すると、そのアイコンで追加されます。すでに追加済みの場合は、ホーム画面のアイコンを削除してから、追加し直してください。",
      create: "自分の写真で作る", choose: "写真を選ぶ", zoom: "拡大",
      frame: "フレーム", fNone: "なし", fRing: "リング", fBand: "名前帯",
      namePh: "名前（任意）", export: "PNGを書き出す",
      loadfail: "写真を読み込めませんでした。別の写真でお試しください。",
      privacy: "写真はこの端末の中だけで処理され、どこにも送信されません。",
      direct: "写真はサイトのアイコンファイルには直接入れられないため、写真アイコンは下のショートカット経由で置くのが確実です。上のプリセットは、選んでからホーム画面に追加すればそのまま使えます。",
      scTitle: "ホーム画面に置く（ショートカット経由）",
      sc1: "「ショートカット」アプリを開き、＋で新規ショートカットを作ります。",
      sc2: "アクション「URLを開く」を追加し、下のこのページのURLを貼ります。",
      sc3: "名前を付け、メニュー（•••）から「ホーム画面に追加」を選びます。",
      sc4: "アイコンをタップして「写真を選択」を選び、書き出したPNGを選んで「追加」を押します。",
      copy: "URLをコピー", copied: "コピーしました", url: "このページのURL",
      applied: "設定しました — ホーム画面に追加するとこのアイコンになります。" },
    en: { title: "App icon", a: "Classic", b: "Emblem", c: "Poster",
      note: "Pick a design, then add this page to your Home Screen — it will be added with that icon. If it is already on your Home Screen, remove it first, then add it again.",
      create: "Make your own from a photo", choose: "Choose a photo", zoom: "Zoom",
      frame: "Frame", fNone: "None", fRing: "Ring", fBand: "Name band",
      namePh: "Name (optional)", export: "Download PNG",
      loadfail: "The photo could not be loaded. Please try another one.",
      privacy: "Your photo is processed only on this device and is never sent anywhere.",
      direct: "A photo can't be placed directly into the site's icon files, so the Shortcuts route below is the reliable way to use a photo icon. The presets above apply directly: pick one, then add to Home Screen.",
      scTitle: "Put it on your Home Screen (via Shortcuts)",
      sc1: "Open the Shortcuts app and tap + to create a new shortcut.",
      sc2: "Add the action “Open URLs” and paste this page's URL (below).",
      sc3: "Give it a name, open its menu (•••) and choose “Add to Home Screen”.",
      sc4: "Tap the icon, choose “Choose Photo”, pick the PNG you downloaded, then tap “Add”.",
      copy: "Copy URL", copied: "Copied", url: "This page's URL",
      applied: "Set — add to Home Screen now to use this icon." },
    ko: { title: "앱 아이콘", a: "클래식", b: "엠블럼", c: "포스터",
      note: "디자인을 고른 뒤 이 페이지를 홈 화면에 추가하면 그 아이콘으로 추가됩니다. 이미 추가되어 있다면 홈 화면의 아이콘을 삭제한 뒤 다시 추가하세요.",
      create: "내 사진으로 만들기", choose: "사진 선택", zoom: "확대",
      frame: "프레임", fNone: "없음", fRing: "링", fBand: "이름 띠",
      namePh: "이름 (선택)", export: "PNG 다운로드",
      loadfail: "사진을 불러오지 못했습니다. 다른 사진으로 시도해 주세요.",
      privacy: "사진은 이 기기 안에서만 처리되며 어디에도 전송되지 않습니다.",
      direct: "사진은 사이트의 아이콘 파일에 직접 넣을 수 없으므로, 사진 아이콘은 아래 단축어 경로가 확실합니다. 위 프리셋은 고른 뒤 홈 화면에 추가하면 바로 적용됩니다.",
      scTitle: "홈 화면에 두기 (단축어 경유)",
      sc1: "“단축어” 앱을 열고 +를 탭해 새 단축어를 만듭니다.",
      sc2: "“URL 열기” 동작을 추가하고 아래 이 페이지의 URL을 붙여 넣습니다.",
      sc3: "이름을 붙이고 메뉴(•••)에서 “홈 화면에 추가”를 선택합니다.",
      sc4: "아이콘을 탭해 “사진 선택”을 고르고, 내려받은 PNG를 선택한 뒤 “추가”를 탭합니다.",
      copy: "URL 복사", copied: "복사됨", url: "이 페이지의 URL",
      applied: "설정됨 — 지금 홈 화면에 추가하면 이 아이콘이 됩니다." },
    es: { title: "Icono de la app", a: "Clásico", b: "Emblema", c: "Póster",
      note: "Elige un diseño y añade esta página a tu pantalla de inicio: se añadirá con ese icono. Si ya está en tu pantalla de inicio, elimínala primero y vuelve a añadirla.",
      create: "Crear el tuyo con una foto", choose: "Elegir una foto", zoom: "Zoom",
      frame: "Marco", fNone: "Ninguno", fRing: "Anillo", fBand: "Banda con nombre",
      namePh: "Nombre (opcional)", export: "Descargar PNG",
      loadfail: "No se pudo cargar la foto. Prueba con otra.",
      privacy: "Tu foto se procesa solo en este dispositivo y nunca se envía a ningún sitio.",
      direct: "Una foto no puede colocarse directamente en los archivos de icono del sitio, así que la ruta de Atajos de abajo es la forma fiable de usar un icono con foto. Los diseños de arriba se aplican directamente: elige uno y añade a la pantalla de inicio.",
      scTitle: "Ponlo en tu pantalla de inicio (con Atajos)",
      sc1: "Abre la app Atajos y toca + para crear un atajo nuevo.",
      sc2: "Añade la acción «Abrir URL» y pega la URL de esta página (abajo).",
      sc3: "Ponle un nombre, abre su menú (•••) y elige «Añadir a pantalla de inicio».",
      sc4: "Toca el icono, elige «Seleccionar foto», escoge el PNG que descargaste y toca «Añadir».",
      copy: "Copiar URL", copied: "Copiado", url: "URL de esta página",
      applied: "Listo: añade ahora a la pantalla de inicio para usar este icono." },
    fr: { title: "Icône de l'app", a: "Classique", b: "Emblème", c: "Affiche",
      note: "Choisissez un motif, puis ajoutez cette page à votre écran d'accueil : elle sera ajoutée avec cette icône. Si elle y est déjà, supprimez-la d'abord, puis ajoutez-la à nouveau.",
      create: "Créer le vôtre avec une photo", choose: "Choisir une photo", zoom: "Zoom",
      frame: "Cadre", fNone: "Aucun", fRing: "Anneau", fBand: "Bandeau de nom",
      namePh: "Nom (facultatif)", export: "Télécharger le PNG",
      loadfail: "Impossible de charger la photo. Essayez-en une autre.",
      privacy: "Votre photo est traitée uniquement sur cet appareil et n'est envoyée nulle part.",
      direct: "Une photo ne peut pas être placée directement dans les fichiers d'icônes du site ; la voie Raccourcis ci-dessous est donc le moyen fiable d'utiliser une photo comme icône. Les motifs ci-dessus s'appliquent directement : choisissez-en un, puis ajoutez à l'écran d'accueil.",
      scTitle: "Le mettre sur l'écran d'accueil (via Raccourcis)",
      sc1: "Ouvrez l'app Raccourcis et touchez + pour créer un raccourci.",
      sc2: "Ajoutez l'action « Ouvrir les URL » et collez l'URL de cette page (ci-dessous).",
      sc3: "Donnez-lui un nom, ouvrez son menu (•••) et choisissez « Sur l'écran d'accueil ».",
      sc4: "Touchez l'icône, choisissez « Choisir une photo », prenez le PNG téléchargé, puis touchez « Ajouter ».",
      copy: "Copier l'URL", copied: "Copié", url: "URL de cette page",
      applied: "C'est défini — ajoutez maintenant à l'écran d'accueil pour utiliser cette icône." },
    zh: { title: "应用图标", a: "经典", b: "徽章", c: "海报",
      note: "选好设计后，把本页添加到主屏幕，就会以该图标添加。如果已经在主屏幕上，请先删除，再重新添加。",
      create: "用自己的照片制作", choose: "选择照片", zoom: "缩放",
      frame: "边框", fNone: "无", fRing: "圆环", fBand: "名字条",
      namePh: "名字（可选）", export: "下载 PNG",
      loadfail: "无法加载照片,请换一张试试。",
      privacy: "照片只在这台设备上处理，不会发送到任何地方。",
      direct: "照片无法直接放入网站的图标文件，因此用照片作图标时，下面通过“快捷指令”的方式最可靠。上面的预设可以直接应用：选好后添加到主屏幕即可。",
      scTitle: "放到主屏幕（通过快捷指令）",
      sc1: "打开“快捷指令”App，点 ＋ 新建一个快捷指令。",
      sc2: "添加“打开 URL”操作，并粘贴下方本页的 URL。",
      sc3: "给它命名，打开菜单（•••），选择“添加到主屏幕”。",
      sc4: "点按图标，选择“选择照片”，选中下载的 PNG，再点“添加”。",
      copy: "复制 URL", copied: "已复制", url: "本页 URL",
      applied: "已设置——现在添加到主屏幕即可使用此图标。" },
    zht: { title: "應用圖示", a: "經典", b: "徽章", c: "海報",
      note: "選好設計後，把本頁加入主畫面，就會以該圖示加入。如果已在主畫面上，請先刪除，再重新加入。",
      create: "用自己的照片製作", choose: "選擇照片", zoom: "縮放",
      frame: "邊框", fNone: "無", fRing: "圓環", fBand: "名字條",
      namePh: "名字（可選）", export: "下載 PNG",
      loadfail: "無法載入照片,請換一張試試。",
      privacy: "照片只在這台裝置上處理，不會傳送到任何地方。",
      direct: "照片無法直接放入網站的圖示檔案，因此用照片作圖示時，下方透過「捷徑」的方式最可靠。上面的預設可以直接套用：選好後加入主畫面即可。",
      scTitle: "放到主畫面（透過捷徑）",
      sc1: "開啟「捷徑」App，點 ＋ 新增一個捷徑。",
      sc2: "加入「開啟 URL」動作，並貼上下方本頁的 URL。",
      sc3: "為它命名，開啟選單（•••），選擇「加入主畫面」。",
      sc4: "點按圖示，選擇「選擇照片」，選取下載的 PNG，再點「加入」。",
      copy: "複製 URL", copied: "已複製", url: "本頁 URL",
      applied: "已設定——現在加入主畫面即可使用此圖示。" },
    pt: { title: "Ícone do app", a: "Clássico", b: "Emblema", c: "Pôster",
      note: "Escolha um design e adicione esta página à sua tela inicial — ela será adicionada com esse ícone. Se já estiver na tela inicial, remova primeiro e adicione de novo.",
      create: "Criar o seu com uma foto", choose: "Escolher uma foto", zoom: "Zoom",
      frame: "Moldura", fNone: "Nenhuma", fRing: "Anel", fBand: "Faixa com nome",
      namePh: "Nome (opcional)", export: "Baixar PNG",
      loadfail: "Não foi possível carregar a foto. Tente outra.",
      privacy: "Sua foto é processada apenas neste dispositivo e nunca é enviada a lugar nenhum.",
      direct: "Uma foto não pode ser colocada diretamente nos arquivos de ícone do site, por isso o caminho pelos Atalhos abaixo é a forma confiável de usar uma foto como ícone. Os designs acima aplicam-se diretamente: escolha um e adicione à tela inicial.",
      scTitle: "Colocar na tela inicial (pelos Atalhos)",
      sc1: "Abra o app Atalhos e toque em + para criar um atalho novo.",
      sc2: "Adicione a ação “Abrir URL” e cole a URL desta página (abaixo).",
      sc3: "Dê um nome, abra o menu (•••) e escolha “Adicionar à Tela de Início”.",
      sc4: "Toque no ícone, escolha “Escolher Foto”, selecione o PNG baixado e toque em “Adicionar”.",
      copy: "Copiar URL", copied: "Copiado", url: "URL desta página",
      applied: "Definido — adicione agora à tela inicial para usar este ícone." },
    de: { title: "App-Symbol", a: "Klassisch", b: "Emblem", c: "Poster",
      note: "Wähle ein Design und füge diese Seite dann zum Startbildschirm hinzu — sie wird mit diesem Symbol hinzugefügt. Ist sie schon auf dem Startbildschirm, entferne sie zuerst und füge sie erneut hinzu.",
      create: "Eigenes aus einem Foto machen", choose: "Foto wählen", zoom: "Zoom",
      frame: "Rahmen", fNone: "Keiner", fRing: "Ring", fBand: "Namensband",
      namePh: "Name (optional)", export: "PNG herunterladen",
      loadfail: "Das Foto konnte nicht geladen werden. Bitte ein anderes versuchen.",
      privacy: "Dein Foto wird nur auf diesem Gerät verarbeitet und nirgendwohin gesendet.",
      direct: "Ein Foto kann nicht direkt in die Symboldateien der Website gelegt werden; der Weg über Kurzbefehle unten ist daher der zuverlässige Weg für ein Foto-Symbol. Die Designs oben gelten direkt: eines wählen und zum Startbildschirm hinzufügen.",
      scTitle: "Auf den Startbildschirm legen (über Kurzbefehle)",
      sc1: "Öffne die App „Kurzbefehle“ und tippe auf +, um einen neuen Kurzbefehl zu erstellen.",
      sc2: "Füge die Aktion „URL öffnen“ hinzu und setze die URL dieser Seite (unten) ein.",
      sc3: "Gib ihm einen Namen, öffne sein Menü (•••) und wähle „Zum Startbildschirm“.",
      sc4: "Tippe auf das Symbol, wähle „Foto auswählen“, nimm die heruntergeladene PNG und tippe auf „Hinzufügen“.",
      copy: "URL kopieren", copied: "Kopiert", url: "URL dieser Seite",
      applied: "Gesetzt — jetzt zum Startbildschirm hinzufügen, um dieses Symbol zu nutzen." },
    it: { title: "Icona dell'app", a: "Classica", b: "Emblema", c: "Poster",
      note: "Scegli un design, poi aggiungi questa pagina alla schermata Home: verrà aggiunta con quell'icona. Se è già sulla schermata Home, rimuovila prima e aggiungila di nuovo.",
      create: "Crea la tua con una foto", choose: "Scegli una foto", zoom: "Zoom",
      frame: "Cornice", fNone: "Nessuna", fRing: "Anello", fBand: "Fascia col nome",
      namePh: "Nome (facoltativo)", export: "Scarica PNG",
      loadfail: "Impossibile caricare la foto. Provane un’altra.",
      privacy: "La tua foto viene elaborata solo su questo dispositivo e non viene inviata da nessuna parte.",
      direct: "Una foto non può essere inserita direttamente nei file icona del sito, quindi il percorso con Comandi Rapidi qui sotto è il modo affidabile per usare una foto come icona. I design qui sopra si applicano direttamente: scegline uno e aggiungi alla schermata Home.",
      scTitle: "Mettila sulla schermata Home (con Comandi Rapidi)",
      sc1: "Apri l'app Comandi Rapidi e tocca + per creare un nuovo comando.",
      sc2: "Aggiungi l'azione “Apri URL” e incolla l'URL di questa pagina (qui sotto).",
      sc3: "Dagli un nome, apri il suo menu (•••) e scegli “Aggiungi alla schermata Home”.",
      sc4: "Tocca l'icona, scegli “Scegli foto”, seleziona il PNG scaricato e tocca “Aggiungi”.",
      copy: "Copia URL", copied: "Copiato", url: "URL di questa pagina",
      applied: "Impostata — aggiungi ora alla schermata Home per usare questa icona." }
  };
  function lang() {
    var v = null;
    try { v = localStorage.getItem("studio-lang"); } catch (e) {}
    if (v && STR[v]) return v;
    var h = (document.documentElement.getAttribute("lang") || "").toLowerCase();
    if (h.indexOf("zh-tw") === 0 || h.indexOf("zh-hant") === 0) return "zht";
    var p = h.split("-")[0];
    if (STR[p]) return p;
    return "ja";
  }
  var T = STR[lang()];

  function fileFor(kind, v) {
    if (kind === "touch") return BASE + (v === "a" ? "apple-touch-icon.png" : "apple-touch-icon-" + v + ".png");
    if (kind === "192") return BASE + (v === "a" ? "icon-192.png" : "icon-192-" + v + ".png");
    if (kind === "512") return BASE + (v === "a" ? "icon-512.png" : "icon-512-" + v + ".png");
    return BASE + (v === "a" ? "manifest.webmanifest" : "manifest-" + v + ".webmanifest");
  }
  function apply(v) {
    var touch = document.querySelector('link[rel="apple-touch-icon"]');
    if (!touch) { /* some rooms lost their head block in a rebuild — restore it */
      touch = document.createElement("link");
      touch.setAttribute("rel", "apple-touch-icon");
      document.head.appendChild(touch);
    }
    touch.setAttribute("href", fileFor("touch", v));
    var man = document.querySelector('link[rel="manifest"]');
    if (!man) {
      man = document.createElement("link");
      man.setAttribute("rel", "manifest");
      document.head.appendChild(man);
    }
    man.setAttribute("href", fileFor("manifest", v));
    var icons = document.querySelectorAll('link[rel="icon"]');
    for (var i = 0; i < icons.length; i++) {
      var s = icons[i].getAttribute("sizes") || "";
      if (s === "192x192") icons[i].setAttribute("href", fileFor("192", v));
      if (s === "512x512") icons[i].setAttribute("href", fileFor("512", v));
    }
  }
  function current() {
    try { var v = localStorage.getItem(KEY); if (v === "b" || v === "c") return v; } catch (e) {}
    return "a";
  }

  var CSS = ""
    + ".sip{max-width:560px;margin:30px auto;padding:18px;border:1px solid rgba(237,232,220,.18);border-radius:16px;background:rgba(19,20,24,.72);color:#EDE8DC;font-family:-apple-system,BlinkMacSystemFont,'Hiragino Sans','Noto Sans JP',sans-serif}"
    + ".sip h3{font-size:15px;letter-spacing:.14em;margin:0 0 12px;font-weight:700}"
    + ".sip .sip-row{display:flex;gap:12px}"
    + ".sip .sip-opt{flex:1;background:transparent;border:1px solid rgba(237,232,220,.22);border-radius:12px;padding:10px 6px 8px;cursor:pointer;color:#EDE8DC}"
    + ".sip .sip-opt[aria-pressed='true']{border-color:#FFB340;box-shadow:0 0 0 1px #FFB340}"
    + ".sip .sip-opt img{width:64px;height:64px;border-radius:14px;display:block;margin:0 auto 6px}"
    + ".sip .sip-opt span{font-size:12px;letter-spacing:.06em}"
    + ".sip p{font-size:12.5px;line-height:1.65;color:#CFC9BA;margin:12px 0 0}"
    + ".sip .sip-applied{color:#FFB340;min-height:1.2em}"
    + ".sip .sip-create-btn{margin-top:14px;width:100%;background:rgba(237,232,220,.08);border:1px solid rgba(237,232,220,.25);color:#EDE8DC;border-radius:10px;padding:11px;font-size:13.5px;cursor:pointer}"
    + ".sip .sip-maker{margin-top:14px;border-top:1px solid rgba(237,232,220,.14);padding-top:14px}"
    + ".sip canvas{width:100%;max-width:320px;aspect-ratio:1;display:block;margin:0 auto;border-radius:22.5%;border:1px solid rgba(237,232,220,.25);touch-action:none;cursor:grab;background:#0A0B10}"
    + ".sip .sip-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;font-size:12.5px}"
    + ".sip .sip-ctl input[type=range]{flex:1}"
    + ".sip .sip-seg{display:flex;gap:6px;margin-top:10px}"
    + ".sip .sip-seg button{flex:1;background:transparent;border:1px solid rgba(237,232,220,.25);color:#EDE8DC;border-radius:8px;padding:8px 4px;font-size:12.5px;cursor:pointer}"
    + ".sip .sip-seg button[aria-pressed='true']{border-color:#FFB340;color:#FFB340}"
    + ".sip input[type=text],.sip input[type=url]{width:100%;box-sizing:border-box;margin-top:10px;background:rgba(237,232,220,.07);border:1px solid rgba(237,232,220,.22);border-radius:8px;color:#EDE8DC;padding:9px 10px;font-size:13px}"
    + ".sip .sip-file{display:inline-block;margin-top:4px;background:rgba(237,232,220,.08);border:1px solid rgba(237,232,220,.25);border-radius:10px;padding:10px 14px;font-size:13.5px;cursor:pointer}"
    + ".sip .sip-export{margin-top:12px;width:100%;background:#FFB340;border:0;color:#191A1E;border-radius:10px;padding:12px;font-size:14px;font-weight:700;cursor:pointer}"
    + ".sip ol{margin:10px 0 0;padding-left:20px;font-size:12.5px;line-height:1.7;color:#CFC9BA}"
    + ".sip h4{font-size:13px;letter-spacing:.1em;margin:18px 0 4px}"
    + ".sip .sip-copy{margin-top:8px;background:transparent;border:1px solid rgba(237,232,220,.25);color:#EDE8DC;border-radius:8px;padding:8px 12px;font-size:12.5px;cursor:pointer}";
  var style = document.createElement("style");
  style.textContent = CSS;
  document.head.appendChild(style);

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function build() {
    if (document.querySelector(".sip")) return;
    var sec = el("section", "sip");
    sec.setAttribute("aria-label", T.title);
    var h = el("h3", null, T.title);
    sec.appendChild(h);
    var row = el("div", "sip-row");
    var opts = {};
    ["a", "b", "c"].forEach(function (v) {
      var b = el("button", "sip-opt");
      b.type = "button";
      b.setAttribute("aria-pressed", v === current() ? "true" : "false");
      var img = document.createElement("img");
      img.src = fileFor("touch", v);
      img.alt = "";
      img.width = 64; img.height = 64;
      b.appendChild(img);
      b.appendChild(el("span", null, T[v]));
      b.addEventListener("click", function () {
        try { localStorage.setItem(KEY, v); } catch (e) {}
        apply(v);
        Object.keys(opts).forEach(function (k) { opts[k].setAttribute("aria-pressed", k === v ? "true" : "false"); });
        applied.textContent = T.applied;
      });
      opts[v] = b;
      row.appendChild(b);
    });
    sec.appendChild(row);
    var applied = el("p", "sip-applied", "");
    sec.appendChild(applied);
    sec.appendChild(el("p", null, T.note));

    var createBtn = el("button", "sip-create-btn", T.create);
    createBtn.type = "button";
    sec.appendChild(createBtn);
    var maker = buildMaker();
    maker.style.display = "none";
    sec.appendChild(maker);
    createBtn.addEventListener("click", function () {
      maker.style.display = maker.style.display === "none" ? "block" : "none";
    });

    var anchor = document.querySelector("[data-icon-picker]");
    if (anchor) { anchor.appendChild(sec); afterMount(sec); return; }
    /* BRAIN: the app is a fullscreen canvas; its scrollable list view
       (.bv-list) is the reachable surface — mount at its end. */
    var bvList = document.querySelector(".bv-list");
    if (bvList) {
      bvList.appendChild(sec);
      /* the list re-renders on search/filter — re-append if wiped */
      var guard = new MutationObserver(function () {
        if (!document.querySelector(".sip") && document.querySelector(".bv-list")) {
          document.querySelector(".bv-list").appendChild(sec);
        }
      });
      guard.observe(bvList, { childList: true });
      setTimeout(function () { guard.disconnect(); }, 60000);
      afterMount(sec);
      return;
    }
    var foot = document.querySelector("footer");
    if (foot && foot.parentNode) { foot.parentNode.insertBefore(sec, foot); }
    else { (document.querySelector("main") || document.body).appendChild(sec); }
    /* if the mount landed inside a hidden view (rect 0), move to body end */
    var r = sec.getBoundingClientRect();
    if ((r.height === 0 || r.width === 0) && sec.parentNode !== document.body) {
      document.body.appendChild(sec);
    }
    afterMount(sec);
  }

  /* If the page has a fixed bottom bar, the section's end could stay
     hidden behind it — add a spacer so everything can scroll clear. */
  function afterMount(sec) {
    try {
      var barH = 0;
      var els = document.querySelectorAll("body *");
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (sec.contains(el)) continue;
        var cs = window.getComputedStyle(el);
        if (cs.position !== "fixed") continue;
        var br = el.getBoundingClientRect();
        if (br.height >= 36 && br.width >= window.innerWidth * 0.6 &&
            Math.abs(br.bottom - window.innerHeight) <= 4 && br.height > barH) {
          barH = br.height;
        }
      }
      if (barH > 0 && sec.parentNode) {
        var sp = document.createElement("div");
        sp.setAttribute("aria-hidden", "true");
        sp.style.height = (barH + 14) + "px";
        sec.parentNode.insertBefore(sp, sec.nextSibling);
      }
    } catch (e) { /* spacer is best-effort */ }
  }

  function buildMaker() {
    var wrap = el("div", "sip-maker");
    var fileLabel = el("label", "sip-file", T.choose);
    var file = document.createElement("input");
    file.type = "file"; file.accept = "image/*"; file.style.display = "none";
    fileLabel.appendChild(file);
    wrap.appendChild(fileLabel);
    wrap.appendChild(el("p", null, T.privacy));

    var canvas = document.createElement("canvas");
    canvas.width = 512; canvas.height = 512;
    wrap.appendChild(canvas);
    var ctx = canvas.getContext("2d");

    var ctl = el("div", "sip-ctl");
    ctl.appendChild(el("span", null, T.zoom));
    var zoom = document.createElement("input");
    zoom.type = "range"; zoom.min = "1"; zoom.max = "3"; zoom.step = "0.01"; zoom.value = "1";
    ctl.appendChild(zoom);
    wrap.appendChild(ctl);

    var seg = el("div", "sip-seg");
    seg.appendChild(el("span", null, T.frame));
    var frames = {};
    [["none", T.fNone], ["ring", T.fRing], ["band", T.fBand]].forEach(function (f) {
      var b = el("button", null, f[1]);
      b.type = "button";
      b.setAttribute("aria-pressed", f[0] === "none" ? "true" : "false");
      b.addEventListener("click", function () {
        state.frame = f[0];
        Object.keys(frames).forEach(function (k) { frames[k].setAttribute("aria-pressed", k === state.frame ? "true" : "false"); });
        draw();
      });
      frames[f[0]] = b;
      seg.appendChild(b);
    });
    wrap.appendChild(seg);

    var nameIn = document.createElement("input");
    nameIn.type = "text"; nameIn.placeholder = T.namePh; nameIn.value = APPNAME; nameIn.maxLength = 24;
    nameIn.addEventListener("input", draw);
    wrap.appendChild(nameIn);

    var state = { img: null, scale: 1, ox: 0, oy: 0, frame: "none" };
    function draw() {
      ctx.fillStyle = "#0A0B10"; ctx.fillRect(0, 0, 512, 512);
      if (state.img) {
        var iw = state.img.naturalWidth, ih = state.img.naturalHeight;
        var base = Math.max(512 / iw, 512 / ih) * state.scale;
        var w = iw * base, h = ih * base;
        var x = (512 - w) / 2 + state.ox, y = (512 - h) / 2 + state.oy;
        ctx.drawImage(state.img, x, y, w, h);
      }
      if (state.frame === "ring") {
        ctx.strokeStyle = "#EDE8DC"; ctx.lineWidth = 10;
        ctx.beginPath();
        var r = 46, inset = 14;
        ctx.roundRect(inset, inset, 512 - inset * 2, 512 - inset * 2, r);
        ctx.stroke();
      } else if (state.frame === "band") {
        ctx.fillStyle = "rgba(10,11,16,.88)";
        ctx.fillRect(0, 512 - 108, 512, 108);
        ctx.fillStyle = "#EDE8DC";
        ctx.font = "800 52px 'Bricolage Grotesque', -apple-system, sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(nameIn.value || APPNAME, 256, 512 - 54, 460);
      }
    }
    file.addEventListener("change", function () {
      var f = file.files && file.files[0];
      if (!f) return;
      var img = new Image();
      img.onload = function () {
        state.img = img; state.scale = 1; state.ox = 0; state.oy = 0; zoom.value = "1";
        draw();
      };
      img.onerror = function () {
        /* blob URL failed (memory pressure etc.) — retry as data URL,
           then tell the user honestly */
        var rd = new FileReader();
        rd.onload = function () {
          var img2 = new Image();
          img2.onload = img.onload;
          img2.onerror = function () { window.alert(T.loadfail); };
          img2.src = rd.result;
        };
        rd.onerror = function () { window.alert(T.loadfail); };
        rd.readAsDataURL(f);
      };
      img.src = URL.createObjectURL(f);
    });
    zoom.addEventListener("input", function () { state.scale = parseFloat(zoom.value); draw(); });
    var drag = null;
    canvas.addEventListener("pointerdown", function (e) {
      drag = { x: e.clientX, y: e.clientY, ox: state.ox, oy: state.oy };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var rect = canvas.getBoundingClientRect();
      var k = 512 / rect.width;
      state.ox = drag.ox + (e.clientX - drag.x) * k;
      state.oy = drag.oy + (e.clientY - drag.y) * k;
      draw();
    });
    canvas.addEventListener("pointerup", function () { drag = null; });
    canvas.addEventListener("pointercancel", function () { drag = null; });
    draw();

    var exp = el("button", "sip-export", T.export);
    exp.type = "button";
    exp.addEventListener("click", function () {
      canvas.toBlob(function (blob) {
        if (!blob) return;
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "icon-custom-" + ROOM + ".png";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      }, "image/png");
    });
    wrap.appendChild(exp);
    wrap.appendChild(el("p", null, T.direct));
    wrap.appendChild(el("h4", null, T.scTitle));
    var ol = document.createElement("ol");
    [T.sc1, T.sc2, T.sc3, T.sc4].forEach(function (s) { var li = document.createElement("li"); li.textContent = s; ol.appendChild(li); });
    wrap.appendChild(ol);
    wrap.appendChild(el("p", null, T.url));
    var urlIn = document.createElement("input");
    urlIn.type = "url"; urlIn.readOnly = true;
    urlIn.value = location.origin + location.pathname;
    wrap.appendChild(urlIn);
    var copyBtn = el("button", "sip-copy", T.copy);
    copyBtn.type = "button";
    copyBtn.addEventListener("click", function () {
      urlIn.select();
      function done() { copyBtn.textContent = T.copied; setTimeout(function () { copyBtn.textContent = T.copy; }, 2000); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(urlIn.value).then(done, function () { document.execCommand("copy"); done(); });
      } else { document.execCommand("copy"); done(); }
    });
    wrap.appendChild(copyBtn);
    return wrap;
  }

  function init() {
    apply(current());
    if (document.readyState === "complete") build();
    else window.addEventListener("load", build);
    /* some rooms rebuild their DOM during boot and can wipe the section —
       re-build once if it is gone shortly after load */
    setTimeout(function () { if (!document.querySelector(".sip")) build(); }, 2500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
