'use strict';
/* 人体の内側 — 統合3Dビューア (unified body viewer)
 * ONE body, ONE viewer: BodyParts3D full-body atlas (2,234 structures),
 * the real-CT structures (TotalSegmentator, 91) registered INTO the same
 * body, and Z-Anatomy additions (lymph / joints / fine vessels & nerves,
 * 1,405) — 3,730 selectable structures in a single scene.
 * Rendering: merged meshes per system (per LOD tier, chunked). Each
 * vertex carries a structure id (aSid), a pick id (aSidPick, rewritten
 * when a structure is hidden by CT suppression / solo) and two explode
 * offsets (aOff = system-layer radial, aOffB = body-region vertical).
 * LOD: lo tier loads first; hi tier loads per system when the camera
 * moves in close (or a structure of that system is selected). */
window.Body3DViewer = (function () {
  var LANGS = ['ja', 'en', 'ko', 'es', 'fr', 'zh', 'zht', 'pt', 'de', 'it'];
  var L10 = function (ja, en, ko, es, fr, zh, zht, pt, de, it) {
    return { ja: ja, en: en, ko: ko, es: es, fr: fr, zh: zh, zht: zht, pt: pt, de: de, it: it };
  };
  var UI = {
    title: L10('人体の内側', 'Inside the Body', '인체의 내부', 'El interior del cuerpo', 'L’intérieur du corps', '人体内部', '人體內部', 'O interior do corpo', 'Das Innere des Körpers', 'L’interno del corpo'),
    docTitle: L10('人体の内側 3D | お薬ガイド', 'Inside the Body 3D | Medicine Guide', '인체의 내부 3D | 의약품 가이드', 'El interior del cuerpo 3D | Guía de medicamentos', 'L’intérieur du corps 3D | Guide des médicaments', '人体内部 3D | 药品指南', '人體內部 3D | 藥品指南', 'O interior do corpo 3D | Guia de medicamentos', 'Das Innere des Körpers 3D | Medikamentenratgeber', 'L’interno del corpo 3D | Guida ai farmaci'),
    lead: L10(
      '全身を1つの体として見られる統合3Dビューアです。全身アトラス（BodyParts3D）の2,234構造の中に、実CT（TotalSegmentator）の91構造を位置合わせして同居させ、さらにZ-Anatomyのリンパ・関節・細い血管と神経1,405構造を加えた、合計3,730の構造を1つの画面で選べます。近づくと自動で高精細モデルに切り替わります。',
      'One unified 3D viewer of the whole body as a single body. Inside the 2,234 structures of the full-body atlas (BodyParts3D), the 91 structures of a real CT scan (TotalSegmentator) are registered into the same body, plus 1,405 Z-Anatomy structures — lymph, joints, fine vessels and nerves: 3,730 selectable structures in one scene. Zooming in switches to the high-detail model automatically.',
      '전신을 하나의 몸으로 볼 수 있는 통합 3D 뷰어입니다. 전신 아틀라스(BodyParts3D) 2,234개 구조 안에 실제 CT(TotalSegmentator) 91개 구조를 위치 맞춤해 함께 담고, Z-Anatomy의 림프·관절·가는 혈관과 신경 1,405개를 더한 총 3,730개 구조를 한 화면에서 선택할 수 있습니다.',
      'Un visor 3D unificado de todo el cuerpo como un solo cuerpo: 2.234 estructuras del atlas corporal (BodyParts3D), las 91 estructuras de una TC real (TotalSegmentator) registradas en el mismo cuerpo y 1.405 estructuras de Z-Anatomy (linfa, articulaciones, vasos y nervios finos): 3.730 estructuras seleccionables en una sola escena.',
      'Un visualiseur 3D unifié du corps entier comme un seul corps : 2 234 structures de l’atlas corporel (BodyParts3D), les 91 structures d’un scanner réel (TotalSegmentator) recalées dans le même corps, et 1 405 structures Z-Anatomy (lymphe, articulations, vaisseaux et nerfs fins) — 3 730 structures sélectionnables dans une seule scène.',
      '把全身作为一个身体来查看的整合3D浏览器。在全身图谱（BodyParts3D）的2,234个结构中，配准嵌入了真实CT（TotalSegmentator）的91个结构，再加上Z-Anatomy的淋巴、关节、细小血管与神经1,405个结构，共3,730个结构可在一个画面中选择。',
      '把全身作為一個身體來查看的整合3D瀏覽器。在全身圖譜（BodyParts3D）的2,234個結構中，配準嵌入了真實CT（TotalSegmentator）的91個結構，再加上Z-Anatomy的淋巴、關節、細小血管與神經1,405個結構，共3,730個結構可在一個畫面中選擇。',
      'Um visualizador 3D unificado de todo o corpo como um só corpo: 2.234 estruturas do atlas corporal (BodyParts3D), as 91 estruturas de uma TC real (TotalSegmentator) registadas no mesmo corpo e 1.405 estruturas da Z-Anatomy (linfa, articulações, vasos e nervos finos) — 3.730 estruturas selecionáveis numa única cena.',
      'Ein vereinter 3D-Betrachter des ganzen Körpers als ein Körper: 2.234 Strukturen des Körperatlas (BodyParts3D), die 91 Strukturen eines echten CT (TotalSegmentator), in denselben Körper registriert, plus 1.405 Z-Anatomy-Strukturen (Lymphe, Gelenke, feine Gefäße und Nerven) — 3.730 auswählbare Strukturen in einer Szene.',
      'Un visualizzatore 3D unificato di tutto il corpo come un unico corpo: 2.234 strutture dell’atlante corporeo (BodyParts3D), le 91 strutture di una TC reale (TotalSegmentator) registrate nello stesso corpo e 1.405 strutture Z-Anatomy (linfa, articolazioni, vasi e nervi sottili): 3.730 strutture selezionabili in un’unica scena.'),
    back: L10('← お薬ガイドに戻る', '← Back to the Medicine Guide', '← 의약품 가이드로 돌아가기', '← Volver a la Guía de medicamentos', '← Retour au Guide des médicaments', '← 返回药品指南', '← 返回藥品指南', '← Voltar ao Guia de medicamentos', '← Zurück zum Medikamentenratgeber', '← Torna alla Guida ai farmaci'),
    langLbl: L10('言語', 'Language', '언어', 'Idioma', 'Langue', '语言', '語言', 'Idioma', 'Sprache', 'Lingua'),
    viewSlices: L10('断層', 'Slices', '단층', 'Cortes', 'Coupes', '断层', '斷層', 'Cortes', 'Schnitte', 'Sezioni'),
    view3d: L10('3D', '3D', '3D', '3D', '3D', '3D', '3D', '3D', '3D', '3D'),
    systems: L10('系統', 'Systems', '계통', 'Sistemas', 'Systèmes', '系统', '系統', 'Sistemas', 'Systeme', 'Sistemi'),
    fullscreen: L10('全画面', 'Fullscreen', '전체 화면', 'Pantalla completa', 'Plein écran', '全屏', '全螢幕', 'Tela cheia', 'Vollbild', 'Schermo intero'),
    close: L10('閉じる', 'Close', '닫기', 'Cerrar', 'Fermer', '关闭', '關閉', 'Fechar', 'Schließen', 'Chiudi'),
    reset: L10('視点をリセット', 'Reset view', '시점 초기화', 'Restablecer vista', 'Réinitialiser la vue', '重置视角', '重置視角', 'Redefinir vista', 'Ansicht zurücksetzen', 'Reimposta vista'),
    dockBtn: L10('操作', 'Controls', '조작', 'Controles', 'Commandes', '操作', '操作', 'Controlos', 'Steuerung', 'Comandi'),
    hint: L10('ドラッグで回転 ・ ピンチ／ホイールで拡大 ・ タップで選択 ・ ダブルタップで視点リセット', 'Drag to rotate · pinch or scroll to zoom · tap to select · double-tap resets the view', '드래그로 회전 · 핀치/휠로 확대 · 탭으로 선택 · 두 번 탭하면 시점 초기화', 'Arrastra para girar · pellizca o usa la rueda · toca para seleccionar · doble toque restablece', 'Glisser pour pivoter · pincer ou molette · toucher pour sélectionner · double toucher réinitialise', '拖动旋转 · 双指/滚轮缩放 · 点按选择 · 双击重置视角', '拖曳旋轉 · 雙指/滾輪縮放 · 點按選擇 · 雙擊重置視角', 'Arrastar para girar · pinça ou roda · tocar para selecionar · toque duplo redefine', 'Ziehen zum Drehen · Kneifen oder Mausrad · Tippen zum Auswählen · Doppeltippen setzt zurück', 'Trascina per ruotare · pizzica o usa la rotella · tocca per selezionare · doppio tocco reimposta'),
    loading: L10('3Dデータを読み込み中…', 'Loading 3D data…', '3D 데이터를 불러오는 중…', 'Cargando datos 3D…', 'Chargement des données 3D…', '正在加载3D数据…', '正在載入3D資料…', 'Carregando dados 3D…', '3D-Daten werden geladen…', 'Caricamento dei dati 3D…'),
    errLoad: L10('3Dデータの読み込みに失敗しました。通信環境を確認して、ページを再読み込みしてください。', 'Failed to load the 3D data. Please check your connection and reload the page.', '3D 데이터를 불러오지 못했습니다. 연결을 확인하고 페이지를 새로고침해 주세요.', 'No se pudieron cargar los datos 3D. Comprueba tu conexión y recarga la página.', 'Échec du chargement des données 3D. Vérifiez votre connexion et rechargez la page.', '3D数据加载失败。请检查网络连接并重新加载页面。', '3D資料載入失敗。請檢查網路連線並重新載入頁面。', 'Falha ao carregar os dados 3D. Verifique a sua ligação e recarregue a página.', 'Die 3D-Daten konnten nicht geladen werden. Bitte Verbindung prüfen und die Seite neu laden.', 'Impossibile caricare i dati 3D. Controlla la connessione e ricarica la pagina.'),
    pickPrompt: L10('構造をタップすると名前を表示します。下の検索からも選べます。系統チップで表示を切り替え、分解スライダーで構造を広げられます。実CTチップを切ると、CTに重なるアトラス側の構造が戻ります。', 'Tap a structure to see its name, or search below. System chips toggle layers; the explode slider spreads structures apart. Turning the Real CT chip off brings back the atlas structures that overlap the CT ones.', '구조를 탭하면 이름이 표시됩니다. 아래 검색에서도 선택할 수 있습니다. 계통 칩으로 층을 켜고 끄고, 분해 슬라이더로 구조를 펼칠 수 있습니다. 실제 CT 칩을 끄면 CT와 겹치는 아틀라스 구조가 돌아옵니다.', 'Toca una estructura para ver su nombre, o busca abajo. Los chips de sistema activan capas y el control de explosión separa las estructuras. Al desactivar el chip de TC real vuelven las estructuras del atlas que se solapan con la TC.', 'Touchez une structure pour voir son nom, ou cherchez ci-dessous. Les puces de système activent les couches ; le curseur d’éclatement écarte les structures. Désactiver la puce Scanner réel fait revenir les structures de l’atlas qui chevauchent le scanner.', '点按结构可查看名称，也可在下方搜索。系统芯片切换图层，分解滑块把结构展开。关闭"真实CT"芯片后，与CT重叠的图谱结构会恢复显示。', '點按結構可查看名稱，也可在下方搜尋。系統芯片切換圖層，分解滑塊把結構展開。關閉「真實CT」芯片後，與CT重疊的圖譜結構會恢復顯示。', 'Toque numa estrutura para ver o nome, ou pesquise abaixo. Os chips de sistema ativam camadas e o controle de explosão afasta as estruturas. Desligar o chip TC real traz de volta as estruturas do atlas sobrepostas à TC.', 'Tippen Sie auf eine Struktur, um ihren Namen zu sehen, oder suchen Sie unten. Systemchips schalten Ebenen; der Explosionsregler spreizt Strukturen. Den Chip „Echtes CT“ auszuschalten bringt die Atlas-Strukturen zurück, die das CT überlagern.', 'Tocca una struttura per vederne il nome, o cerca qui sotto. I chip di sistema attivano gli strati e il cursore di esplosione allarga le strutture. Disattivando il chip TC reale tornano le strutture dell’atlante sovrapposte alla TC.'),
    searchLbl: L10('構造を検索', 'Search structures', '구조 검색', 'Buscar estructuras', 'Rechercher une structure', '搜索结构', '搜尋結構', 'Pesquisar estruturas', 'Strukturen suchen', 'Cerca strutture'),
    searchPh: L10('名前（日本語・英語）や ID で検索', 'Search by name (Japanese / English) or ID', '이름(일본어·영어)이나 ID로 검색', 'Buscar por nombre o ID', 'Rechercher par nom ou ID', '按名称（日语·英语）或 ID 搜索', '按名稱（日語·英語）或 ID 搜尋', 'Pesquisar por nome ou ID', 'Nach Name oder ID suchen', 'Cerca per nome o ID'),
    noResults: L10('見つかりませんでした', 'No structures found', '찾을 수 없습니다', 'Sin resultados', 'Aucun résultat', '未找到', '未找到', 'Sem resultados', 'Keine Treffer', 'Nessun risultato'),
    explode: L10('分解', 'Explode', '분해', 'Explotar', 'Éclater', '分解', '分解', 'Explodir', 'Explodieren', 'Esplodi'),
    modeAll: L10('全体', 'All', '전체', 'Todo', 'Tout', '整体', '整體', 'Tudo', 'Gesamt', 'Tutto'),
    modeRegion: L10('部位別', 'By region', '부위별', 'Por región', 'Par région', '按部位', '按部位', 'Por região', 'Nach Region', 'Per regione'),
    modeSystem: L10('系統別', 'By system', '계통별', 'Por sistema', 'Par système', '按系统', '按系統', 'Por sistema', 'Nach System', 'Per sistema'),
    onlySys: L10('選択中の系統だけ分解', 'Explode only the selected system', '선택한 계통만 분해', 'Explotar solo el sistema seleccionado', 'Éclater uniquement le système sélectionné', '只分解所选系统', '只分解所選系統', 'Explodir só o sistema selecionado', 'Nur das gewählte System explodieren', 'Esplodi solo il sistema selezionato'),
    half: L10('半分表示', 'Half view', '절반 표시', 'Vista por mitades', 'Vue par moitié', '半侧显示', '半側顯示', 'Vista por metades', 'Halbansicht', 'Vista a metà'),
    halfAll: L10('全体', 'All', '전체', 'Todo', 'Tout', '全部', '全部', 'Tudo', 'Alle', 'Tutto'),
    halfLeft: L10('左', 'Left', '왼쪽', 'Izquierda', 'Gauche', '左', '左', 'Esquerda', 'Links', 'Sinistra'),
    halfRight: L10('右', 'Right', '오른쪽', 'Derecha', 'Droite', '右', '右', 'Direita', 'Rechts', 'Destra'),
    preset: L10('人体模型', 'Anatomy model', '인체 모형', 'Modelo anatómico', 'Modèle anatomique', '人体模型', '人體模型', 'Modelo anatómico', 'Anatomiemodell', 'Modello anatomico'),
    flip: L10('左右反転', 'Swap sides', '좌우 반전', 'Invertir lados', 'Inverser les côtés', '左右反转', '左右反轉', 'Trocar lados', 'Seiten tauschen', 'Inverti lati'),
    halfReset: L10('リセット', 'Reset', '초기화', 'Restablecer', 'Réinitialiser', '重置', '重置', 'Repor', 'Zurücksetzen', 'Reimposta'),
    presetLine: L10('プリセット：{side}側は臓器、反対側は筋肉', 'Preset: organs on the {side}, muscles on the other side', '프리셋: {side}쪽은 장기, 반대쪽은 근육', 'Preajuste: órganos en el lado {side}, músculos en el otro', 'Préréglage : organes côté {side}, muscles de l’autre côté', '预设：{side}侧为脏器，另一侧为肌肉', '預設：{side}側為臟器，另一側為肌肉', 'Predefinição: órgãos do lado {side}, músculos do outro', 'Voreinstellung: Organe auf der {side} Seite, Muskeln auf der anderen', 'Preimpostazione: organi sul lato {side}, muscoli sull’altro'),
    halfHint: L10('系統ごとに、全体／左半分／右半分を切り替えます。正中の構造は常に残ります。', 'Per system: whole / left half / right half. Midline structures always stay.', '계통별로 전체/왼쪽/오른쪽을 전환합니다. 정중 구조는 항상 남습니다.', 'Por sistema: todo / mitad izquierda / mitad derecha. Las estructuras de la línea media siempre quedan.', 'Par système : tout / moitié gauche / moitié droite. Les structures médianes restent toujours.', '按系统切换：全部／左半／右半。正中结构始终保留。', '按系統切換：全部／左半／右半。正中結構始終保留。', 'Por sistema: tudo / metade esquerda / metade direita. As estruturas da linha média ficam sempre.', 'Pro System: alle / linke Hälfte / rechte Hälfte. Strukturen der Mittellinie bleiben immer.', 'Per sistema: tutto / metà sinistra / metà destra. Le strutture mediane restano sempre.'),
    opacity: L10('透明度', 'Opacity', '투명도', 'Opacidad', 'Opacité', '透明度', '透明度', 'Opacidade', 'Deckkraft', 'Opacità'),
    ctChip: L10('実CT', 'Real CT', '실제 CT', 'TC real', 'Scanner réel', '真实CT', '真實CT', 'TC real', 'Echtes CT', 'TC reale'),
    solo: L10('これだけ表示', 'Show only this', '이것만 보기', 'Mostrar solo esto', 'Afficher uniquement ceci', '仅显示此项', '僅顯示此項', 'Mostrar só isto', 'Nur dieses anzeigen', 'Mostra solo questo'),
    ghost: L10('周りを薄く', 'Fade the rest', '주변을 옅게', 'Atenuar el resto', 'Rendre le reste translucide', '其余变淡', '其餘變淡', 'Esbater o resto', 'Den Rest ausblenden', 'Rendi il resto tenue'),
    clearSel: L10('選択を解除', 'Clear selection', '선택 해제', 'Quitar selección', 'Effacer la sélection', '取消选择', '取消選擇', 'Limpar seleção', 'Auswahl aufheben', 'Annulla selezione'),
    more: L10('詳しく見る', 'More details', '자세히 보기', 'Más detalles', 'Plus de détails', '详细', '詳細', 'Mais detalhes', 'Mehr Details', 'Più dettagli'),
    less: L10('たたむ', 'Show less', '접기', 'Mostrar menos', 'Réduire', '收起', '收起', 'Mostrar menos', 'Weniger anzeigen', 'Mostra meno'),
    secMech: L10('はたらきの仕組み', 'How it works', '작동 원리', 'Cómo funciona', 'Comment ça fonctionne', '工作原理', '工作原理', 'Como funciona', 'So funktioniert es', 'Come funziona'),
    secSlice: L10('断層での見え方', 'In the slice atlas', '단층에서의 모습', 'En el atlas de cortes', 'Dans l’atlas des coupes', '在断层图谱中', '在斷層圖譜中', 'No atlas de cortes', 'Im Schnittatlas', 'Nell’atlante delle sezioni'),
    secAround: L10('周りの部位', 'Neighbouring structures', '주변 부위', 'Estructuras vecinas', 'Structures voisines', '周围部位', '周圍部位', 'Estruturas vizinhas', 'Benachbarte Strukturen', 'Strutture vicine'),
    secView: L10('視点', 'Perspective', '시점', 'Perspectiva', 'Perspective', '视角', '視角', 'Perspetiva', 'Perspektive', 'Prospettiva'),
    secCond: L10('関連する不調', 'Related conditions', '관련 증상', 'Problemas relacionados', 'Troubles associés', '相关不适', '相關不適', 'Problemas relacionados', 'Verwandte Beschwerden', 'Disturbi correlati'),
    secDef: L10('定義（Z-Anatomy・英語）', 'Definition (Z-Anatomy)', '정의 (Z-Anatomy)', 'Definición (Z-Anatomy)', 'Définition (Z-Anatomy)', '定义（Z-Anatomy）', '定義（Z-Anatomy）', 'Definição (Z-Anatomy)', 'Definition (Z-Anatomy)', 'Definizione (Z-Anatomy)'),
    lblSize: L10('大きさ', 'Size', '크기', 'Tamaño', 'Taille', '大小', '大小', 'Tamanho', 'Größe', 'Dimensione'),
    lblWeight: L10('重さ', 'Weight', '무게', 'Peso', 'Poids', '重量', '重量', 'Peso', 'Gewicht', 'Peso'),
    lblPlace: L10('場所', 'Location', '위치', 'Ubicación', 'Emplacement', '位置', '位置', 'Localização', 'Lage', 'Posizione'),
    viewCounter: L10('対応する構造を見る', 'View the counterpart', '대응 구조 보기', 'Ver la contrapartida', 'Voir l’équivalent', '查看对应结构', '查看對應結構', 'Ver a contrapartida', 'Gegenstück ansehen', 'Vedi la controparte'),
    viewSlicesBtn: L10('断層で見る', 'View in slices', '단층으로 보기', 'Ver en cortes', 'Voir en coupes', '在断层中查看', '在斷層中查看', 'Ver em cortes', 'In Schnitten ansehen', 'Vedi nelle sezioni'),
    descSys: L10('{s}に属する構造です。', 'A structure of the {s}.', '{s}에 속하는 구조입니다.', 'Una estructura del {s}.', 'Une structure du {s}.', '属于{s}的结构。', '屬於{s}的結構。', 'Uma estrutura do {s}.', 'Eine Struktur des {s}.', 'Una struttura del {s}.'),
    partOf: L10('{p}の一部です。', 'Part of the {p}.', '{p}의 일부입니다.', 'Forma parte de: {p}.', 'Fait partie de : {p}.', '是{p}的一部分。', '是{p}的一部分。', 'Faz parte de: {p}.', 'Teil von: {p}.', 'Fa parte di: {p}.'),
    placeLayers: L10('断層の層 {a}〜{b}', 'Slice layers {a}–{b}', '단층 {a}~{b}층', 'Capas {a}–{b}', 'Couches {a} à {b}', '断层第{a}～{b}层', '斷層第{a}～{b}層', 'Camadas {a}–{b}', 'Schnitte {a}–{b}', 'Strati {a}–{b}'),
    sliceLineAtlas: L10('実CTの断層アトラスでは、頭頂から深さ {d1}〜{d2} cm（層 {a}〜{b}／全28層）に現れます。', 'In the real-CT slice atlas it appears at a depth of {d1}–{d2} cm from the top of the head (layers {a}–{b} of 28).', '실제 CT 단층 아틀라스에서는 정수리에서 깊이 {d1}~{d2}cm({a}~{b}층/총 28층)에 나타납니다.', 'En el atlas de cortes de la TC real aparece a una profundidad de {d1}–{d2} cm desde la parte superior de la cabeza (capas {a}–{b} de 28).', 'Dans l’atlas des coupes du scanner réel, il apparaît à une profondeur de {d1} à {d2} cm depuis le sommet de la tête (couches {a} à {b} sur 28).', '在真实CT断层图谱中，它出现在距头顶深度{d1}～{d2}厘米处（第{a}～{b}层／共28层）。', '在真實CT斷層圖譜中，它出現在距頭頂深度{d1}～{d2}厘米處（第{a}～{b}層／共28層）。', 'No atlas de cortes da TC real aparece a uma profundidade de {d1}–{d2} cm do topo da cabeça (camadas {a}–{b} de 28).', 'Im Schnittatlas des echten CT erscheint es in einer Tiefe von {d1}–{d2} cm ab dem Scheitel (Schichten {a}–{b} von 28).', 'Nell’atlante delle sezioni della TC reale compare a una profondità di {d1}–{d2} cm dalla sommità della testa (strati {a}–{b} su 28).'),
    srcPre: L10('出典：', 'Source: ', '출처: ', 'Fuente: ', 'Source : ', '来源：', '來源：', 'Fonte: ', 'Quelle: ', 'Fonte: '),
    countLine: L10('選択できる構造 {n} 件', '{n} selectable structures', '선택 가능한 구조 {n}개', '{n} estructuras seleccionables', '{n} structures sélectionnables', '可选择的结构 {n} 个', '可選擇的結構 {n} 個', '{n} estruturas selecionáveis', '{n} auswählbare Strukturen', '{n} strutture selezionabili'),
    rangeNote: L10(
      '収録範囲：全身（成人男性の参照体）。全身アトラスと実CTは別の人の体から作られているため、実CTの構造は解剖学的なランドマークで全身アトラスへ位置合わせして同居させています（臓器の位置のずれは数cm以内）。実CTがONのとき、CTと重なるアトラス側の構造はCT側を優先して隠れます（実CTチップを切ると戻ります）。Z-Anatomyの構造名は英語（Terminologia Anatomica）です。近づくと高精細モデル（hi）に、離れると軽量モデル（lo）に自動で切り替わります。',
      'Coverage: the whole body (adult male reference bodies). The atlas and the real CT come from different people, so the CT structures are registered into the atlas body by anatomical landmarks (organ positions agree within a few centimetres). While Real CT is on, atlas structures that overlap the CT ones are hidden in favour of the CT (turn the Real CT chip off to bring them back). Z-Anatomy names are in English (Terminologia Anatomica). The viewer switches automatically between a high-detail (hi) model up close and a light (lo) model from afar.',
      '수록 범위: 전신(성인 남성 참조체). 아틀라스와 실제 CT는 서로 다른 사람의 몸에서 만들어졌으므로, CT 구조는 해부학적 랜드마크로 아틀라스 몸에 위치 맞춤했습니다(장기 위치 차이는 수 cm 이내). 실제 CT가 켜져 있으면 CT와 겹치는 아틀라스 구조는 CT를 우선해 숨겨집니다. Z-Anatomy 구조명은 영어입니다.',
      'Cobertura: todo el cuerpo (cuerpos de referencia masculinos adultos). El atlas y la TC real proceden de personas distintas, por lo que las estructuras de la TC se registraron en el cuerpo del atlas por puntos anatómicos (posición de órganos con diferencia de pocos centímetros). Con la TC real activada, las estructuras del atlas que se solapan se ocultan a favor de la TC. Los nombres de Z-Anatomy están en inglés.',
      'Couverture : le corps entier (corps de référence masculins adultes). L’atlas et le scanner réel proviennent de personnes différentes : les structures du scanner sont recalées dans le corps de l’atlas par repères anatomiques (position des organes à quelques centimètres près). Scanner réel activé, les structures de l’atlas qui le chevauchent sont masquées à son profit. Les noms Z-Anatomy sont en anglais.',
      '收录范围：全身（成年男性参照体）。图谱与真实CT来自不同的人，因此CT结构以解剖学标志配准到图谱身体中（器官位置误差在数厘米以内）。真实CT开启时，与CT重叠的图谱结构会被隐藏（关闭真实CT芯片即可恢复）。Z-Anatomy结构名为英文。',
      '收錄範圍：全身（成年男性參照體）。圖譜與真實CT來自不同的人，因此CT結構以解剖學標誌配準到圖譜身體中（器官位置誤差在數厘米以內）。真實CT開啟時，與CT重疊的圖譜結構會被隱藏（關閉真實CT芯片即可恢復）。Z-Anatomy結構名為英文。',
      'Cobertura: todo o corpo (corpos de referência masculinos adultos). O atlas e a TC real vêm de pessoas diferentes, por isso as estruturas da TC foram registadas no corpo do atlas por marcos anatómicos (posição dos órgãos com poucos centímetros de diferença). Com a TC real ligada, as estruturas do atlas sobrepostas ficam ocultas a favor da TC. Os nomes da Z-Anatomy estão em inglês.',
      'Abdeckung: der ganze Körper (erwachsene männliche Referenzkörper). Atlas und echtes CT stammen von verschiedenen Personen; die CT-Strukturen wurden daher über anatomische Landmarken in den Atlas-Körper registriert (Organpositionen auf wenige Zentimeter genau). Bei eingeschaltetem echtem CT werden überlappende Atlas-Strukturen zugunsten des CT ausgeblendet. Z-Anatomy-Namen sind auf Englisch.',
      'Copertura: tutto il corpo (corpi di riferimento maschili adulti). Atlante e TC reale provengono da persone diverse, quindi le strutture della TC sono registrate nel corpo dell’atlante tramite punti di riferimento anatomici (posizione degli organi entro pochi centimetri). Con la TC reale attiva, le strutture dell’atlante sovrapposte sono nascoste a favore della TC. I nomi Z-Anatomy sono in inglese.'),
    srcNames: { bp3d: 'BodyParts3D 4.0 (DBCLS)', zanatomy: 'Z-Anatomy', totalseg: 'TotalSegmentator (real CT)' },
    /* ---- explode viewer (2026-12-28): breadcrumb drill-down, parts
       panel, leader-line labels, per-structure hide, detail levels ---- */
    crumbBody: L10('全身', 'Whole body', '전신', 'Cuerpo entero', 'Corps entier', '全身', '全身', 'Corpo inteiro', 'Ganzer Körper', 'Corpo intero'),
    parts: L10('パーツ一覧', 'Parts', '구조 목록', 'Partes', 'Parties', '部件列表', '部件列表', 'Partes', 'Teile', 'Parti'),
    partsFilterPh: L10('名前で絞り込み', 'Filter by name', '이름으로 좁히기', 'Filtrar por nombre', 'Filtrer par nom', '按名称筛选', '按名稱篩選', 'Filtrar por nome', 'Nach Name filtern', 'Filtra per nome'),
    partsCount: L10('{n} 件', '{n} parts', '{n}개', '{n} partes', '{n} pièces', '{n} 个', '{n} 個', '{n} partes', '{n} Teile', '{n} parti'),
    partsMore: L10('もっと見る', 'Show more', '더 보기', 'Mostrar más', 'Voir plus', '显示更多', '顯示更多', 'Mostrar mais', 'Mehr anzeigen', 'Mostra altro'),
    labels: L10('ラベル', 'Labels', '라벨', 'Etiquetas', 'Étiquettes', '标签', '標籤', 'Rótulos', 'Beschriftungen', 'Etichette'),
    level: L10('表示レベル', 'Detail level', '세부 수준', 'Nivel de detalle', 'Niveau de détail', '显示级别', '顯示級別', 'Nível de detalhe', 'Detailstufe', 'Livello di dettaglio'),
    levelBasic: L10('簡易', 'Basic', '간편', 'Básico', 'Simple', '简易', '簡易', 'Básico', 'Einfach', 'Base'),
    levelStd: L10('標準', 'Standard', '표준', 'Estándar', 'Standard', '标准', '標準', 'Padrão', 'Standard', 'Standard'),
    levelAdv: L10('詳細', 'Detailed', '상세', 'Detallado', 'Détaillé', '详细', '詳細', 'Detalhado', 'Detailliert', 'Dettagliato'),
    hide: L10('この構造を隠す', 'Hide this structure', '이 구조 숨기기', 'Ocultar esta estructura', 'Masquer cette structure', '隐藏此结构', '隱藏此結構', 'Ocultar esta estrutura', 'Diese Struktur ausblenden', 'Nascondi questa struttura'),
    hideBtn: L10('隠す', 'Hide', '숨기기', 'Ocultar', 'Masquer', '隐藏', '隱藏', 'Ocultar', 'Ausblenden', 'Nascondi'),
    showBtn: L10('出す', 'Show', '표시', 'Mostrar', 'Afficher', '显示', '顯示', 'Mostrar', 'Einblenden', 'Mostra'),
    hiddenLine: L10('隠している構造 {n} 件', '{n} hidden structures', '숨긴 구조 {n}개', '{n} estructuras ocultas', '{n} structures masquées', '已隐藏 {n} 个结构', '已隱藏 {n} 個結構', '{n} estruturas ocultas', '{n} ausgeblendete Strukturen', '{n} strutture nascoste'),
    showAll: L10('全部出す', 'Show all', '모두 표시', 'Mostrar todo', 'Tout afficher', '全部显示', '全部顯示', 'Mostrar tudo', 'Alle einblenden', 'Mostra tutto')
  };

  /* ---- female model (real CT, s0790) overrides ----
   * Selected with ?model=female. The female model is ONE real CT of a
   * 40-year-old woman (TotalSegmentator dataset v2.0.1, CC BY 4.0):
   * 91 segmented structures + the body surface extracted from the same
   * CT = 92 structures. The dataset's 117-class set does not include
   * reproductive organs (uterus / ovaries / fallopian tubes / vagina),
   * and the range note says so honestly. */
  var MODEL = (new URLSearchParams(location.search).get('model') === 'female') ? 'female' : 'male';
  var UI_FEM = {
    lead: L10(
      '女性モデルは、40歳女性の実CT（TotalSegmentator データセット、被験者 s0790）から作った3Dビューアです。骨・筋肉・臓器・血管・脊髄など実CTの92構造に、脚と足の561構造（BodyParts3DとZ-Anatomyの参照解剖モデルを、大腿骨頭を目印にこのCTの体へ位置合わせして統合）を加えた、653構造を1つの画面で選べます。近づくと自動で高精細モデルに切り替わります。',
      'The female model is built from a real CT scan of a 40-year-old woman (TotalSegmentator dataset, subject s0790): 653 selectable structures in one scene — the 92 structures of the real CT (bone, muscle, organs, vessels and spinal cord, plus the body surface), supplemented by 561 leg and foot structures from the BodyParts3D and Z-Anatomy reference anatomy, registered onto this CT body at the femoral heads. Zooming in switches to the high-detail model automatically.',
      '여성 모델은 40세 여성의 실제 CT(TotalSegmentator 데이터셋, 피험자 s0790)로 만든 3D 뷰어입니다. 뼈·근육·장기·혈관·척수 등 실제 CT의 92개 구조에, 다리와 발의 561개 구조(BodyParts3D와 Z-Anatomy 참조 해부 모델을 대퇴골두를 기준으로 이 CT 몸에 위치 맞춤해 통합)를 더한 653개 구조를 한 화면에서 선택할 수 있습니다. 가까이 다가가면 자동으로 고해상도 모델로 전환됩니다.',
      'El modelo femenino está construido a partir de una TC real de una mujer de 40 años (conjunto de datos TotalSegmentator, sujeto s0790): 653 estructuras seleccionables en una sola escena — las 92 estructuras de la TC real (huesos, músculos, órganos, vasos y médula espinal, más la superficie corporal), complementadas con 561 estructuras de piernas y pies procedentes de la anatomía de referencia de BodyParts3D y Z-Anatomy, registradas sobre este cuerpo de TC en las cabezas femorales. Al acercar se cambia automáticamente al modelo de alto detalle.',
      'Le modèle féminin est construit à partir d’un scanner réel d’une femme de 40 ans (jeu de données TotalSegmentator, sujet s0790) : 653 structures sélectionnables dans une seule scène — les 92 structures du scanner réel (os, muscles, organes, vaisseaux et moelle épinière, plus la surface du corps), complétées par 561 structures de jambes et de pieds issues de l’anatomie de référence BodyParts3D et Z-Anatomy, recalées sur ce corps de scanner au niveau des têtes fémorales. En zoomant, le modèle haute définition s’affiche automatiquement.',
      '女性模型由一位40岁女性的真实CT（TotalSegmentator数据集，受试者s0790）构建：一个画面中可选择653个结构——真实CT的92个结构（骨骼、肌肉、器官、血管和脊髓，再加上体表），另补充561个腿部和足部结构（来自BodyParts3D和Z-Anatomy参考解剖模型，以股骨头为标志配准到这具CT身体上）。靠近时会自动切换到高精细模型。',
      '女性模型由一位40歲女性的真實CT（TotalSegmentator資料集，受試者s0790）建構：一個畫面中可選擇653個結構——真實CT的92個結構（骨骼、肌肉、器官、血管和脊髓，再加上體表），另補充561個腿部和足部結構（來自BodyParts3D和Z-Anatomy參考解剖模型，以股骨頭為標誌配準到這具CT身體上）。靠近時會自動切換到高精細模型。',
      'O modelo feminino foi construído a partir de uma TC real de uma mulher de 40 anos (conjunto de dados TotalSegmentator, sujeito s0790): 653 estruturas selecionáveis numa única cena — as 92 estruturas da TC real (ossos, músculos, órgãos, vasos e medula espinal, mais a superfície do corpo), complementadas por 561 estruturas de pernas e pés da anatomia de referência BodyParts3D e Z-Anatomy, registadas neste corpo de TC pelas cabeças femorais. Ao aproximar, muda automaticamente para o modelo de alto detalhe.',
      'Das weibliche Modell wurde aus einem echten CT einer 40-jährigen Frau erstellt (TotalSegmentator-Datensatz, Subjekt s0790): 653 auswählbare Strukturen in einer Szene — die 92 Strukturen des echten CT (Knochen, Muskeln, Organe, Gefäße und Rückenmark plus die Körperoberfläche), ergänzt um 561 Bein- und Fußstrukturen aus der Referenzanatomie von BodyParts3D und Z-Anatomy, über die Hüftköpfe auf diesen CT-Körper registriert. Beim Heranzoomen wird automatisch zum hochdetaillierten Modell gewechselt.',
      'Il modello femminile è costruito da una TC reale di una donna di 40 anni (dataset TotalSegmentator, soggetto s0790): 653 strutture selezionabili in un’unica scena — le 92 strutture della TC reale (ossa, muscoli, organi, vasi e midollo spinale, più la superficie corporea), integrate da 561 strutture di gambe e piedi tratte dall’anatomia di riferimento BodyParts3D e Z-Anatomy, registrate su questo corpo TC a livello delle teste femorali. Avvicinandosi si passa automaticamente al modello ad alto dettaglio.'),
    rangeNote: L10(
      '収録範囲：全身（頭部から足先まで）。頭部から骨盤までの構造は同じ40歳女性の実CTから作られていて、体表面（皮膚）も同じCTから抽出しました。実CTの撮像範囲に含まれない脚と足は、BodyParts3DとZ-Anatomyの参照解剖モデルから、大腿骨頭を目印にこの体へ位置合わせして補いました（別の人の体が元のデータのため、脚の位置や太さには数cm程度の個人差が残ります）。脚の皮膚は参照モデル側の表面です。このデータセットの分類には子宮・卵巣・卵管・腟などの生殖器が含まれていないため、このモデルにも収録されていません。近づくと高精細モデル（hi）に、離れると軽量モデル（lo）に自動で切り替わります。',
      'Coverage: the whole body, head to toes. The head-to-pelvis structures come from the same real CT of a 40-year-old woman, and the body surface (skin) was extracted from that same CT. The legs and feet, which lie outside the CT scan range, were supplemented from the BodyParts3D and Z-Anatomy reference anatomy, registered onto this body at the femoral heads (because the reference comes from different bodies, leg position and thickness keep an individual difference of a few centimetres). The leg skin is the reference model’s surface. The classification of this dataset does not include reproductive organs such as the uterus, ovaries, fallopian tubes or vagina, so they are not part of this model. The viewer switches automatically between a high-detail (hi) model up close and a light (lo) model from afar.',
      '수록 범위: 전신(머리부터 발끝까지). 머리부터 골반까지의 구조는 같은 40세 여성의 실제 CT로 만들어졌고, 체표면(피부)도 같은 CT에서 추출했습니다. 실제 CT 촬영 범위에 포함되지 않는 다리와 발은 BodyParts3D와 Z-Anatomy 참조 해부 모델에서 대퇴골두를 기준으로 이 몸에 위치 맞춤해 보완했습니다(다른 사람의 몸이 원본 데이터라 다리의 위치와 굵기에는 수 cm 정도의 개인차가 남습니다). 다리의 피부는 참조 모델의 표면입니다. 이 데이터셋의 분류에는 자궁·난소·난관·질 같은 생식기가 포함되어 있지 않아 이 모델에도 수록되어 있지 않습니다. 가까이에서는 고해상도(hi), 멀리에서는 경량(lo) 모델로 자동 전환됩니다.',
      'Cobertura: todo el cuerpo, de la cabeza a los pies. Las estructuras de la cabeza a la pelvis proceden de la misma TC real de una mujer de 40 años, y la superficie corporal (piel) se extrajo de esa misma TC. Las piernas y los pies, fuera del rango de la TC, se complementaron con la anatomía de referencia de BodyParts3D y Z-Anatomy, registrada sobre este cuerpo en las cabezas femorales (al proceder de otros cuerpos, la posición y el grosor de las piernas conservan una diferencia individual de pocos centímetros). La piel de las piernas es la superficie del modelo de referencia. La clasificación de este conjunto de datos no incluye órganos reproductores como el útero, los ovarios, las trompas de Falopio o la vagina, por lo que no forman parte de este modelo. El visor alterna automáticamente entre el modelo de alto detalle (hi) de cerca y el ligero (lo) de lejos.',
      'Couverture : le corps entier, de la tête aux pieds. Les structures de la tête au bassin proviennent du même scanner réel d’une femme de 40 ans, et la surface du corps (peau) a été extraite de ce même scanner. Les jambes et les pieds, hors de la plage du scanner, ont été complétés par l’anatomie de référence BodyParts3D et Z-Anatomy, recalée sur ce corps au niveau des têtes fémorales (la référence venant d’autres corps, la position et l’épaisseur des jambes gardent une différence individuelle de quelques centimètres). La peau des jambes est la surface du modèle de référence. La classification de ce jeu de données ne comprend pas les organes reproducteurs tels que l’utérus, les ovaires, les trompes de Fallope ou le vagin ; ils ne font donc pas partie de ce modèle. Le visualiseur bascule automatiquement entre le modèle haute définition (hi) de près et le modèle léger (lo) de loin.',
      '收录范围：全身（从头部到脚尖）。从头部到骨盆的结构均来自同一位40岁女性的真实CT，体表（皮肤）也从同一CT提取。真实CT成像范围之外的腿部和足部，由BodyParts3D和Z-Anatomy参考解剖模型以股骨头为标志配准到这具身体上补充（由于参考来自其他人的身体，腿部的位置和粗细仍有数厘米的个体差异）。腿部皮肤为参考模型的表面。该数据集的分类不包含子宫、卵巢、输卵管、阴道等生殖器官，因此本模型也未收录。靠近时自动切换到高精细（hi）模型，远离时切换到轻量（lo）模型。',
      '收錄範圍：全身（從頭部到腳尖）。從頭部到骨盆的結構均來自同一位40歲女性的真實CT，體表（皮膚）也從同一CT提取。真實CT成像範圍之外的腿部和足部，由BodyParts3D和Z-Anatomy參考解剖模型以股骨頭為標誌配準到這具身體上補充（由於參考來自其他人的身體，腿部的位置和粗細仍有數厘米的個體差異）。腿部皮膚為參考模型的表面。該資料集的分類不包含子宮、卵巢、輸卵管、陰道等生殖器官，因此本模型也未收錄。靠近時自動切換到高精細（hi）模型，遠離時切換到輕量（lo）模型。',
      'Cobertura: todo o corpo, da cabeça aos pés. As estruturas da cabeça à pelve provêm da mesma TC real de uma mulher de 40 anos, e a superfície do corpo (pele) foi extraída dessa mesma TC. As pernas e os pés, fora do alcance da TC, foram complementados com a anatomia de referência BodyParts3D e Z-Anatomy, registada neste corpo pelas cabeças femorais (como a referência vem de outros corpos, a posição e a espessura das pernas mantêm uma diferença individual de poucos centímetros). A pele das pernas é a superfície do modelo de referência. A classificação deste conjunto de dados não inclui órgãos reprodutores como o útero, os ovários, as trompas de Falópio ou a vagina, pelo que não fazem parte deste modelo. O visualizador alterna automaticamente entre o modelo de alto detalhe (hi) de perto e o leve (lo) de longe.',
      'Abdeckung: der ganze Körper, vom Kopf bis zu den Zehen. Die Strukturen vom Kopf bis zum Becken stammen aus demselben echten CT einer 40-jährigen Frau, und auch die Körperoberfläche (Haut) wurde aus diesem CT gewonnen. Die Beine und Füße, die außerhalb des CT-Bereichs liegen, wurden aus der Referenzanatomie von BodyParts3D und Z-Anatomy ergänzt und über die Hüftköpfe auf diesen Körper registriert (da die Referenz von anderen Körpern stammt, behalten Beinposition und -dicke einen individuellen Unterschied von wenigen Zentimetern). Die Beinhaut ist die Oberfläche des Referenzmodells. Die Klassifikation dieses Datensatzes enthält keine Fortpflanzungsorgane wie Gebärmutter, Eierstöcke, Eileiter oder Vagina; sie sind daher nicht Teil dieses Modells. Der Betrachter wechselt automatisch zwischen dem hochdetaillierten (hi) Modell aus der Nähe und dem leichten (lo) Modell aus der Ferne.',
      'Copertura: tutto il corpo, dalla testa ai piedi. Le strutture dalla testa al bacino provengono dalla stessa TC reale di una donna di 40 anni, e anche la superficie corporea (pelle) è stata estratta da quella TC. Le gambe e i piedi, fuori dall’intervallo della TC, sono stati integrati con l’anatomia di riferimento BodyParts3D e Z-Anatomy, registrata su questo corpo a livello delle teste femorali (poiché la fonte proviene da altri corpi, posizione e spessore delle gambe conservano una differenza individuale di pochi centimetri). La pelle delle gambe è la superficie del modello di riferimento. La classificazione di questo dataset non include organi riproduttivi come utero, ovaie, tube di Falloppio o vagina, quindi non fanno parte di questo modello. Il visualizzatore alterna automaticamente il modello ad alto dettaglio (hi) da vicino e quello leggero (lo) da lontano.'),
    pickPrompt: L10(
      '構造をタップすると名前を表示します。下の検索からも選べます。系統チップで表示を切り替え、分解スライダーで構造を広げられます。',
      'Tap a structure to see its name, or search below. System chips toggle layers; the explode slider spreads structures apart.',
      '구조를 탭하면 이름이 표시됩니다. 아래 검색에서도 선택할 수 있습니다. 계통 칩으로 층을 켜고 끄고, 분해 슬라이더로 구조를 펼칠 수 있습니다.',
      'Toca una estructura para ver su nombre, o busca abajo. Los chips de sistema activan capas y el control de explosión separa las estructuras.',
      'Touchez une structure pour voir son nom, ou cherchez ci-dessous. Les puces de système activent les couches ; le curseur d’éclatement écarte les structures.',
      '点按结构可查看名称，也可在下方搜索。系统芯片切换图层，分解滑块把结构展开。',
      '點按結構可查看名稱，也可在下方搜尋。系統芯片切換圖層，分解滑塊把結構展開。',
      'Toque numa estrutura para ver o nome, ou pesquise abaixo. Os chips de sistema ativam camadas e o controle de explosão afasta as estruturas.',
      'Tippen Sie auf eine Struktur, um ihren Namen zu sehen, oder suchen Sie unten. Systemchips schalten Ebenen; der Explosionsregler spreizt Strukturen.',
      'Tocca una struttura per vederne il nome, o cerca qui sotto. I chip di sistema attivano gli strati e il cursore di esplosione allarga le strutture.'),
    modelMale: L10('男性（統合モデル）', 'Male (unified model)', '남성(통합 모델)', 'Masculino (modelo unificado)', 'Homme (modèle unifié)', '男性（整合模型）', '男性（整合模型）', 'Masculino (modelo unificado)', 'Männlich (vereintes Modell)', 'Maschile (modello unificato)'),
    modelFemale: L10('女性（実CT）', 'Female (real CT)', '여성(실제 CT)', 'Femenino (TC real)', 'Femme (scanner réel)', '女性（真实CT）', '女性（真實CT）', 'Feminino (TC real)', 'Weiblich (echtes CT)', 'Femminile (TC reale)'),
    srcName: 'TotalSegmentator dataset (real CT)'
  };

  function storedLang() {
    var v = null;
    try { v = localStorage.getItem('studio-lang'); } catch (e) {}
    return LANGS.indexOf(v) >= 0 ? v : 'ja';
  }
  var LANG = storedLang();
  function pick(o) { if (!o) return ''; return o[LANG] || o.en || o.ja || ''; }
  function structName(e) {
    if (!e) return '';
    if (e.names) return pick(e.names);
    if (LANG === 'ja') return e.ja || e.en || '';
    return e.en || e.ja || '';
  }
  function structSubName(e) {
    if (!e) return '';
    var main = structName(e);
    var other = e.names ? (LANG === 'ja' ? e.names.en : e.names.ja) : (LANG === 'ja' ? e.en : e.ja);
    return (other && other !== main) ? other : '';
  }
  function parentName(e) {
    if (!e || !e.parent) return '';
    if (LANG === 'ja') return e.parentJa || e.parent || '';
    return e.parent || '';
  }
  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function b64ToBytes(b64) {
    var bin = atob(b64), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function octDecode(x, z) {
    var y = 1 - Math.abs(x) - Math.abs(z);
    if (y < 0) {
      var ox = x;
      x = (1 - Math.abs(z)) * (ox < 0 ? -1 : 1);
      z = (1 - Math.abs(ox)) * (z < 0 ? -1 : 1);
    }
    var l = Math.sqrt(x * x + y * y + z * z) || 1;
    return [x / l, y / l, z / l];
  }
  function hexRgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  function structColor(base, sid) {
    var c = base;
    var h = (sid * 2654435761) % 997;
    var f = 0.88 + (h % 25) / 100;
    var warm = ((h >> 4) % 9 - 4) * 0.012;
    return [
      Math.min(1, Math.max(0, c[0] * f + warm)),
      Math.min(1, Math.max(0, c[1] * f)),
      Math.min(1, Math.max(0, c[2] * f - warm))
    ];
  }
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var sc = document.createElement('script');
      sc.src = src; sc.onload = resolve; sc.onerror = reject;
      document.head.appendChild(sc);
    });
  }

  /* ---------- data-file loading (2026-12-31 speed fix) ----------
     Geometry packs used to load as classic scripts in a fully
     serial chain (system after system, part after part), and every
     pack file overwrites the same window[GEO_VAR] key, so downloads
     could not overlap at all: 28 sequential downloads, each also
     waiting for the previous chunk's geometry build. The packs are
     plain text served with CORS, so fetch ALL of them in parallel,
     keep the texts, and evaluate each part in order immediately
     before its build (the shared-key hand-off stays race-free).
     Boot-set texts (lo tier, meta, defs) are kept in Cache Storage
     under a versioned cache name: the asset host sends max-age=0
     and the site service worker does not intercept cross-origin
     scripts, so without this every visit re-downloaded the full
     set over the network. Bump DATA_VERSION when pack data is
     regenerated; stale pack caches are pruned on boot. The hi tier
     is fetched in parallel too but not stored (it is ~90 MB and
     only pulled in on zoom). */
  /* 2027-01-02: geometry packs ship as binary B3D1 files (.bin.js —
     the .js suffix is deliberate: the asset host only applies
     gzip/brotli to compressible content types, and a bare .bin is
     served as uncompressed application/octet-stream) alongside the
     legacy JS packs. The loader fetches the binary first and only
     falls back to the JS pack when the binary is missing, so
     DATA_VERSION also keys the binary cache entries. */
  var DATA_VERSION = '20270102-1';
  var PACK_CACHE = 'body3d-packs-' + DATA_VERSION;
  var packTextMemo = {};
  function pruneOldPackCaches() {
    if (!('caches' in window)) return;
    caches.keys().then(function (keys) {
      keys.forEach(function (k) {
        if (k.indexOf('body3d-packs-') === 0 && k !== PACK_CACHE) {
          caches.delete(k).catch(function () {});
        }
      });
    }).catch(function () {});
  }
  function fetchPackText(url, cacheable) {
    if (packTextMemo[url]) return packTextMemo[url];
    var p;
    if (!window.fetch) {
      p = Promise.resolve(null);
    } else if (cacheable && 'caches' in window) {
      p = caches.open(PACK_CACHE).then(function (cache) {
        return cache.match(url).then(function (hit) {
          if (hit) return hit.text();
          return fetch(url).then(function (res) {
            if (!res.ok) return null;
            cache.put(url, res.clone()).catch(function () {});
            return res.text();
          });
        });
      }).catch(function () {
        return fetch(url).then(function (res) { return res.ok ? res.text() : null; })
          .catch(function () { return null; });
      });
    } else {
      p = fetch(url).then(function (res) { return res.ok ? res.text() : null; })
        .catch(function () { return null; });
    }
    packTextMemo[url] = p;
    return p;
  }
  function evalPackText(text) {
    var sc = document.createElement('script');
    sc.textContent = text;
    document.head.appendChild(sc);
    sc.remove();
  }
  /* Binary twin of fetchPackText (2027-01-02): same Cache Storage
     policy (boot set cached under the versioned cache name), but the
     payload stays an ArrayBuffer end to end — no JS parse of tens of
     MB of base64, no atob pass. Resolves null on any failure so the
     caller can fall back to the legacy JS pack. */
  var packBufMemo = {};
  function fetchPackBuffer(url, cacheable) {
    if (packBufMemo[url]) return packBufMemo[url];
    var p;
    if (!window.fetch) {
      p = Promise.resolve(null);
    } else if (cacheable && 'caches' in window) {
      p = caches.open(PACK_CACHE).then(function (cache) {
        return cache.match(url).then(function (hit) {
          if (hit) return hit.arrayBuffer();
          return fetch(url).then(function (res) {
            if (!res.ok) return null;
            cache.put(url, res.clone()).catch(function () {});
            return res.arrayBuffer();
          });
        });
      }).catch(function () {
        return fetch(url).then(function (res) { return res.ok ? res.arrayBuffer() : null; })
          .catch(function () { return null; });
      });
    } else {
      p = fetch(url).then(function (res) { return res.ok ? res.arrayBuffer() : null; })
        .catch(function () { return null; });
    }
    packBufMemo[url] = p;
    return p;
  }
  /* Load one ASSET data file (meta / defs / geometry pack): fetch
     path with the pack cache, classic script tag as the fallback. */
  function loadDataFile(url, cacheable) {
    return fetchPackText(url, cacheable).then(function (text) {
      if (text == null) return loadScript(url);
      evalPackText(text);
    }).catch(function () { return loadScript(url); });
  }
  function yieldMain() {
    return new Promise(function (r) { setTimeout(r, 0); });
  }
  function makeEnvTexture() {
    var c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#2c383e'); g.addColorStop(0.45, '#11181c');
    g.addColorStop(0.62, '#0a0e10'); g.addColorStop(1, '#04060a');
    x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
    try { x.filter = 'blur(14px)'; } catch (e) {}
    x.fillStyle = 'rgba(255,243,222,0.98)';
    x.fillRect(120, 40, 330, 150);
    x.fillStyle = 'rgba(255,243,222,0.35)';
    x.fillRect(96, 22, 380, 186);
    x.fillStyle = 'rgba(196,216,255,0.85)';
    x.fillRect(790, 60, 64, 260);
    x.fillStyle = 'rgba(196,216,255,0.30)';
    x.fillRect(778, 44, 88, 292);
    x.fillStyle = 'rgba(230,236,238,0.35)';
    x.fillRect(430, 300, 220, 60);
    x.fillStyle = 'rgba(120,100,84,0.25)';
    x.fillRect(0, 430, 1024, 82);
    try { x.filter = 'none'; } catch (e) {}
    var tex = new THREE.Texture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.needsUpdate = true;
    return tex;
  }

  var ASSET = 'https://christopher-studio-assets.pages.dev/medicine-guide/body3d-assets/';
  /* dataset switch: only the meta file/var and the pack prefix/var differ */
  var FEM = MODEL === 'female';
  var META_FILE = FEM ? 'body3d-fem-meta.js' : 'body3d-unified-meta.js';
  var META_VAR = FEM ? 'BODY3D_FEM_META' : 'BODY3D_UNI_META';
  var PACK_PREFIX = FEM ? 'body3d-fem-data-' : 'body3d-uni-data-';
  var GEO_VAR = FEM ? 'BODY3D_FEM_GEO' : 'BODY3D_UNI_GEO';
  var UID_PREFIX = FEM ? 'fem:' : 'ct:';
  /* P4 photoreal (2026-12-29), values from real references (see production-notes.md): bone is matte/porous (rough .84, almost no clearcoat), cartilage duller than wet organ, muscle satin, organs/vessels wettest. */
  var SYS_ROUGH = { skin: 0.46, bone: 0.84, muscle: 0.52, organ: 0.34, vessel: 0.32, nerve: 0.5, lymph: 0.42, joint: 0.62 };
  var SYS_CC = { skin: 0.22, bone: 0.03, muscle: 0.38, organ: 0.6, vessel: 0.55, nerve: 0.22, lymph: 0.4, joint: 0.08 };
  /* P4: per-system env reflection (dry bone reflects least) + warm fresnel translucency tint (subsurface bleed of real tissue under a key light). */
  var SYS_ENV = { skin: 0.55, bone: 0.32, muscle: 0.5, organ: 0.65, vessel: 0.6, nerve: 0.45, lymph: 0.5, joint: 0.35 };
  var SYS_SSS = { skin: [0.30, 0.08, 0.045], bone: [0.05, 0.04, 0.02], muscle: [0.32, 0.05, 0.055], organ: [0.28, 0.05, 0.05], vessel: [0.27, 0.045, 0.045], nerve: [0.11, 0.09, 0.03], lymph: [0.08, 0.13, 0.05], joint: [0.07, 0.06, 0.035] };

  function boot() {
    var app = document.getElementById('app');
    if (!window.THREE) {
      app.innerHTML = '<p class="b3-err">' + pick(UI.errLoad) + '</p>';
      return;
    }

    /* ---------- DOM ---------- */
    app.innerHTML =
      '<div class="b3-switch" role="navigation">' +
      '<a href="atlas.html">' + pick(UI.viewSlices) + '</a>' +
      '<a href="body3d.html' + (FEM ? '?model=female' : '') + '" class="on" aria-current="page">' + pick(UI.view3d) + '</a></div>' +
      '<div id="b3stage" class="b3-stage">' +
      '<div id="b3load" class="b3-load">' + pick(UI.loading) + '</div>' +
      '<div class="b3-tools">' +
      '<button type="button" id="b3dockbtn" class="b3-tool b3-fsonly">' + pick(UI.dockBtn) + '</button>' +
      '<button type="button" id="b3searchbtn" class="b3-tool b3-fsonly" aria-pressed="false">' + pick(UI.searchLbl) + '</button>' +
      '<button type="button" id="b3reset" class="b3-tool">' + pick(UI.reset) + '</button>' +
      '<button type="button" id="b3fs" class="b3-tool">' + pick(UI.fullscreen) + '</button>' +
      '<button type="button" id="b3fsclose" class="b3-tool b3-fsonly">' + pick(UI.close) + '</button>' +
      '</div>' +
      '<svg id="b3lsvg" class="b3-lsvg" aria-hidden="true"></svg>' +
      '<div id="b3lchips"></div>' +
      '<div id="b3hint" class="b3-hint">' + pick(UI.hint) + '</div>' +
      '</div>' +
      '<div id="b3dock">' +
      '<div class="b3-crumbs" id="b3crumbs" aria-label="breadcrumb"></div>' +
      '<div class="b3-sysrow"><span class="b3-syslbl" id="b3syslbl">' + pick(UI.systems) + '</span><span id="b3chips"></span>' +
      '<span class="b3-count" id="b3count"></span></div>' +
      '<div class="b3-ctlrow">' +
      '<label class="b3-ctl"><span>' + pick(UI.explode) + '</span>' +
      '<input type="range" id="b3explode" min="0" max="100" value="0"></label>' +
      '<span class="b3-modes" id="b3modes" role="group">' +
      '<button type="button" class="b3-mode on" data-m="all">' + pick(UI.modeAll) + '</button>' +
      '<button type="button" class="b3-mode" data-m="region">' + pick(UI.modeRegion) + '</button>' +
      '<button type="button" class="b3-mode" data-m="system">' + pick(UI.modeSystem) + '</button>' +
      '</span>' +
      '<button type="button" class="b3-chip b3-onlysys" id="b3onlysys" aria-pressed="false">' + pick(UI.onlySys) + '</button>' +
      '<button type="button" class="b3-chip" id="b3halfbtn" aria-pressed="false">' + pick(UI.half) + '</button>' +
      '<button type="button" class="b3-chip" id="b3partsbtn" aria-pressed="false">' + pick(UI.parts) + '</button>' +
      '<button type="button" class="b3-chip" id="b3labelbtn" aria-pressed="false">' + pick(UI.labels) + '</button>' +
      '<span class="b3-modes" id="b3levels" role="group" aria-label="' + pick(UI.level) + '">' +
      '<button type="button" class="b3-mode" data-lv="basic">' + pick(UI.levelBasic) + '</button>' +
      '<button type="button" class="b3-mode on" data-lv="std">' + pick(UI.levelStd) + '</button>' +
      '<button type="button" class="b3-mode" data-lv="adv">' + pick(UI.levelAdv) + '</button>' +
      '</span>' +
      '<label class="b3-ctl"><span id="b3opalbl">' + pick(UI.opacity) + '</span>' +
      '<input type="range" id="b3opa" min="5" max="100" value="100"></label>' +
      '</div>' +
      '<div id="b3parts" class="b3-parts" hidden></div>' +
      '<div id="b3half" class="b3-parts" hidden></div>' +
      '</div>' +
      '<div id="b3picked" class="b3-picked"></div>' +
      '<div id="b3searchwrap">' +
      '<div class="b3-selrow"><label class="b3-sellbl" for="b3q">' + pick(UI.searchLbl) + '</label>' +
      '<input id="b3q" class="b3-sel" type="search" placeholder="' + pick(UI.searchPh) + '" autocomplete="off"></div>' +
      '<div id="b3results" class="b3-results"></div>' +
      '</div>';
    var stageEl = document.getElementById('b3stage');
    var loadEl = document.getElementById('b3load');
    var dockEl = document.getElementById('b3dock');
    var chipsEl = document.getElementById('b3chips');
    var countEl = document.getElementById('b3count');
    var pickedEl = document.getElementById('b3picked');
    var searchWrap = document.getElementById('b3searchwrap');
    var qEl = document.getElementById('b3q');
    var resEl = document.getElementById('b3results');
    var explodeEl = document.getElementById('b3explode');
    var opaEl = document.getElementById('b3opa');
    var opaLbl = document.getElementById('b3opalbl');
    var onlySysEl = document.getElementById('b3onlysys');
    var crumbsEl = document.getElementById('b3crumbs');
    var partsEl = document.getElementById('b3parts');
    var partsBtn = document.getElementById('b3partsbtn');
    var labelBtn = document.getElementById('b3labelbtn');
    var levelsEl = document.getElementById('b3levels');
    var presetBtn = null; /* the anatomy-model toolbar button was removed
      (owner directive 2027-01-02); refreshPresetFlag() still tracks the
      half-view state for the flip control in the half panel. */
    var halfBtn = document.getElementById('b3halfbtn');
    var halfEl = document.getElementById('b3half');
    var lsvg = document.getElementById('b3lsvg');
    var lchips = document.getElementById('b3lchips');

    /* ---------- three setup ---------- */
    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    /* P4 photoreal (2026-12-29): ACES filmic tonemapping so tissue highlights roll off like atlas photography instead of clipping flat. */
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    stageEl.insertBefore(renderer.domElement, stageEl.firstChild);
    var canvas = renderer.domElement;
    canvas.className = 'b3-canvas';
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(38, 1, 2, 12000);
    var envTex = makeEnvTexture();
    scene.add(new THREE.HemisphereLight(0xdfeaf2, 0x1a1210, 0.55));
    var key = new THREE.DirectionalLight(0xfff1da, 0.95);
    key.position.set(-600, 900, 1100); scene.add(key);
    var rim = new THREE.DirectionalLight(0xa9c6ff, 0.5);
    rim.position.set(700, 300, -1000); scene.add(rim);
    var fill = new THREE.DirectionalLight(0xffffff, 0.22);
    fill.position.set(150, -600, 600); scene.add(fill);

    /* shared explode uniforms. EXPLODE_MAX scales the baked per-structure
       offsets (aOff/aOffB are full-strength at slider=1 in the pack data);
       2.0 doubles the maximum spread (owner request 2026-12-26). */
    var EXPLODE_MAX = 2.0;
    var U = {
      uExplode: { value: 0 },
      uMixA: { value: 1 },
      uMixB: { value: 1 }
    };
    /* Explode is driven by a spring (Layer Library motion/spring.js,
       window.LayerSpring.Spring — semi-implicit Euler, sub-stepped) so
       the slider's 0..1 target is followed with smooth, slightly
       under-damped motion instead of jumping instantly. If the library
       file failed to load, an identical local integrator is used. */
    function FallbackSpring(v0, k, c) {
      this.x = v0 || 0; this.v = 0; this.target = this.x;
      this.k = k; this.c = c; this.m = 1;
    }
    FallbackSpring.prototype.set = function (t) { this.target = t; };
    FallbackSpring.prototype.jump = function (v) { this.x = v; this.v = 0; this.target = v; };
    FallbackSpring.prototype.update = function (dt) {
      dt = Math.min(dt, 1 / 20);
      var steps = Math.max(1, Math.ceil(dt / 0.004)), h = dt / steps, i;
      for (i = 0; i < steps; i++) {
        var f = -this.k * (this.x - this.target) - this.c * this.v;
        this.v += (f / this.m) * h;
        this.x += this.v * h;
      }
      return this.x;
    };
    Object.defineProperty(FallbackSpring.prototype, 'settled', {
      get: function () { return Math.abs(this.x - this.target) < 0.0015 && Math.abs(this.v) < 0.0015; }
    });
    var explodeSpring = (window.LayerSpring && window.LayerSpring.Spring)
      ? new window.LayerSpring.Spring(0, { stiffness: 120, damping: 17, mass: 1 })
      : new FallbackSpring(0, 120, 17);
    var idMat = new THREE.ShaderMaterial({
      uniforms: { uExplode: U.uExplode, uMixA: U.uMixA, uMixB: U.uMixB },
      vertexShader: [
        'attribute float aSidPick;',
        'attribute vec3 aOff;',
        'attribute vec3 aOffB;',
        'uniform float uExplode;',
        'uniform float uMixA;',
        'uniform float uMixB;',
        'varying float vSid;',
        'void main() {',
        '  vSid = aSidPick;',
        '  vec3 p = position + (aOff * uMixA + aOffB * uMixB) * uExplode;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying float vSid;',
        'void main() {',
        '  if (vSid < -0.5) discard;',
        '  float id = vSid + 1.0;',
        '  float r = mod(id, 256.0);',
        '  float g = mod(floor(id / 256.0), 256.0);',
        '  float b = floor(id / 65536.0);',
        '  gl_FragColor = vec4(r / 255.0, g / 255.0, b / 255.0, 1.0);',
        '}'
      ].join('\n'),
      side: THREE.DoubleSide
    });
    var pickRT = null, pickBuf = new Uint8Array(4);

    /* ---------- state ---------- */
    var meta = null, sysById = {}, sysStructs = {};
    var meshes = {};        // sys -> { lo: [Mesh], hi: [Mesh]|null, cur, loadingHi }
    var sysVisible = {}, sysOpacity = {};
    var bySid = [];
    var selected = null, soloKey = null, ghost = false;
    /* initial view: every system ON, Real CT OFF (owner directive
       2026-12-30). Female model is all real CT, so CT stays ON there. */
    var ctOn = FEM;
    var explode = 0, explodeMode = 'all', onlySys = false;
    /* explode-viewer state: per-structure hide set, breadcrumb drill
       target system, leader-line labels, detail level (LOD policy),
       parts panel, and per-structure mean baked offsets (filled when
       each system's lo geometry is built — derived from the pack's own
       aOff/aOffB vertex attributes, never invented). */
    var hiddenSet = {}, drillSys = null, labelsOn = false, level = 'std';
    var structOff = {};
    var partsOpen = false, partsShown = 250, partsFilter = '';
    var labelSet = [];
    var framedExtent = 0;
    var bodyBB = null, home = null, cam = null;
    var defsLoaded = false, defsLoading = false;
    /* ---------- half view + anatomy-model preset (2026-12-31) ----------
       Per-system half display: sysHalf[sys] is 'all' | 'L' | 'R'. In a
       half mode only structures of that anatomical side are painted;
       midline structures always stay. Side classification
       (computeSides) combines the left/right marker in the structure id
       / English name with the mesh position against the body's
       mid-sagittal plane (centre of meta.body.bb on X; anatomical left
       is +X in both data sets — verified on the data itself: spleen /
       gallbladder and the named left/right averages in the unified set,
       the adrenal glands in the fem set).
       - A structure whose bbox reaches >= 10 units to BOTH sides of
         the plane is midline ('M') and is never half-hidden.
       - If the name and the centroid disagree, a peripheral structure
         (|centroid offset| >= 40) follows the mesh — the source packs
         contain a few name-swapped pairs (e.g. FJ1469 / FJ1469M, the
         flexor pollicis brevis pair) — while a central structure
         follows its name (e.g. right-ventricle parts whose centroids
         sit slightly left of the plane). */
    var sysHalf = {}, sideByUid = {}, midX = 0;
    var presetOn = false, presetOrganSide = 'R';
    var bootComplete = false; /* every lo system built (see start()) */
    function computeSides() {
      midX = (bodyBB[0][0] + bodyBB[1][0]) / 2;
      Object.keys(meta.structures).forEach(function (uid) {
        var e = meta.structures[uid];
        var key = (uid + ' ' + (e.en || (e.names && e.names.en) || '')).toLowerCase();
        var named = null;
        if (/\bleft\b/.test(key) || /_left\b/.test(key)) named = 'L';
        else if (/\bright\b/.test(key) || /_right\b/.test(key)) named = 'R';
        var overL = e.bb[1][0] - midX, overR = midX - e.bb[0][0];
        if (overL >= 10 && overR >= 10) { sideByUid[uid] = 'M'; return; }
        var geo = e.c[0] >= midX ? 'L' : 'R';
        if (named && named !== geo) {
          sideByUid[uid] = Math.abs(e.c[0] - midX) >= 40 ? geo : named;
        } else {
          sideByUid[uid] = named || geo;
        }
      });
    }
    function isHalfHidden(uid) {
      var h = sysHalf[meta.structures[uid].sys];
      if (!h || h === 'all') return false;
      var s = sideByUid[uid];
      return !!s && s !== 'M' && s !== h;
    }
    /* Anatomy-model preset (owner spec 2026-12-30): one side opened to
       the organs, the other side showing the muscle layer — the classic
       half-dissected figure. Default: organs on the anatomical RIGHT
       (the liver side: the largest internal organ reads best there),
       muscles on the anatomical LEFT; the flip button swaps the sides.
       Skin is switched off entirely (it would cover both layers);
       bone / vessel / nerve / lymph / joint stay whole — in real torso
       models the rib cage frames the organs rather than hiding them. */
    function presetConfig() {
      var cfg = {};
      meta.systems.forEach(function (s2) { cfg[s2.id] = { vis: true, half: 'all' }; });
      if (cfg.skin) cfg.skin.vis = false;
      if (cfg.muscle) cfg.muscle.half = presetOrganSide === 'R' ? 'L' : 'R';
      return cfg;
    }
    function presetMatches() {
      if (!meta) return false;
      var cfg = presetConfig();
      return Object.keys(cfg).every(function (id) {
        return sysVisible[id] === cfg[id].vis && (sysHalf[id] || 'all') === cfg[id].half;
      });
    }
    function refreshPresetFlag() {
      presetOn = presetMatches();
      if (presetBtn) presetBtn.setAttribute('aria-pressed', presetOn);
    }
    function applyPreset() {
      if (!meta) return;
      var cfg = presetConfig();
      Object.keys(cfg).forEach(function (id) {
        sysVisible[id] = cfg[id].vis;
        sysHalf[id] = cfg[id].half;
      });
      buildChips(); renderHalf(); refreshPresetFlag();
      paintAll();
    }
    function clearPreset() {
      if (!meta) return;
      meta.systems.forEach(function (s2) { sysVisible[s2.id] = true; sysHalf[s2.id] = 'all'; });
      buildChips(); renderHalf(); refreshPresetFlag();
      paintAll();
    }
    function flipPreset() {
      presetOrganSide = presetOrganSide === 'R' ? 'L' : 'R';
      if (presetOn) applyPreset();
      else renderHalf();
    }
    function setHalf(sysid, v) {
      if (!sysById[sysid] || ['all', 'L', 'R'].indexOf(v) < 0) return;
      sysHalf[sysid] = v;
      refreshPresetFlag();
      paintSystem(sysid);
      renderHalf();
      requestRender();
    }
    function renderHalf() {
      if (!meta || !halfEl) return;
      var h = '<div class="b3-partshead"><span class="b3-partstitle">' + pick(UI.half) + '</span>' +
        '<button type="button" class="b3-chip" id="b3flip">' + pick(UI.flip) + '</button>' +
        '<button type="button" class="b3-chip" id="b3halfreset">' + pick(UI.halfReset) + '</button></div>' +
        '<div style="font-size:.8rem;opacity:.75;margin-bottom:6px">' +
        escapeHtml(pick(UI.presetLine).replace('{side}', pick(presetOrganSide === 'R' ? UI.halfRight : UI.halfLeft))) + '<br>' +
        escapeHtml(pick(UI.halfHint)) + '</div>';
      meta.systems.forEach(function (s2) {
        var cur = sysHalf[s2.id] || 'all';
        h += '<div class="b3-prow"><span class="b3-dot" style="background:' + s2.color + '"></span>' +
          '<span class="b3-pname2">' + escapeHtml(pick(s2.names)) + '</span>' +
          '<span class="b3-modes" style="margin-left:auto" role="group">' +
          '<button type="button" class="b3-mode' + (cur === 'all' ? ' on' : '') + '" data-hsys="' + s2.id + '" data-hv="all">' + pick(UI.halfAll) + '</button>' +
          '<button type="button" class="b3-mode' + (cur === 'L' ? ' on' : '') + '" data-hsys="' + s2.id + '" data-hv="L">' + pick(UI.halfLeft) + '</button>' +
          '<button type="button" class="b3-mode' + (cur === 'R' ? ' on' : '') + '" data-hsys="' + s2.id + '" data-hv="R">' + pick(UI.halfRight) + '</button>' +
          '</span></div>';
      });
      halfEl.innerHTML = h;
      halfEl.querySelectorAll('[data-hsys]').forEach(function (b) {
        b.addEventListener('click', function () { setHalf(b.getAttribute('data-hsys'), b.getAttribute('data-hv')); });
      });
      var fb = document.getElementById('b3flip');
      if (fb) fb.addEventListener('click', flipPreset);
      var rb = document.getElementById('b3halfreset');
      if (rb) rb.addEventListener('click', function () {
        Object.keys(sysHalf).forEach(function (s2) { sysHalf[s2] = 'all'; });
        refreshPresetFlag(); renderHalf(); paintAll();
      });
    }


    function sysRough(s) { return SYS_ROUGH[s] || 0.45; }
    function sysCc(s) { return SYS_CC[s] || 0.4; }
    function baseColorOf(e) {
      if (e.src === 'totalseg' && e.color) return hexRgb(e.color);
      return hexRgb(sysById[e.sys].color);
    }
    function isSuppressed(uid) {
      var e = meta.structures[uid];
      return !!(e && e.sup && ctOn && uid !== selected && uid !== soloKey);
    }
    function isCtHidden(uid) {
      var e = meta.structures[uid];
      return !!(e && e.src === 'totalseg' && !ctOn);
    }

    /* ---------- geometry ---------- */
    function buildGeometry(sysid, packed) {
      var pb = b64ToBytes(packed.p);
      var pq = new Uint16Array(pb.buffer, pb.byteOffset, pb.byteLength / 2);
      var pos = new Float32Array(packed.nv * 3);
      var o = packed.o, s = packed.s;
      for (var i = 0; i < packed.nv; i++) {
        pos[i * 3] = o[0] + pq[i * 3] * s;
        pos[i * 3 + 1] = o[1] + pq[i * 3 + 1] * s;
        pos[i * 3 + 2] = o[2] + pq[i * 3 + 2] * s;
      }
      var nb = b64ToBytes(packed.n);
      var nrm = new Float32Array(packed.nv * 3);
      for (var j = 0; j < packed.nv; j++) {
        var d = octDecode(nb[j * 2] / 127 - 1, nb[j * 2 + 1] / 127 - 1);
        nrm[j * 3] = d[0]; nrm[j * 3 + 1] = d[1]; nrm[j * 3 + 2] = d[2];
      }
      var sb = b64ToBytes(packed.sid);
      var sidU = new Uint16Array(sb.buffer, sb.byteOffset, sb.byteLength / 2);
      var sidF = new Float32Array(packed.nv);
      for (var k = 0; k < packed.nv; k++) sidF[k] = sidU[k];
      function offArr(b64) {
        var ob = b64ToBytes(b64);
        var oi = new Int8Array(ob.buffer, ob.byteOffset, ob.byteLength);
        var out = new Float32Array(packed.nv * 3);
        for (var m = 0; m < packed.nv * 3; m++) out[m] = oi[m] * 4.0;
        return out;
      }
      var ib = b64ToBytes(packed.i);
      var idx = packed.i32
        ? new Uint32Array(ib.buffer, ib.byteOffset, ib.byteLength / 4)
        : new Uint16Array(ib.buffer, ib.byteOffset, ib.byteLength / 2);
      var col = new Float32Array(packed.nv * 4);
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
      g.setAttribute('color', new THREE.BufferAttribute(col, 4));
      g.setAttribute('aSid', new THREE.BufferAttribute(sidF, 1));
      g.setAttribute('aSidPick', new THREE.BufferAttribute(new Float32Array(sidF), 1));
      g.setAttribute('aOff', new THREE.BufferAttribute(offArr(packed.off), 3));
      g.setAttribute('aOffB', new THREE.BufferAttribute(offArr(packed.offB), 3));
      g.setIndex(new THREE.BufferAttribute(idx, 1));
      g.userData.baseColors = new Float32Array(packed.nv * 4);
      g.userData.sidBase = sidF;
      return g;
    }
    /* Binary pack build (2027-01-02): B3D1 container — 48-byte
       header (magic, version, flags bit0 = index is uint32, nv, ni,
       float64 origin[3], float64 scale; float64 because the legacy
       build computes o + q*s in double precision) followed by the
       exact byte payloads the JS packs carry base64-encoded
       (positions uint16 x3, octahedral normals uint8 x2, sid uint16,
       offsets int8 x3 + x3, index uint16/uint32). The produced
       attributes are element-for-element identical to buildGeometry
       (verified offline over all 124 packs); what disappears is the
       cost around them: ~38 MB of JS source parse, the atob pass and
       the per-vertex array allocation in octDecode. */
    function buildGeometryBin(buf) {
      var dv = new DataView(buf);
      if (dv.getUint8(0) !== 0x42 || dv.getUint8(1) !== 0x33 ||
          dv.getUint8(2) !== 0x44 || dv.getUint8(3) !== 0x31) return null;
      var flags = dv.getUint16(6, true);
      var nv = dv.getUint32(8, true);
      var ni = dv.getUint32(12, true);
      var o = [dv.getFloat64(16, true), dv.getFloat64(24, true), dv.getFloat64(32, true)];
      var s = dv.getFloat64(40, true);
      var offP = 48, offN = offP + nv * 6, offSid = offN + nv * 2,
        offOff = offSid + nv * 2, offOffB = offOff + nv * 3,
        offI = (offOffB + nv * 3 + 3) & ~3;
      var pq = new Uint16Array(buf, offP, nv * 3);
      var pos = new Float32Array(nv * 3);
      for (var i = 0; i < nv; i++) {
        pos[i * 3] = o[0] + pq[i * 3] * s;
        pos[i * 3 + 1] = o[1] + pq[i * 3 + 1] * s;
        pos[i * 3 + 2] = o[2] + pq[i * 3 + 2] * s;
      }
      var nb = new Uint8Array(buf, offN, nv * 2);
      var nrm = new Float32Array(nv * 3);
      for (var j = 0; j < nv; j++) {
        var x = nb[j * 2] / 127 - 1, z = nb[j * 2 + 1] / 127 - 1;
        var y = 1 - Math.abs(x) - Math.abs(z);
        if (y < 0) {
          var ox = x;
          x = (1 - Math.abs(z)) * (ox < 0 ? -1 : 1);
          z = (1 - Math.abs(ox)) * (z < 0 ? -1 : 1);
        }
        var l = Math.sqrt(x * x + y * y + z * z) || 1;
        nrm[j * 3] = x / l; nrm[j * 3 + 1] = y / l; nrm[j * 3 + 2] = z / l;
      }
      var sidU = new Uint16Array(buf, offSid, nv);
      var sidF = new Float32Array(nv);
      for (var k = 0; k < nv; k++) sidF[k] = sidU[k];
      var oiA = new Int8Array(buf, offOff, nv * 3);
      var offA = new Float32Array(nv * 3);
      for (var m = 0; m < nv * 3; m++) offA[m] = oiA[m] * 4.0;
      var oiB = new Int8Array(buf, offOffB, nv * 3);
      var offB = new Float32Array(nv * 3);
      for (var n2 = 0; n2 < nv * 3; n2++) offB[n2] = oiB[n2] * 4.0;
      var idx = (flags & 1)
        ? new Uint32Array(buf, offI, ni)
        : new Uint16Array(buf, offI, ni);
      var col = new Float32Array(nv * 4);
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
      g.setAttribute('color', new THREE.BufferAttribute(col, 4));
      g.setAttribute('aSid', new THREE.BufferAttribute(sidF, 1));
      g.setAttribute('aSidPick', new THREE.BufferAttribute(new Float32Array(sidF), 1));
      g.setAttribute('aOff', new THREE.BufferAttribute(offA, 3));
      g.setAttribute('aOffB', new THREE.BufferAttribute(offB, 3));
      g.setIndex(new THREE.BufferAttribute(idx, 1));
      g.userData.baseColors = new Float32Array(nv * 4);
      g.userData.sidBase = sidF;
      return g;
    }
    function addChunkMeshBin(sysid, lod, chunkIdx, buf) {
      var geo = buildGeometryBin(buf);
      if (!geo) return false;
      paintBaseColors(sysid, lod, chunkIdx, geo);
      computeOffs(sysid, lod, chunkIdx, geo);
      var mesh = new THREE.Mesh(geo, materialFor(sysid));
      mesh.userData.sys = sysid;
      if (sysid === 'skin') mesh.renderOrder = 10;
      scene.add(mesh);
      mesh.visible = (lod === meshes[sysid].cur) && !!sysVisible[sysid];
      meshes[sysid][lod].push(mesh);
      paintSystem(sysid);
      return true;
    }
    function paintBaseColors(sysid, lod, chunkIdx, geo) {
      var base = geo.userData.baseColors;
      (sysStructs[sysid] || []).forEach(function (uid) {
        var e = meta.structures[uid];
        var r = e.r && e.r[lod];
        if (!r || r[0] !== chunkIdx) return;
        var c = structColor(baseColorOf(e), e.sid);
        for (var v = r[1]; v < r[1] + r[2]; v++) {
          base[v * 4] = c[0]; base[v * 4 + 1] = c[1]; base[v * 4 + 2] = c[2]; base[v * 4 + 3] = 1;
        }
      });
    }
    function materialFor(sysid) {
      var mat = new THREE.MeshPhysicalMaterial({
        vertexColors: true, roughness: sysRough(sysid), metalness: 0.0,
        clearcoat: sysCc(sysid), clearcoatRoughness: 0.38,
        envMap: envTex, envMapIntensity: (SYS_ENV[sysid] || 0.55),
        side: sysid === 'skin' ? THREE.DoubleSide : THREE.FrontSide
      });
      mat.userData.uGate = { value: 1 };
      var sss = SYS_SSS[sysid] || [0.1, 0.05, 0.03];
      mat.userData.uSss = { value: new THREE.Vector3(sss[0], sss[1], sss[2]) };
      mat.onBeforeCompile = function (sh) {
        sh.uniforms.uExplode = U.uExplode;
        sh.uniforms.uMixA = U.uMixA;
        sh.uniforms.uMixB = U.uMixB;
        sh.uniforms.uGate = mat.userData.uGate;
        sh.uniforms.uSss = mat.userData.uSss;
        sh.fragmentShader = 'uniform vec3 uSss;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\n totalEmissiveRadiance += uSss * pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0) * 0.55;');
        // Hidden structures are painted with vertex alpha 0 (paintSystem),
        // but in the default state (opacity 1, no solo/ghost, CT on) the
        // material is opaque (transparent=false), so the GPU ignored the
        // alpha and "hidden" atlas structures rendered anyway -- the
        // doubled-bones defect. Discard alpha-0 fragments explicitly so
        // hiding works in every material state. Legitimate fades never go
        // below 0.05 (opacity slider min 5%, ghost 0.35), so the 0.01
        // threshold only ever catches intentionally hidden structures.
        // (Ported 2026-12-30 from the live body3d.js fix; see
        // body3d-double-bone-2026-12-30/REPORT.md, defect 1.)
        sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>',
          '#include <color_fragment>\n if (diffuseColor.a < 0.01) discard;');
        sh.vertexShader = 'attribute vec3 aOff;\nattribute vec3 aOffB;\nuniform float uExplode;\nuniform float uMixA;\nuniform float uMixB;\nuniform float uGate;\n' +
          sh.vertexShader.replace('#include <begin_vertex>',
            '#include <begin_vertex>\ntransformed += (aOff * uMixA + aOffB * uMixB) * (uExplode * uGate);');
        mat.userData.shader = sh;
      };
      return mat;
    }
    /* Mean baked explode offset per structure, averaged over the
       structure's own vertices in the lo geometry (e.r gives the vertex
       range). Used only to place leader-line label anchors at the
       structure's displaced centroid — the mesh displacement itself
       stays in the shader, untouched. */
    function computeOffs(sysid, lod, chunkIdx, geo) {
      if (lod !== 'lo') return;
      var offA = geo.getAttribute('aOff').array;
      var offB = geo.getAttribute('aOffB').array;
      (sysStructs[sysid] || []).forEach(function (uid) {
        if (structOff[uid]) return;
        var e = meta.structures[uid];
        var r = e.r && e.r[lod];
        if (!r || r[0] !== chunkIdx || !r[2]) return;
        var sx = 0, sy = 0, sz = 0, tx = 0, ty = 0, tz = 0, v;
        for (v = r[1]; v < r[1] + r[2]; v++) {
          sx += offA[v * 3]; sy += offA[v * 3 + 1]; sz += offA[v * 3 + 2];
          tx += offB[v * 3]; ty += offB[v * 3 + 1]; tz += offB[v * 3 + 2];
        }
        structOff[uid] = {
          a: [sx / r[2], sy / r[2], sz / r[2]],
          b: [tx / r[2], ty / r[2], tz / r[2]]
        };
      });
    }
    function addChunkMesh(sysid, lod, chunkIdx, packed) {
      var geo = buildGeometry(sysid, packed);
      paintBaseColors(sysid, lod, chunkIdx, geo);
      computeOffs(sysid, lod, chunkIdx, geo);
      var mesh = new THREE.Mesh(geo, materialFor(sysid));
      mesh.userData.sys = sysid;
      if (sysid === 'skin') mesh.renderOrder = 10;
      scene.add(mesh);
      /* a chunk streaming in for the non-current LOD (or an OFF system)
         starts invisible; swapLod / the chip handler own its visibility
         once it becomes current (owner directive 2026-12-30: an OFF
         system must neither show nor be pickable while hi data loads). */
      mesh.visible = (lod === meshes[sysid].cur) && !!sysVisible[sysid];
      meshes[sysid][lod].push(mesh);
      paintSystem(sysid);
      return mesh;
    }
    function loadLod(sysid, lod, done) {
      var nparts = (meta.parts[sysid] && meta.parts[sysid][lod]) || 0;
      if (!nparts) { if (done) done(false); return; }
      var cacheable = lod === 'lo';
      var binUrls = [], jsUrls = [];
      for (var pi = 0; pi < nparts; pi++) {
        binUrls.push(ASSET + PACK_PREFIX + sysid + '-' + lod + '-p' + pi + '.bin.js');
        jsUrls.push(ASSET + PACK_PREFIX + sysid + '-' + lod + '-p' + pi + '.js');
      }
      /* start every binary download now (parallel); the builds below
         stay in part order. The legacy JS pack is only touched when
         a binary is missing or malformed (fallback, 2027-01-02). */
      binUrls.forEach(function (u) { fetchPackBuffer(u, cacheable); });
      var chain = Promise.resolve();
      var ok = true;
      binUrls.forEach(function (u, p) {
        chain = chain.then(function () {
          return fetchPackBuffer(u, cacheable).then(function (buf) {
            if (buf && addChunkMeshBin(sysid, lod, p, buf)) return;
            return loadDataFile(jsUrls[p], cacheable).then(function () {
              var data = window[GEO_VAR] && window[GEO_VAR][sysid + '|' + lod];
              if (data) addChunkMesh(sysid, lod, p, data);
              else ok = false;
            });
          }).then(yieldMain); /* let the page paint between chunks */
        });
      });
      chain.then(function () { if (done) done(ok); })
        .catch(function () { if (done) done(false); });
    }

    /* ---------- painting (colour + pick ids) ---------- */
    function paintSystem(sysid) {
      var st = meshes[sysid];
      if (!st || !st[st.cur] || !st[st.cur].length) return;
      var lod = st.cur;
      var anyAlpha = sysOpacity[sysid] < 1 || !!soloKey || ghost || !ctOn;
      st[lod].forEach(function (mesh) {
        var geo = mesh.geometry;
        var col = geo.getAttribute('color');
        var pk = geo.getAttribute('aSidPick');
        col.array.set(geo.userData.baseColors);
        pk.array.set(geo.userData.sidBase);
        mesh.material.transparent = anyAlpha;
        mesh.material.depthWrite = !anyAlpha;
        mesh.material.needsUpdate = true;
      });
      (sysStructs[sysid] || []).forEach(function (uid) {
        var e = meta.structures[uid];
        var r = e.r && e.r[lod];
        if (!r) return;
        var mesh = st[lod][r[0]];
        if (!mesh) return;
        var col = mesh.geometry.getAttribute('color');
        var pk = mesh.geometry.getAttribute('aSidPick');
        var a0 = sysOpacity[sysid];
        var hide = false, fade = false;
        if (isCtHidden(uid) || isSuppressed(uid) || hiddenSet[uid] || isHalfHidden(uid)) hide = true;
        else if (soloKey && uid !== soloKey) hide = true;
        else if (ghost && selected && uid !== selected) fade = true;
        var v;
        if (hide) {
          for (v = r[1]; v < r[1] + r[2]; v++) {
            col.array[v * 4 + 3] = 0;
            pk.array[v] = -1;
          }
        } else if (fade) {
          var bc = structColor(baseColorOf(e), e.sid);
          for (v = r[1]; v < r[1] + r[2]; v++) {
            col.array[v * 4] = bc[0] * 0.16;
            col.array[v * 4 + 1] = bc[1] * 0.16;
            col.array[v * 4 + 2] = bc[2] * 0.16;
            col.array[v * 4 + 3] = Math.min(a0, 0.35);
          }
        } else if (uid === selected) {
          var hc = structColor(baseColorOf(e), e.sid);
          for (v = r[1]; v < r[1] + r[2]; v++) {
            col.array[v * 4] = Math.min(1, hc[0] * 0.45 + 1.0 * 0.55 + 0.25);
            col.array[v * 4 + 1] = Math.min(1, hc[1] * 0.45 + 0.82 * 0.55 + 0.18);
            col.array[v * 4 + 2] = Math.min(1, hc[2] * 0.45 + 0.25 * 0.55 + 0.05);
            col.array[v * 4 + 3] = 1;
          }
        } else if (a0 < 1) {
          for (v = r[1]; v < r[1] + r[2]; v++) col.array[v * 4 + 3] = a0;
        }
        col.needsUpdate = true;
        pk.needsUpdate = true;
      });
      st[lod].forEach(function (mesh) { mesh.visible = sysVisible[sysid]; });
      updateGate(sysid);
    }
    function paintAll() {
      Object.keys(meshes).forEach(paintSystem);
      requestRender();
    }
    function updateGate(sysid) {
      var st = meshes[sysid];
      if (!st) return;
      var gate = 1;
      if (onlySys) {
        var selSys = selected && meta.structures[selected] ? meta.structures[selected].sys : null;
        gate = (!selSys || selSys === sysid) ? 1 : 0;
      }
      [st.lo, st.hi].forEach(function (list) {
        if (!list) return;
        list.forEach(function (m) { m.material.userData.uGate.value = gate; });
      });
    }
    function applyExplodeMix() {
      if (explodeMode === 'all') { U.uMixA.value = 1; U.uMixB.value = 1; }
      else if (explodeMode === 'region') { U.uMixA.value = 0.3; U.uMixB.value = 1; }
      else { U.uMixA.value = 1; U.uMixB.value = 0.25; }
      Object.keys(meshes).forEach(updateGate);
      if (labelsOn) updateLabelPos();
    }

    /* ---------- LOD ---------- */
    var lodTimer = 0;
    function maybeLod() {
      if (!cam || !meta) return;
      var now = performance.now();
      if (now - lodTimer < 350) return;
      lodTimer = now;
      /* detail level policy: basic pins the light (lo) tier, standard
         keeps the original auto thresholds, detailed pulls the hi tier
         in much earlier. */
      var wantHi = level === 'basic' ? false : cam.radius < (level === 'adv' ? 1500 : 780);
      var wantLo = level === 'basic' ? true : cam.radius > 1080;
      Object.keys(meshes).forEach(function (sysid) {
        var st = meshes[sysid];
        if (!sysVisible[sysid] && sysid !== 'skin') return;
        if (wantHi && st.cur === 'lo' && !st.loadingHi) {
          if (st.hi) { swapLod(sysid, 'hi'); return; }
          st.loadingHi = true;
          st.hi = [];
          loadLod(sysid, 'hi', function (ok) {
            st.loadingHi = false;
            if (ok && st.hi && st.hi.length) {
              st.hi.forEach(function (m) { m.visible = false; });
              if (cam.radius < 900) swapLod(sysid, 'hi');
            } else {
              st.hi = null;
            }
          });
        } else if (wantLo && st.cur === 'hi') {
          swapLod(sysid, 'lo');
        }
      });
    }
    function swapLod(sysid, lod) {
      var st = meshes[sysid];
      if (!st || st.cur === lod || !st[lod]) return;
      var old = st.cur;
      st[old].forEach(function (m) { scene.remove(m); });
      if (old === 'hi') {
        st.hi.forEach(function (m) { m.geometry.dispose(); m.material.dispose(); });
        st.hi = null;
      }
      st.cur = lod;
      st[lod].forEach(function (m) {
        if (!m.parent) scene.add(m);
        m.visible = sysVisible[sysid];
      });
      paintSystem(sysid);
      requestRender();
    }

    /* ---------- camera ---------- */
    var camAnim = null;
    function minRadius() {
      if (framedExtent > 0) return Math.max(46, Math.min(430, framedExtent * 0.55));
      return 430;
    }
    function clampRadius(r) {
      /* max zoom-out raised 4200 -> 5200 (2026-12-26) so the fully
         exploded body (EXPLODE_MAX 2.0) still fits in frame. */
      return Math.max(minRadius(), Math.min(5200, r));
    }
    /* Home framing (2027-01-02): the radius is DERIVED from the body
       bounding box, the camera fov and the current stage aspect so
       the whole model fits inside the frame, centred, as large as
       the frame allows — in the embed and in fullscreen alike. The
       old fixed multiple (height x 1.72) left the model small with
       large empty margins, and in a stage whose size settled late
       (the guide embeds this page in a lazily-shown iframe) it could
       sit off-centre and cropped. The depth term keeps the front
       surface inside the frustum, not just the centre plane. */
    function fitHomeRadius() {
      if (!bodyBB || !camera) return 2900;
      var w = bodyBB[1][0] - bodyBB[0][0];
      var h = bodyBB[1][1] - bodyBB[0][1];
      var d = bodyBB[1][2] - bodyBB[0][2];
      var tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      var aspect = camera.aspect || 1;
      var rH = (h / 2) / tanH + d / 2;
      var rW = (w / 2) / (tanH * aspect) + d / 2;
      return clampRadius(Math.max(rH, rW) * 1.05);
    }
    function camAtHome() {
      if (!home || !cam) return false;
      return Math.abs(cam.radius - home.radius) < 0.5 &&
        Math.abs(cam.theta - home.theta) < 0.001 &&
        Math.abs(cam.phi - home.phi) < 0.001 &&
        cam.target.distanceTo(home.target) < 0.5;
    }
    function applyCam() {
      if (!cam) return;
      cam.radius = clampRadius(cam.radius);
      var sp = Math.sin(cam.phi), x = cam.radius * sp * Math.sin(cam.theta);
      var y = cam.radius * Math.cos(cam.phi), z = cam.radius * sp * Math.cos(cam.theta);
      camera.position.set(cam.target.x + x, cam.target.y + y, cam.target.z + z);
      camera.lookAt(cam.target);
      var near = Math.max(2, Math.min(80, cam.radius * 0.03));
      if (Math.abs(near - camera.near) > 2) {
        camera.near = near;
        camera.updateProjectionMatrix();
      }
    }
    function resize() {
      var w = stageEl.clientWidth, h = stageEl.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      /* while the camera still sits at the home pose, re-derive the
         home radius for the new aspect — this is what fixes the
         embed case, where the stage only gets its real size when the
         guide tab is shown, and the fullscreen enter/exit resize. */
      if (home && camAtHome()) {
        home.radius = fitHomeRadius();
        cam.radius = home.radius;
      }
      requestRender();
    }
    function animateCam(target, radius, theta, phi) {
      lastInteract = performance.now();
      camAnim = {
        t0: performance.now(), dur: 620,
        from: { target: cam.target.clone(), radius: cam.radius, theta: cam.theta, phi: cam.phi },
        to: { target: target, radius: clampRadius(radius), theta: theta, phi: phi }
      };
      startLoop();
    }
    function frameStructure(uid) {
      var e = meta.structures[uid];
      var c = e.c, bb = e.bb;
      var extent = Math.max(bb[1][0] - bb[0][0], bb[1][1] - bb[0][1], bb[1][2] - bb[0][2], 12);
      framedExtent = extent;
      animateCam(new THREE.Vector3(c[0], c[1], c[2]),
        Math.max(extent * 2.6, 60), cam.theta, cam.phi);
    }

    /* ---------- selection & panel ---------- */
    var PANEL = window.BODY3D_PANEL || { deep: {}, ct: {}, atlas: {}, slice: {} };
    var panelOpen = false;
    function conceptOf(uid) {
      if (!uid) return null;
      if (uid.indexOf('ct:') === 0) return PANEL.ct[uid.slice(3)] || null;
      return PANEL.atlas[uid] || null;
    }
    function counterpartOf(uid) {
      var ck = conceptOf(uid);
      if (!ck) return null;
      if (uid.indexOf('ct:') === 0) {
        var found = null;
        Object.keys(PANEL.atlas).forEach(function (f) {
          if (!found && PANEL.atlas[f] === ck && meta.structures[f]) found = f;
        });
        return found;
      }
      var ctid = null;
      Object.keys(PANEL.ct).forEach(function (id) {
        if (!ctid && PANEL.ct[id] === ck) ctid = id;
      });
      return ctid && meta.structures['ct:' + ctid] ? 'ct:' + ctid : null;
    }
    function select(uid, frame) {
      selected = uid;
      panelOpen = false;
      if (!uid) { soloKey = null; ghost = false; framedExtent = 0; }
      if (uid && frame) ghost = true;
      if (uid) {
        var e = meta.structures[uid];
        if (e && !sysVisible[e.sys]) {
          sysVisible[e.sys] = true;
          buildChips();
        }
        if (e && e.src === 'totalseg' && !ctOn) {
          ctOn = true;
          buildChips();
        }
      }
      paintAll();
      renderPicked();
      renderCrumbs();
      renderParts();
      refreshLabels();
      if (uid && frame) frameStructure(uid);
      if (uid) lodTimer = 0;
    }
    function fmtCm(v) { return String(Math.round(v * 10) / 10); }
    function sizeStr(bb) {
      if (!bb) return '';
      return fmtCm((bb[1][0] - bb[0][0]) / 10) + ' × ' + fmtCm((bb[1][1] - bb[0][1]) / 10) +
        ' × ' + fmtCm((bb[1][2] - bb[0][2]) / 10) + ' cm';
    }
    function aroundStructs(uid) {
      var e = meta.structures[uid];
      var out = [];
      var ck = conceptOf(uid);
      if (ck) {
        Object.keys(PANEL.atlas).forEach(function (f) {
          if (f !== uid && PANEL.atlas[f] === ck && meta.structures[f] && out.indexOf(f) < 0) out.push(f);
        });
        Object.keys(PANEL.ct).forEach(function (id) {
          var u2 = 'ct:' + id;
          if (u2 !== uid && PANEL.ct[id] === ck && meta.structures[u2] && out.indexOf(u2) < 0) out.push(u2);
        });
      }
      if (e.parentFma) {
        Object.keys(meta.structures).forEach(function (f) {
          var s2 = meta.structures[f];
          if (f !== uid && s2.parentFma === e.parentFma && out.indexOf(f) < 0) out.push(f);
        });
        Object.keys(meta.structures).forEach(function (f) {
          if (meta.structures[f].fma === e.parentFma && out.indexOf(f) < 0) out.unshift(f);
        });
      }
      if (out.length < 4 && e.c) {
        var scored = [];
        Object.keys(meta.structures).forEach(function (f) {
          if (f === uid || out.indexOf(f) >= 0) return;
          var s2 = meta.structures[f];
          if (!s2.c) return;
          var dx = s2.c[0] - e.c[0], dy = s2.c[1] - e.c[1], dz = s2.c[2] - e.c[2];
          var d = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (d < 160) scored.push([d, f]);
        });
        scored.sort(function (a, b) { return a[0] - b[0]; });
        scored.slice(0, 6 - out.length).forEach(function (x) { out.push(x[1]); });
      }
      return out.slice(0, 6);
    }
    function ensureDefs(cb) {
      /* female model now includes Z-Anatomy structures (legs) — defs apply */
      if (window.BODY3D_UNI_DEFS) { defsLoaded = true; if (cb) cb(); return; }
      if (defsLoading) { if (cb) cb(); return; }
      defsLoading = true;
      loadDataFile(ASSET + 'body3d-unified-defs.js', true).then(function () {
        defsLoaded = true; defsLoading = false; if (cb) cb();
      }).catch(function () { defsLoading = false; if (cb) cb(); });
    }
    function renderPicked() {
      /* In fullscreen the info panel is an overlay: it must stay out of
         the way (and off the model's touch surface) until a structure is
         actually picked (owner report 2027-01-02). */
      pickedEl.classList.toggle('has-sel', !!(selected && meta && meta.structures[selected]));
      if (!selected || !meta.structures[selected]) {
        pickedEl.innerHTML = '<p class="b3-prompt">' + pick(FEM ? UI_FEM.pickPrompt : UI.pickPrompt) + '</p>';
        return;
      }
      var uid = selected;
      var e = meta.structures[uid];
      var sys = sysById[e.sys];
      var sub = structSubName(e);
      var ck = conceptOf(uid);
      var deep = ck ? PANEL.deep[ck] : null;
      var desc = '';
      if (e.parent) desc = pick(UI.partOf).replace('{p}', parentName(e));
      else desc = pick(UI.descSys).replace('{s}', pick(sys.names));
      var one = deep ? pick(deep.one) : desc;
      var srcName = FEM ? (UI.srcNames[e.src] || UI_FEM.srcName) : (UI.srcNames[e.src] || e.src || '');
      var stats = '';
      var sz = sizeStr(e.bb);
      if (sz) stats += '<span><b>' + pick(UI.lblSize) + '</b> ' + sz + '</span>';
      if (deep && deep.weight) stats += '<span><b>' + pick(UI.lblWeight) + '</b> ' + deep.weight + '</span>';
      var place = parentName(e) || pick(sys.names);
      if (place) stats += '<span><b>' + pick(UI.lblPlace) + '</b> ' + escapeHtml(place) + '</span>';
      if (e.src === 'totalseg' && e.layers && e.layers.length) {
        stats += '<span><b>' + pick(UI.secSlice) + '</b> ' +
          pick(UI.placeLayers).replace('{a}', Math.min.apply(null, e.layers) + 1)
            .replace('{b}', Math.max.apply(null, e.layers) + 1) + '</span>';
      }
      var counter = counterpartOf(uid);
      var sl = ck ? PANEL.slice[ck] : null;
      var around = aroundStructs(uid);
      var zaDef = (e.src === 'zanatomy' && window.BODY3D_UNI_DEFS && window.BODY3D_UNI_DEFS[uid]) || '';
      var deepHtml = '';
      if (deep) {
        deepHtml =
          '<div class="b3-psec">' + pick(UI.secMech) + '</div><p>' + pick(deep.mech) + '</p>' +
          (sl ? '<div class="b3-psec">' + pick(UI.secSlice) + '</div><p>' + pick(UI.sliceLineAtlas)
            .replace('{d1}', sl.depthMin.toFixed(1)).replace('{d2}', sl.depthMax.toFixed(1))
            .replace('{a}', sl.layerMin).replace('{b}', sl.layerMax) + '</p>' : '') +
          (around.length ? '<div class="b3-psec">' + pick(UI.secAround) + '</div><div class="b3-pchips">' +
            around.map(function (f) {
              return '<button type="button" class="b3-pchip" data-k="' + escapeHtml(f) + '">' + escapeHtml(structName(meta.structures[f])) + '</button>';
            }).join('') + '</div>' : '') +
          '<div class="b3-psec">' + pick(UI.secView) + '</div><p>' + pick(deep.view) + '</p>' +
          ((deep.cond && deep.cond.length) ? '<div class="b3-psec">' + pick(UI.secCond) + '</div><div class="b3-pcond">' +
            deep.cond.map(function (cd) {
              return '<a href="index.html?region=' + deep.region + '">' + pick(cd) + '</a>';
            }).join('') + '</div>' : '');
      } else if (around.length) {
        deepHtml = '<div class="b3-psec">' + pick(UI.secAround) + '</div><div class="b3-pchips">' +
          around.map(function (f) {
            return '<button type="button" class="b3-pchip" data-k="' + escapeHtml(f) + '">' + escapeHtml(structName(meta.structures[f])) + '</button>';
          }).join('') + '</div>';
      }
      if (zaDef) {
        deepHtml += '<div class="b3-psec">' + pick(UI.secDef) + '</div><p>' + escapeHtml(zaDef) + '</p>';
      }
      pickedEl.innerHTML =
        '<button type="button" class="b3-pclose" id="b3clear">' + pick(UI.close) + '</button>' +
        '<div class="b3-pname">' + escapeHtml(structName(e)) + '</div>' +
        (sub ? '<div class="b3-psub">' + escapeHtml(sub) + '</div>' : '') +
        (deep ? '<div class="b3-platin">' + escapeHtml(deep.latin) + '</div>' : '') +
        '<div class="b3-psys"><span class="b3-dot" style="background:' + sys.color + '"></span>' +
        escapeHtml(pick(sys.names)) + (e.fma ? ' ・ ' + escapeHtml(e.fma) : '') + ' ・ ' + escapeHtml(uid) + '</div>' +
        '<p class="b3-pone">' + escapeHtml(one) + '</p>' +
        (stats ? '<div class="b3-pstats">' + stats + '</div>' : '') +
        '<p class="b3-psrc">' + pick(UI.srcPre) + escapeHtml(srcName) + '</p>' +
        '<div class="b3-pbtns">' +
        '<button type="button" class="b3-btn" id="b3solo">' + pick(UI.solo) + '</button>' +
        '<button type="button" class="b3-btn" id="b3ghost">' + pick(UI.ghost) + '</button>' +
        '<button type="button" class="b3-btn" id="b3hide">' + pick(UI.hide) + '</button>' +
        '<button type="button" class="b3-btn" id="b3clear2">' + pick(UI.clearSel) + '</button>' +
        (counter ? '<button type="button" class="b3-btn" id="b3counter">' + pick(UI.viewCounter) + '</button>' : '') +
        (sl ? '<a class="b3-btn" href="atlas.html?depth=' + ((sl.depthMin + sl.depthMax) / 2).toFixed(1) + '">' + pick(UI.viewSlicesBtn) + '</a>' : '') +
        '</div>' +
        (deepHtml ? '<div class="b3-pbtns" style="margin-top:8px"><button type="button" class="b3-btn" id="b3more">' +
          (panelOpen ? pick(UI.less) : pick(UI.more)) + '</button></div>' +
          '<div class="b3-pdeep" id="b3deep"' + (panelOpen ? '' : ' hidden') + '>' + deepHtml + '</div>' : '');
      document.getElementById('b3clear').addEventListener('click', function () { select(null, false); });
      document.getElementById('b3clear2').addEventListener('click', function () { select(null, false); });
      document.getElementById('b3solo').addEventListener('click', function () {
        soloKey = soloKey ? null : selected; paintAll();
      });
      document.getElementById('b3ghost').addEventListener('click', function () {
        ghost = !ghost; paintAll();
      });
      document.getElementById('b3hide').addEventListener('click', function () {
        hideStruct(selected);
      });
      if (counter) {
        document.getElementById('b3counter').addEventListener('click', function () {
          select(counter, true);
        });
      }
      if (deepHtml) {
        document.getElementById('b3more').addEventListener('click', function () {
          panelOpen = !panelOpen; renderPicked();
        });
        pickedEl.querySelectorAll('.b3-pchip').forEach(function (b) {
          b.addEventListener('click', function () { select(b.getAttribute('data-k'), true); });
        });
      }
      if (e.src === 'zanatomy' && e.def && !zaDef) {
        ensureDefs(function () { if (selected === uid) renderPicked(); });
      }
    }

    /* ---------- chips / controls / search ---------- */
    function buildChips() {
      var h = '';
      meta.systems.forEach(function (s2) {
        h += '<button type="button" class="b3-chip" data-sys="' + s2.id + '" aria-pressed="' + sysVisible[s2.id] + '">' +
          '<span class="b3-dot" style="background:' + s2.color + '"></span>' + escapeHtml(pick(s2.names)) +
          ' <span class="b3-cnt">' + s2.count + '</span></button>';
      });
      /* female mode: every structure is real CT, so a CT chip would hide
         everything — it is not rendered and ctOn stays true. */
      if (!FEM) {
        h += '<button type="button" class="b3-chip b3-ctchip" id="b3ctchip" aria-pressed="' + ctOn + '">' +
          '<span class="b3-dot" style="background:#0b7285"></span>' + pick(UI.ctChip) +
          ' <span class="b3-cnt">91</span></button>';
      }
      chipsEl.innerHTML = h;
      chipsEl.querySelectorAll('[data-sys]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = b.getAttribute('data-sys');
          sysVisible[id] = !sysVisible[id];
          b.setAttribute('aria-pressed', sysVisible[id]);
          refreshPresetFlag();
          var st = meshes[id];
          if (st && st[st.cur]) st[st.cur].forEach(function (m) { m.visible = sysVisible[id]; });
          drillSys = null;
          updateOpaLabel();
          renderCrumbs();
          renderParts();
          refreshLabels();
          requestRender();
        });
      });
      var ctChipEl = document.getElementById('b3ctchip');
      if (ctChipEl) ctChipEl.addEventListener('click', function () {
        ctOn = !ctOn;
        this.setAttribute('aria-pressed', ctOn);
        paintAll();
        refreshLabels();
      });
      updateOpaLabel();
    }
    function opaTargetSys() {
      if (selected && meta.structures[selected]) return meta.structures[selected].sys;
      return sysById.skin ? 'skin' : meta.systems[0].id;
    }
    function updateOpaLabel() {
      if (!meta) return;
      var t = opaTargetSys();
      opaLbl.textContent = pick(UI.opacity) + '（' + pick(sysById[t].names) + '）';
      opaEl.value = Math.round(sysOpacity[t] * 100);
    }
    halfBtn.addEventListener('click', function () {
      var open = halfEl.hidden;
      halfEl.hidden = !open;
      halfBtn.setAttribute('aria-pressed', open);
      if (open) renderHalf();
    });
    opaEl.addEventListener('input', function () {
      var t = opaTargetSys();
      sysOpacity[t] = opaEl.value / 100;
      paintSystem(t);
      requestRender();
    });
    explodeEl.addEventListener('input', function () {
      explode = explodeEl.value / 100;
      explodeSpring.set(explode);
      lastInteract = performance.now();
      requestRender();
    });
    document.getElementById('b3modes').querySelectorAll('[data-m]').forEach(function (b) {
      b.addEventListener('click', function () {
        explodeMode = b.getAttribute('data-m');
        document.getElementById('b3modes').querySelectorAll('[data-m]').forEach(function (x) {
          x.classList.toggle('on', x === b);
        });
        applyExplodeMix();
        requestRender();
      });
    });
    onlySysEl.addEventListener('click', function () {
      onlySys = !onlySys;
      onlySysEl.setAttribute('aria-pressed', onlySys);
      applyExplodeMix();
      requestRender();
    });
    var searchTimer = null;
    qEl.addEventListener('input', function () {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(runSearch, 160);
    });
    function runSearch() {
      var q = qEl.value.trim().toLowerCase();
      if (!q) { resEl.innerHTML = ''; return; }
      var hits = [];
      Object.keys(meta.structures).forEach(function (uid) {
        var e = meta.structures[uid];
        if (!sysVisible[e.sys]) return;
        var hit = uid.toLowerCase() === q ||
          (e.en && e.en.toLowerCase().indexOf(q) >= 0) ||
          (e.ja && e.ja.indexOf(q) >= 0) ||
          (e.fma && e.fma.toLowerCase() === q) ||
          (e.names && Object.keys(e.names).some(function (lg) {
            return e.names[lg] && e.names[lg].toLowerCase().indexOf(q) >= 0;
          }));
        if (hit) hits.push(uid);
      });
      hits.sort(function (a, b) { return structName(meta.structures[a]) < structName(meta.structures[b]) ? -1 : 1; });
      if (!hits.length) {
        resEl.innerHTML = '<p class="b3-prompt">' + pick(UI.noResults) + '</p>';
        return;
      }
      var h = '';
      hits.slice(0, 150).forEach(function (uid) {
        var e = meta.structures[uid];
        h += '<button type="button" class="b3-res" data-k="' + escapeHtml(uid) + '">' +
          '<span class="b3-dot" style="background:' + sysById[e.sys].color + '"></span>' +
          escapeHtml(structName(e)) + '</button>';
      });
      if (hits.length > 150) h += '<p class="b3-prompt">' + hits.length + '</p>';
      resEl.innerHTML = h;
      resEl.querySelectorAll('[data-k]').forEach(function (b) {
        b.addEventListener('click', function () { select(b.getAttribute('data-k'), true); });
      });
    }

    /* ---------- render loop ---------- */
    var rafId = null, lastFrameT = 0, fpsCount = 0, fpsShown = 0;
    var vel = { theta: 0, phi: 0 };
    var inView = true, pageVisible = !document.hidden;
    var AUTO_SPEED = 0.1745;
    var lastInteract = performance.now(), lastLoopT = 0;
    var pointers = new Map();
    function loop(t) {
      rafId = requestAnimationFrame(loop);
      var dt = lastLoopT ? Math.min(t - lastLoopT, 100) : 16;
      lastLoopT = t;
      var moving = false;
      if (!selected && !camAnim && pointers.size === 0 && t - lastInteract > 4000) {
        cam.theta += AUTO_SPEED * dt / 1000;
        moving = true;
      }
      if (camAnim) {
        var p = Math.min((t - camAnim.t0) / camAnim.dur, 1);
        var e2 = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        cam.target.lerpVectors(camAnim.from.target, camAnim.to.target, e2);
        cam.radius = camAnim.from.radius + (camAnim.to.radius - camAnim.from.radius) * e2;
        cam.theta = camAnim.from.theta + (camAnim.to.theta - camAnim.from.theta) * e2;
        cam.phi = camAnim.from.phi + (camAnim.to.phi - camAnim.from.phi) * e2;
        if (p >= 1) camAnim = null; else moving = true;
      }
      if (!explodeSpring.settled) {
        U.uExplode.value = explodeSpring.update(dt / 1000) * EXPLODE_MAX;
        moving = true;
      }
      if (Math.abs(vel.theta) > 0.00002 || Math.abs(vel.phi) > 0.00002) {
        cam.theta += vel.theta; cam.phi += vel.phi;
        cam.phi = Math.max(0.08, Math.min(Math.PI - 0.08, cam.phi));
        vel.theta *= 0.93; vel.phi *= 0.93;
        moving = true;
      }
      applyCam();
      maybeLod();
      renderer.render(scene, camera);
      if (labelsOn) updateLabelPos();
      fpsCount++;
      if (t - lastFrameT >= 1000) { fpsShown = fpsCount; fpsCount = 0; lastFrameT = t; }
      if (!moving && !camAnim && !pointers.size && selected) stopLoop();
    }
    function startLoop() {
      if (rafId == null && inView && pageVisible && cam) {
        lastFrameT = performance.now();
        lastLoopT = 0;
        rafId = requestAnimationFrame(loop);
      }
    }
    function stopLoop() {
      if (rafId != null) { cancelAnimationFrame(rafId); rafId = null; }
      applyCam();
      if (cam) renderer.render(scene, camera);
      if (labelsOn && meta) updateLabelPos();
    }
    function requestRender() { startLoop(); }
    document.addEventListener('visibilitychange', function () {
      pageVisible = !document.hidden;
      if (pageVisible) startLoop(); else stopLoop();
    });
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (en) {
        inView = en[0].isIntersecting;
        if (inView) startLoop(); else stopLoop();
      }, { threshold: 0.02 }).observe(stageEl);
    }

    /* ---------- controls ---------- */
    var lastPinch = 0, downInfo = null;
    function clampTarget() {
      if (!bodyBB) return;
      var m = 160;
      cam.target.x = Math.max(bodyBB[0][0] - m, Math.min(bodyBB[1][0] + m, cam.target.x));
      cam.target.y = Math.max(bodyBB[0][1] - m, Math.min(bodyBB[1][1] + m, cam.target.y));
      cam.target.z = Math.max(bodyBB[0][2] - m, Math.min(bodyBB[1][2] + m, cam.target.z));
    }
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', function (ev) {
      lastInteract = performance.now();
      canvas.setPointerCapture(ev.pointerId);
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pointers.size === 1) {
        downInfo = { x: ev.clientX, y: ev.clientY, t: performance.now(), button: ev.button };
        vel.theta = 0; vel.phi = 0;
      }
      camAnim = null;
      startLoop();
    });
    canvas.addEventListener('pointermove', function (ev) {
      if (!pointers.has(ev.pointerId) || !cam) return;
      lastInteract = performance.now();
      var prev = pointers.get(ev.pointerId);
      var dx = ev.clientX - prev.x, dy = ev.clientY - prev.y;
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pointers.size === 1) {
        if (ev.buttons === 2 || ev.shiftKey) {
          panBy(dx, dy);
        } else {
          var k = 0.0052;
          cam.theta -= dx * k; cam.phi -= dy * k;
          cam.phi = Math.max(0.08, Math.min(Math.PI - 0.08, cam.phi));
          vel.theta = -dx * k; vel.phi = -dy * k;
        }
      } else if (pointers.size === 2) {
        var pts = Array.from(pointers.values());
        var d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastPinch > 0) {
          cam.radius = clampRadius(cam.radius * (lastPinch / d));
          panBy(dx / 2, dy / 2);
        }
        lastPinch = d;
        vel.theta = 0; vel.phi = 0;
      }
      requestRender();
    });
    function panBy(dx, dy) {
      var s = cam.radius * 0.0016;
      var right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0);
      var up = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1);
      cam.target.addScaledVector(right, -dx * s).addScaledVector(up, dy * s);
      clampTarget();
    }
    function endPointer(ev) {
      var wasTap = false;
      if (downInfo && pointers.size === 1) {
        var moved = Math.hypot(ev.clientX - downInfo.x, ev.clientY - downInfo.y);
        wasTap = moved < 7 && performance.now() - downInfo.t < 450 && downInfo.button === 0;
      }
      pointers.delete(ev.pointerId);
      if (pointers.size < 2) lastPinch = 0;
      if (pointers.size === 0) {
        downInfo = null;
        if (wasTap) pickAt(ev.clientX, ev.clientY);
        startLoop();
      }
    }
    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
    canvas.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
    canvas.addEventListener('wheel', function (ev) {
      if (!cam) return;
      lastInteract = performance.now();
      ev.preventDefault();
      cam.radius = clampRadius(cam.radius * (ev.deltaY > 0 ? 1.12 : 0.89));
      requestRender();
    }, { passive: false });
    canvas.addEventListener('dblclick', function () { resetView(); });

    function pickAt(clientX, clientY) {
      if (!cam) return;
      var rect = canvas.getBoundingClientRect();
      var w = renderer.domElement.width, h = renderer.domElement.height;
      if (!pickRT || pickRT.width !== w || pickRT.height !== h) {
        if (pickRT) pickRT.dispose();
        pickRT = new THREE.WebGLRenderTarget(w, h);
      }
      var col = Math.floor((clientX - rect.left) / rect.width * w);
      var rowTop = Math.floor((clientY - rect.top) / rect.height * h);
      applyCam();
      var gated = [];
      if (onlySys && explode > 0) {
        var selSys = selected && meta.structures[selected] ? meta.structures[selected].sys : null;
        Object.keys(meshes).forEach(function (sysid) {
          if (selSys && sysid !== selSys) {
            var st = meshes[sysid];
            (st[st.cur] || []).forEach(function (m) {
              if (m.visible) { gated.push(m); m.visible = false; }
            });
          }
        });
      }
      /* pick consistency (owner directive 2026-12-30): only structures
         visible in the current view may be picked. Hide every in-scene
         mesh that is not the current LOD of an ON system (streaming hi
         chunks, OFF systems) for the pick render; alpha-hidden
         structures are excluded by the id shader's discard. */
      var pickHidden = [];
      Object.keys(meshes).forEach(function (s2) {
        var st2 = meshes[s2];
        if (!st2) return;
        ['lo', 'hi'].forEach(function (l2) {
          (st2[l2] || []).forEach(function (m) {
            if (m.parent && m.visible && (l2 !== st2.cur || !sysVisible[s2])) {
              m.visible = false;
              pickHidden.push(m);
            }
          });
        });
      });
      scene.overrideMaterial = idMat;
      renderer.setRenderTarget(pickRT);
      renderer.render(scene, camera);
      renderer.readRenderTargetPixels(pickRT, col, h - 1 - rowTop, 1, 1, pickBuf);
      renderer.setRenderTarget(null);
      scene.overrideMaterial = null;
      gated.forEach(function (m) { m.visible = true; });
      pickHidden.forEach(function (m) { m.visible = true; });
      requestRender();
      var sid = pickBuf[0] + pickBuf[1] * 256 + pickBuf[2] * 65536 - 1;
      if (sid >= 0 && bySid[sid]) select(bySid[sid], false);
    }

    /* ---------- explode viewer: hide / breadcrumb / parts / labels ---------- */
    function hideStruct(uid) {
      if (!uid || hiddenSet[uid]) return;
      hiddenSet[uid] = true;
      if (selected === uid) select(null, false);
      paintAll();
      renderCrumbs();
      renderParts();
      refreshLabels();
      requestRender();
    }
    function showStruct(uid) {
      if (!hiddenSet[uid]) return;
      delete hiddenSet[uid];
      paintAll();
      renderParts();
      refreshLabels();
      requestRender();
    }
    function parentUidOf(e) {
      if (!e || !e.parentFma) return null;
      var found = null;
      Object.keys(meta.structures).forEach(function (f) {
        if (!found && meta.structures[f].fma === e.parentFma) found = f;
      });
      return found;
    }
    function frameSystem(sys) {
      var min = [1e18, 1e18, 1e18], max = [-1e18, -1e18, -1e18], any = false;
      (sysStructs[sys] || []).forEach(function (uid) {
        var bb = meta.structures[uid].bb;
        if (!bb) return;
        any = true;
        for (var i = 0; i < 3; i++) {
          if (bb[0][i] < min[i]) min[i] = bb[0][i];
          if (bb[1][i] > max[i]) max[i] = bb[1][i];
        }
      });
      if (!any) return;
      var ext = Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2], 30);
      framedExtent = ext;
      animateCam(new THREE.Vector3((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2),
        Math.max(ext * 1.9, 80), cam.theta, cam.phi);
    }
    function applySysVisibility() {
      Object.keys(meshes).forEach(function (s2) {
        var st = meshes[s2];
        if (st && st[st.cur]) st[st.cur].forEach(function (m) { m.visible = sysVisible[s2]; });
      });
    }
    function drillTo(sys) {
      if (!meta) return;
      drillSys = sys;
      partsShown = 250;
      if (!sys) {
        Object.keys(sysVisible).forEach(function (s2) { sysVisible[s2] = true; });
        applySysVisibility();
        buildChips();
        renderCrumbs();
        renderParts();
        refreshLabels();
        animateCam(home.target.clone(), home.radius, home.theta, home.phi);
        return;
      }
      Object.keys(sysVisible).forEach(function (s2) { sysVisible[s2] = (s2 === sys); });
      applySysVisibility();
      buildChips();
      if (!partsOpen) toggleParts(true);
      renderCrumbs();
      renderParts();
      refreshLabels();
      frameSystem(sys);
      requestRender();
    }
    function renderCrumbs() {
      if (!meta || !crumbsEl) return;
      var path = [{ k: 'body', label: pick(UI.crumbBody) }];
      var sys = selected ? meta.structures[selected].sys : drillSys;
      if (sys && sysById[sys]) {
        path.push({ k: 'sys', sys: sys, label: pick(sysById[sys].names) + ' (' + sysById[sys].count + ')' });
      }
      if (selected) {
        var e = meta.structures[selected];
        var pn = parentName(e);
        if (pn) path.push({ k: 'parent', label: pn });
        path.push({ k: 'struct', label: structName(e) });
      }
      crumbsEl.innerHTML = path.map(function (c, i) {
        var last = i === path.length - 1;
        if (last) return (i ? '<span class="b3-csep">›</span>' : '') +
          '<span class="b3-crumb on" aria-current="page">' + escapeHtml(c.label) + '</span>';
        return (i ? '<span class="b3-csep">›</span>' : '') +
          '<button type="button" class="b3-crumb" data-k="' + c.k + '"' +
          (c.sys ? ' data-sys="' + c.sys + '"' : '') + '>' + escapeHtml(c.label) + '</button>';
      }).join('');
      crumbsEl.querySelectorAll('[data-k]').forEach(function (b) {
        b.addEventListener('click', function () {
          var k = b.getAttribute('data-k');
          if (k === 'body') {
            if (selected) select(null, false);
            drillTo(null);
          } else if (k === 'sys') {
            drillTo(b.getAttribute('data-sys'));
          } else if (k === 'parent' && selected) {
            var pu = parentUidOf(meta.structures[selected]);
            if (pu) select(pu, true);
          }
        });
      });
    }
    function partsContext() {
      if (drillSys) return { sys: drillSys, list: sysStructs[drillSys] || [] };
      if (selected) {
        var s2 = meta.structures[selected].sys;
        return { sys: s2, list: sysStructs[s2] || [] };
      }
      return { sys: null, list: null };
    }
    function toggleParts(open) {
      partsOpen = open == null ? !partsOpen : !!open;
      partsBtn.setAttribute('aria-pressed', partsOpen);
      partsEl.hidden = !partsOpen;
      if (partsOpen) renderParts();
    }
    function renderParts(refocus) {
      if (!meta || !partsOpen) return;
      var ctx = partsContext();
      var hiddenCount = Object.keys(hiddenSet).length;
      var h = '';
      if (!ctx.list) {
        h += '<div class="b3-partshead"><span class="b3-partstitle">' + pick(UI.systems) + '</span></div>';
        h += '<div class="b3-partslist">' + meta.systems.map(function (s2) {
          return '<button type="button" class="b3-prow" data-drill="' + s2.id + '">' +
            '<span class="b3-dot" style="background:' + s2.color + '"></span>' +
            '<span class="b3-pname2">' + escapeHtml(pick(s2.names)) + '</span>' +
            '<span class="b3-pcnt">' + s2.count + '</span></button>';
        }).join('') + '</div>';
      } else {
        var list = ctx.list.slice().sort(function (a, b) {
          if (a === selected) return -1;
          if (b === selected) return 1;
          return (meta.structures[b].tris || 0) - (meta.structures[a].tris || 0);
        });
        var q = partsFilter.trim().toLowerCase();
        if (q) {
          list = list.filter(function (uid) {
            var e = meta.structures[uid];
            return structName(e).toLowerCase().indexOf(q) >= 0 ||
              (e.en && e.en.toLowerCase().indexOf(q) >= 0) ||
              uid.toLowerCase().indexOf(q) >= 0;
          });
        }
        h += '<div class="b3-partshead"><span class="b3-partstitle">' +
          '<span class="b3-dot" style="background:' + sysById[ctx.sys].color + '"></span>' +
          escapeHtml(pick(sysById[ctx.sys].names)) + ' ・ ' +
          pick(UI.partsCount).replace('{n}', list.length) + '</span>' +
          '<input id="b3pfilter" class="b3-pfilter" type="search" placeholder="' +
          pick(UI.partsFilterPh) + '" value="' + escapeHtml(partsFilter) + '"></div>';
        if (hiddenCount) {
          h += '<div class="b3-phidden">' + pick(UI.hiddenLine).replace('{n}', hiddenCount) +
            ' <button type="button" class="b3-btn b3-mini" id="b3showall">' + pick(UI.showAll) + '</button></div>';
        }
        h += '<div class="b3-partslist">';
        list.slice(0, partsShown).forEach(function (uid) {
          var e = meta.structures[uid];
          var hid = !!hiddenSet[uid];
          h += '<div class="b3-prow' + (uid === selected ? ' on' : '') + (hid ? ' hid' : '') + '">' +
            '<button type="button" class="b3-pick" data-k="' + escapeHtml(uid) + '">' +
            '<span class="b3-dot" style="background:' + sysById[e.sys].color + '"></span>' +
            '<span class="b3-pname2">' + escapeHtml(structName(e)) + '</span></button>' +
            '<button type="button" class="b3-eye" data-eye="' + escapeHtml(uid) + '">' +
            (hid ? pick(UI.showBtn) : pick(UI.hideBtn)) + '</button></div>';
        });
        h += '</div>';
        if (list.length > partsShown) {
          h += '<button type="button" class="b3-btn" id="b3pmore">' +
            pick(UI.partsMore) + ' (' + (list.length - partsShown) + ')</button>';
        }
      }
      partsEl.innerHTML = h;
      partsEl.querySelectorAll('[data-drill]').forEach(function (b) {
        b.addEventListener('click', function () { drillTo(b.getAttribute('data-drill')); });
      });
      partsEl.querySelectorAll('[data-k]').forEach(function (b) {
        b.addEventListener('click', function () {
          var uid = b.getAttribute('data-k');
          if (hiddenSet[uid]) showStruct(uid);
          select(uid, true);
        });
      });
      partsEl.querySelectorAll('[data-eye]').forEach(function (b) {
        b.addEventListener('click', function () {
          var uid = b.getAttribute('data-eye');
          if (hiddenSet[uid]) showStruct(uid); else hideStruct(uid);
        });
      });
      var sa = document.getElementById('b3showall');
      if (sa) sa.addEventListener('click', function () {
        hiddenSet = {};
        paintAll();
        renderParts();
        refreshLabels();
        requestRender();
      });
      var pm = document.getElementById('b3pmore');
      if (pm) pm.addEventListener('click', function () {
        partsShown += 250;
        renderParts();
      });
      var pf = document.getElementById('b3pfilter');
      if (pf) {
        pf.addEventListener('input', function () {
          partsFilter = pf.value;
          partsShown = 250;
          renderParts(true);
        });
        if (refocus) {
          pf.focus();
          try { pf.setSelectionRange(pf.value.length, pf.value.length); } catch (e2) {}
        }
      }
    }
    function labelCap() { return level === 'basic' ? 8 : level === 'adv' ? 20 : 14; }
    function computeLabelSet() {
      var out = [];
      function push(uid) {
        if (!uid || hiddenSet[uid] || out.indexOf(uid) >= 0) return;
        var e = meta.structures[uid];
        if (!e || !sysVisible[e.sys] || isSuppressed(uid) || isCtHidden(uid)) return;
        out.push(uid);
      }
      function byTris(list) {
        return list.slice().sort(function (a, b) {
          return (meta.structures[b].tris || 0) - (meta.structures[a].tris || 0);
        });
      }
      var cap = labelCap(), i;
      if (selected) {
        push(selected);
        var ctx = byTris(partsContext().list || []);
        for (i = 0; i < ctx.length && out.length < cap; i++) push(ctx[i]);
      } else if (drillSys) {
        var dl = byTris(sysStructs[drillSys] || []);
        for (i = 0; i < dl.length && out.length < cap; i++) push(dl[i]);
      } else {
        meta.systems.forEach(function (s2) {
          if (!sysVisible[s2.id]) return;
          var sl = byTris(sysStructs[s2.id] || []);
          for (var k = 0; k < sl.length && k < 2 && out.length < cap; k++) push(sl[k]);
        });
      }
      return out;
    }
    function refreshLabels() {
      if (!meta) return;
      labelSet = labelsOn ? computeLabelSet() : [];
      buildLabelDom();
      updateLabelPos();
    }
    function buildLabelDom() {
      var NS = 'http://www.w3.org/2000/svg';
      while (lsvg.firstChild) lsvg.removeChild(lsvg.firstChild);
      while (lchips.firstChild) lchips.removeChild(lchips.firstChild);
      labelSet.forEach(function (uid) {
        var ln = document.createElementNS(NS, 'line');
        ln.setAttribute('class', 'b3-lline');
        lsvg.appendChild(ln);
        var dot = document.createElementNS(NS, 'circle');
        dot.setAttribute('class', 'b3-ldot');
        dot.setAttribute('r', '3');
        lsvg.appendChild(dot);
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'b3-lchip';
        chip.textContent = structName(meta.structures[uid]);
        chip.setAttribute('data-k', uid);
        chip.addEventListener('click', function () { select(uid, true); });
        lchips.appendChild(chip);
      });
    }
    var _v3 = null;
    function displacedC(uid) {
      var e = meta.structures[uid];
      var c = e.c, o = structOff[uid];
      if (!o) return c;
      var gate = 1;
      if (onlySys) {
        var ss = selected && meta.structures[selected] ? meta.structures[selected].sys : null;
        gate = (!ss || ss === e.sys) ? 1 : 0;
      }
      var k = U.uExplode.value * gate;
      return [
        c[0] + (o.a[0] * U.uMixA.value + o.b[0] * U.uMixB.value) * k,
        c[1] + (o.a[1] * U.uMixA.value + o.b[1] * U.uMixB.value) * k,
        c[2] + (o.a[2] * U.uMixA.value + o.b[2] * U.uMixB.value) * k
      ];
    }
    function updateLabelPos() {
      if (!labelSet.length || !cam) return;
      var w = stageEl.clientWidth, hgt = stageEl.clientHeight;
      if (!w || !hgt) return;
      if (!_v3) _v3 = new THREE.Vector3();
      var items = [];
      labelSet.forEach(function (uid, i) {
        var dc = displacedC(uid);
        _v3.set(dc[0], dc[1], dc[2]).project(camera);
        if (_v3.z > 1 || _v3.z < -1) return;
        var x = (_v3.x * 0.5 + 0.5) * w, y = (-_v3.y * 0.5 + 0.5) * hgt;
        if (x < -60 || x > w + 60 || y < -30 || y > hgt + 30) return;
        items.push({ i: i, x: x, y: y, ly: y, side: x < w / 2 ? -1 : 1 });
      });
      /* de-overlap per side column: forward pass enforces the minimum
         gap, backward pass pulls the column back inside the stage,
         forward pass again restores gaps (columns are at most
         labelCap/2 tall, far below the stage height, so this settles).
         The gap is measured from a real chip: chip height is ~27px
         (0.72rem font at the page's 1.65 line-height + padding +
         border), so a fixed small gap would still overlap. */
      var chipH = 24;
      if (lchips.children.length && lchips.children[0].offsetHeight) {
        chipH = lchips.children[0].offsetHeight;
      }
      var labelGap = chipH + 5;
      [-1, 1].forEach(function (side) {
        var col = items.filter(function (it) { return it.side === side; })
          .sort(function (a, b) { return a.y - b.y; });
        var gap = labelGap, prev = -1e9, i, lim;
        col.forEach(function (it) {
          it.ly = Math.max(it.y, prev + gap);
          prev = it.ly;
        });
        lim = hgt - 14;
        for (i = col.length - 1; i >= 0; i--) {
          if (col[i].ly > lim) col[i].ly = lim;
          lim = col[i].ly - gap;
        }
        prev = 10 - gap;
        col.forEach(function (it) {
          it.ly = Math.max(it.ly, prev + gap);
          prev = it.ly;
        });
      });
      var lines = lsvg.querySelectorAll('line');
      var dots = lsvg.querySelectorAll('circle');
      var chips = lchips.children;
      var a;
      for (a = 0; a < lines.length; a++) {
        lines[a].style.display = 'none';
        dots[a].style.display = 'none';
        if (chips[a]) chips[a].style.display = 'none';
      }
      items.forEach(function (it) {
        var ln = lines[it.i], dt = dots[it.i], chip = chips[it.i];
        if (!ln || !chip) return;
        chip.style.display = 'block';
        var cw = chip.offsetWidth || 90, chh = chip.offsetHeight || 20;
        var cx = it.side < 0 ? Math.max(4, it.x - 26 - cw) : Math.min(w - cw - 4, it.x + 26);
        var cy = Math.max(4, Math.min(hgt - chh - 4, it.ly - chh / 2));
        chip.style.left = cx + 'px';
        chip.style.top = cy + 'px';
        ln.style.display = '';
        dt.style.display = '';
        ln.setAttribute('x1', it.x); ln.setAttribute('y1', it.y);
        ln.setAttribute('x2', it.side < 0 ? cx + cw : cx); ln.setAttribute('y2', cy + chh / 2);
        dt.setAttribute('cx', it.x); dt.setAttribute('cy', it.y);
      });
    }
    partsBtn.addEventListener('click', function () { toggleParts(); });
    labelBtn.addEventListener('click', function () {
      labelsOn = !labelsOn;
      labelBtn.setAttribute('aria-pressed', labelsOn);
      refreshLabels();
      requestRender();
    });
    levelsEl.querySelectorAll('[data-lv]').forEach(function (b) {
      b.addEventListener('click', function () {
        level = b.getAttribute('data-lv');
        levelsEl.querySelectorAll('[data-lv]').forEach(function (x) {
          x.classList.toggle('on', x === b);
        });
        lodTimer = 0;
        refreshLabels();
        startLoop();
        requestRender();
      });
    });

    /* ---------- reset / fullscreen ---------- */
    function resetView() {
      soloKey = null; ghost = false;
      explode = 0; explodeEl.value = 0;
      explodeSpring.jump(0); U.uExplode.value = 0;
      framedExtent = 0;
      /* full tool reset: hidden structures come back, the drill-down
         is left, and every system is visible again. */
      hiddenSet = {};
      drillSys = null;
      Object.keys(sysVisible).forEach(function (s2) { sysVisible[s2] = true; });
      Object.keys(sysHalf).forEach(function (s2) { sysHalf[s2] = 'all'; });
      renderHalf();
      refreshPresetFlag();
      buildChips();
      paintAll();
      renderCrumbs();
      renderParts();
      refreshLabels();
      home.radius = fitHomeRadius();
      animateCam(home.target.clone(), home.radius, home.theta, home.phi);
    }
    document.getElementById('b3reset').addEventListener('click', resetView);
    var fsLayer = document.getElementById('fsLayer');
    var guard = null, inFs = false;
    function openFs() {
      if (inFs) return;
      inFs = true;
      fsLayer.classList.add('open');
      fsLayer.appendChild(stageEl);
      stageEl.classList.add('infs');
      /* panels start collapsed in fullscreen so the model owns the
         screen and its touch surface (owner report 2027-01-02): the
         dock is hidden (toggle: 操作 button), search is hidden
         (toggle: 構造を検索 button), and the info panel only appears
         once a structure is picked (see renderPicked / .has-sel). */
      stageEl.classList.add('dockhide');
      stageEl.classList.remove('searchopen');
      stageEl.appendChild(dockEl);
      stageEl.appendChild(pickedEl);
      stageEl.appendChild(searchWrap);
      if (window.LayerFSGuard) guard = window.LayerFSGuard.lock(fsLayer, { onReset: resetView });
      try { if (fsLayer.requestFullscreen) fsLayer.requestFullscreen().catch(function () {}); } catch (e) {}
      setTimeout(resize, 60);
    }
    function closeFs() {
      if (!inFs) return;
      inFs = false;
      if (guard) { guard.unlock(); guard = null; }
      if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
      fsLayer.classList.remove('open');
      stageEl.classList.remove('infs');
      stageEl.classList.remove('dockhide');
      stageEl.classList.remove('searchopen');
      app.appendChild(stageEl);
      app.appendChild(dockEl);
      app.appendChild(pickedEl);
      app.appendChild(searchWrap);
      setTimeout(resize, 60);
    }
    document.getElementById('b3fs').addEventListener('click', openFs);
    document.getElementById('b3fsclose').addEventListener('click', closeFs);
    document.getElementById('b3dockbtn').addEventListener('click', function () {
      stageEl.classList.toggle('dockhide');
      setTimeout(resize, 30);
    });
    document.getElementById('b3searchbtn').addEventListener('click', function () {
      var open = stageEl.classList.toggle('searchopen');
      this.setAttribute('aria-pressed', String(open));
      if (open) { try { qEl.focus({ preventScroll: true }); } catch (e) {} }
      setTimeout(resize, 30);
    });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && inFs) closeFs(); });
    document.addEventListener('fullscreenchange', function () {
      if (!document.fullscreenElement && inFs) closeFs();
      resize();
    });
    window.addEventListener('resize', resize);

    /* ---------- language ---------- */
    window.__uniSetLang = function (lg) {
      LANG = lg;
      document.querySelectorAll('#app .b3-switch a')[0].textContent = pick(UI.viewSlices);
      document.querySelectorAll('#app .b3-switch a')[1].textContent = pick(UI.view3d);
      document.getElementById('b3reset').textContent = pick(UI.reset);
      document.getElementById('b3fs').textContent = pick(UI.fullscreen);
      document.getElementById('b3fsclose').textContent = pick(UI.close);
      document.getElementById('b3dockbtn').textContent = pick(UI.dockBtn);
      document.getElementById('b3hint').textContent = pick(UI.hint);
      document.getElementById('b3syslbl').textContent = pick(UI.systems);
      qEl.placeholder = pick(UI.searchPh);
      explodeEl.parentNode.querySelector('span').textContent = pick(UI.explode);
      document.querySelectorAll('#b3modes [data-m]').forEach(function (b) {
        var m = b.getAttribute('data-m');
        b.textContent = pick(m === 'all' ? UI.modeAll : m === 'region' ? UI.modeRegion : UI.modeSystem);
      });
      onlySysEl.textContent = pick(UI.onlySys);
      document.getElementById('b3searchbtn').textContent = pick(UI.searchLbl);
      halfBtn.textContent = pick(UI.half);
      document.querySelector('.b3-sellbl').textContent = pick(UI.searchLbl);
      partsBtn.textContent = pick(UI.parts);
      labelBtn.textContent = pick(UI.labels);
      levelsEl.setAttribute('aria-label', pick(UI.level));
      levelsEl.querySelectorAll('[data-lv]').forEach(function (b) {
        var lv = b.getAttribute('data-lv');
        b.textContent = pick(lv === 'basic' ? UI.levelBasic : lv === 'adv' ? UI.levelAdv : UI.levelStd);
      });
      if (meta) {
        buildChips(); renderPicked(); renderCrumbs(); renderParts(); refreshLabels(); renderHalf();
        countEl.textContent = pick(UI.countLine).replace('{n}', meta.total.toLocaleString());
      }
    };
    window.__body3dSetLang = window.__uniSetLang;

    /* ---------- boot sequence ---------- */
    var progEl = null;
    function showProgress(txt) {
      if (!progEl) {
        progEl = document.createElement('div');
        progEl.id = 'b3prog';
        progEl.style.cssText = 'position:absolute;left:50%;bottom:14px;' +
          'transform:translateX(-50%);z-index:30;pointer-events:none;' +
          'background:rgba(10,16,20,.78);color:#e8f0f2;padding:6px 14px;' +
          'border-radius:999px;font-size:.82rem;letter-spacing:.02em;';
        stageEl.appendChild(progEl);
      }
      progEl.textContent = txt;
      progEl.style.display = 'block';
    }
    function hideProgress() { if (progEl) progEl.style.display = 'none'; }
    function start(wantStruct) {
      bootComplete = false;
      pruneOldPackCaches();
      loadEl.style.display = 'flex';
      loadEl.textContent = pick(UI.loading);
      loadDataFile(ASSET + META_FILE, true).then(function () {
        meta = window[META_VAR];
        if (!meta) throw new Error('no meta');
        sysById = {};
        meta.systems.forEach(function (s2) {
          sysById[s2.id] = s2;
          sysVisible[s2.id] = true;
          sysOpacity[s2.id] = s2.id === 'skin' ? 0.3 : 1;
          sysHalf[s2.id] = 'all';
          sysStructs[s2.id] = [];
          meshes[s2.id] = { lo: [], hi: null, cur: 'lo', loadingHi: false };
        });
        bySid = [];
        Object.keys(meta.structures).forEach(function (uid) {
          var e = meta.structures[uid];
          bySid[e.sid] = uid;
          if (sysStructs[e.sys]) sysStructs[e.sys].push(uid);
        });
        bodyBB = meta.body.bb;
        computeSides();
        var cy = (bodyBB[0][1] + bodyBB[1][1]) / 2;
        home = {
          target: new THREE.Vector3((bodyBB[0][0] + bodyBB[1][0]) / 2, cy, (bodyBB[0][2] + bodyBB[1][2]) / 2),
          radius: fitHomeRadius(), theta: 0, phi: 1.42
        };
        cam = { target: home.target.clone(), radius: home.radius, theta: home.theta, phi: home.phi };
        buildChips(); renderPicked(); renderCrumbs(); renderHalf();
        countEl.textContent = pick(UI.countLine).replace('{n}', meta.total.toLocaleString());
        /* initial view at open = the plain full view (all systems
           visible, no half split). The anatomy-model preset is no
           longer applied at open and its toolbar button is gone
           (owner directive 2027-01-02); the half-view panel keeps its
           per-system whole/left/right controls and the side flip. */
        var queue = meta.systems.map(function (s2) { return s2.id; });
        queue.sort(function (a, b) { return (a === 'skin' ? 1 : 0) - (b === 'skin' ? 1 : 0); });
        /* start every lo download now, in parallel; the builds in
           next() consume the binary packs in system order as they
           land (2027-01-02: binary first, JS pack is the fallback) */
        queue.forEach(function (sid2) {
          var n = (meta.parts[sid2] && meta.parts[sid2].lo) || 0;
          for (var p = 0; p < n; p++) {
            fetchPackBuffer(ASSET + PACK_PREFIX + sid2 + '-lo-p' + p + '.bin.js', true);
          }
        });
        var idx = 0;
        var revealed = false;
        function next() {
          if (idx >= queue.length) {
            bootComplete = true;
            loadEl.style.display = 'none';
            hideProgress();
            paintAll();
            if (wantStruct) {
              var uid = meta.structures[wantStruct] ? wantStruct
                : (meta.structures[UID_PREFIX + wantStruct] ? UID_PREFIX + wantStruct : null);
              if (uid) select(uid, true);
            }
            requestRender();
            return;
          }
          var sysid = queue[idx++];
          var label = pick(UI.loading) + ' ' + pick(sysById[sysid].names) +
            ' (' + idx + '/' + queue.length + ')';
          if (revealed) showProgress(label); else loadEl.textContent = label;
          loadLod(sysid, 'lo', function () {
            resize();
            if (!revealed) {
              /* first system is drawable: drop the blocking overlay
                 and let the owner use the viewer while the rest
                 streams in behind the progress pill */
              revealed = true;
              loadEl.style.display = 'none';
              paintAll();
            }
            requestRender();
            next();
          });
        }
        next();
      }).catch(function () {
        loadEl.textContent = pick(UI.errLoad);
      });
    }

    var params = new URLSearchParams(location.search);
    resize();
    start(params.get('s'));

    window.__uni = {
      select: select,
      setExplode: function (v) {
        explode = v; explodeEl.value = Math.round(v * 100);
        explodeSpring.set(v); requestRender();
      },
      setMode: function (m) {
        explodeMode = m; applyExplodeMix(); requestRender();
      },
      setCt: function (on) {
        if (FEM) return;  /* female model is all real CT; ctOn is fixed true */
        ctOn = !!on; buildChips(); paintAll();
      },
      resetView: resetView,
      drillTo: drillTo,
      setHalf: setHalf,
      applyPreset: applyPreset,
      clearPreset: clearPreset,
      flipPreset: flipPreset,
      sideCounts: function () {
        var out = {};
        if (!meta) return out;
        Object.keys(meta.structures).forEach(function (uid) {
          var s3 = meta.structures[uid].sys;
          out[s3] = out[s3] || { L: 0, R: 0, M: 0 };
          out[s3][sideByUid[uid] || 'M']++;
        });
        return out;
      },
      hideStruct: hideStruct,
      showStruct: showStruct,
      setLabels: function (on) {
        labelsOn = !!on;
        labelBtn.setAttribute('aria-pressed', labelsOn);
        refreshLabels();
        requestRender();
      },
      setLevel: function (lv) {
        if (['basic', 'std', 'adv'].indexOf(lv) < 0) return;
        level = lv;
        levelsEl.querySelectorAll('[data-lv]').forEach(function (x) {
          x.classList.toggle('on', x.getAttribute('data-lv') === lv);
        });
        lodTimer = 0;
        refreshLabels();
        startLoop();
      },
      toggleParts: toggleParts,
      openFs: openFs, closeFs: closeFs,
      fps: function () { return fpsShown; },
      cam: function () {
        return cam ? { radius: cam.radius, theta: cam.theta, phi: cam.phi,
          target: [cam.target.x, cam.target.y, cam.target.z],
          minRadius: minRadius(), near: camera.near } : null;
      },
      counts: function () {
        var tris = 0;
        Object.keys(meshes).forEach(function (s2) {
          var st = meshes[s2];
          (st[st.cur] || []).forEach(function (m) { tris += m.geometry.index.count / 3; });
        });
        return { structures: meta ? meta.total : 0, tris: tris,
          calls: renderer.info.render.calls,
          lods: Object.keys(meshes).map(function (s2) { return s2 + ':' + meshes[s2].cur; }).join(' ') };
      },
      state: function () {
        return { selected: selected, soloKey: soloKey, ghost: ghost, explode: explode,
          explodeCur: explodeSpring.x, mode: explodeMode, onlySys: onlySys, ctOn: ctOn, inFs: inFs,
          hidden: Object.keys(hiddenSet).length, drillSys: drillSys,
          half: sysHalf, preset: presetOn, organSide: presetOrganSide,
          labelsOn: labelsOn, labelCount: labelSet.length, level: level, partsOpen: partsOpen };
      },
      loaded: function () { return bootComplete; }
    };
  }
  return { boot: boot, UI: UI, UI_FEM: UI_FEM, model: MODEL, storedLang: storedLang };
})();
