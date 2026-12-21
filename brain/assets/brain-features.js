/* ================================================================
   BRAIN FEATURES layer — 2026-12-06 (Ryuichi: 「全てやって」)
   Eight additions to the Studio C brain view, implemented as one
   self-contained layer on top of module 61's public surface
   (window.__BRAIN_VIEW__ + the getProj hook) and module 23's text
   hooks (__libTopics / __libTopicText). Nothing in module 61's
   painter is modified: every visual effect is drawn on this
   layer's own overlay canvas inside .bv-stagewrap, except the
   section view, which clips the stage layers with CSS clip-path
   (a real cut through shell + nodes + dust, swept by a slider).

     1 synapse   — continuous pulse traffic along the REAL edges
                   (module 61 already fires an occasional ambient
                   pulse; this is the dedicated, denser mode)
     2 section   — clip-plane section sweep （断面）
     3 weakness  — per-shelf density map: sparse shelves glow
     4 ask       — question mode: text hits + their graph
                   neighbours surface, with the connecting keyword
                   shown as the ground (no fabricated links)
     5 growth    — timeline replay over the topics that carry a
                   date (98 of 1,746; the rest are the import-time
                   collection — the panel says so, honestly)
     6 speech    — reads the selected entry aloud via the Web
                   Speech API (no API key on a public page)
     7 quiz      — daily quiz + flashcards from the real library
     8 export    — records a rotating, node-lit brain clip in the
                   browser (canvas captureStream -> webm)

   All UI strings ship in the same 10 languages as module 61.
   ================================================================ */
(function () {
  "use strict";
  if (window.__BRAIN_FEATURES__) return;
  window.__BRAIN_FEATURES__ = "2026-12-06";

  /* ---------------- strings (10 languages, module-61 pattern) ---------------- */
  var STR = {
    "synapse": { "ja": "シナプス", "en": "Synapse", "ko": "시냅스", "zh": "突触", "zht": "突觸", "es": "Sinapsis", "fr": "Synapse", "de": "Synapse", "pt": "Sinapse", "it": "Sinapsi" },
    "section": { "ja": "断面", "en": "Section", "ko": "단면", "zh": "截面", "zht": "截面", "es": "Sección", "fr": "Coupe", "de": "Schnitt", "pt": "Seção", "it": "Sezione" },
    "weak": { "ja": "弱点", "en": "Weak spots", "ko": "약점", "zh": "薄弱点", "zht": "薄弱點", "es": "Puntos débiles", "fr": "Points faibles", "de": "Schwachstellen", "pt": "Pontos fracos", "it": "Punti deboli" },
    "ask": { "ja": "質問", "en": "Ask", "ko": "질문", "zh": "提问", "zht": "提問", "es": "Preguntar", "fr": "Question", "de": "Fragen", "pt": "Perguntar", "it": "Chiedi" },
    "growth": { "ja": "成長", "en": "Growth", "ko": "성장", "zh": "成长", "zht": "成長", "es": "Crecimiento", "fr": "Croissance", "de": "Wachstum", "pt": "Crescimento", "it": "Crescita" },
    "quiz": { "ja": "クイズ", "en": "Quiz", "ko": "퀴즈", "zh": "测验", "zht": "測驗", "es": "Quiz", "fr": "Quiz", "de": "Quiz", "pt": "Quiz", "it": "Quiz" },
    "speech": { "ja": "読み上げ", "en": "Read aloud", "ko": "읽어주기", "zh": "朗读", "zht": "朗讀", "es": "Leer en voz alta", "fr": "Lecture vocale", "de": "Vorlesen", "pt": "Ler em voz alta", "it": "Leggi ad alta voce" },
    "exp": { "ja": "書き出し", "en": "Export", "ko": "내보내기", "zh": "导出", "zht": "匯出", "es": "Exportar", "fr": "Exporter", "de": "Export", "pt": "Exportar", "it": "Esporta" },
    "close": { "ja": "閉じる", "en": "Close", "ko": "닫기", "zh": "关闭", "zht": "關閉", "es": "Cerrar", "fr": "Fermer", "de": "Schließen", "pt": "Fechar", "it": "Chiudi" },
    "secNote": { "ja": "切断面を左右に掃引します。殻・ノード・ダストが実際に切り開かれます。", "en": "Sweeps a cutting plane across the brain. Shell, nodes and dust are really cut open.", "ko": "절단면을 좌우로 이동합니다. 껍질·노드·먼지가 실제로 잘려 열립니다.", "zh": "左右扫动切割面。大脑外壳、节点和尘点都会被真实切开。", "zht": "左右掃動切割面。外殼、節點和塵點都會被真實切開。", "es": "Barre un plano de corte por el cerebro. La corteza, los nodos y el polvo se cortan de verdad.", "fr": "Balaye un plan de coupe dans le cerveau. Coque, nœuds et poussière sont réellement sectionnés.", "de": "Fährt eine Schnittebene durch das Gehirn. Hülle, Knoten und Staub werden wirklich aufgeschnitten.", "pt": "Varre um plano de corte pelo cérebro. Casca, nós e poeira são cortados de verdade.", "it": "Spazza un piano di taglio nel cervello. Guscio, nodi e polvere vengono davvero sezionati." },
    "play": { "ja": "再生", "en": "Play", "ko": "재생", "zh": "播放", "zht": "播放", "es": "Reproducir", "fr": "Lire", "de": "Abspielen", "pt": "Reproduzir", "it": "Riproduci" },
    "pause": { "ja": "停止", "en": "Pause", "ko": "일시정지", "zh": "暂停", "zht": "暫停", "es": "Pausar", "fr": "Pause", "de": "Pause", "pt": "Pausar", "it": "Pausa" },
    "weakNote": { "ja": "棚ごとの密度（項目数 ÷ 広がり）です。下位の棚が学習の穴として光ります。", "en": "Density per shelf (entries ÷ spread). The sparsest shelves glow as the learning gaps.", "ko": "선반별 밀도(항목 수 ÷ 퍼짐)입니다. 가장 희박한 선반이 학습 공백으로 빛납니다.", "zh": "每个书架的密度（条目数 ÷ 分布范围）。最稀疏的书架会作为学习空白发光。", "zht": "每個書架的密度（條目數 ÷ 分佈範圍）。最稀疏的書架會作為學習空白發光。", "es": "Densidad por estante (entradas ÷ dispersión). Los estantes más vacíos brillan como huecos de aprendizaje.", "fr": "Densité par rayon (entrées ÷ dispersion). Les rayons les plus clairsemés brillent comme des lacunes.", "de": "Dichte pro Regal (Einträge ÷ Ausbreitung). Die dünnsten Regale leuchten als Lernlücken.", "pt": "Densidade por prateleira (itens ÷ dispersão). As prateleiras mais vazias brilham como lacunas.", "it": "Densità per scaffale (voci ÷ dispersione). Gli scaffali più radi brillano come lacune." },
    "sparse": { "ja": "疎", "en": "sparse", "ko": "희박", "zh": "稀疏", "zht": "稀疏", "es": "escaso", "fr": "clairsemé", "de": "dünn", "pt": "escasso", "it": "rado" },
    "items": { "ja": "件", "en": "entries", "ko": "건", "zh": "条", "zht": "件", "es": "entradas", "fr": "entrées", "de": "Einträge", "pt": "itens", "it": "voci" },
    "askPh": { "ja": "聞きたいことを書く — 例：なぜ空は青い", "en": "Ask something — e.g. why is the sky blue", "ko": "궁금한 것을 입력 — 예: 하늘은 왜 파랄까", "zh": "输入想问的 — 例：天空为什么是蓝的", "zht": "輸入想問的 — 例：天空為什麼是藍的", "es": "Pregunta algo — ej. por qué el cielo es azul", "fr": "Posez une question — ex. pourquoi le ciel est bleu", "de": "Frag etwas — z. B. warum ist der Himmel blau", "pt": "Pergunte algo — ex. por que o céu é azul", "it": "Chiedi qualcosa — es. perché il cielo è blu" },
    "askGo": { "ja": "探す", "en": "Search", "ko": "찾기", "zh": "搜索", "zht": "搜尋", "es": "Buscar", "fr": "Chercher", "de": "Suchen", "pt": "Buscar", "it": "Cerca" },
    "askClear": { "ja": "クリア", "en": "Clear", "ko": "지우기", "zh": "清除", "zht": "清除", "es": "Borrar", "fr": "Effacer", "de": "Zurücksetzen", "pt": "Limpar", "it": "Cancella" },
    "askNote": { "ja": "本文に一致した項目と、実在の結びつき（共有キーワード・図の型）で隣合う項目が浮かびます。", "en": "Entries matching the text surface, plus their neighbours along real links (shared keywords, diagram types).", "ko": "본문과 일치한 항목과 실제 연결(공유 키워드·도형 유형)로 이웃한 항목이 떠오릅니다.", "zh": "与文本匹配的条目，以及通过真实连接（共享关键词、图形类型）相邻的条目会浮现。", "zht": "與文本匹配的條目，以及透過真實連結（共享關鍵詞、圖形類型）相鄰的條目會浮現。", "es": "Aparecen las entradas que coinciden y sus vecinas por enlaces reales (palabras clave compartidas, tipos de diagrama).", "fr": "Les entrées correspondantes remontent, ainsi que leurs voisines par liens réels (mots-clés partagés, types de diagramme).", "de": "Treffer steigen auf, dazu ihre Nachbarn über echte Verbindungen (gemeinsame Keywords, Diagrammtypen).", "pt": "Os itens correspondentes sobem, junto com seus vizinhos por ligações reais (palavras-chave compartilhadas, tipos de diagrama).", "it": "Emergono le voci corrispondenti e le loro vicine tramite legami reali (parole chiave condivise, tipi di diagramma)." },
    "askNone": { "ja": "一致する項目がありませんでした。", "en": "No entries matched.", "ko": "일치하는 항목이 없습니다.", "zh": "没有匹配的条目。", "zht": "沒有匹配的條目。", "es": "Sin coincidencias.", "fr": "Aucune entrée correspondante.", "de": "Keine Treffer.", "pt": "Nenhum item corresponde.", "it": "Nessuna voce corrispondente." },
    "hits": { "ja": "一致", "en": "Matches", "ko": "일치", "zh": "匹配", "zht": "匹配", "es": "Coincidencias", "fr": "Correspondances", "de": "Treffer", "pt": "Correspondências", "it": "Corrispondenze" },
    "related": { "ja": "つながり", "en": "Connected", "ko": "연결", "zh": "关联", "zht": "關聯", "es": "Conectados", "fr": "Reliés", "de": "Verbunden", "pt": "Conectados", "it": "Collegati" },
    "via": { "ja": "経由", "en": "via", "ko": "경유", "zh": "通过", "zht": "透過", "es": "vía", "fr": "via", "de": "über", "pt": "via", "it": "tramite" },
    "growthNote": { "ja": "日付データのある項目だけを再生します（{0}件）。残りは取り込み時点の蔵書です。", "en": "Replays only the entries that carry a date ({0}). The rest are the collection as imported.", "ko": "날짜 데이터가 있는 항목만 재생합니다({0}건). 나머지는 가져오기 시점의 소장 항목입니다.", "zh": "仅重播带有日期的条目（{0}条）。其余为导入时的馆藏。", "zht": "僅重播帶有日期的條目（{0}件）。其餘為匯入時的館藏。", "es": "Reproduce solo las entradas con fecha ({0}). El resto es la colección tal como se importó.", "fr": "Ne rejoue que les entrées datées ({0}). Le reste est la collection telle qu'importée.", "de": "Spielt nur Einträge mit Datum ab ({0}). Der Rest ist die Sammlung beim Import.", "pt": "Reproduz apenas os itens com data ({0}). O restante é a coleção como foi importada.", "it": "Riproduce solo le voci con data ({0}). Il resto è la collezione all'importazione." },
    "born": { "ja": "追加済み", "en": "added", "ko": "추가됨", "zh": "已添加", "zht": "已新增", "es": "añadidas", "fr": "ajoutées", "de": "hinzugefügt", "pt": "adicionados", "it": "aggiunte" },
    "quizNote": { "ja": "今日のクイズ。本文を読んで、題名を当てます。", "en": "Today's quiz. Read the text, guess the title.", "ko": "오늘의 퀴즈. 본문을 읽고 제목을 맞혀 보세요.", "zh": "今日测验。阅读正文，猜标题。", "zht": "今日測驗。閱讀正文，猜標題。", "es": "Quiz de hoy. Lee el texto y adivina el título.", "fr": "Quiz du jour. Lisez le texte, devinez le titre.", "de": "Heutiges Quiz. Text lesen, Titel erraten.", "pt": "Quiz de hoje. Leia o texto e adivinhe o título.", "it": "Quiz di oggi. Leggi il testo e indovina il titolo." },
    "quizNext": { "ja": "次の問題", "en": "Next", "ko": "다음 문제", "zh": "下一题", "zht": "下一題", "es": "Siguiente", "fr": "Suivant", "de": "Weiter", "pt": "Próxima", "it": "Avanti" },
    "quizOpen": { "ja": "この項目を開く", "en": "Open this entry", "ko": "이 항목 열기", "zh": "打开此条目", "zht": "開啟此條目", "es": "Abrir esta entrada", "fr": "Ouvrir cette entrée", "de": "Eintrag öffnen", "pt": "Abrir este item", "it": "Apri questa voce" },
    "correct": { "ja": "正解", "en": "Correct", "ko": "정답", "zh": "正确", "zht": "正確", "es": "Correcto", "fr": "Correct", "de": "Richtig", "pt": "Correto", "it": "Esatto" },
    "wrong": { "ja": "不正解", "en": "Not quite", "ko": "아쉬워요", "zh": "不对", "zht": "不對", "es": "Casi", "fr": "Pas tout à fait", "de": "Nicht ganz", "pt": "Quase", "it": "Non proprio" },
    "score": { "ja": "スコア", "en": "Score", "ko": "점수", "zh": "分数", "zht": "分數", "es": "Puntos", "fr": "Score", "de": "Punktestand", "pt": "Pontos", "it": "Punteggio" },
    "cardMode": { "ja": "カード", "en": "Cards", "ko": "카드", "zh": "卡片", "zht": "卡片", "es": "Tarjetas", "fr": "Cartes", "de": "Karten", "pt": "Cartões", "it": "Carte" },
    "quizMode": { "ja": "クイズ", "en": "Quiz", "ko": "퀴즈", "zh": "测验", "zht": "測驗", "es": "Quiz", "fr": "Quiz", "de": "Quiz", "pt": "Quiz", "it": "Quiz" },
    "reveal": { "ja": "題名を見る", "en": "Reveal title", "ko": "제목 보기", "zh": "显示标题", "zht": "顯示標題", "es": "Revelar título", "fr": "Révéler le titre", "de": "Titel zeigen", "pt": "Revelar título", "it": "Mostra titolo" },
    "speechNote": { "ja": "オンにすると、選んだ項目を端末の音声で読み上げます。", "en": "When on, the selected entry is read aloud by your device's voice.", "ko": "켜면 선택한 항목을 기기의 음성으로 읽어줍니다.", "zh": "开启后，所选条目会由设备语音朗读。", "zht": "開啟後，所選條目會由裝置語音朗讀。", "es": "Al activarlo, la entrada seleccionada se lee con la voz del dispositivo.", "fr": "Une fois activé, l'entrée sélectionnée est lue par la voix de l'appareil.", "de": "Wenn aktiv, liest die GeräteStimme den gewählten Eintrag vor.", "pt": "Quando ativado, o item selecionado é lido pela voz do dispositivo.", "it": "Se attivo, la voce del dispositivo legge la voce selezionata." },
    "speechNone": { "ja": "この端末では読み上げが使えません。", "en": "Speech is not available on this device.", "ko": "이 기기에서는 읽어주기를 사용할 수 없습니다.", "zh": "此设备不支持朗读。", "zht": "此裝置不支援朗讀。", "es": "La voz no está disponible en este dispositivo.", "fr": "La synthèse vocale n'est pas disponible sur cet appareil.", "de": "Vorlesen ist auf diesem Gerät nicht verfügbar.", "pt": "A voz não está disponível neste dispositivo.", "it": "La sintesi vocale non è disponibile su questo dispositivo." },
    "expNote": { "ja": "題材のノードを光らせ、脳を1回転させて動画（WebM）に書き出します。書き出しはキャンバスの描画のみで、ラベルやUIは入りません。", "en": "Lights one entry's node, rotates the brain once and exports a video (WebM). The export is the canvas drawing only — no labels or UI.", "ko": "주제 노드를 빛나게 하고 뇌를 한 바퀴 회전시켜 동영상(WebM)으로 내보냅니다. 내보내기는 캔버스 그림만 포함하며 라벨과 UI는 들어가지 않습니다.", "zh": "点亮一个条目的节点，让大脑旋转一周并导出视频（WebM）。导出内容仅为画布绘制，不含标签和界面。", "zht": "點亮一個條目的節點，讓大腦旋轉一週並匯出影片（WebM）。匯出內容僅為畫布繪製，不含標籤和介面。", "es": "Ilumina el nodo de una entrada, gira el cerebro una vuelta y exporta un video (WebM). La exportación es solo el dibujo del lienzo, sin etiquetas ni interfaz.", "fr": "Allume le nœud d'une entrée, fait tourner le cerveau une fois et exporte une vidéo (WebM). L'export ne contient que le dessin du canevas, ni étiquettes ni interface.", "de": "Lässt den Knoten eines Eintrags leuchten, dreht das Gehirn einmal und exportiert ein Video (WebM). Exportiert wird nur die Canvas-Zeichnung — ohne Labels und UI.", "pt": "Acende o nó de um item, gira o cérebro uma vez e exporta um vídeo (WebM). A exportação é apenas o desenho do canvas, sem rótulos nem interface.", "it": "Illumina il nodo di una voce, ruota il cervello una volta ed esporta un video (WebM). L'esportazione è solo il disegno della tela, senza etichette né interfaccia." },
    "expPh": { "ja": "題材 — 例：相対性理論", "en": "Topic — e.g. relativity", "ko": "주제 — 예: 상대성 이론", "zh": "主题 — 例：相对论", "zht": "主題 — 例：相對論", "es": "Tema — ej. relatividad", "fr": "Sujet — ex. relativité", "de": "Thema — z. B. Relativität", "pt": "Tema — ex. relatividade", "it": "Argomento — es. relatività" },
    "expFind": { "ja": "ノードを探す", "en": "Find node", "ko": "노드 찾기", "zh": "查找节点", "zht": "查找節點", "es": "Buscar nodo", "fr": "Trouver le nœud", "de": "Knoten finden", "pt": "Encontrar nó", "it": "Trova nodo" },
    "expRec": { "ja": "録画して書き出す", "en": "Record & export", "ko": "녹화하고 내보내기", "zh": "录制并导出", "zht": "錄製並匯出", "es": "Grabar y exportar", "fr": "Enregistrer et exporter", "de": "Aufnehmen & exportieren", "pt": "Gravar e exportar", "it": "Registra ed esporta" },
    "expBusy": { "ja": "録画中…", "en": "Recording…", "ko": "녹화 중…", "zh": "录制中…", "zht": "錄製中…", "es": "Grabando…", "fr": "Enregistrement…", "de": "Aufnahme läuft…", "pt": "Gravando…", "it": "Registrazione…" },
    "expDone": { "ja": "書き出しました。プレビューとダウンロード：", "en": "Exported. Preview and download:", "ko": "내보냈습니다. 미리보기와 다운로드:", "zh": "已导出。预览和下载：", "zht": "已匯出。預覽和下載：", "es": "Exportado. Vista previa y descarga:", "fr": "Exporté. Aperçu et téléchargement :", "de": "Exportiert. Vorschau und Download:", "pt": "Exportado. Pré-visualização e download:", "it": "Esportato. Anteprima e download:" },
    "expNone": { "ja": "一致するノードが見つかりませんでした。", "en": "No matching node found.", "ko": "일치하는 노드를 찾지 못했습니다.", "zh": "未找到匹配的节点。", "zht": "找不到匹配的節點。", "es": "No se encontró ningún nodo.", "fr": "Aucun nœud correspondant.", "de": "Kein passender Knoten gefunden.", "pt": "Nenhum nó correspondente encontrado.", "it": "Nessun nodo corrispondente trovato." },
    "expUnsupported": { "ja": "このブラウザでは録画書き出しが使えません。", "en": "Recording export is not supported in this browser.", "ko": "이 브라우저에서는 녹화 내보내기를 사용할 수 없습니다.", "zh": "此浏览器不支持录制导出。", "zht": "此瀏覽器不支援錄製匯出。", "es": "La exportación por grabación no es compatible con este navegador.", "fr": "L'export par enregistrement n'est pas pris en charge dans ce navigateur.", "de": "Aufnahme-Export wird in diesem Browser nicht unterstützt.", "pt": "A exportação por gravação não é compatível com este navegador.", "it": "L'esportazione tramite registrazione non è supportata in questo browser." },
    "download": { "ja": "ダウンロード", "en": "Download", "ko": "다운로드", "zh": "下载", "zht": "下載", "es": "Descargar", "fr": "Télécharger", "de": "Herunterladen", "pt": "Baixar", "it": "Scarica" }
  };
  var SPEECH_LANG = { ja: "ja-JP", en: "en-US", ko: "ko-KR", zh: "zh-CN", zht: "zh-TW", es: "es-ES", fr: "fr-FR", de: "de-DE", pt: "pt-BR", it: "it-IT" };

  function lang() {
    try { if (window.arcadeLang) return window.arcadeLang(); } catch (e) {}
    var l = (document.documentElement.getAttribute("lang") || "en").toLowerCase();
    if (l.indexOf("ja") === 0) return "ja";
    if (l.indexOf("ko") === 0) return "ko";
    if (l.indexOf("zh") === 0) return l.indexOf("tw") > 0 || l.indexOf("hant") > 0 ? "zht" : "zh";
    if (l.indexOf("es") === 0) return "es";
    if (l.indexOf("fr") === 0) return "fr";
    if (l.indexOf("de") === 0) return "de";
    if (l.indexOf("pt") === 0) return "pt";
    if (l.indexOf("it") === 0) return "it";
    return "en";
  }
  function L(k) { var t = STR[k]; if (!t) return k; return t[lang()] || t.en || t.ja || k; }
  function fmt(k, a) { return L(k).replace("{0}", String(a)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------------- data access ---------------- */
  function BV() { return window.__BRAIN_VIEW__ || null; }
  function topics() { try { return window.__libTopics ? window.__libTopics() : []; } catch (e) { return []; } }
  function title(i) { var t = topics()[i]; if (!t) return ""; try { return window.__libTopicText(t, false) || ""; } catch (e) { return t.t || ""; } }
  function body(i) { var t = topics()[i]; if (!t) return ""; try { return window.__libTopicText(t, true) || ""; } catch (e) { return t.b || ""; } }
  function genreNames() {
    var names = [];
    var nms = document.querySelectorAll("#brainRoot .bv-shelf .nm");
    nms.forEach(function (el, i) { names[i] = el.textContent || ""; });
    return names;
  }
  function hexRgb(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return [200, 200, 200];
    var v = parseInt(m[1], 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }

  /* ---------------- styles (injected; keeps the index.html diff to two hunks) ---------------- */
  var CSS = [
    ".bf-bar{flex:0 0 auto;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 12px 2px;}",
    ".bf-btn{flex:1 1 auto;text-align:center;white-space:nowrap;appearance:none;border:1px solid #26355a;background:#131c30;color:#cdd8ee;font:inherit;font-size:12px;font-weight:800;border-radius:999px;padding:7px 13px;min-height:36px;cursor:pointer;letter-spacing:.02em}",
    ".bf-btn.on{background:#FFB340;border-color:#FFB340;color:#131313}",
    ".bf-btn:active{transform:scale(.97)}",
    ".bf-overlay{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:4}",
    ".bf-panel{position:absolute;top:76px;right:10px;width:min(336px,calc(100% - 20px));max-height:calc(100% - 92px);overflow-y:auto;z-index:7;background:rgba(8,12,24,.97);border:1px solid #26355a;border-radius:14px;padding:13px 14px;color:#e8ecf4;font-size:13px;line-height:1.55;box-shadow:0 14px 34px rgba(0,0,0,.5);-webkit-overflow-scrolling:touch}",
    ".bf-panel h4{font-size:13px;font-weight:900;margin:0 26px 6px 0;letter-spacing:.03em}",
    ".bf-note{font-size:11.5px;color:#9fb0cc;line-height:1.6;margin:4px 0 8px}",
    ".bf-x{position:absolute;top:7px;right:7px;width:32px;height:32px;border-radius:50%;border:1px solid #26355a;background:#131c30;color:#cdd8ee;font-size:14px;cursor:pointer;line-height:1}",
    ".bf-row{display:flex;gap:8px;align-items:center;margin:8px 0}",
    ".bf-row input[type=text]{flex:1 1 auto;min-width:0;background:#0a0f1c;border:1px solid #26355a;border-radius:9px;color:#e8ecf4;font:inherit;font-size:13px;padding:9px 10px;min-height:38px}",
    ".bf-row input[type=range]{flex:1 1 auto;min-width:0;accent-color:#FFB340;height:38px}",
    ".bf-act{appearance:none;border:1px solid #26355a;background:#1b2740;color:#e8ecf4;font:inherit;font-size:12.5px;font-weight:800;border-radius:9px;padding:9px 13px;min-height:38px;cursor:pointer;white-space:nowrap}",
    ".bf-act.primary{background:#FFB340;border-color:#FFB340;color:#131313}",
    ".bf-act:disabled{opacity:.45;cursor:default}",
    ".bf-big{font-size:15px;font-weight:900;letter-spacing:.02em}",
    ".bf-list{margin:6px 0 0;padding:0;list-style:none}",
    ".bf-item{border-top:1px solid #1b2740;padding:8px 2px;cursor:pointer}",
    ".bf-item:hover{background:rgba(38,53,90,.25)}",
    ".bf-item .t{font-weight:800;font-size:13px;line-height:1.4}",
    ".bf-item .c{font-size:11px;color:#9fb0cc;margin-top:2px;line-height:1.5}",
    ".bf-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;vertical-align:baseline}",
    ".bf-bar-row{display:flex;align-items:center;gap:8px;padding:5px 0;border-top:1px solid #1b2740;font-size:12px}",
    ".bf-bar-row .nm{flex:0 0 34%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".bf-bar-track{flex:1 1 auto;height:8px;border-radius:4px;background:#131c30;overflow:hidden}",
    ".bf-bar-fill{height:100%;border-radius:4px}",
    ".bf-bar-row .ct{flex:0 0 auto;color:#9fb0cc;font-size:11px;white-space:nowrap}",
    ".bf-tag{display:inline-block;font-size:10px;font-weight:900;color:#131313;background:#FFB340;border-radius:5px;padding:1px 5px;margin-left:6px;vertical-align:1px}",
    ".bf-qbody{background:#0a0f1c;border:1px solid #1b2740;border-radius:10px;padding:10px 11px;font-size:13px;line-height:1.7;margin:8px 0;max-height:180px;overflow-y:auto}",
    ".bf-choice{display:block;width:100%;text-align:left;margin:6px 0;appearance:none;border:1px solid #26355a;background:#131c30;color:#e8ecf4;font:inherit;font-size:13px;font-weight:700;border-radius:10px;padding:11px 12px;min-height:44px;cursor:pointer}",
    ".bf-choice.good{border-color:#3ddc84;background:rgba(61,220,132,.16)}",
    ".bf-choice.bad{border-color:#FF3B30;background:rgba(255,59,48,.14)}",
    ".bf-choice:disabled{cursor:default;opacity:.92}",
    ".bf-verdict{font-weight:900;margin:8px 0 2px}",
    ".bf-seg{display:inline-flex;border:1px solid #26355a;border-radius:9px;overflow:hidden}",
    ".bf-seg button{appearance:none;border:0;background:#131c30;color:#cdd8ee;font:inherit;font-size:12px;font-weight:800;padding:8px 12px;min-height:36px;cursor:pointer}",
    ".bf-seg button.on{background:#FFB340;color:#131313}",
    ".bf-panel video{width:100%;border-radius:10px;margin-top:8px;background:#000}",
    "@media (max-width:640px){.bf-panel{top:auto;bottom:8px;left:8px;right:8px;width:auto;max-height:54%}}"
  ].join("\n");

  /* ---------------- state ---------------- */
  var S = {
    built: false, root: null, stage: null, canvas: null, octx: null, bar: null, panel: null,
    openPanel: null, /* 'section' | 'weak' | 'ask' | 'growth' | 'quiz' | 'exp' | null */
    synapse: false, pulses: [], lastSpawn: 0,
    section: false, secPos: 58, secPlaying: false,
    weak: false, weakRows: null, weakSparse: null,
    askHits: null, askRel: null,
    growth: false, gT: 1, gPlaying: false, gDated: null, gMin: 0, gMax: 1,
    speech: false, lastSpoken: -1,
    quiz: null,
    expNode: -1, expBusy: false,
    lastLang: null, raf: 0, lastFrame: 0
  };

  /* ---------------- boot: wait for the skeleton + data ---------------- */
  function ready() {
    var bv = BV();
    if (!bv || !bv.getProj || !bv.getState) return false;
    var st = bv.getState();
    if (!st || !st.dataReady) return false;
    return !!document.querySelector("#brainRoot .bv-stagewrap");
  }
  var tries = 0;
  (function wait() {
    if (ready()) { init(); return; }
    if (++tries > 480) return; /* ~2 min; the view failed to load — stay silent */
    setTimeout(wait, 250);
  })();

  /* ---------- speech lifecycle guard (2026-12-19 audio audit) ----------
   * A reading voice is scene-bound: it may only sound for the entry the
   * user is currently looking at, on this page, in the foreground.
   * speakSelected() already cancels before each new utterance, but three
   * exits used to leave the voice running: clearing the selection,
   * hiding the tab, and leaving the page (speechSynthesis is a
   * browser-level queue — an utterance can outlive the document on
   * some browsers). All three now cancel. */
  function cancelSpeech() {
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {}
  }
  window.addEventListener("pagehide", function () { if (S.speech) cancelSpeech(); });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && S.speech) cancelSpeech();
  });

  function init() {
    if (S.built) return;
    S.built = true;
    var style = document.createElement("style");
    style.id = "bf-style";
    style.textContent = CSS;
    document.head.appendChild(style);

    S.root = document.getElementById("brainRoot");
    S.stage = S.root.querySelector(".bv-stagewrap");
    var mainCanvas = S.root.querySelector(".bv-canvas");

    /* overlay canvas directly above the painter's canvas */
    S.canvas = document.createElement("canvas");
    S.canvas.className = "bf-overlay";
    S.canvas.setAttribute("aria-hidden", "true");
    mainCanvas.parentNode.insertBefore(S.canvas, mainCanvas.nextSibling);
    S.octx = S.canvas.getContext("2d");

    /* feature bar: a new row between the arrange slot and .bv-main */
    S.bar = document.createElement("div");
    S.bar.className = "bf-bar";
    var feats = [
      ["synapse", "synapse"], ["section", "section"], ["weak", "weak"], ["ask", "ask"],
      ["growth", "growth"], ["quiz", "quiz"], ["speech", "speech"], ["exp", "exp"]
    ];
    S.btns = {};
    feats.forEach(function (f) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "bf-btn";
      b.setAttribute("data-bf", f[0]);
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () { onFeatureButton(f[0]); });
      S.bar.appendChild(b);
      S.btns[f[0]] = b;
    });
    var main = S.root.querySelector(".bv-main");
    main.parentNode.insertBefore(S.bar, main);

    /* shared panel */
    S.panel = document.createElement("div");
    S.panel.className = "bf-panel";
    S.panel.hidden = true;
    S.stage.appendChild(S.panel);
    /* Module 61's stage pointerdown handler captures the pointer to
       the stage for any press inside it (its own overlays — article
       panel, arrange/shell switches, region labels — are whitelisted
       in that handler). This panel is not, so without this guard the
       capture retargets every press and clicks/sliders inside the
       panel never fire. Stopping pointerdown at the panel keeps the
       stage's drag-orbit for canvas presses and restores normal
       click delivery inside the panel. */
    S.panel.addEventListener("pointerdown", function (ev) { ev.stopPropagation(); });

    relabel();
    S.lastLang = lang();
    setInterval(function () {
      if (lang() !== S.lastLang) { S.lastLang = lang(); relabel(); if (S.openPanel) renderPanel(); }
    }, 800);
    S.raf = requestAnimationFrame(frame);
  }

  function relabel() {
    if (!S.btns) return;
    Object.keys(S.btns).forEach(function (k) { S.btns[k].textContent = L(k === "exp" ? "exp" : k); });
  }
  function syncBtns() {
    var on = {
      synapse: S.synapse, section: S.section, weak: S.weak,
      ask: S.openPanel === "ask", growth: S.growth,
      quiz: S.openPanel === "quiz", speech: S.speech, exp: S.openPanel === "exp"
    };
    Object.keys(S.btns).forEach(function (k) {
      S.btns[k].classList.toggle("on", !!on[k]);
      S.btns[k].setAttribute("aria-pressed", on[k] ? "true" : "false");
    });
  }

  function onFeatureButton(k) {
    if (k === "synapse") { S.synapse = !S.synapse; if (!S.synapse) S.pulses = []; syncBtns(); return; }
    if (k === "speech") { toggleSpeech(); syncBtns(); return; }
    if (k === "section") { S.section = !S.section; if (S.section) { openPanel("section"); } else { stopSection(); closePanel(); } syncBtns(); return; }
    if (k === "weak") { S.weak = !S.weak; if (S.weak) { computeWeak(); openPanel("weak"); } else closePanel(); syncBtns(); return; }
    if (k === "growth") { S.growth = !S.growth; if (S.growth) { prepareGrowth(); openPanel("growth"); } else { S.gPlaying = false; closePanel(); } syncBtns(); return; }
    /* panel-only features */
    if (S.openPanel === k) closePanel();
    else openPanel(k);
    syncBtns();
  }

  function openPanel(k) {
    S.openPanel = k;
    S.panel.hidden = false;
    renderPanel();
    syncBtns();
  }
  function closePanel() {
    S.openPanel = null;
    S.panel.hidden = true;
    S.panel.innerHTML = "";
    syncBtns();
  }
  function panelHead(titleKey) {
    return '<button type="button" class="bf-x" data-bf-x aria-label="' + esc(L("close")) + '">✕</button><h4>' + esc(L(titleKey)) + "</h4>";
  }
  function bindClose() {
    var x = S.panel.querySelector("[data-bf-x]");
    if (x) x.addEventListener("click", function () {
      if (S.openPanel === "section") { S.section = false; stopSection(); }
      if (S.openPanel === "weak") S.weak = false;
      if (S.openPanel === "growth") { S.growth = false; S.gPlaying = false; }
      closePanel();
    });
  }

  /* ================= panel renderers ================= */
  function renderPanel() {
    if (!S.openPanel) return;
    var k = S.openPanel;
    if (k === "section") renderSection();
    else if (k === "weak") renderWeak();
    else if (k === "ask") renderAsk();
    else if (k === "growth") renderGrowth();
    else if (k === "quiz") renderQuiz();
    else if (k === "exp") renderExp();
    bindClose();
  }

  /* ---------- 2. section ---------- */
  function renderSection() {
    S.panel.innerHTML = panelHead("section") +
      '<p class="bf-note">' + esc(L("secNote")) + "</p>" +
      '<div class="bf-row"><input type="range" min="8" max="96" step="1" value="' + S.secPos + '" data-bf-sec aria-label="' + esc(L("section")) + '">' +
      '<button type="button" class="bf-act" data-bf-secplay>' + esc(S.secPlaying ? L("pause") : L("play")) + "</button></div>" +
      '<div class="bf-big"><span data-bf-secval>' + S.secPos + "%</span></div>";
    var r = S.panel.querySelector("[data-bf-sec]");
    r.addEventListener("input", function () { S.secPos = Number(r.value); S.secPlaying = false; var b = S.panel.querySelector("[data-bf-secplay]"); if (b) b.textContent = L("play"); var v = S.panel.querySelector("[data-bf-secval]"); if (v) v.textContent = S.secPos + "%"; applySectionClip(); });
    S.panel.querySelector("[data-bf-secplay]").addEventListener("click", function (ev) {
      S.secPlaying = !S.secPlaying && !reduced;
      ev.currentTarget.textContent = S.secPlaying ? L("pause") : L("play");
    });
    applySectionClip();
  }
  function clipTargets() {
    var out = [];
    [".bv-canvas", ".bv-labels", ".bv-glabels", ".bv-slabels", ".bv-rlabels"].forEach(function (sel) {
      var el = S.stage.querySelector(sel);
      if (el) out.push(el);
    });
    return out;
  }
  function applySectionClip() {
    var v = "inset(0 " + (100 - S.secPos) + "% 0 0)";
    clipTargets().forEach(function (el) { el.style.clipPath = v; });
  }
  function stopSection() {
    S.secPlaying = false;
    clipTargets().forEach(function (el) { el.style.clipPath = ""; });
  }

  /* ---------- 3. weakness map ---------- */
  function computeWeak() {
    var P = BV().getProj();
    var BD = window.__BRAIN__;
    var names = genreNames();
    var counts = {}, cents = {}, spreads = {};
    var pos = BD && BD.pos ? BD.pos : null;
    var N = topics().length;
    for (var i = 0; i < N; i++) {
      var g = P.genreOf[i];
      counts[g] = (counts[g] || 0) + 1;
      if (pos && pos[i * 3] !== undefined) {
        cents[g] = cents[g] || [0, 0, 0, 0];
        cents[g][0] += pos[i * 3]; cents[g][1] += pos[i * 3 + 1]; cents[g][2] += pos[i * 3 + 2]; cents[g][3]++;
      }
    }
    Object.keys(cents).forEach(function (g) { var c = cents[g]; c[0] /= c[3]; c[1] /= c[3]; c[2] /= c[3]; });
    for (var j = 0; j < N; j++) {
      var gg = P.genreOf[j];
      if (!pos || !cents[gg] || pos[j * 3] === undefined) continue;
      var dx = pos[j * 3] - cents[gg][0], dy = pos[j * 3 + 1] - cents[gg][1], dz = pos[j * 3 + 2] - cents[gg][2];
      spreads[gg] = (spreads[gg] || 0) + Math.sqrt(dx * dx + dy * dy + dz * dz);
    }
    var rows = Object.keys(counts).map(function (g) {
      var n = counts[g];
      var spread = cents[g] && n ? spreads[g] / n : 0;
      var dens = spread > 0 ? n / (spread * spread) : n;
      return { g: Number(g), name: names[g] || "", count: n, density: dens };
    });
    rows.sort(function (a, b) { return a.density - b.density; });
    var med = rows.length ? rows[Math.floor(rows.length / 2)].density : 0;
    S.weakRows = rows;
    S.weakSparse = {};
    rows.forEach(function (r) { if (r.density < med * 0.55) S.weakSparse[r.g] = 1; });
    if (!Object.keys(S.weakSparse).length && rows.length) S.weakSparse[rows[0].g] = 1;
  }
  function renderWeak() {
    var P = BV().getProj();
    var maxD = 0;
    S.weakRows.forEach(function (r) { if (r.density > maxD) maxD = r.density; });
    var html = panelHead("weak") + '<p class="bf-note">' + esc(L("weakNote")) + "</p>";
    S.weakRows.forEach(function (r) {
      var col = P.shelfCss[r.g] || "#ccc";
      var w = maxD > 0 ? Math.max(3, Math.round(r.density / maxD * 100)) : 3;
      html += '<div class="bf-bar-row"><span class="nm"><span class="bf-dot" style="background:' + esc(col) + '"></span>' + esc(r.name) +
        (S.weakSparse[r.g] ? '<span class="bf-tag">' + esc(L("sparse")) + "</span>" : "") +
        '</span><span class="bf-bar-track"><span class="bf-bar-fill" style="display:block;width:' + w + '%;background:' + esc(col) + '"></span></span>' +
        '<span class="ct">' + r.count + " " + esc(L("items")) + "</span></div>";
    });
    S.panel.innerHTML = html;
  }

  /* ---------- 4. ask ---------- */
  function askWords(q) {
    var words = [];
    var raw = String(q || "").toLowerCase();
    raw.split(/[\s　、。，．・「」『』（）()!！?？:：;；]+/).forEach(function (w) { if (w && w.length >= 2) words.push(w); });
    try {
      if (typeof Intl !== "undefined" && Intl.Segmenter) {
        var seg = new Intl.Segmenter("ja", { granularity: "word" });
        for (var s of seg.segment(raw)) {
          if (s.isWordLike && s.segment.length >= 2) words.push(s.segment.toLowerCase());
        }
      }
    } catch (e) {}
    if (!words.length && raw.trim().length >= 2) words.push(raw.trim());
    return Array.from(new Set(words)).slice(0, 8);
  }
  function runAsk(q) {
    var T = topics();
    var words = askWords(q);
    var scored = [];
    for (var i = 0; i < T.length; i++) {
      var ti = (title(i) + " " + (T[i].t || "")).toLowerCase();
      var bo = (body(i) + " " + (T[i].b || "")).toLowerCase();
      var sc = 0;
      words.forEach(function (w) { if (ti.indexOf(w) >= 0) sc += 3; else if (bo.indexOf(w) >= 0) sc += 1; });
      if (sc > 0) scored.push({ i: i, sc: sc });
    }
    scored.sort(function (a, b) { return b.sc - a.sc; });
    var hits = scored.slice(0, 40);
    var hitSet = {};
    hits.forEach(function (h) { hitSet[h.i] = 1; });
    var rel = {}, relVia = {};
    hits.slice(0, 18).forEach(function (h) {
      var c = BV().getConnections(h.i);
      var all = (c.main || []).concat(c.word || []);
      all.forEach(function (nb) {
        if (!hitSet[nb.to] && rel[nb.to] === undefined) { rel[nb.to] = 1; relVia[nb.to] = { from: h.i, word: nb.word || "" }; }
      });
    });
    S.askHits = hitSet; S.askHitList = hits; S.askRel = rel; S.askRelVia = relVia;
    return hits;
  }
  function renderAsk(keepQ) {
    var q = keepQ || "";
    S.panel.innerHTML = panelHead("ask") +
      '<div class="bf-row"><input type="text" data-bf-askq placeholder="' + esc(L("askPh")) + '" value="' + esc(q) + '">' +
      '<button type="button" class="bf-act primary" data-bf-askgo>' + esc(L("askGo")) + "</button></div>" +
      '<p class="bf-note">' + esc(L("askNote")) + "</p>" +
      '<div data-bf-askout></div>';
    var input = S.panel.querySelector("[data-bf-askq]");
    var go = function () {
      var v = input.value;
      var hits = runAsk(v);
      var out = S.panel.querySelector("[data-bf-askout]");
      var P = BV().getProj();
      if (!hits.length) { out.innerHTML = '<p class="bf-note">' + esc(L("askNone")) + "</p>"; return; }
      var names = genreNames();
      var html = '<div class="bf-big">' + esc(L("hits")) + " " + hits.length + " · " + esc(L("related")) + " " + Object.keys(S.askRel).length + "</div><ul class=\"bf-list\">";
      hits.slice(0, 12).forEach(function (h) {
        var g = P.genreOf[h.i];
        html += '<li class="bf-item" data-bf-node="' + h.i + '"><span class="t"><span class="bf-dot" style="background:' + esc(P.shelfCss[g] || "#ccc") + '"></span>' + esc(title(h.i)) + '</span><span class="c" style="display:block">' + esc(names[g] || "") + "</span></li>";
      });
      html += "</ul>";
      var relKeys = Object.keys(S.askRel).slice(0, 8);
      if (relKeys.length) {
        html += '<ul class="bf-list">';
        relKeys.forEach(function (rk) {
          var via = S.askRelVia[rk];
          html += '<li class="bf-item" data-bf-node="' + rk + '"><span class="t">' + esc(title(Number(rk))) + '</span><span class="c" style="display:block">' + esc(L("via")) + " " + esc(title(via.from)) + (via.word ? " · " + esc(via.word) : "") + "</span></li>";
        });
        html += "</ul>";
      }
      html += '<div class="bf-row"><button type="button" class="bf-act" data-bf-askclear>' + esc(L("askClear")) + "</button></div>";
      out.innerHTML = html;
      out.querySelectorAll("[data-bf-node]").forEach(function (el) {
        el.addEventListener("click", function () { BV().selectNode(Number(el.getAttribute("data-bf-node"))); });
      });
      var cl = out.querySelector("[data-bf-askclear]");
      if (cl) cl.addEventListener("click", function () { S.askHits = null; S.askRel = null; renderAsk(""); bindClose(); });
    };
    S.panel.querySelector("[data-bf-askgo]").addEventListener("click", go);
    input.addEventListener("keydown", function (ev) { if (ev.key === "Enter") go(); });
  }

  /* ---------- 5. growth ---------- */
  function prepareGrowth() {
    var T = topics();
    var dated = [];
    T.forEach(function (t, i) { if (t.dt) dated.push({ i: i, dt: t.dt }); });
    dated.sort(function (a, b) { return a.dt < b.dt ? -1 : 1; });
    S.gDated = dated;
    if (dated.length) {
      S.gMin = new Date(dated[0].dt + "T00:00:00").getTime();
      S.gMax = new Date(dated[dated.length - 1].dt + "T00:00:00").getTime();
      if (S.gMax <= S.gMin) S.gMax = S.gMin + 86400000;
    }
  }
  function growthDate() { return new Date(S.gMin + (S.gMax - S.gMin) * S.gT); }
  function growthBornSet() {
    var cur = growthDate();
    var set = {}, fresh = {};
    var span = S.gMax - S.gMin;
    S.gDated.forEach(function (d) {
      var t = new Date(d.dt + "T00:00:00").getTime();
      if (t <= cur.getTime()) { set[d.i] = 1; if (cur.getTime() - t < span * 0.10) fresh[d.i] = 1; }
    });
    return { set: set, fresh: fresh, count: Object.keys(set).length };
  }
  function renderGrowth() {
    var d = growthDate();
    var ds = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
    var born = growthBornSet();
    S.panel.innerHTML = panelHead("growth") +
      '<p class="bf-note">' + esc(fmt("growthNote", S.gDated ? S.gDated.length : 0)) + "</p>" +
      '<div class="bf-big"><span data-bf-gdate>' + ds + '</span> · <span data-bf-gcount>' + born.count + "</span> " + esc(L("born")) + "</div>" +
      '<div class="bf-row"><input type="range" min="0" max="1000" step="1" value="' + Math.round(S.gT * 1000) + '" data-bf-grange aria-label="' + esc(L("growth")) + '">' +
      '<button type="button" class="bf-act" data-bf-gplay>' + esc(S.gPlaying ? L("pause") : L("play")) + "</button></div>";
    var r = S.panel.querySelector("[data-bf-grange]");
    r.addEventListener("input", function () { S.gT = Number(r.value) / 1000; S.gPlaying = false; var b = S.panel.querySelector("[data-bf-gplay]"); if (b) b.textContent = L("play"); refreshGrowthReadout(); });
    S.panel.querySelector("[data-bf-gplay]").addEventListener("click", function (ev) {
      if (S.gT >= 1) S.gT = 0;
      S.gPlaying = !S.gPlaying && !reduced;
      ev.currentTarget.textContent = S.gPlaying ? L("pause") : L("play");
    });
  }
  function refreshGrowthReadout() {
    if (S.openPanel !== "growth") return;
    var d = growthDate();
    var ds = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
    var de = S.panel.querySelector("[data-bf-gdate]"); if (de) de.textContent = ds;
    var ce = S.panel.querySelector("[data-bf-gcount]"); if (ce) ce.textContent = growthBornSet().count;
    var r = S.panel.querySelector("[data-bf-grange]"); if (r && document.activeElement !== r) r.value = Math.round(S.gT * 1000);
  }

  /* ---------- 6. speech ---------- */
  function toggleSpeech() {
    S.speech = !S.speech;
    if (!S.speech) { try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} S.lastSpoken = -1; }
    else if (!("speechSynthesis" in window)) {
      S.speech = false;
      S.panel.hidden = false;
      S.openPanel = null;
      S.panel.innerHTML = panelHead("speech") + '<p class="bf-note">' + esc(L("speechNone")) + "</p>";
      bindClose();
    }
  }
  function speakSelected(i) {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance();
      var b = body(i).replace(/\s+/g, " ").slice(0, 220);
      u.text = title(i) + "。 " + b;
      u.lang = SPEECH_LANG[lang()] || "en-US";
      u.rate = 1.0;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ---------- 7. quiz ---------- */
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function quizState() {
    if (S.quiz) return S.quiz;
    var key = todayKey();
    var seed = 0;
    for (var i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) >>> 0;
    var saved = { n: 0, ok: 0 };
    try { var s = JSON.parse(localStorage.getItem("bf-quiz-" + key) || "null"); if (s && typeof s.n === "number") saved = s; } catch (e) {}
    S.quiz = { key: key, rand: rng(seed), idx: 0, n: saved.n, ok: saved.ok, mode: "quiz", cur: null, answered: false, revealed: false };
    return S.quiz;
  }
  function quizSave() {
    var q = S.quiz;
    try { localStorage.setItem("bf-quiz-" + q.key, JSON.stringify({ n: q.n, ok: q.ok })); } catch (e) {}
  }
  function nextQuestion() {
    var q = quizState();
    var T = topics();
    var P = BV().getProj();
    var pool = [];
    for (var i = 0; i < T.length; i++) { var b = body(i); if (b && b.length >= 60) pool.push(i); }
    if (!pool.length) return null;
    var ans = pool[Math.floor(q.rand() * pool.length)];
    var g = P.genreOf[ans];
    var same = pool.filter(function (i) { return P.genreOf[i] === g && i !== ans; });
    var any = pool.filter(function (i) { return i !== ans; });
    var src = same.length >= 3 ? same : any;
    var dis = [];
    while (dis.length < 3 && src.length) { var j = Math.floor(q.rand() * src.length); dis.push(src.splice(j, 1)[0]); }
    var choices = dis.concat([ans]);
    for (var k = choices.length - 1; k > 0; k--) { var m = Math.floor(q.rand() * (k + 1)); var tmp = choices[k]; choices[k] = choices[m]; choices[m] = tmp; }
    var excerpt = body(ans).replace(/\s+/g, " ");
    var origT = T[ans].t || "";
    if (origT) excerpt = excerpt.split(origT).join("＿＿");
    var locT = title(ans);
    if (locT && locT !== origT) excerpt = excerpt.split(locT).join("＿＿");
    excerpt = excerpt.slice(0, 220);
    q.cur = { ans: ans, choices: choices, excerpt: excerpt, genre: g };
    q.answered = false; q.revealed = false;
    return q.cur;
  }
  function renderQuiz() {
    var q = quizState();
    if (!q.cur) nextQuestion();
    var P = BV().getProj();
    var names = genreNames();
    var cur = q.cur;
    var html = panelHead("quiz") +
      '<div class="bf-row"><span class="bf-seg"><button type="button" data-bf-qmode="quiz" class="' + (q.mode === "quiz" ? "on" : "") + '">' + esc(L("quizMode")) + '</button><button type="button" data-bf-qmode="card" class="' + (q.mode === "card" ? "on" : "") + '">' + esc(L("cardMode")) + "</button></span>" +
      '<span style="margin-left:auto" class="bf-note">' + esc(L("score")) + " " + q.ok + " / " + q.n + "</span></div>" +
      '<p class="bf-note">' + esc(L("quizNote")) + "</p>" +
      '<div><span class="bf-dot" style="background:' + esc(P.shelfCss[cur.genre] || "#ccc") + '"></span>' + esc(names[cur.genre] || "") + "</div>" +
      '<div class="bf-qbody">' + esc(cur.excerpt) + "</div>";
    if (q.mode === "card") {
      if (q.revealed) html += '<div class="bf-verdict">' + esc(title(cur.ans)) + "</div>";
      else html += '<div class="bf-row"><button type="button" class="bf-act primary" data-bf-reveal>' + esc(L("reveal")) + "</button></div>";
      html += '<div class="bf-row"><button type="button" class="bf-act" data-bf-qnext>' + esc(L("quizNext")) + '</button><button type="button" class="bf-act" data-bf-qopen>' + esc(L("quizOpen")) + "</button></div>";
    } else if (!q.answered) {
      cur.choices.forEach(function (c) {
        html += '<button type="button" class="bf-choice" data-bf-choice="' + c + '">' + esc(title(c)) + "</button>";
      });
    } else {
      cur.choices.forEach(function (c) {
        var cls = c === cur.ans ? "good" : (c === q.picked ? "bad" : "");
        html += '<button type="button" class="bf-choice ' + cls + '" disabled>' + esc(title(c)) + "</button>";
      });
      html += '<div class="bf-verdict">' + (q.picked === cur.ans ? esc(L("correct")) : esc(L("wrong"))) + " — " + esc(title(cur.ans)) + "</div>" +
        '<div class="bf-row"><button type="button" class="bf-act primary" data-bf-qnext>' + esc(L("quizNext")) + '</button><button type="button" class="bf-act" data-bf-qopen>' + esc(L("quizOpen")) + "</button></div>";
    }
    S.panel.innerHTML = html;
    S.panel.querySelectorAll("[data-bf-qmode]").forEach(function (b) {
      b.addEventListener("click", function () { q.mode = b.getAttribute("data-bf-qmode"); renderQuiz(); bindClose(); });
    });
    S.panel.querySelectorAll("[data-bf-choice]").forEach(function (b) {
      b.addEventListener("click", function () {
        q.picked = Number(b.getAttribute("data-bf-choice"));
        q.answered = true; q.n++; if (q.picked === q.cur.ans) q.ok++;
        quizSave(); renderQuiz(); bindClose();
      });
    });
    var nx = S.panel.querySelector("[data-bf-qnext]");
    if (nx) nx.addEventListener("click", function () { nextQuestion(); renderQuiz(); bindClose(); });
    var op = S.panel.querySelector("[data-bf-qopen]");
    if (op) op.addEventListener("click", function () { BV().selectNode(q.cur.ans); });
    var rv = S.panel.querySelector("[data-bf-reveal]");
    if (rv) rv.addEventListener("click", function () { q.revealed = true; renderQuiz(); bindClose(); });
  }

  /* ---------- 8. export ---------- */
  function findNode(q) {
    var T = topics();
    var words = askWords(q);
    var best = -1, bestSc = 0;
    for (var i = 0; i < T.length; i++) {
      var ti = (title(i) + " " + (T[i].t || "")).toLowerCase();
      var bo = (body(i) + " " + (T[i].b || "")).toLowerCase();
      var sc = 0;
      words.forEach(function (w) { if (ti.indexOf(w) >= 0) sc += 3; else if (bo.indexOf(w) >= 0) sc += 1; });
      if (sc > bestSc) { bestSc = sc; best = i; }
    }
    return bestSc > 0 ? best : -1;
  }
  function renderExp(msgHtml) {
    var canRec = !!(navigator.mediaDevices || document.createElement("canvas").captureStream) && typeof MediaRecorder !== "undefined";
    S.panel.innerHTML = panelHead("exp") +
      '<p class="bf-note">' + esc(L("expNote")) + "</p>" +
      '<div class="bf-row"><input type="text" data-bf-expq placeholder="' + esc(L("expPh")) + '">' +
      '<button type="button" class="bf-act" data-bf-expfind>' + esc(L("expFind")) + "</button></div>" +
      '<div data-bf-expfound>' + (S.expNode >= 0 ? '<div class="bf-big">' + esc(title(S.expNode)) + "</div>" : "") + "</div>" +
      '<div class="bf-row"><button type="button" class="bf-act primary" data-bf-expgo ' + (S.expNode < 0 || S.expBusy ? "disabled" : "") + ">" + esc(S.expBusy ? L("expBusy") : L("expRec")) + "</button></div>" +
      '<div data-bf-expout>' + (msgHtml || "") + "</div>";
    var input = S.panel.querySelector("[data-bf-expq]");
    S.panel.querySelector("[data-bf-expfind]").addEventListener("click", function () {
      S.expNode = findNode(input.value);
      renderExp(S.expNode < 0 ? '<p class="bf-note">' + esc(L("expNone")) + "</p>" : "");
      bindClose();
    });
    var go = S.panel.querySelector("[data-bf-expgo]");
    if (go) go.addEventListener("click", function () { recordReel(); });
    if (!canRec) {
      var out = S.panel.querySelector("[data-bf-expout]");
      out.innerHTML = '<p class="bf-note">' + esc(L("expUnsupported")) + "</p>";
      if (go) go.disabled = true;
    }
  }
  function recordReel() {
    var bv = BV();
    var mainCanvas = S.root.querySelector(".bv-canvas");
    if (!mainCanvas || typeof mainCanvas.captureStream !== "function" || typeof MediaRecorder === "undefined") { renderExp('<p class="bf-note">' + esc(L("expUnsupported")) + "</p>"); bindClose(); return; }
    var node = S.expNode;
    if (node < 0) return;
    S.expBusy = true;
    renderExp(""); bindClose();
    var st0 = bv.getState();
    var yaw0 = st0.yaw, pitch0 = st0.pitch, roll0 = st0.roll;
    bv.selectNode(node);
    var stream = mainCanvas.captureStream(30);
    var mime = "";
    ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].forEach(function (m) { if (!mime && window.MediaRecorder && MediaRecorder.isTypeSupported(m)) mime = m; });
    var rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 8000000 } : { videoBitsPerSecond: 8000000 });
    var chunks = [];
    rec.ondataavailable = function (ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
    rec.onstop = function () {
      S.expBusy = false;
      bv.setAngles(yaw0, pitch0, roll0);
      var blob = new Blob(chunks, { type: "video/webm" });
      var url = URL.createObjectURL(blob);
      var html = '<p class="bf-note">' + esc(L("expDone")) + '</p><video controls src="' + url + '"></video>' +
        '<div class="bf-row"><a class="bf-act primary" href="' + url + '" download="brain-reel.webm" style="text-decoration:none">' + esc(L("download")) + "</a></div>";
      if (S.openPanel === "exp") { renderExp(html); bindClose(); }
    };
    var DUR = 6000, t0 = performance.now();
    var startYaw = yaw0 - Math.PI;
    rec.start(200);
    (function anim() {
      var t = (performance.now() - t0) / DUR;
      if (t >= 1) { bv.setAngles(startYaw + Math.PI * 2, pitch0, roll0); setTimeout(function () { try { rec.stop(); } catch (e) {} }, 120); return; }
      var e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      bv.setAngles(startYaw + Math.PI * 2 * e, pitch0, roll0);
      requestAnimationFrame(anim);
    })();
  }

  /* ================= overlay frame loop ================= */
  function frame(now) {
    S.raf = requestAnimationFrame(frame);
    if (now - S.lastFrame < 16) return;
    S.lastFrame = now;
    var bv = BV();
    if (!bv || !S.stage || !S.octx) return;
    var st = bv.getState();
    if (!st.dataReady) return;
    var P = bv.getProj();
    if (!P || !P.pts) return;

    /* speech follows selection */
    if (S.speech && st.selected >= 0 && st.selected !== S.lastSpoken) { S.lastSpoken = st.selected; speakSelected(st.selected); }
    /* selection cleared: the entry being read is gone — stop the voice */
    if (S.speech && st.selected < 0 && S.lastSpoken >= 0) { cancelSpeech(); S.lastSpoken = -1; }
    if (!S.speech && S.lastSpoken !== -2) { S.lastSpoken = -2; }

    /* growth playback */
    if (S.growth && S.gPlaying) {
      S.gT += (16.7 / 9000);
      if (S.gT >= 1) { S.gT = 1; S.gPlaying = false; var b = S.panel.querySelector("[data-bf-gplay]"); if (b) b.textContent = L("play"); }
      refreshGrowthReadout();
    }
    /* section sweep */
    if (S.section && S.secPlaying) {
      S.secPos = 57 + 27 * Math.sin(now / 1400);
      applySectionClip();
      var v = S.panel.querySelector("[data-bf-secval]"); if (v) v.textContent = Math.round(S.secPos) + "%";
      var r = S.panel.querySelector("[data-bf-sec]"); if (r && document.activeElement !== r) r.value = S.secPos;
    }
    /* section selection guard: a node hidden by the cut cannot stay selected */
    if (S.section && st.selected >= 0) {
      var planeX = P.w * S.secPos / 100;
      if (P.pts[st.selected * 2] > planeX + 6) bv.clearSelection();
    }

    var anyDraw = S.synapse || S.weak || (S.askHits && S.openPanel === "ask") || S.growth || S.section;
    var w = S.stage.clientWidth, h = S.stage.clientHeight;
    if (!anyDraw) {
      if (S.canvas.width) { S.octx.clearRect(0, 0, S.canvas.width, S.canvas.height); }
      return;
    }
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var cw = Math.round(w * dpr), ch = Math.round(h * dpr);
    if (S.canvas.width !== cw || S.canvas.height !== ch) { S.canvas.width = cw; S.canvas.height = ch; }
    var g = S.octx;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    if (st.mode === "list") return;
    var pts = P.pts;

    /* While the section is open, node-space effects (pulses, halos,
       rings) are clipped to the kept side of the plane — otherwise
       pulses keep travelling over the cut-away void. The plane
       itself is drawn afterwards, unclipped. */
    if (S.section) { g.save(); g.beginPath(); g.rect(0, 0, w * S.secPos / 100 + 1, h); g.clip(); }

    /* --- synapse traffic --- */
    if (S.synapse && P.edges && P.edges.length) {
      if (!reduced && now - S.lastSpawn > 90) {
        S.lastSpawn = now;
        for (var s2 = 0; s2 < 3; s2++) {
          var e = P.edges[Math.floor(Math.random() * P.edges.length)];
          if (!e || P.orphans[e[0]] || P.orphans[e[1]]) continue;
          S.pulses.push({ a: e[0], b: e[1], t0: now, life: 750 + Math.random() * 650, col: hexRgb(P.shelfCss[P.genreOf[e[0]]]) });
        }
        if (S.pulses.length > 42) S.pulses.splice(0, S.pulses.length - 42);
      }
      /* faint lines under live pulses */
      g.lineWidth = 1;
      S.pulses.forEach(function (p) {
        g.strokeStyle = rgba(p.col, 0.10);
        g.beginPath(); g.moveTo(pts[p.a * 2], pts[p.a * 2 + 1]); g.lineTo(pts[p.b * 2], pts[p.b * 2 + 1]); g.stroke();
      });
      S.pulses = S.pulses.filter(function (p) { return now - p.t0 < p.life; });
      S.pulses.forEach(function (p) {
        var t = (now - p.t0) / p.life;
        if (t < 0 || t > 1) return;
        for (var k2 = 7; k2 >= 0; k2--) {
          var tt = t - k2 * 0.016;
          if (tt < 0) continue;
          var x = pts[p.a * 2] + (pts[p.b * 2] - pts[p.a * 2]) * tt;
          var y = pts[p.a * 2 + 1] + (pts[p.b * 2 + 1] - pts[p.a * 2 + 1]) * tt;
          var a2 = (1 - k2 / 8) * 0.85;
          var r2 = 3.4 - k2 * 0.32;
          g.fillStyle = rgba(p.col, a2);
          g.beginPath(); g.arc(x, y, Math.max(0.6, r2), 0, 6.2832); g.fill();
        }
        var hx = pts[p.a * 2] + (pts[p.b * 2] - pts[p.a * 2]) * t;
        var hy = pts[p.a * 2 + 1] + (pts[p.b * 2 + 1] - pts[p.a * 2 + 1]) * t;
        var gr = g.createRadialGradient(hx, hy, 0, hx, hy, 9);
        gr.addColorStop(0, "rgba(255,255,255,0.95)");
        gr.addColorStop(0.35, rgba(p.col, 0.8));
        gr.addColorStop(1, rgba(p.col, 0));
        g.fillStyle = gr;
        g.beginPath(); g.arc(hx, hy, 9, 0, 6.2832); g.fill();
      });
    }

    /* --- weakness halos --- */
    if (S.weak && S.weakSparse) {
      var pulse = reduced ? 0 : Math.sin(now / 480) * 1.6;
      for (var i = 0; i < topics().length; i++) {
        if (!S.weakSparse[P.genreOf[i]]) continue;
        var x2 = pts[i * 2], y2 = pts[i * 2 + 1];
        if (x2 < -8 || x2 > w + 8 || y2 < -8 || y2 > h + 8) continue;
        g.strokeStyle = rgba(hexRgb(P.shelfCss[P.genreOf[i]]), 0.55);
        g.lineWidth = 1.2;
        g.beginPath(); g.arc(x2, y2, 5.6 + pulse, 0, 6.2832); g.stroke();
      }
    }

    /* --- ask surfacing --- */
    if (S.askHits && S.openPanel === "ask") {
      var pu = reduced ? 0 : Math.sin(now / 380) * 1.2;
      if (S.askRel) Object.keys(S.askRel).forEach(function (rk) {
        var i2 = Number(rk);
        g.strokeStyle = "rgba(205,216,238,0.55)";
        g.lineWidth = 1;
        g.beginPath(); g.arc(pts[i2 * 2], pts[i2 * 2 + 1], 5, 0, 6.2832); g.stroke();
      });
      Object.keys(S.askHits).forEach(function (hk) {
        var i3 = Number(hk);
        var col = hexRgb(P.shelfCss[P.genreOf[i3]]);
        g.strokeStyle = rgba(col, 0.95);
        g.lineWidth = 1.8;
        g.beginPath(); g.arc(pts[i3 * 2], pts[i3 * 2 + 1], 7.4 + pu, 0, 6.2832); g.stroke();
        g.fillStyle = rgba(col, 0.20);
        g.beginPath(); g.arc(pts[i3 * 2], pts[i3 * 2 + 1], 7.4 + pu, 0, 6.2832); g.fill();
      });
    }

    /* --- growth halos --- */
    if (S.growth && S.gDated) {
      var born = growthBornSet();
      Object.keys(born.set).forEach(function (bk) {
        var i4 = Number(bk);
        var col2 = hexRgb(P.shelfCss[P.genreOf[i4]]);
        g.fillStyle = rgba(col2, 0.30);
        g.beginPath(); g.arc(pts[i4 * 2], pts[i4 * 2 + 1], 5.4, 0, 6.2832); g.fill();
        if (born.fresh[i4]) {
          var fr = reduced ? 0.5 : (now % 1200) / 1200;
          g.strokeStyle = rgba(col2, 0.75 * (1 - fr));
          g.lineWidth = 1.6;
          g.beginPath(); g.arc(pts[i4 * 2], pts[i4 * 2 + 1], 5 + fr * 13, 0, 6.2832); g.stroke();
        }
      });
    }

    if (S.section) g.restore();

    /* --- section plane --- */
    if (S.section) {
      var px = w * S.secPos / 100;
      var grad = g.createLinearGradient(px, 0, w, 0);
      grad.addColorStop(0, "rgba(140,175,255,0.10)");
      grad.addColorStop(1, "rgba(140,175,255,0.02)");
      g.fillStyle = grad;
      g.fillRect(px, 0, w - px, h);
      g.strokeStyle = "rgba(190,210,255,0.85)";
      g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(px, 0); g.lineTo(px, h); g.stroke();
      g.fillStyle = "rgba(190,210,255,0.9)";
      g.beginPath(); g.moveTo(px, h / 2 - 9); g.lineTo(px + 8, h / 2); g.lineTo(px, h / 2 + 9); g.closePath(); g.fill();
    }
  }
})();
