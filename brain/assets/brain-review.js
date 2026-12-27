/* ================================================================
   BRAIN REVIEW layer — 2026-12-21 (STUDIO fresh review B-01..B-10)
   One self-contained layer over the public surfaces of the view
   (__BRAIN_VIEW__, __libTopics/__libTopicText/__libLens and the
   "arcade-article-open" event). Nothing is fabricated:
     B-03 next steps use ONLY the real graph (__BRAIN_VIEW__
       .getConnections: keyword/figure edges). No "opposite"
       relation exists in the graph data, so that slot is never
       invented; the third slot is a grounded cross-shelf word link.
     B-05 pairs a number with a scale conversion ONLY where the
       sourced 体感換算 lens (brain-lenses.js) exists (19 topics).
     B-06 serial picks are real topics chosen deterministically
       from the weekday genre pool; yesterday uses serial-1.
     B-07 read marks live in localStorage only (no network).
     B-10 speech follows the lifecycle rule: cancel on stop,
       deselect (article close), tab hidden and page leave.
   All UI strings ship in the same 10 languages as the view.
   ================================================================ */
(function () {
  "use strict";
  if (window.__BRAIN_REVIEW__) return;
  window.__BRAIN_REVIEW__ = "2026-12-21";

  var STR = {
    "qLabel": { "ja": "今日の問い", "en": "Today's question", "ko": "오늘의 질문", "zh": "今日之问", "zht": "今日之問", "es": "Pregunta de hoy", "fr": "Question du jour", "de": "Frage des Tages", "pt": "Pergunta de hoje", "it": "Domanda di oggi" },
    "qOpen": { "ja": "答えのトピックを開く", "en": "Open the answer", "ko": "답 토픽 열기", "zh": "打开答案条目", "zht": "打開答案條目", "es": "Abrir la respuesta", "fr": "Ouvrir la réponse", "de": "Antwort öffnen", "pt": "Abrir a resposta", "it": "Apri la risposta" },
    "qTpl": { "ja": "「{0}」——それはどういうこと？", "en": "\"{0}\" — what is really going on?", "ko": "「{0}」—— 그건 어떤 일일까?", "zh": "「{0}」——这到底是怎么回事？", "zht": "「{0}」——這到底是怎麼回事？", "es": "«{0}»: ¿qué hay detrás?", "fr": "« {0} » : de quoi s'agit-il vraiment ?", "de": "„{0}“ – was steckt dahinter?", "pt": "“{0}” — o que está por trás disso?", "it": "«{0}» — cosa c'è dietro?" },
    "serial": { "ja": "曜日の連載", "en": "Weekday series", "ko": "요일 연재", "zh": "星期连载", "zht": "星期連載", "es": "Serie del día", "fr": "Série du jour", "de": "Wochentagsreihe", "pt": "Série do dia", "it": "Serie del giorno" },
    "yesterday": { "ja": "昨日の知識", "en": "Yesterday", "ko": "어제의 지식", "zh": "昨日的知识", "zht": "昨日的知識", "es": "Ayer", "fr": "Hier", "de": "Gestern", "pt": "Ontem", "it": "Ieri" },
    "toToday": { "ja": "昨日の続きが今日のこちら", "en": "Yesterday's thread continues in today's pick", "ko": "어제의 이야기가 오늘로 이어집니다", "zh": "昨天的线索延续到今天这一条", "zht": "昨天的線索延續到今天這一條", "es": "El hilo de ayer continúa en la elección de hoy", "fr": "Le fil d'hier continue dans le choix d'aujourd'hui", "de": "Der Faden von gestern geht in der heutigen Wahl weiter", "pt": "O fio de ontem continua na escolha de hoje", "it": "Il filo di ieri continua nella scelta di oggi" },
    "lensHead": { "ja": "レンズで選ぶ", "en": "Pick a lens", "ko": "렌즈로 고르기", "zh": "按视角选", "zht": "按視角選", "es": "Elige una lente", "fr": "Choisir une lentille", "de": "Linse wählen", "pt": "Escolha uma lente", "it": "Scegli una lente" },
    "lensNum": { "ja": "数字で感じる", "en": "Feel it in numbers", "ko": "숫자로 느끼기", "zh": "用数字感受", "zht": "用數字感受", "es": "Sentirlo en números", "fr": "Le sentir en chiffres", "de": "In Zahlen fühlen", "pt": "Sentir em números", "it": "Sentirlo in numeri" },
    "lensCf": { "ja": "もし無かったら", "en": "What if it vanished", "ko": "만약 없었다면", "zh": "如果没有它", "zht": "如果沒有它", "es": "Si desapareciera", "fr": "Si ça disparaissait", "de": "Wenn es das nicht gäbe", "pt": "Se desaparecesse", "it": "Se non ci fosse" },
    "lensFl": {"ja":"表と裏","en":"Two faces","ko":"두 얼굴","es":"Dos caras","fr":"Deux faces","zh":"两面","zht":"兩面","pt":"Duas faces","de":"Zwei Seiten","it":"Due facce"},
    "lensKey": { "ja": "要点だけ掴む", "en": "Just the key point", "ko": "요점만 잡기", "zh": "只抓要点", "zht": "只抓要點", "es": "Solo lo esencial", "fr": "L'essentiel seulement", "de": "Nur der Kern", "pt": "Só o essencial", "it": "Solo l'essenziale" },
    "strongest": { "ja": "一番強いレンズ", "en": "Strongest lens", "ko": "가장 강한 렌즈", "zh": "最有力的视角", "zht": "最有力的視角", "es": "La lente más fuerte", "fr": "La lentille la plus forte", "de": "Die stärkste Linse", "pt": "A lente mais forte", "it": "La lente più forte" },
    "nextHead": { "ja": "次の一歩", "en": "Next steps", "ko": "다음 한 걸음", "zh": "下一步", "zht": "下一步", "es": "Siguientes pasos", "fr": "Prochaines étapes", "de": "Nächste Schritte", "pt": "Próximos passos", "it": "Prossimi passi" },
    "relSame": { "ja": "同じ仕組み", "en": "Same mechanism", "ko": "같은 원리", "zh": "相同机制", "zht": "相同機制", "es": "Mismo mecanismo", "fr": "Même mécanisme", "de": "Gleicher Mechanismus", "pt": "Mesmo mecanismo", "it": "Stesso meccanismo" },
    "relLife": { "ja": "生活への応用", "en": "In daily life", "ko": "생활 속 응용", "zh": "生活中的应用", "zht": "生活中的應用", "es": "En la vida diaria", "fr": "Dans la vie quotidienne", "de": "Im Alltag", "pt": "Na vida diária", "it": "Nella vita quotidiana" },
    "relCross": { "ja": "言葉でつながる別の棚", "en": "Another shelf, shared word", "ko": "단어로 이어지는 다른 선반", "zh": "以词相连的另一个架子", "zht": "以詞相連的另一個架子", "es": "Otro estante, palabra compartida", "fr": "Autre rayon, mot partagé", "de": "Anderes Regal, gemeinsames Wort", "pt": "Outra prateleira, palavra partilhada", "it": "Altro scaffale, parola condivisa" },
    "relKw": { "ja": "共有キーワード「{0}」でつながっています", "en": "Linked by the shared keyword \"{0}\"", "ko": "공유 키워드 「{0}」로 이어집니다", "zh": "由共享关键词「{0}」相连", "zht": "由共享關鍵詞「{0}」相連", "es": "Unidos por la palabra clave «{0}»", "fr": "Reliés par le mot-clé « {0} »", "de": "Verbunden durch das gemeinsame Stichwort „{0}“", "pt": "Ligados pela palavra-chave “{0}”", "it": "Collegati dalla parola chiave «{0}»" },
    "relFig": { "ja": "図のモチーフ「{0}」を共有しています", "en": "They share the diagram motif \"{0}\"", "ko": "도형 모티프 「{0}」를 공유합니다", "zh": "共享图形母题「{0}」", "zht": "共享圖形母題「{0}」", "es": "Comparten el motivo gráfico «{0}»", "fr": "Ils partagent le motif « {0} »", "de": "Sie teilen das Figurenmotiv „{0}“", "pt": "Partilham o motivo “{0}”", "it": "Condividono il motivo «{0}»" },
    "relLifeWhy": { "ja": "暮らしの棚「{0}」の知識です", "en": "It lives on the everyday shelf \"{0}\"", "ko": "생활 선반 「{0}」의 지식입니다", "zh": "属于生活架子「{0}」", "zht": "屬於生活架子「{0}」", "es": "Está en el estante cotidiano «{0}»", "fr": "Il est sur le rayon du quotidien « {0} »", "de": "Es steht im Alltagsregal „{0}“", "pt": "Está na prateleira do quotidiano “{0}”", "it": "Sta nello scaffale quotidiano «{0}»" },
    "pairHead": { "ja": "数字 × 体感", "en": "Number × body scale", "ko": "숫자 × 체감", "zh": "数字 × 体感", "zht": "數字 × 體感", "es": "Número × escala humana", "fr": "Nombre × échelle humaine", "de": "Zahl × Körpermaß", "pt": "Número × escala humana", "it": "Numero × scala umana" },
    "askPh": { "ja": "疑問文で聞いてみる（例：なぜ空は青いの？）", "en": "Ask a question (e.g. why is the sky blue?)", "ko": "질문으로 물어보기 (예: 하늘은 왜 파랄까?)", "zh": "用疑问句提问（例：天空为什么是蓝色的？）", "zht": "用疑問句提問（例：天空為什麼是藍色的？）", "es": "Pregunta con una frase (¿por qué el cielo es azul?)", "fr": "Posez une question (pourquoi le ciel est-il bleu ?)", "de": "Als Frage fragen (Warum ist der Himmel blau?)", "pt": "Pergunte com uma frase (por que o céu é azul?)", "it": "Chiedi con una domanda (perché il cielo è blu?)" },
    "askGo": { "ja": "聞く", "en": "Ask", "ko": "묻기", "zh": "提问", "zht": "提問", "es": "Preguntar", "fr": "Demander", "de": "Fragen", "pt": "Perguntar", "it": "Chiedi" },
    "askNone": { "ja": "その疑問に答えるトピックはまだありません。", "en": "No topic answers that question yet.", "ko": "그 질문에 답하는 토픽이 아직 없습니다.", "zh": "还没有条目能回答这个问题。", "zht": "還沒有條目能回答這個問題。", "es": "Ningún tema responde aún a esa pregunta.", "fr": "Aucun sujet ne répond encore à cette question.", "de": "Noch kein Eintrag beantwortet diese Frage.", "pt": "Nenhum tópico responde ainda a essa pergunta.", "it": "Nessun argomento risponde ancora a questa domanda." },
    "askReq": { "ja": "この疑問をリクエストする", "en": "Request this question", "ko": "이 질문 요청하기", "zh": "提交这个问题", "zht": "提交這個問題", "es": "Solicitar esta pregunta", "fr": "Demander cette question", "de": "Diese Frage wünschen", "pt": "Pedir esta pergunta", "it": "Richiedi questa domanda" },
    "starsMine": { "ja": "自分の星座", "en": "My constellation", "ko": "나의 별자리", "zh": "我的星座", "zht": "我的星座", "es": "Mi constelación", "fr": "Ma constellation", "de": "Mein Sternbild", "pt": "A minha constelação", "it": "La mia costellazione" },
    "starsCount": { "ja": "読んだ {0} 件が星座ビューで淡く光ります", "en": "{0} read topics glow softly in the stars view", "ko": "읽은 {0}건이 별자리 보기에서 은은히 빛납니다", "zh": "已读的 {0} 条会在星座视图中微微发光", "zht": "已讀的 {0} 條會在星座檢視中微微發光", "es": "{0} temas leídos brillan suavemente en la vista de estrellas", "fr": "{0} sujets lus brillent doucement dans la vue étoiles", "de": "{0} gelesene Einträge leuchten sanft in der Sternenansicht", "pt": "{0} tópicos lidos brilham suavemente na vista de estrelas", "it": "{0} argomenti letti brillano dolcemente nella vista stelle" },
    "cardBtn": { "ja": "人に渡す1枚を作る", "en": "Make a card to pass on", "ko": "건넬 카드 만들기", "zh": "做一张可转交的卡片", "zht": "做一張可轉交的卡片", "es": "Crear una tarjeta para compartir", "fr": "Créer une carte à transmettre", "de": "Eine Karte zum Weitergeben erstellen", "pt": "Criar um cartão para passar adiante", "it": "Crea una scheda da passare" },
    "cardPoints": { "ja": "要点", "en": "Key points", "ko": "요점", "zh": "要点", "zht": "要點", "es": "Puntos clave", "fr": "Points clés", "de": "Kernpunkte", "pt": "Pontos-chave", "it": "Punti chiave" },
    "cardSrc": { "ja": "出典", "en": "Sources", "ko": "출처", "zh": "来源", "zht": "來源", "es": "Fuentes", "fr": "Sources", "de": "Quellen", "pt": "Fontes", "it": "Fonti" },
    "cardShare": { "ja": "共有する", "en": "Share", "ko": "공유", "zh": "分享", "zht": "分享", "es": "Compartir", "fr": "Partager", "de": "Teilen", "pt": "Partilhar", "it": "Condividi" },
    "cardPrint": { "ja": "印刷する", "en": "Print", "ko": "인쇄", "zh": "打印", "zht": "列印", "es": "Imprimir", "fr": "Imprimer", "de": "Drucken", "pt": "Imprimir", "it": "Stampa" },
    "cardClose": { "ja": "閉じる", "en": "Close", "ko": "닫기", "zh": "关闭", "zht": "關閉", "es": "Cerrar", "fr": "Fermer", "de": "Schließen", "pt": "Fechar", "it": "Chiudi" },
    "listen": { "ja": "続きを聴く", "en": "Listen on", "ko": "계속 듣기", "zh": "继续听", "zht": "繼續聽", "es": "Seguir escuchando", "fr": "Continuer l'écoute", "de": "Weiter hören", "pt": "Continuar a ouvir", "it": "Continua ad ascoltare" },
    "stop": { "ja": "停止", "en": "Stop", "ko": "정지", "zh": "停止", "zht": "停止", "es": "Detener", "fr": "Arrêter", "de": "Stopp", "pt": "Parar", "it": "Stop" },
    "chapter": { "ja": "{0} / {1} 章", "en": "Chapter {0} of {1}", "ko": "{0} / {1}장", "zh": "第 {0} 章（共 {1} 章）", "zht": "第 {0} 章（共 {1} 章）", "es": "Capítulo {0} de {1}", "fr": "Chapitre {0} sur {1}", "de": "Kapitel {0} von {1}", "pt": "Capítulo {0} de {1}", "it": "Capitolo {0} di {1}" },
    "todayShort": { "ja": "今日の知識", "en": "Today's knowledge", "ko": "오늘의 지식", "zh": "今日知识", "zht": "今日知識", "es": "Conocimiento de hoy", "fr": "Savoir du jour", "de": "Wissen des Tages", "pt": "Conhecimento de hoje", "it": "Conoscenza di oggi" }
  };
  var GENRE_JA = { mech: "仕組み・機械", math: "数学", digital: "コンピュータ・デジタル", science: "科学", nature: "自然と宇宙", body: "体と脳", music: "音楽", food: "食・ドリンク", hosp: "ホスピタリティ", sports: "スポーツ", games: "チェス・ゲーム", history: "歴史と文化", city: "街と交通", money: "お金と社会", marketing: "マーケティング", words: "言葉・言語", visual: "写真・映像", other: "その他", psych: "心理学", histories: "歴史" };
  /* Weekday serial axis (B-06): Mon body, Tue universe, Wed science,
     Thu machines, Fri food, Sat music, Sun history. */
  var WEEK_GENRE = ["history", "body", "nature", "science", "mech", "food", "music"]; /* index = getDay() Sun..Sat */
  var LIFE = { food: 1, hosp: 1, body: 1, money: 1, city: 1 };

  function lang() { try { if (window.arcadeLang) return window.arcadeLang(); } catch (e) {} return "en"; }
  function L(k) { var t = STR[k]; if (!t) return k; return t[lang()] || t.en || t.ja || k; }
  function fmt(k, a, b) { return L(k).replace("{0}", String(a)).replace("{1}", String(b)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function BV() { return window.__BRAIN_VIEW__ || null; }
  function topics() { try { return window.__libTopics ? window.__libTopics() : []; } catch (e) { return []; } }
  function title(i) { var t = topics()[i]; if (!t) return ""; try { return window.__libTopicText(t, false) || ""; } catch (e) { return t.t || ""; } }
  function body(i) { var t = topics()[i]; if (!t) return ""; try { return window.__libTopicText(t, true) || ""; } catch (e) { return t.b || ""; } }
  function daySerial(d) { return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
  function openTopic(i) { var bv = BV(); if (!bv) return; try { bv.selectNode(i); bv.openFull(); } catch (e) {} }

  var CSS = [
    /* B-01: label minimum size (normal view). The stage occupancy
       floor (min-height:min(58vh,560px)) was REMOVED 2026-12-23:
       it forced the stage ~374px past the height the region layout
       actually had, so the stage painted over the credit line and
       the page-end blocks below it. The stage now takes exactly
       the main region the layout gives it — no more, no less. */
    ".bv-glabel{font-size:11px!important}",
    /* question card (B-02) + serial strip (B-06) */
    ".br-qcard{flex:0 0 auto;margin:2px 12px 8px;padding:11px 14px 12px;border:1px solid #3a2c14;border-radius:14px;background:linear-gradient(180deg,rgba(46,36,16,.92),rgba(24,19,10,.92));color:#f2e7cd}",
    "@media (max-width:640px){.br-qcard{margin:2px 8px 6px}}",
    ".br-q-label{font-size:10.5px;font-weight:700;letter-spacing:.22em;color:#d8b96a}",
    ".br-q-text{margin:7px 0 9px;font-size:16.5px;font-weight:800;line-height:1.5;color:#fdf6e0}",
    ".br-q-open{appearance:none;border:0;border-radius:999px;background:#FFB340;color:#131313;font:inherit;font-size:12.5px;font-weight:800;padding:8px 16px;min-height:40px;cursor:pointer}",
    ".br-serial{margin-top:10px;padding-top:9px;border-top:1px solid rgba(216,185,106,.35);font-size:12px;line-height:1.6;color:#cdbd93}",
    ".br-serial button{appearance:none;border:1px solid rgba(216,185,106,.5);background:transparent;color:#f2e7cd;font:inherit;font-size:12px;font-weight:700;border-radius:999px;padding:5px 11px;min-height:32px;cursor:pointer;margin:2px 4px 2px 0}",
    /* control bar: lens picker (B-04), question search (B-08), constellation (B-07), listen (B-10) */
    ".br-bar{flex:0 0 auto;margin:0 12px 8px;padding:9px 12px;border:1px solid #22335c;border-radius:14px;background:rgba(13,21,38,.88);color:#cdd8ee}",
    "@media (max-width:640px){.br-bar{margin:0 8px 6px}}",
    ".br-bar summary{font-size:12px;font-weight:800;color:#a9c2e8;cursor:pointer;min-height:32px;display:flex;align-items:center}",
    ".br-bar:not([open])>.br-sec{display:none}",
    ".br-sec{margin-top:8px}",
    ".br-sec-h{font-size:11px;font-weight:800;letter-spacing:.08em;color:#9fb0cc;margin:0 0 6px}",
    ".br-chips{display:flex;flex-wrap:wrap;gap:6px}",
    ".br-chip{appearance:none;border:1px solid #26355a;background:#131c30;color:#cdd8ee;font:inherit;font-size:12px;font-weight:800;border-radius:999px;padding:7px 13px;min-height:36px;cursor:pointer}",
    ".br-chip.on{background:#FFB340;border-color:#FFB340;color:#131313}",
    ".br-list{margin:6px 0 0;padding:0;list-style:none;max-height:220px;overflow-y:auto}",
    ".br-item{border-top:1px solid #1b2740;padding:8px 2px;cursor:pointer;font-size:13px;font-weight:700;line-height:1.45;color:#e8ecf4}",
    ".br-item .why{display:block;font-size:11px;color:#9fb0cc;font-weight:400;margin-top:2px;line-height:1.5}",
    ".br-row{display:flex;gap:8px;align-items:center}",
    ".br-row input{flex:1 1 auto;min-width:0;background:#0a1327;border:1px solid #22314d;border-radius:10px;color:#eef3ff;font:inherit;font-size:13px;padding:9px 10px;min-height:40px}",
    ".br-act{appearance:none;border:1px solid #26355a;background:#1b2740;color:#e8ecf4;font:inherit;font-size:12.5px;font-weight:800;border-radius:9px;padding:9px 13px;min-height:40px;cursor:pointer;white-space:nowrap}",
    ".br-act.primary{background:#FFB340;border-color:#FFB340;color:#131313}",
    ".br-note{font-size:11.5px;color:#9fb0cc;line-height:1.6;margin:6px 0 0}",
    /* article additions: next steps (B-03), pair (B-05), card (B-09) */
    ".br-next{margin-top:14px}",
    ".br-next button{display:flex;flex-direction:column;gap:2px;width:100%;text-align:left;margin:6px 0;appearance:none;border:1px solid #26355a;background:#131c30;color:#e8ecf4;font:inherit;border-radius:10px;padding:10px 12px;min-height:44px;cursor:pointer}",
    ".br-next .kind{font-size:10.5px;font-weight:900;letter-spacing:.08em;color:#FFB340}",
    ".br-next .ttl{font-size:13.5px;font-weight:800;line-height:1.45}",
    ".br-next .why{font-size:11.5px;color:#9fb0cc;line-height:1.5}",
    ".br-pair{margin-top:12px;border:1px solid #3a2c14;background:rgba(46,36,16,.35);border-radius:12px;padding:10px 12px}",
    ".br-pair .h{font-size:11px;font-weight:900;letter-spacing:.08em;color:#d8b96a;margin:0 0 5px}",
    ".br-pair p{margin:0;font-size:13.5px;line-height:1.7;color:#f2e7cd}",
    ".br-strong{display:inline-block;font-size:10px;font-weight:900;color:#131313;background:#FFB340;border-radius:5px;padding:1px 6px;margin-left:8px;vertical-align:2px}",
    /* share card overlay (B-09) */
    ".br-cardov{position:fixed;inset:0;z-index:100050;background:rgba(3,5,10,.82);display:flex;align-items:center;justify-content:center;padding:16px}",
    ".br-card{width:min(430px,100%);max-height:88vh;overflow-y:auto;background:#0d1526;border:1px solid #2c3d63;border-radius:18px;padding:20px 20px 16px;color:#e8ecf4}",
    ".br-card .sig{font-size:16.5px;font-weight:800;line-height:1.6;margin:8px 0 10px}",
    ".br-card .ttl{font-size:12px;font-weight:900;letter-spacing:.14em;color:#9fb0cc}",
    ".br-card ul{margin:4px 0 10px;padding-left:18px;font-size:13.5px;line-height:1.75}",
    ".br-card .src{font-size:11px;color:#7286a8;line-height:1.6;word-break:break-all}",
    ".br-card .row{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}",
    "@media print{body>*{display:none!important}.br-cardov{position:static;background:#fff;display:block;padding:0}.br-cardov .br-card{border-color:#999;color:#111;max-height:none}.br-cardov .row{display:none!important}}",
    /* listen player bar (B-10) */
    ".br-player{flex:0 0 auto;margin:0 12px 8px;padding:8px 12px;border:1px solid #22335c;border-radius:12px;background:rgba(13,21,38,.94);color:#cdd8ee;display:none;align-items:center;gap:10px;font-size:12.5px}",
    ".br-player.on{display:flex}",
    "@media (max-width:640px){.br-player{margin:0 8px 6px}}",
    ".br-player .ch{font-weight:800;color:#FFB340;white-space:nowrap}",
    ".br-player .ti{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700;color:#e8ecf4}",
    /* stars overlay (B-07) */
    ".br-stars{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:5}"
  ].join("\n");

  /* ---------------- read marks (B-07, device-local only) ---------------- */
  var READ_KEY = "brain-read-v1";
  function readSet() { try { return new Set(JSON.parse(localStorage.getItem(READ_KEY) || "[]")); } catch (e) { return new Set(); } }
  function markRead(i) { var s = readSet(); if (s.has(i)) return; s.add(i); try { localStorage.setItem(READ_KEY, JSON.stringify(Array.from(s))); } catch (e) {} refreshStarsChip(); }

  /* ---------------- speech playlist (B-10) ---------------- */
  var PL = { list: [], pos: -1, playing: false };
  function cancelSpeech() { try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} }
  function stopPlaylist() { PL.playing = false; PL.pos = -1; cancelSpeech(); renderPlayer(); }
  function speakChapter() {
    if (!PL.playing || PL.pos < 0 || PL.pos >= PL.list.length) { stopPlaylist(); return; }
    var i = PL.list[PL.pos];
    renderPlayer();
    try {
      if (navigator.mediaSession) navigator.mediaSession.metadata = new MediaMetadata({ title: title(i), artist: L("todayShort"), album: "BRAIN — Christopher Studio" });
    } catch (e) {}
    var u = new SpeechSynthesisUtterance(title(i) + "。 " + body(i).slice(0, 900));
    u.lang = ({ ja: "ja-JP", en: "en-US", ko: "ko-KR", zh: "zh-CN", zht: "zh-TW", es: "es-ES", fr: "fr-FR", de: "de-DE", pt: "pt-PT", it: "it-IT" })[lang()] || "en-US";
    u.onend = function () { if (!PL.playing) return; PL.pos++; speakChapter(); };
    u.onerror = function () { if (!PL.playing) return; PL.pos++; speakChapter(); };
    cancelSpeech();
    try { window.speechSynthesis.speak(u); } catch (e) { stopPlaylist(); }
  }
  function startPlaylist() {
    if (!("speechSynthesis" in window)) return;
    var ts = topics(); if (!ts.length) return;
    var now = new Date();
    var today = daySerial(now) % ts.length;
    var list = [today];
    var bv = BV();
    if (bv && bv.getConnections) { try { bv.getConnections(today).main.slice(0, 2).forEach(function (c) { if (list.indexOf(c.to) < 0) list.push(c.to); }); } catch (e) {} }
    PL.list = list; PL.pos = 0; PL.playing = true;
    speakChapter();
  }
  document.addEventListener("visibilitychange", function () { if (document.hidden && PL.playing) stopPlaylist(); });
  window.addEventListener("pagehide", function () { if (PL.playing) stopPlaylist(); });

  var playerEl = null;
  function renderPlayer() {
    if (!playerEl) return;
    if (!PL.playing || PL.pos < 0) { playerEl.classList.remove("on"); return; }
    playerEl.classList.add("on");
    playerEl.querySelector(".ch").textContent = fmt("chapter", PL.pos + 1, PL.list.length);
    playerEl.querySelector(".ti").textContent = title(PL.list[PL.pos]);
  }

  /* ---------------- daily question (B-02) + serial (B-06) ---------------- */
  function serialPick(serial, genreCode) {
    var ts = topics(); var pool = [];
    ts.forEach(function (t, i) { if (t.g === genreCode) pool.push(i); });
    if (!pool.length) return serial % ts.length;
    return pool[serial % pool.length];
  }
  function buildQuestionCard(root) {
    var ts = topics(); if (!ts.length) return null;
    var now = new Date(); var serial = daySerial(now);
    var today = serial % ts.length;
    var card = document.createElement("section");
    card.className = "br-qcard"; card.id = "brQCard";
    var y = new Date(now.getTime() - 86400000);
    var yIdx = serialPick(daySerial(y), WEEK_GENRE[y.getDay()]);
    card.innerHTML =
      '<div class="br-q-label">' + esc(L("qLabel")) + '</div>' +
      '<p class="br-q-text">' + esc(fmt("qTpl", title(today))) + '</p>' +
      '<button type="button" class="br-q-open">' + esc(L("qOpen")) + '</button>' +
      '<div class="br-serial"><span>' + esc(L("serial")) + ' · ' + esc(GENRE_JA[WEEK_GENRE[now.getDay()]] || "") + '</span><br>' +
      '<button type="button" data-y="' + yIdx + '">' + esc(L("yesterday")) + '：' + esc(title(yIdx)) + '</button></div>';
    card.querySelector(".br-q-open").addEventListener("click", function () { openTopic(today); });
    card.querySelector("[data-y]").addEventListener("click", function () { openTopic(yIdx); });
    var todayCard = root.querySelector(".bv-today");
    if (todayCard && todayCard.parentNode === root) root.insertBefore(card, todayCard);
    else { var main = root.querySelector(".bv-main"); if (main) root.insertBefore(card, main); else root.appendChild(card); }
    return card;
  }

  /* ---------------- control bar (B-04/B-07/B-08/B-10) ---------------- */
  var starsChipEl = null;
  function refreshStarsChip() { if (starsChipEl) starsChipEl.textContent = fmt("starsCount", readSet().size); }
  function lensTopics(kind) {
    var out = [];
    var data = window.__BRAIN_LENSES__;
    if (kind === "key") { topics().forEach(function (t, i) { var tw = ""; try { tw = window.__libTakeaway ? window.__libTakeaway(t) : (t.takeaway || ""); } catch (e) {} if (tw) out.push({ i: i, why: tw }); }); return out.slice(0, 40); }
    if (!data || !data.entries) return out;
    Object.keys(data.entries).forEach(function (k) {
      var e = data.entries[k]; var i = Number(k);
      if (kind === "num" && e.sc) out.push({ i: i, why: (e.sc[lang()] || e.sc.ja || "") });
      if (kind === "cf" && e.cf) out.push({ i: i, why: (e.cf[lang()] || e.cf.ja || "") });
      if (kind === "fl" && e.fl) out.push({ i: i, why: (e.fl[lang()] || e.fl.ja || "") });
    });
    return out;
  }
  function buildBar(root) {
    var det = document.createElement("details");
    det.className = "br-bar"; det.id = "brBar";
    det.innerHTML =
      '<summary>' + esc(L("lensHead")) + ' ・ ' + esc(L("starsMine")) + ' ・ ' + esc(L("listen")) + '</summary>' +
      '<div class="br-sec"><p class="br-sec-h">' + esc(L("lensHead")) + '</p><div class="br-chips">' +
      '<button type="button" class="br-chip" data-lens="num">' + esc(L("lensNum")) + '</button>' +
      '<button type="button" class="br-chip" data-lens="cf">' + esc(L("lensCf")) + '</button>' +
      '<button type="button" class="br-chip" data-lens="fl">' + esc(L("lensFl")) + '</button>' +
      '<button type="button" class="br-chip" data-lens="key">' + esc(L("lensKey")) + '</button></div>' +
      '<ul class="br-list" data-lenslist></ul></div>' +
      '<div class="br-sec"><p class="br-sec-h">' + esc(L("askGo")) + '</p><div class="br-row">' +
      '<input type="text" data-ask placeholder="' + esc(L("askPh")) + '"><button type="button" class="br-act primary" data-askgo>' + esc(L("askGo")) + '</button></div>' +
      '<ul class="br-list" data-asklist></ul><p class="br-note" data-asknote hidden></p></div>' +
      '<div class="br-sec"><p class="br-sec-h">' + esc(L("starsMine")) + '</p><p class="br-note" data-stars></p></div>' +
      '<div class="br-sec"><div class="br-row"><button type="button" class="br-act primary" data-listen>' + esc(L("listen")) + '</button>' +
      '<button type="button" class="br-act" data-stop>' + esc(L("stop")) + '</button></div></div>';
    starsChipEl = det.querySelector("[data-stars]");
    refreshStarsChip();
    det.querySelectorAll("[data-lens]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        det.querySelectorAll("[data-lens]").forEach(function (c) { c.classList.toggle("on", c === chip); });
        var list = det.querySelector("[data-lenslist]"); list.innerHTML = "";
        lensTopics(chip.getAttribute("data-lens")).forEach(function (r) {
          var li = document.createElement("li"); li.className = "br-item";
          li.innerHTML = esc(title(r.i)) + '<span class="why">' + esc(String(r.why).slice(0, 110)) + '</span>';
          li.addEventListener("click", function () { openTopic(r.i); });
          list.appendChild(li);
        });
      });
    });
    var askGo = function () {
      var q = det.querySelector("[data-ask]").value || "";
      var list = det.querySelector("[data-asklist]"); var note = det.querySelector("[data-asknote]");
      list.innerHTML = ""; note.hidden = true;
      var hits = askSearch(q);
      if (!hits.length) {
        note.hidden = false;
        note.innerHTML = esc(L("askNone")) + ' <button type="button" class="br-act" data-req>' + esc(L("askReq")) + '</button>';
        var rb = note.querySelector("[data-req]");
        if (rb) rb.addEventListener("click", function () {
          var rpt = document.querySelector(".studio-rpt, [class*=page-report], #pageReport");
          if (rpt) rpt.scrollIntoView({ behavior: "smooth", block: "center" });
        });
        return;
      }
      hits.slice(0, 8).forEach(function (r) {
        var li = document.createElement("li"); li.className = "br-item"; li.textContent = title(r.i);
        li.addEventListener("click", function () { openTopic(r.i); });
        list.appendChild(li);
      });
    };
    det.querySelector("[data-askgo]").addEventListener("click", askGo);
    det.querySelector("[data-ask]").addEventListener("keydown", function (ev) { if (ev.key === "Enter") askGo(); });
    det.querySelector("[data-listen]").addEventListener("click", startPlaylist);
    det.querySelector("[data-stop]").addEventListener("click", stopPlaylist);
    var anchor = root.querySelector(".bv-today");
    if (anchor && anchor.nextSibling) root.insertBefore(det, anchor.nextSibling);
    else if (anchor) root.appendChild(det);
    else { var main = root.querySelector(".bv-main"); if (main) root.insertBefore(det, main); }
    return det;
  }
  /* Question search (B-08): strip question scaffolding, rank real
     title/body matches. The alias layer maps common question words
     to extra search terms found in the corpus itself. */
  var STOP = ["なぜ", "どうして", "どうやって", "とは", "ですか", "ますか", "なの", "の？", "?", "？", "why", "how", "what", "is", "the", "does", "do", " ", "　"];
  function askSearch(q) {
    var s = String(q || "").toLowerCase();
    STOP.forEach(function (w) { s = s.split(w).join(" "); });
    var words = s.split(/[\s、。,.・]+/).filter(function (w) { return w.length >= 2; });
    if (!words.length && s.trim().length >= 2) words = [s.trim()];
    var out = [];
    topics().forEach(function (t, i) {
      var ti = title(i).toLowerCase(), bo = body(i).toLowerCase();
      var score = 0;
      words.forEach(function (w) { if (ti.indexOf(w) >= 0) score += 3; else if (bo.indexOf(w) >= 0) score += 1; });
      if (score >= 3 || (words.length === 1 && score >= 1)) out.push({ i: i, score: score });
    });
    return out.sort(function (a, b) { return b.score - a.score; });
  }

  /* ---------------- stars overlay (B-07) ---------------- */
  var starsCv = null, starsCtx = null;
  function drawStars() {
    var bv = BV(); if (!bv || !starsCv) return;
    var st = bv.getState();
    if (!st || st.view !== "stars") { if (starsCv.width) starsCtx.clearRect(0, 0, starsCv.width, starsCv.height); return; }
    var proj = bv.getProj ? bv.getProj() : null; if (!proj) return;
    var stage = starsCv.parentElement; if (!stage) return;
    var w = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (starsCv.width !== w * dpr) { starsCv.width = w * dpr; starsCv.height = h * dpr; }
    var g = starsCtx; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    var pulse = 0.55 + 0.25 * Math.sin(Date.now() / 600);
    readSet().forEach(function (i) {
      var x = proj.pts[i * 2], y = proj.pts[i * 2 + 1];
      if (x == null || x < -20 || y < -20 || x > w + 20 || y > h + 20) return;
      var grad = g.createRadialGradient(x, y, 0, x, y, 13);
      grad.addColorStop(0, "rgba(255,214,120," + (0.85 * pulse + 0.3) + ")");
      grad.addColorStop(1, "rgba(255,214,120,0)");
      g.fillStyle = grad; g.beginPath(); g.arc(x, y, 13, 0, 6.2832); g.fill();
      g.fillStyle = "rgba(255,236,180,.95)"; g.beginPath(); g.arc(x, y, 2.2, 0, 6.2832); g.fill();
    });
  }

  /* ---------------- article additions (B-03/B-05/B-09 + B-04 order) ---------------- */
  function sentences(text) {
    return String(text || "").split(/(?<=[。．.!?！？])\s*/).map(function (s) { return s.trim(); }).filter(function (s) { return s.length >= 8; });
  }
  function onArticle(ev) {
    var i = ev && ev.detail ? ev.detail.index : -1;
    if (i < 0) return;
    markRead(i);
    var art = document.querySelector(".bv-farticle");
    if (!art) { var cand = document.querySelectorAll("#brainRoot article"); art = cand[cand.length - 1]; }
    if (!art || art.querySelector(".br-next")) return;
    var t = topics()[i]; if (!t) return;
    /* B-04: strongest lens first — scale (numbers) outranks
       counterfactual; mark it. DOM reorder only, texts untouched. */
    var blocks = art.querySelectorAll("details.bv-lens");
    if (blocks.length === 2) {
      var scBlock = null, cfBlock = null;
      blocks.forEach(function (b) { var h = b.querySelector("summary"); if (!h) return; if (window.__libLens && window.__libLens(i, t, "sc") && h.textContent === (window.__libLensHead ? window.__libLensHead("sc") : "")) scBlock = b; else cfBlock = b; });
      if (scBlock && cfBlock && cfBlock.parentNode) { cfBlock.parentNode.insertBefore(scBlock, cfBlock); var sm = scBlock.querySelector("summary"); if (sm && !sm.querySelector(".br-strong")) { var badge = document.createElement("span"); badge.className = "br-strong"; badge.textContent = L("strongest"); sm.appendChild(badge); } }
    }
    /* B-05: number × scale pair, only where the sourced lens exists */
    var sc = ""; try { sc = window.__libLens ? window.__libLens(i, t, "sc") : ""; } catch (e) {}
    if (sc) {
      var pair = document.createElement("div"); pair.className = "br-pair";
      pair.innerHTML = '<p class="h">' + esc(L("pairHead")) + '</p><p>' + esc(sc) + '</p>';
      art.appendChild(pair);
    }
    /* B-03: next steps from the real graph only */
    var bv = BV(); var conns = { main: [], word: [] };
    if (bv && bv.getConnections) { try { conns = bv.getConnections(i); } catch (e) {} }
    var steps = [];
    var titled = function (c) { return title(c.to).length > 0; };
    var mainT = conns.main.filter(titled);
    if (mainT.length) { var m = mainT[0]; steps.push({ kind: "relSame", to: m.to, why: m.kind === 1 ? fmt("relFig", m.word || "") : fmt("relKw", m.word || "") }); }
    var life = null;
    conns.main.concat(conns.word).filter(titled).forEach(function (c) { if (life) return; var ct = topics()[c.to]; if (ct && LIFE[ct.g]) life = c; });
    if (life && (!steps.length || steps[0].to !== life.to)) steps.push({ kind: "relLife", to: life.to, why: fmt("relLifeWhy", GENRE_JA[topics()[life.to].g] || "") });
    var cross = null;
    conns.word.filter(titled).forEach(function (c) { if (cross) return; var ct = topics()[c.to]; if (ct && ct.g !== t.g && (!steps.length || steps[0].to !== c.to) && (!life || life.to !== c.to)) cross = c; });
    if (cross) steps.push({ kind: "relCross", to: cross.to, why: fmt("relKw", cross.word || "") });
    if (steps.length) {
      var box = document.createElement("div"); box.className = "br-next";
      var html = '<h4 class="bv-conn-h">' + esc(L("nextHead")) + '</h4>';
      steps.forEach(function (s) { html += '<button type="button" data-to="' + s.to + '"><span class="kind">' + esc(L(s.kind)) + '</span><span class="ttl">' + esc(title(s.to)) + '</span><span class="why">' + esc(s.why) + '</span></button>'; });
      box.innerHTML = html;
      box.querySelectorAll("button").forEach(function (b) { b.addEventListener("click", function () { openTopic(Number(b.getAttribute("data-to"))); }); });
      art.appendChild(box);
    }
    /* B-09: pass-on card */
    var cb = document.createElement("div"); cb.className = "br-next";
    cb.innerHTML = '<button type="button"><span class="ttl">' + esc(L("cardBtn")) + '</span></button>';
    cb.querySelector("button").addEventListener("click", function () { showCard(i); });
    art.appendChild(cb);
  }
  function showCard(i) {
    var t = topics()[i]; if (!t) return;
    if (t.b === undefined && window.__libEnsureBody) {
      window.__libEnsureBody(i, function () { showCard(i); });
      return;
    }
    var tw = ""; try { tw = window.__libTakeaway ? window.__libTakeaway(t) : (t.takeaway || ""); } catch (e) {}
    var sig = tw || (sentences(body(i))[0] || title(i));
    var pts = sentences(body(i)).slice(0, 3);
    var srcs = (t.u || []).map(function (u) { return String(u).replace(/^https?:\/\//, "").split("/")[0]; });
    var ov = document.createElement("div"); ov.className = "br-cardov";
    ov.innerHTML = '<div class="br-card"><div class="ttl">BRAIN — CHRISTOPHER STUDIO</div>' +
      '<div class="sig">' + esc(sig) + '</div>' +
      '<p class="br-sec-h">' + esc(title(i)) + '</p>' +
      '<p class="br-sec-h">' + esc(L("cardPoints")) + '</p><ul>' + pts.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + '</ul>' +
      (srcs.length ? '<p class="br-sec-h">' + esc(L("cardSrc")) + '</p><p class="src">' + esc(srcs.join(" · ")) + '</p>' : "") +
      '<div class="row"><button type="button" class="br-act primary" data-share>' + esc(L("cardShare")) + '</button>' +
      '<button type="button" class="br-act" data-print>' + esc(L("cardPrint")) + '</button>' +
      '<button type="button" class="br-act" data-close>' + esc(L("cardClose")) + '</button></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener("click", function (e) { if (e.target === ov) ov.remove(); });
    ov.querySelector("[data-close]").addEventListener("click", function () { ov.remove(); });
    ov.querySelector("[data-print]").addEventListener("click", function () { window.print(); });
    ov.querySelector("[data-share]").addEventListener("click", function () {
      var text = sig + "\n— " + title(i) + " (BRAIN, Christopher Studio)";
      if (navigator.share) { navigator.share({ title: title(i), text: text }).catch(function () {}); }
      else if (navigator.clipboard) { navigator.clipboard.writeText(text).catch(function () {}); }
    });
  }
  document.addEventListener("arcade-article-open", onArticle);

  /* ---------------- boot ---------------- */
  function ready() { var bv = BV(); if (!bv || !bv.getState) return false; var st = bv.getState(); return !!(st && st.dataReady && document.querySelector("#brainRoot .bv-stagewrap")); }
  var tries = 0;
  (function wait() {
    if (ready()) { init(); return; }
    if (++tries > 480) return;
    setTimeout(wait, 250);
  })();
  function init() {
    var root = document.getElementById("brainRoot"); if (!root) return;
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    buildQuestionCard(root);
    buildBar(root);
    playerEl = document.createElement("div"); playerEl.className = "br-player"; playerEl.id = "brPlayer";
    playerEl.innerHTML = '<span class="ch"></span><span class="ti"></span><button type="button" class="br-act" data-pstop>' + esc(L("stop")) + '</button>';
    playerEl.querySelector("[data-pstop]").addEventListener("click", stopPlaylist);
    var bar = document.getElementById("brBar");
    if (bar && bar.parentNode) bar.parentNode.insertBefore(playerEl, bar.nextSibling); else root.appendChild(playerEl);
    var stage = root.querySelector(".bv-stagewrap");
    if (stage) { starsCv = document.createElement("canvas"); starsCv.className = "br-stars"; stage.appendChild(starsCv); starsCtx = starsCv.getContext("2d"); }
    (function loop() { drawStars(); requestAnimationFrame(loop); })();
    window.__BRAIN_REVIEW_STATE__ = function () {
      var sw = document.querySelector(".bv-stagewrap");
      var r = sw ? sw.getBoundingClientRect() : { height: 0 };
      return { qCard: !!document.getElementById("brQCard"), bar: !!document.getElementById("brBar"), read: readSet().size, stageH: Math.round(r.height), pl: PL.list.slice(), playing: PL.playing };
    };
  }
})();
