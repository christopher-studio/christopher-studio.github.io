'use strict';
/* 人体の内側 — 3Dビューア (Inside the Human Body, 3D viewer)
 * Meshes are reconstructed from the same real CT segmentation as the slice
 * atlas (TotalSegmentator dataset, subject s0812, CC BY 4.0). Geometry is
 * shipped as quantized typed arrays in body3d-assets/body3d-data-*.js.
 * Controls: drag rotate / pinch+wheel zoom / two-finger or right-drag pan /
 * tap to select / double-tap or button for a FULL view reset (DC-F4 grammar,
 * LayerFSGuard while in the fullscreen layer). */
window.Body3DViewer = (function () {
  var LANGS = ['ja', 'en', 'ko', 'es', 'fr', 'zh', 'zht', 'pt', 'de', 'it'];
  var UI = {
    title: { ja: '人体の内側', en: 'Inside the Human Body', ko: '인체 내부', es: 'El interior del cuerpo humano', fr: 'L’intérieur du corps humain', zh: '人体内部', zht: '人體內部', pt: 'O interior do corpo humano', de: 'Das Innere des menschlichen Körpers', it: 'L’interno del corpo umano' },
    docTitle: { ja: '人体の内側 3D | お薬ガイド', en: 'Inside the Human Body 3D | Medicine Guide', ko: '인체 내부 3D | 의약품 가이드', es: 'El interior del cuerpo humano 3D | Guía de medicamentos', fr: 'L’intérieur du corps humain 3D | Guide des médicaments', zh: '人体内部 3D | 药品指南', zht: '人體內部 3D | 藥品指南', pt: 'O interior do corpo humano 3D | Guia de medicamentos', de: 'Das Innere des menschlichen Körpers 3D | Medikamentenratgeber', it: 'L’interno del corpo umano 3D | Guida ai farmaci' },
    lead: {
      ja: '実際のCTスキャン（1名の被験者）から再構成した、頭頂から骨盤までの体の内側を立体で見るビューアです。ドラッグで回転、ピンチで拡大、臓器や骨をタップすると名前と、断層アトラスのどの層に出てくるかが分かります。',
      en: 'A 3D viewer of the inside of the body, from the top of the head to the pelvis, reconstructed from a real CT scan (one subject). Drag to rotate, pinch to zoom, and tap an organ or bone to see its name and which layers of the slice atlas it appears in.',
      ko: '실제 CT 스캔(피험자 1명)으로 재구성한 정수리부터 골반까지의 인체 내부를 입체로 보는 뷰어입니다. 드래그로 회전, 핀치로 확대하고, 장기와 뼈를 탭하면 이름과 단층 아틀라스의 어느 층에 나타나는지 알 수 있습니다.',
      es: 'Un visor 3D del interior del cuerpo, desde la parte superior de la cabeza hasta la pelvis, reconstruido a partir de una tomografía real (un sujeto). Arrastra para girar, pellizca para ampliar y toca un órgano o hueso para ver su nombre y en qué capas del atlas de cortes aparece.',
      fr: 'Un visualiseur 3D de l’intérieur du corps, du sommet de la tête au bassin, reconstruit à partir d’un scanner réel (un sujet). Glissez pour pivoter, pincez pour zoomer, et touchez un organe ou un os pour voir son nom et les couches de l’atlas des coupes où il apparaît.',
      zh: '这是根据真实CT扫描（1名受试者）重建的人体内部3D查看器，范围从头顶到骨盆。拖动旋转、双指缩放，点按器官或骨骼即可查看其名称以及它出现在断层图谱的哪些层。',
      zht: '這是根據真實CT掃描（1名受試者）重建的人體內部3D檢視器，範圍從頭頂到骨盆。拖曳旋轉、雙指縮放，點按器官或骨骼即可查看其名稱以及它出現在斷層圖譜的哪些層。',
      pt: 'Um visualizador 3D do interior do corpo, do topo da cabeça à pelve, reconstruído a partir de uma tomografia real (um sujeito). Arraste para girar, faça pinça para ampliar e toque num órgão ou osso para ver o seu nome e em que camadas do atlas de cortes ele aparece.',
      de: 'Ein 3D-Betrachter des Körperinneren vom Scheitel bis zum Becken, rekonstruiert aus einem echten CT-Scan (eine Person). Ziehen zum Drehen, Fingern zusammenziehen zum Zoomen, und ein Organ oder einen Knochen antippen, um seinen Namen und die Schichten des Schnittatlas zu sehen, in denen er erscheint.',
      it: 'Un visualizzatore 3D dell’interno del corpo, dalla sommità della testa al bacino, ricostruito da una vera TAC (un soggetto). Trascina per ruotare, pizzica per ingrandire e tocca un organo o un osso per vederne il nome e gli strati dell’atlante delle sezioni in cui compare.' },
    back: { ja: '← お薬ガイドに戻る', en: '← Back to the Medicine Guide', ko: '← 의약품 가이드로 돌아가기', es: '← Volver a la Guía de medicamentos', fr: '← Retour au Guide des médicaments', zh: '← 返回药品指南', zht: '← 返回藥品指南', pt: '← Voltar ao Guia de medicamentos', de: '← Zurück zum Medikamentenratgeber', it: '← Torna alla Guida ai farmaci' },
    langLbl: { ja: '言語', en: 'Language', ko: '언어', es: 'Idioma', fr: 'Langue', zh: '语言', zht: '語言', pt: 'Idioma', de: 'Sprache', it: 'Lingua' },
    viewSlices: { ja: '断層', en: 'Slices', ko: '단층', es: 'Cortes', fr: 'Coupes', zh: '断层', zht: '斷層', pt: 'Cortes', de: 'Schnitte', it: 'Sezioni' },
    view3d: { ja: '3D', en: '3D', ko: '3D', es: '3D', fr: '3D', zh: '3D', zht: '3D', pt: '3D', de: '3D', it: '3D' },
    viewCT: { ja: '実CT', en: 'Real CT', ko: '실제 CT', es: 'TC real', fr: 'Scanner réel', zh: '真实CT', zht: '真實CT', pt: 'TC real', de: 'Echtes CT', it: 'TC reale' },
    viewAtlas: { ja: '全身アトラス', en: 'Full-body atlas', ko: '전신 아틀라스', es: 'Atlas corporal', fr: 'Atlas du corps', zh: '全身图谱', zht: '全身圖譜', pt: 'Atlas corporal', de: 'Körperatlas', it: 'Atlante del corpo' },
    systems: { ja: '系統', en: 'Systems', ko: '계통', es: 'Sistemas', fr: 'Systèmes', zh: '系统', zht: '系統', pt: 'Sistemas', de: 'Systeme', it: 'Sistemi' },
    shell: { ja: '体の外形', en: 'Body outline', ko: '몸의 외형', es: 'Contorno del cuerpo', fr: 'Contour du corps', zh: '身体外形', zht: '身體外形', pt: 'Contorno do corpo', de: 'Körperumriss', it: 'Contorno del corpo' },
    fullscreen: { ja: '全画面', en: 'Fullscreen', ko: '전체 화면', es: 'Pantalla completa', fr: 'Plein écran', zh: '全屏', zht: '全螢幕', pt: 'Tela cheia', de: 'Vollbild', it: 'Schermo intero' },
    close: { ja: '閉じる', en: 'Close', ko: '닫기', es: 'Cerrar', fr: 'Fermer', zh: '关闭', zht: '關閉', pt: 'Fechar', de: 'Schließen', it: 'Chiudi' },
    reset: { ja: '視点をリセット', en: 'Reset view', ko: '시점 초기화', es: 'Restablecer vista', fr: 'Réinitialiser la vue', zh: '重置视角', zht: '重置視角', pt: 'Redefinir vista', de: 'Ansicht zurücksetzen', it: 'Reimposta vista' },
    hint: { ja: 'ドラッグで回転 ・ ピンチ／ホイールで拡大 ・ 2本指ドラッグで移動 ・ タップで選択 ・ ダブルタップで視点リセット', en: 'Drag to rotate · pinch or scroll to zoom · two-finger drag to pan · tap to select · double-tap resets the view', ko: '드래그로 회전 · 핀치/휠로 확대 · 두 손가락 드래그로 이동 · 탭으로 선택 · 두 번 탭하면 시점 초기화', es: 'Arrastra para girar · pellizca o usa la rueda para ampliar · arrastra con dos dedos para desplazar · toca para seleccionar · doble toque restablece la vista', fr: 'Glisser pour pivoter · pincer ou molette pour zoomer · glisser à deux doigts pour déplacer · toucher pour sélectionner · double toucher réinitialise la vue', zh: '拖动旋转 · 双指/滚轮缩放 · 双指拖动平移 · 点按选择 · 双击重置视角', zht: '拖曳旋轉 · 雙指/滾輪縮放 · 雙指拖曳平移 · 點按選擇 · 雙擊重置視角', pt: 'Arrastar para girar · pinça ou roda para ampliar · arrastar com dois dedos para deslocar · tocar para selecionar · toque duplo redefine a vista', de: 'Ziehen zum Drehen · Kneifen oder Mausrad zum Zoomen · Mit zwei Fingern ziehen zum Verschieben · Tippen zum Auswählen · Doppeltippen setzt die Ansicht zurück', it: 'Trascina per ruotare · pizzica o usa la rotella per ingrandire · trascina con due dita per spostare · tocca per selezionare · doppio tocco reimposta la vista' },
    loading: { ja: '3Dデータを読み込み中…', en: 'Loading 3D data…', ko: '3D 데이터를 불러오는 중…', es: 'Cargando datos 3D…', fr: 'Chargement des données 3D…', zh: '正在加载3D数据…', zht: '正在載入3D資料…', pt: 'Carregando dados 3D…', de: '3D-Daten werden geladen…', it: 'Caricamento dei dati 3D…' },
    errLoad: { ja: '3Dデータの読み込みに失敗しました。通信環境を確認して、ページを再読み込みしてください。', en: 'Failed to load the 3D data. Please check your connection and reload the page.', ko: '3D 데이터를 불러오지 못했습니다. 연결을 확인하고 페이지를 새로고침해 주세요.', es: 'No se pudieron cargar los datos 3D. Comprueba tu conexión y recarga la página.', fr: 'Échec du chargement des données 3D. Vérifiez votre connexion et rechargez la page.', zh: '3D数据加载失败。请检查网络连接并重新加载页面。', zht: '3D資料載入失敗。請檢查網路連線並重新載入頁面。', pt: 'Falha ao carregar os dados 3D. Verifique a sua ligação e recarregue a página.', de: 'Die 3D-Daten konnten nicht geladen werden. Bitte Verbindung prüfen und die Seite neu laden.', it: 'Impossibile caricare i dati 3D. Controlla la connessione e ricarica la pagina.' },
    pickPrompt: { ja: '臓器や骨をタップすると、名前と断層アトラスでの位置を表示します。下のリストからも選べます。', en: 'Tap an organ or bone to see its name and where it appears in the slice atlas. You can also pick from the list below.', ko: '장기나 뼈를 탭하면 이름과 단층 아틀라스에서의 위치를 표시합니다. 아래 목록에서도 선택할 수 있습니다.', es: 'Toca un órgano o un hueso para ver su nombre y dónde aparece en el atlas de cortes. También puedes elegirlo en la lista de abajo.', fr: 'Touchez un organe ou un os pour voir son nom et où il apparaît dans l’atlas des coupes. Vous pouvez aussi le choisir dans la liste ci-dessous.', zh: '点按器官或骨骼可查看其名称以及它在断层图谱中的位置。也可以从下方列表中选择。', zht: '點按器官或骨骼可查看其名稱以及它在斷層圖譜中的位置。也可以從下方列表中選擇。', pt: 'Toque num órgão ou osso para ver o seu nome e onde aparece no atlas de cortes. Também pode escolher na lista abaixo.', de: 'Tippen Sie auf ein Organ oder einen Knochen, um seinen Namen und seine Position im Schnittatlas zu sehen. Sie können auch aus der Liste unten wählen.', it: 'Tocca un organo o un osso per vederne il nome e la posizione nell’atlante delle sezioni. Puoi anche sceglierlo dall’elenco qui sotto.' },
    choose: { ja: '臓器・部位を選ぶ', en: 'Choose a structure', ko: '장기·부위 선택', es: 'Elegir una estructura', fr: 'Choisir une structure', zh: '选择器官·部位', zht: '選擇器官·部位', pt: 'Escolher uma estrutura', de: 'Struktur auswählen', it: 'Scegli una struttura' },
    solo: { ja: 'これだけ表示', en: 'Show only this', ko: '이것만 보기', es: 'Mostrar solo esto', fr: 'Afficher uniquement ceci', zh: '仅显示此项', zht: '僅顯示此項', pt: 'Mostrar só isto', de: 'Nur dieses anzeigen', it: 'Mostra solo questo' },
    ghost: { ja: '周りを半透明', en: 'Fade the rest', ko: '주변을 반투명하게', es: 'Atenuar el resto', fr: 'Rendre le reste translucide', zh: '其余半透明', zht: '其餘半透明', pt: 'Esbater o resto', de: 'Den Rest transparent machen', it: 'Rendi il resto traslucido' },
    clearSel: { ja: '選択を解除', en: 'Clear selection', ko: '선택 해제', es: 'Quitar selección', fr: 'Effacer la sélection', zh: '取消选择', zht: '取消選擇', pt: 'Limpar seleção', de: 'Auswahl aufheben', it: 'Annulla selezione' },
    more: { ja: '詳しく見る', en: 'More details', ko: '자세히 보기', es: 'Más detalles', fr: 'Plus de détails', zh: '详细', zht: '詳細', pt: 'Mais detalhes', de: 'Mehr Details', it: 'Più dettagli' },
    less: { ja: 'たたむ', en: 'Show less', ko: '접기', es: 'Mostrar menos', fr: 'Réduire', zh: '收起', zht: '收起', pt: 'Mostrar menos', de: 'Weniger anzeigen', it: 'Mostra meno' },
    secMech: { ja: 'はたらきの仕組み', en: 'How it works', ko: '작동 원리', es: 'Cómo funciona', fr: 'Comment ça fonctionne', zh: '工作原理', zht: '工作原理', pt: 'Como funciona', de: 'So funktioniert es', it: 'Come funziona' },
    secSlice: { ja: '断層での見え方', en: 'In the slice atlas', ko: '단층에서의 모습', es: 'En el atlas de cortes', fr: 'Dans l’atlas des coupes', zh: '在断层图谱中', zht: '在斷層圖譜中', pt: 'No atlas de cortes', de: 'Im Schnittatlas', it: 'Nell’atlante delle sezioni' },
    secAround: { ja: '周りの部位', en: 'Neighbouring structures', ko: '주변 부위', es: 'Estructuras vecinas', fr: 'Structures voisines', zh: '周围部位', zht: '周圍部位', pt: 'Estruturas vizinhas', de: 'Benachbarte Strukturen', it: 'Strutture vicine' },
    secView: { ja: '視点', en: 'Perspective', ko: '시점', es: 'Perspectiva', fr: 'Perspective', zh: '视角', zht: '視角', pt: 'Perspetiva', de: 'Perspektive', it: 'Prospettiva' },
    secCond: { ja: '関連する不調', en: 'Related conditions', ko: '관련 증상', es: 'Problemas relacionados', fr: 'Troubles associés', zh: '相关不适', zht: '相關不適', pt: 'Problemas relacionados', de: 'Verwandte Beschwerden', it: 'Disturbi correlati' },
    lblSize: { ja: '大きさ', en: 'Size', ko: '크기', es: 'Tamaño', fr: 'Taille', zh: '大小', zht: '大小', pt: 'Tamanho', de: 'Größe', it: 'Dimensione' },
    lblWeight: { ja: '重さ', en: 'Weight', ko: '무게', es: 'Peso', fr: 'Poids', zh: '重量', zht: '重量', pt: 'Peso', de: 'Gewicht', it: 'Peso' },
    lblPlace: { ja: '場所', en: 'Location', ko: '위치', es: 'Ubicación', fr: 'Emplacement', zh: '位置', zht: '位置', pt: 'Localização', de: 'Lage', it: 'Posizione' },
    inCT: { ja: '実CTで見る', en: 'View in the real CT', ko: '실제 CT에서 보기', es: 'Ver en la TC real', fr: 'Voir dans le scanner réel', zh: '在真实CT中查看', zht: '在真實CT中查看', pt: 'Ver na TC real', de: 'Im echten CT ansehen', it: 'Vedi nella TC reale' },
    descSys: { ja: '{s}に属する構造です。', en: 'A structure of the {s}.', ko: '{s}에 속하는 구조입니다.', es: 'Una estructura del {s}.', fr: 'Une structure du {s}.', zh: '属于{s}的结构。', zht: '屬於{s}的結構。', pt: 'Uma estrutura do {s}.', de: 'Eine Struktur des {s}.', it: 'Una struttura del {s}.' },
    placeLayers: { ja: '断層の層 {a}〜{b}', en: 'Slice layers {a}–{b}', ko: '단층 {a}~{b}층', es: 'Capas {a}–{b}', fr: 'Couches {a} à {b}', zh: '断层第{a}～{b}层', zht: '斷層第{a}～{b}層', pt: 'Camadas {a}–{b}', de: 'Schnitte {a}–{b}', it: 'Strati {a}–{b}' },
    sliceLineAtlas: { ja: '実CTの断層アトラスでは、頭頂から深さ {d1}〜{d2} cm（層 {a}〜{b}／全28層）に現れます。', en: 'In the real-CT slice atlas it appears at a depth of {d1}–{d2} cm from the top of the head (layers {a}–{b} of 28).', ko: '실제 CT 단층 아틀라스에서는 정수리에서 깊이 {d1}~{d2}cm({a}~{b}층/총 28층)에 나타납니다.', es: 'En el atlas de cortes de la TC real aparece a una profundidad de {d1}–{d2} cm desde la parte superior de la cabeza (capas {a}–{b} de 28).', fr: 'Dans l’atlas des coupes du scanner réel, il apparaît à une profondeur de {d1} à {d2} cm depuis le sommet de la tête (couches {a} à {b} sur 28).', zh: '在真实CT断层图谱中，它出现在距头顶深度{d1}～{d2}厘米处（第{a}～{b}层／共28层）。', zht: '在真實CT斷層圖譜中，它出現在距頭頂深度{d1}～{d2}厘米處（第{a}～{b}層／共28層）。', pt: 'No atlas de cortes da TC real aparece a uma profundidade de {d1}–{d2} cm do topo da cabeça (camadas {a}–{b} de 28).', de: 'Im Schnittatlas des echten CT erscheint es in einer Tiefe von {d1}–{d2} cm ab dem Scheitel (Schichten {a}–{b} von 28).', it: 'Nell’atlante delle sezioni della TC reale compare a una profondità di {d1}–{d2} cm dalla sommità della testa (strati {a}–{b} su 28).' },
    inAtlas: { ja: '断層アトラスで見る', en: 'View in the slice atlas', ko: '단층 아틀라스에서 보기', es: 'Ver en el atlas de cortes', fr: 'Voir dans l’atlas des coupes', zh: '在断层图谱中查看', zht: '在斷層圖譜中查看', pt: 'Ver no atlas de cortes', de: 'Im Schnittatlas ansehen', it: 'Vedi nell’atlante delle sezioni' },
    layerLine: {
      ja: '断層アトラスの層 {a}〜{b}（全28層）に現れます。代表の層は {r}（頭頂から {d} cm）。',
      en: 'Appears in slice-atlas layers {a}–{b} of 28. The representative layer is {r} ({d} cm from the top of the head).',
      ko: '단층 아틀라스의 {a}~{b}층(총 28층)에 나타납니다. 대표 층은 {r}층(정수리에서 {d}cm)입니다.',
      es: 'Aparece en las capas {a}–{b} de 28 del atlas de cortes. La capa representativa es la {r} ({d} cm desde la parte superior de la cabeza).',
      fr: 'Apparaît dans les couches {a} à {b} sur 28 de l’atlas des coupes. La couche représentative est la {r} ({d} cm depuis le sommet de la tête).',
      zh: '出现在断层图谱的第{a}～{b}层（共28层）。代表层为第{r}层（距头顶{d}厘米）。',
      zht: '出現在斷層圖譜的第{a}～{b}層（共28層）。代表層為第{r}層（距頭頂{d}厘米）。',
      pt: 'Aparece nas camadas {a}–{b} de 28 do atlas de cortes. A camada representativa é a {r} ({d} cm do topo da cabeça).',
      de: 'Erscheint in den Schichten {a}–{b} von 28 des Schnittatlas. Die repräsentative Schicht ist {r} ({d} cm ab dem Scheitel).',
      it: 'Compare negli strati {a}–{b} su 28 dell’atlante delle sezioni. Lo strato rappresentativo è il {r} ({d} cm dalla sommità della testa).' },
    layerOutside: {
      ja: '断層アトラスの層の範囲（頭頂から深さ 79.2 cm まで）には現れません。実際の深さは {d1}〜{d2} cm です。',
      en: 'It does not appear within the slice-atlas range (from the top of the head down to 79.2 cm). Its actual depth is {d1}–{d2} cm.',
      ko: '단층 아틀라스의 층 범위(정수리에서 깊이 79.2cm까지)에는 나타나지 않습니다. 실제 깊이는 {d1}~{d2}cm입니다.',
      es: 'No aparece dentro del rango de capas del atlas de cortes (desde la parte superior de la cabeza hasta 79,2 cm de profundidad). Su profundidad real es de {d1}–{d2} cm.',
      fr: 'Il n’apparaît pas dans la plage des couches de l’atlas des coupes (du sommet de la tête jusqu’à 79,2 cm de profondeur). Sa profondeur réelle est de {d1} à {d2} cm.',
      zh: '它不出现在断层图谱的层范围内（头顶至深度79.2厘米）。其实际深度为{d1}～{d2}厘米。',
      zht: '它不出現在斷層圖譜的層範圍內（頭頂至深度79.2厘米）。其實際深度為{d1}～{d2}厘米。',
      pt: 'Não aparece dentro do intervalo de camadas do atlas de cortes (do topo da cabeça até 79,2 cm de profundidade). A sua profundidade real é de {d1}–{d2} cm.',
      de: 'Es erscheint nicht im Schichtbereich des Schnittatlas (vom Scheitel bis 79,2 cm Tiefe). Seine tatsächliche Tiefe beträgt {d1}–{d2} cm.',
      it: 'Non compare nell’intervallo di strati dell’atlante delle sezioni (dalla sommità della testa fino a 79,2 cm di profondità). La sua profondità reale è di {d1}–{d2} cm.' },
    rangeNote: {
      ja: '収録範囲：頭頂〜骨盤。この被験者のスキャン範囲が骨盤までのため、脚・足は含まれません。神経系は脊髄のみです（データセットの対象範囲による）。3Dモデルは断層アトラスと同じCTセグメンテーションから再構成した実測の形状です。',
      en: 'Coverage: top of the head to the pelvis. This subject’s scan ends at the pelvis, so the legs and feet are not included. The nervous system shows the spinal cord only (the dataset’s scope). The 3D models are measured shapes reconstructed from the same CT segmentation as the slice atlas.',
      ko: '수록 범위: 정수리~골반. 이 피험자의 스캔 범위가 골반까지이므로 다리와 발은 포함되지 않습니다. 신경계는 척수만 표시됩니다(데이터셋의 대상 범위에 따름). 3D 모델은 단층 아틀라스와 같은 CT 세그멘테이션에서 재구성한 실측 형상입니다.',
      es: 'Cobertura: de la parte superior de la cabeza a la pelvis. La exploración de este sujeto termina en la pelvis, por lo que no se incluyen las piernas ni los pies. El sistema nervioso muestra solo la médula espinal (alcance del conjunto de datos). Los modelos 3D son formas medidas reconstruidas a partir de la misma segmentación de TC que el atlas de cortes.',
      fr: 'Couverture : du sommet de la tête au bassin. Le scanner de ce sujet s’arrête au bassin : les jambes et les pieds ne sont donc pas inclus. Le système nerveux ne montre que la moelle épinière (portée du jeu de données). Les modèles 3D sont des formes mesurées reconstruites à partir de la même segmentation du scanner que l’atlas des coupes.',
      zh: '收录范围：头顶至骨盆。该受试者的扫描范围止于骨盆，因此不包括腿部和足部。神经系统仅显示脊髓（取决于数据集的收录范围）。3D模型是根据与断层图谱相同的CT分割重建的实测形状。',
      zht: '收錄範圍：頭頂至骨盆。該受試者的掃描範圍止於骨盆，因此不包括腿部和足部。神經系統僅顯示脊髓（取決於資料集的收錄範圍）。3D模型是根據與斷層圖譜相同的CT分割重建的實測形狀。',
      pt: 'Cobertura: do topo da cabeça à pelve. A tomografia deste sujeito termina na pelve, por isso as pernas e os pés não estão incluídos. O sistema nervoso mostra apenas a medula espinhal (âmbito do conjunto de dados). Os modelos 3D são formas medidas reconstruídas a partir da mesma segmentação da TC que o atlas de cortes.',
      de: 'Abdeckung: vom Scheitel bis zum Becken. Der Scan dieser Person endet am Becken, daher sind Beine und Füße nicht enthalten. Das Nervensystem zeigt nur das Rückenmark (Umfang des Datensatzes). Die 3D-Modelle sind gemessene Formen, rekonstruiert aus derselben CT-Segmentierung wie der Schnittatlas.',
      it: 'Copertura: dalla sommità della testa al bacino. La scansione di questo soggetto termina al bacino, quindi gambe e piedi non sono inclusi. Il sistema nervoso mostra solo il midollo spinale (ambito del set di dati). I modelli 3D sono forme misurate ricostruite dalla stessa segmentazione della TAC dell’atlante delle sezioni.' },
    srcPre: { ja: 'データ出典：', en: 'Data source: ', ko: '데이터 출처: ', es: 'Fuente de datos: ', fr: 'Source des données : ', zh: '数据来源：', zht: '資料來源：', pt: 'Fonte de dados: ', de: 'Datenquelle: ', it: 'Fonte dei dati: ' },
    srcMid: { ja: '（small subset v2.0.1、被験者 s0812、University Hospital Basel、Wasserthal et al.）／ ライセンス：', en: ' (small subset v2.0.1, subject s0812, University Hospital Basel, Wasserthal et al.) / License: ', ko: ' (small subset v2.0.1, 피험자 s0812, University Hospital Basel, Wasserthal et al.) / 라이선스: ', es: ' (subconjunto pequeño v2.0.1, sujeto s0812, University Hospital Basel, Wasserthal et al.) / Licencia: ', fr: ' (petit sous-ensemble v2.0.1, sujet s0812, University Hospital Basel, Wasserthal et al.) / Licence : ', zh: '（小型子集 v2.0.1，受试者 s0812，University Hospital Basel，Wasserthal et al.）／ 许可证：', zht: '（小型子集 v2.0.1，受試者 s0812，University Hospital Basel，Wasserthal et al.）／ 授權：', pt: ' (subconjunto pequeno v2.0.1, sujeito s0812, University Hospital Basel, Wasserthal et al.) / Licença: ', de: ' (kleine Teilmenge v2.0.1, Person s0812, University Hospital Basel, Wasserthal et al.) / Lizenz: ', it: ' (piccolo sottoinsieme v2.0.1, soggetto s0812, University Hospital Basel, Wasserthal et al.) / Licenza: ' },
    srcPost: { ja: '。論文：Wasserthal et al., Radiology: Artificial Intelligence 2023（doi:10.1148/ryai.230024）。', en: '. Paper: Wasserthal et al., Radiology: Artificial Intelligence 2023 (doi:10.1148/ryai.230024).', ko: '. 논문: Wasserthal et al., Radiology: Artificial Intelligence 2023 (doi:10.1148/ryai.230024).', es: '. Artículo: Wasserthal et al., Radiology: Artificial Intelligence 2023 (doi:10.1148/ryai.230024).', fr: '. Article : Wasserthal et al., Radiology: Artificial Intelligence 2023 (doi:10.1148/ryai.230024).', zh: '。论文：Wasserthal et al., Radiology: Artificial Intelligence 2023（doi:10.1148/ryai.230024）。', zht: '。論文：Wasserthal et al., Radiology: Artificial Intelligence 2023（doi:10.1148/ryai.230024）。', pt: '. Artigo: Wasserthal et al., Radiology: Artificial Intelligence 2023 (doi:10.1148/ryai.230024).', de: '. Paper: Wasserthal et al., Radiology: Artificial Intelligence 2023 (doi:10.1148/ryai.230024).', it: '. Articolo: Wasserthal et al., Radiology: Artificial Intelligence 2023 (doi:10.1148/ryai.230024).' }
  };

  function storedLang() {
    var v = null;
    try { v = localStorage.getItem('studio-lang'); } catch (e) {}
    return LANGS.indexOf(v) >= 0 ? v : 'ja';
  }
  var LANG = storedLang();
  function pick(o) { if (!o) return ''; return o[LANG] || o.en || o.ja || ''; }
  function pickName(names) {
    if (!names) return '';
    if (names[LANG]) return names[LANG];
    return names.ja || names.en || '';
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
  function buildGeometry(packed) {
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
    var ib = b64ToBytes(packed.i);
    var idx = packed.i32
      ? new Uint32Array(ib.buffer, ib.byteOffset, ib.byteLength / 4)
      : new Uint16Array(ib.buffer, ib.byteOffset, ib.byteLength / 2);
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    return g;
  }
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var sc = document.createElement('script');
      sc.src = src; sc.onload = resolve; sc.onerror = reject;
      document.head.appendChild(sc);
    });
  }
  function makeEnvTexture() {
    /* Studio environment per the @equaldesign.inc grammar (2026-12-25):
       FIXED studio lighting whose material feel comes from AREA-LIGHT
       reflections — large softbox panels, not point highlights. The panels
       are drawn as blurred bright rectangles on an equirect canvas, so
       clearcoat/specular reflections read as long soft bands that flow
       across surfaces while the (fixed) model rotates. No DOF/post blur:
       the whole body stays sharp — every cut is information. */
    var c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#2c383e'); g.addColorStop(0.45, '#11181c');
    g.addColorStop(0.62, '#0a0e10'); g.addColorStop(1, '#04060a');
    x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
    try { x.filter = 'blur(14px)'; } catch (e) {}
    // main softbox: large warm-white panel, upper left
    x.fillStyle = 'rgba(255,243,222,0.98)';
    x.fillRect(120, 40, 330, 150);
    x.fillStyle = 'rgba(255,243,222,0.35)';
    x.fillRect(96, 22, 380, 186);
    // strip softbox: tall cool panel, right (rim/reflection band)
    x.fillStyle = 'rgba(196,216,255,0.85)';
    x.fillRect(790, 60, 64, 260);
    x.fillStyle = 'rgba(196,216,255,0.30)';
    x.fillRect(778, 44, 88, 292);
    // low frontal fill panel
    x.fillStyle = 'rgba(230,236,238,0.35)';
    x.fillRect(430, 300, 220, 60);
    // floor bounce
    x.fillStyle = 'rgba(120,100,84,0.25)';
    x.fillRect(0, 430, 1024, 82);
    try { x.filter = 'none'; } catch (e) {}
    var tex = new THREE.Texture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.needsUpdate = true;
    return tex;
  }

  function boot() {
    var meta = window.BODY3D_META;
    var app = document.getElementById('app');
    if (!meta || !window.THREE) {
      app.innerHTML = '<p class="b3-err">' + pick(UI.errLoad) + '</p>';
      return;
    }
    var sysById = {};
    meta.systems.forEach(function (s) { sysById[s.id] = s; });
    var bodyBB = meta.body.bb;
    var bodyH = bodyBB[1][1] - bodyBB[0][1];
    var home = {
      target: new THREE.Vector3((bodyBB[0][0] + bodyBB[1][0]) / 2, (bodyBB[0][1] + bodyBB[1][1]) / 2, (bodyBB[0][2] + bodyBB[1][2]) / 2),
      radius: bodyH * 1.8, theta: 0, phi: 1.42
    };

    /* ---------- DOM ---------- */
    app.innerHTML =
      '<div class="b3-switch" role="navigation">' +
      '<a href="atlas.html">' + pick(UI.viewSlices) + '</a>' +
      '<a href="body3d.html" class="on" aria-current="page">' + pick(UI.view3d) + '</a></div>' +
      '<div class="b3-subswitch" role="navigation">' +
      '<a href="body3d.html" class="on" aria-current="page">' + pick(UI.viewCT) + '</a>' +
      '<a href="body3d-atlas.html">' + pick(UI.viewAtlas) + '</a></div>' +
      '<div id="b3stage" class="b3-stage">' +
      '<div id="b3load" class="b3-load">' + pick(UI.loading) + '</div>' +
      '<div class="b3-tools">' +
      '<button type="button" id="b3reset" class="b3-tool">' + pick(UI.reset) + '</button>' +
      '<button type="button" id="b3fs" class="b3-tool">' + pick(UI.fullscreen) + '</button>' +
      '<button type="button" id="b3fsclose" class="b3-tool b3-fsonly">' + pick(UI.close) + '</button>' +
      '</div>' +
      '<div id="b3hint" class="b3-hint">' + pick(UI.hint) + '</div>' +
      '</div>' +
      '<div class="b3-sysrow"><span class="b3-syslbl">' + pick(UI.systems) + '</span><span id="b3chips"></span></div>' +
      '<div id="b3picked" class="b3-picked"></div>' +
      '<div class="b3-selrow"><label class="b3-sellbl" for="b3sel">' + pick(UI.choose) + '</label>' +
      '<select id="b3sel" class="b3-sel"></select></div>';
    var stageEl = document.getElementById('b3stage');
    var loadEl = document.getElementById('b3load');
    var chipsEl = document.getElementById('b3chips');
    var pickedEl = document.getElementById('b3picked');
    var selEl = document.getElementById('b3sel');

    /* ---------- three ---------- */
    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    stageEl.insertBefore(renderer.domElement, stageEl.firstChild);
    var canvas = renderer.domElement;
    canvas.className = 'b3-canvas';
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(38, 1, 1, 6000);
    var envTex = makeEnvTexture();
    scene.add(new THREE.HemisphereLight(0xdfeaf2, 0x1a1210, 0.55));
    var key = new THREE.DirectionalLight(0xfff1da, 0.95);
    key.position.set(-260, 420, 520); scene.add(key);
    var rim = new THREE.DirectionalLight(0xa9c6ff, 0.5);
    rim.position.set(320, 140, -480); scene.add(rim);
    var fill = new THREE.DirectionalLight(0xffffff, 0.22);
    fill.position.set(80, -300, 300); scene.add(fill);

    var cam = { target: home.target.clone(), radius: home.radius, theta: home.theta, phi: home.phi };
    var camAnim = null;
    function applyCam() {
      var sp = Math.sin(cam.phi), x = cam.radius * sp * Math.sin(cam.theta);
      var y = cam.radius * Math.cos(cam.phi), z = cam.radius * sp * Math.cos(cam.theta);
      camera.position.set(cam.target.x + x, cam.target.y + y, cam.target.z + z);
      camera.lookAt(cam.target);
    }
    function resize() {
      var w = stageEl.clientWidth, h = stageEl.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      requestRender();
    }

    /* ---------- meshes ---------- */
    var meshes = {};        // key -> THREE.Mesh
    var shellMesh = null;
    var loadedSys = {};
    var sysVisible = { bone: true, muscle: true, organ: true, vessel: true, nerve: true };
    var shellVisible = true;
    var selected = null, soloKey = null, ghost = false;

    function materialFor(keyS, e) {
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(e.color), roughness: e.rough, metalness: 0.0,
        clearcoat: e.cc, clearcoatRoughness: 0.38,
        envMap: envTex, envMapIntensity: 0.65,
        emissive: new THREE.Color(e.color), emissiveIntensity: 0
      });
    }
    function addSystem(sysid) {
      var data = window.BODY3D_GEO && window.BODY3D_GEO[sysid];
      if (!data) return;
      Object.keys(data).forEach(function (k) {
        var e = meta.structures[k];
        var mesh = new THREE.Mesh(buildGeometry(data[k]), materialFor(k, e));
        mesh.userData.key = k;
        mesh.visible = sysVisible[sysid];
        meshes[k] = mesh;
        scene.add(mesh);
      });
      loadedSys[sysid] = true;
      applySelectionFx();
    }
    function addShell() {
      if (!window.BODY3D_SHELL) return;
      shellMesh = new THREE.Mesh(buildGeometry(window.BODY3D_SHELL),
        new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#d8b294'), roughness: 0.5, metalness: 0,
          transparent: true, opacity: 0.13, clearcoat: 0.25, clearcoatRoughness: 0.5,
          envMap: envTex, envMapIntensity: 0.35, depthWrite: false, side: THREE.DoubleSide
        }));
      shellMesh.renderOrder = 10;
      scene.add(shellMesh);
    }
    var loadQueue = ['shell', 'bone', 'organ', 'vessel', 'muscle', 'nerve'];
    var loadIdx = 0;
    function loadNext() {
      if (loadIdx >= loadQueue.length) {
        loadEl.style.display = 'none';
        finishLoad();
        return;
      }
      var item = loadQueue[loadIdx++];
      var src = item === 'shell' ? 'body3d-assets/body3d-data-shell.js'
        : 'body3d-assets/body3d-data-' + item + '.js';
      loadScript(src).then(function () {
        if (item === 'shell') addShell(); else addSystem(item);
        resize();
        loadNext();
      }).catch(function () {
        loadEl.textContent = pick(UI.errLoad);
      });
    }

    /* ---------- selection ---------- */
    function applySelectionFx() {
      Object.keys(meshes).forEach(function (k) {
        var m = meshes[k], e = meta.structures[k];
        var vis = sysVisible[e.sys];
        if (soloKey && k !== soloKey) vis = false;
        m.visible = vis;
        var mat = m.material;
        if (selected && k === selected) {
          mat.emissiveIntensity = 0.38; mat.transparent = false; mat.opacity = 1;
        } else if (selected && ghost) {
          mat.emissiveIntensity = 0; mat.transparent = true; mat.opacity = 0.14;
        } else {
          mat.emissiveIntensity = 0; mat.transparent = false; mat.opacity = 1;
        }
        mat.needsUpdate = false;
      });
      if (shellMesh) shellMesh.visible = shellVisible && !soloKey;
      requestRender();
    }
    function frameStructure(k) {
      var e = meta.structures[k];
      var c = e.c, bb = e.bb;
      var extent = Math.max(bb[1][0] - bb[0][0], bb[1][1] - bb[0][1], bb[1][2] - bb[0][2]);
      animateCam(new THREE.Vector3(c[0], c[1], c[2]),
        Math.min(Math.max(extent * 2.4, 330), home.radius), cam.theta, cam.phi);
    }
    function animateCam(target, radius, theta, phi) {
      lastInteract = performance.now();
      camAnim = {
        t0: performance.now(), dur: 620,
        from: { target: cam.target.clone(), radius: cam.radius, theta: cam.theta, phi: cam.phi },
        to: { target: target, radius: radius, theta: theta, phi: phi }
      };
      startLoop();
    }
    function select(k, frame) {
      selected = k;
      panelOpen = false;
      if (!k) { soloKey = null; ghost = false; }
      // Framing a structure from the list or a deep link: fade the rest so the
      // highlighted structure stays visible through occluding organs.
      if (k && frame) ghost = true;
      applySelectionFx();
      renderPicked();
      selEl.value = k || '';
      if (k && frame) frameStructure(k);
    }
    var PANEL = window.BODY3D_PANEL || { deep: {}, ct: {}, atlas: {}, slice: {} };
    var panelOpen = false;
    function fmtCm(v) { return String(Math.round(v * 10) / 10); }
    function sizeStr(bb) {
      if (!bb) return '';
      return fmtCm((bb[1][0] - bb[0][0]) / 10) + ' × ' + fmtCm((bb[1][1] - bb[0][1]) / 10) +
        ' × ' + fmtCm((bb[1][2] - bb[0][2]) / 10) + ' cm';
    }
    function aroundCT(k) {
      var e = meta.structures[k];
      if (!e.layers || !e.layers.length) return [];
      var set = {};
      e.layers.forEach(function (l) { set[l] = 1; });
      var scored = [];
      Object.keys(meta.structures).forEach(function (k2) {
        if (k2 === k) return;
        var e2 = meta.structures[k2];
        if (!e2.layers) return;
        var n = 0;
        e2.layers.forEach(function (l) { if (set[l]) n++; });
        if (n) scored.push([n, k2]);
      });
      scored.sort(function (a, b) { return b[0] - a[0]; });
      return scored.slice(0, 6).map(function (x) { return x[1]; });
    }
    function renderPicked() {
      if (!selected) {
        pickedEl.innerHTML = '<p class="b3-prompt">' + pick(UI.pickPrompt) + '</p>';
        return;
      }
      var e = meta.structures[selected];
      var sys = sysById[e.sys];
      var line;
      if (e.layers && e.layers.length) {
        line = pick(UI.layerLine)
          .replace('{a}', e.layers[0]).replace('{b}', e.layers[e.layers.length - 1])
          .replace('{r}', e.rep).replace('{d}', e.repDepth.toFixed(1));
      } else {
        line = pick(UI.layerOutside)
          .replace('{d1}', e.depth[0].toFixed(1)).replace('{d2}', e.depth[1].toFixed(1));
      }
      var ck = PANEL.ct[selected];
      var deep = ck ? PANEL.deep[ck] : null;
      var curName = pickName(e.names);
      var enName = (e.names && e.names.en) || '';
      var one = deep ? pick(deep.one) : pick(UI.descSys).replace('{s}', pickName(sys.names));
      var stats = '';
      var sz = sizeStr(e.bb);
      if (sz) stats += '<span><b>' + pick(UI.lblSize) + '</b> ' + sz + '</span>';
      if (deep && deep.weight) stats += '<span><b>' + pick(UI.lblWeight) + '</b> ' + deep.weight + '</span>';
      if (e.layers && e.layers.length) {
        stats += '<span><b>' + pick(UI.lblPlace) + '</b> ' + pick(UI.placeLayers)
          .replace('{a}', e.layers[0]).replace('{b}', e.layers[e.layers.length - 1]) + '</span>';
      }
      var deepHtml = '';
      if (deep) {
        var around = aroundCT(selected);
        deepHtml =
          '<div class="b3-psec">' + pick(UI.secMech) + '</div><p>' + pick(deep.mech) + '</p>' +
          '<div class="b3-psec">' + pick(UI.secSlice) + '</div><p>' + line + '</p>' +
          (around.length ? '<div class="b3-psec">' + pick(UI.secAround) + '</div><div class="b3-pchips">' +
            around.map(function (k2) {
              return '<button type="button" class="b3-pchip" data-k="' + k2 + '">' + pickName(meta.structures[k2].names) + '</button>';
            }).join('') + '</div>' : '') +
          '<div class="b3-psec">' + pick(UI.secView) + '</div><p>' + pick(deep.view) + '</p>' +
          ((deep.cond && deep.cond.length) ? '<div class="b3-psec">' + pick(UI.secCond) + '</div><div class="b3-pcond">' +
            deep.cond.map(function (cd) {
              return '<a href="index.html?region=' + deep.region + '">' + pick(cd) + '</a>';
            }).join('') + '</div>' : '');
      }
      pickedEl.innerHTML =
        '<button type="button" class="b3-pclose" id="b3clear">' + pick(UI.close) + '</button>' +
        '<div class="b3-pname">' + curName + '</div>' +
        (enName && enName !== curName ? '<div class="b3-psub">' + enName + '</div>' : '') +
        (deep ? '<div class="b3-platin">' + deep.latin + '</div>' : '') +
        '<div class="b3-psys"><span class="b3-dot" style="background:' + sys.color + '"></span>' +
        pickName(sys.names) + '</div>' +
        '<p class="b3-pone">' + one + '</p>' +
        (stats ? '<div class="b3-pstats">' + stats + '</div>' : '') +
        (deep ? '' : '<p class="b3-player">' + line + '</p>') +
        '<div class="b3-pbtns">' +
        '<a class="b3-btn b3-primary" href="atlas.html?layer=' + e.rep + '&s=' + encodeURIComponent(selected) + '">' + pick(UI.inAtlas) + '</a>' +
        '<button type="button" class="b3-btn" id="b3solo">' + pick(UI.solo) + '</button>' +
        '<button type="button" class="b3-btn" id="b3ghost">' + pick(UI.ghost) + '</button>' +
        '<button type="button" class="b3-btn" id="b3clear2">' + pick(UI.clearSel) + '</button>' +
        '</div>' +
        (deep ? '<div class="b3-pbtns" style="margin-top:8px"><button type="button" class="b3-btn" id="b3more">' +
          (panelOpen ? pick(UI.less) : pick(UI.more)) + '</button></div>' +
          '<div class="b3-pdeep" id="b3deep"' + (panelOpen ? '' : ' hidden') + '>' + deepHtml + '</div>' : '');
      document.getElementById('b3clear').addEventListener('click', function () { select(null, false); });
      document.getElementById('b3clear2').addEventListener('click', function () { select(null, false); });
      document.getElementById('b3solo').addEventListener('click', function () {
        soloKey = soloKey ? null : selected; applySelectionFx();
      });
      document.getElementById('b3ghost').addEventListener('click', function () {
        ghost = !ghost; applySelectionFx();
      });
      if (deep) {
        document.getElementById('b3more').addEventListener('click', function () {
          panelOpen = !panelOpen; renderPicked();
        });
        pickedEl.querySelectorAll('.b3-pchip').forEach(function (b) {
          b.addEventListener('click', function () { select(b.getAttribute('data-k'), true); });
        });
      }
    }

    /* ---------- chips & select ---------- */
    function buildChips() {
      var h = '';
      meta.systems.forEach(function (s) {
        h += '<button type="button" class="b3-chip" data-sys="' + s.id + '" aria-pressed="' + sysVisible[s.id] + '">' +
          '<span class="b3-dot" style="background:' + s.color + '"></span>' + pickName(s.names) + '</button>';
      });
      h += '<button type="button" class="b3-chip" data-sys="__shell" aria-pressed="' + shellVisible + '">' +
        '<span class="b3-dot" style="background:#c9a582"></span>' + pick(UI.shell) + '</button>';
      chipsEl.innerHTML = h;
      chipsEl.querySelectorAll('[data-sys]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = b.getAttribute('data-sys');
          if (id === '__shell') {
            shellVisible = !shellVisible;
            b.setAttribute('aria-pressed', shellVisible);
            if (shellMesh) shellMesh.visible = shellVisible && !soloKey;
            requestRender();
          } else {
            sysVisible[id] = !sysVisible[id];
            b.setAttribute('aria-pressed', sysVisible[id]);
            Object.keys(meshes).forEach(function (k) {
              if (meta.structures[k].sys === id) meshes[k].visible = sysVisible[id] && (!soloKey || soloKey === k);
            });
            requestRender();
          }
        });
      });
    }
    function buildSelect() {
      var h = '<option value="">' + pick(UI.choose) + '</option>';
      meta.systems.forEach(function (s) {
        h += '<optgroup label="' + pickName(s.names) + '">';
        Object.keys(meta.structures).filter(function (k) { return meta.structures[k].sys === s.id; })
          .sort(function (a, b) { return pickName(meta.structures[a].names) < pickName(meta.structures[b].names) ? -1 : 1; })
          .forEach(function (k) { h += '<option value="' + k + '">' + pickName(meta.structures[k].names) + '</option>'; });
        h += '</optgroup>';
      });
      selEl.innerHTML = h;
      selEl.addEventListener('change', function () {
        if (selEl.value) select(selEl.value, true);
      });
    }

    /* ---------- render loop (on demand + inertia + slow auto-orbit) ---------- */
    var rafId = null, lastFrameT = 0, fpsCount = 0, fpsShown = 0;
    var vel = { theta: 0, phi: 0 };
    var inView = true, pageVisible = !document.hidden;
    /* Auto-orbit grammar (@equaldesign.inc study, adopted 2026-12-25):
       SLOW and CONSTANT speed (10 deg/s, no easing — a turntable, not a
       flourish), lights fixed. The user's input always wins: any pointer /
       wheel / framing interaction pauses it, and it stays paused while a
       structure is selected (that view is an information cut). */
    var AUTO_SPEED = 0.1745; // rad/s = 10 deg/s
    var lastInteract = performance.now(), lastLoopT = 0;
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
      if (Math.abs(vel.theta) > 0.00002 || Math.abs(vel.phi) > 0.00002) {
        cam.theta += vel.theta; cam.phi += vel.phi;
        cam.phi = Math.max(0.08, Math.min(Math.PI - 0.08, cam.phi));
        vel.theta *= 0.93; vel.phi *= 0.93;
        moving = true;
      }
      applyCam();
      renderer.render(scene, camera);
      fpsCount++;
      if (t - lastFrameT >= 1000) { fpsShown = fpsCount; fpsCount = 0; lastFrameT = t; }
      // Keep the loop alive while the overview is showing (auto-orbit may
      // engage); with a selection up, stop when fully idle as before.
      if (!moving && !camAnim && !pointers.size && selected) { stopLoop(); }
    }
    function startLoop() {
      if (rafId == null && inView && pageVisible) {
        lastFrameT = performance.now();
        lastLoopT = 0;
        rafId = requestAnimationFrame(loop);
      }
    }
    function stopLoop() {
      if (rafId != null) { cancelAnimationFrame(rafId); rafId = null; }
      applyCam();
      renderer.render(scene, camera);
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
    var pointers = new Map();
    var lastPinch = 0, downInfo = null;
    function clampTarget() {
      var m = 90;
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
      if (!pointers.has(ev.pointerId)) return;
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
          cam.radius = Math.max(120, Math.min(3200, cam.radius * (lastPinch / d)));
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
        if (wasTap) pickAt(ev);
        startLoop();
      }
    }
    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
    canvas.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
    canvas.addEventListener('wheel', function (ev) {
      lastInteract = performance.now();
      ev.preventDefault();
      cam.radius = Math.max(120, Math.min(3200, cam.radius * (ev.deltaY > 0 ? 1.12 : 0.89)));
      requestRender();
    }, { passive: false });
    canvas.addEventListener('dblclick', function () { resetView(); });

    var raycaster = new THREE.Raycaster();
    function pickAt(ev) {
      var rect = canvas.getBoundingClientRect();
      var nx = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      var ny = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
      var targets = Object.keys(meshes).map(function (k) { return meshes[k]; })
        .filter(function (m) { return m.visible; });
      var hits = raycaster.intersectObjects(targets, false);
      if (hits.length) select(hits[0].object.userData.key, false);
    }

    /* ---------- reset / fullscreen ---------- */
    function resetView() {
      soloKey = null; ghost = false;
      applySelectionFx();
      animateCam(home.target.clone(), home.radius, home.theta, home.phi);
    }
    document.getElementById('b3reset').addEventListener('click', resetView);
    var fsLayer = document.getElementById('fsLayer');
    var cardEl = document.getElementById('viewerCard');
    var guard = null, inFs = false;
    function openFs() {
      if (inFs) return;
      inFs = true;
      fsLayer.classList.add('open');
      fsLayer.appendChild(cardEl);
      cardEl.classList.add('infs');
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
      document.getElementById('fsHome').appendChild(cardEl);
      cardEl.classList.remove('infs');
      setTimeout(resize, 60);
    }
    document.getElementById('b3fs').addEventListener('click', openFs);
    document.getElementById('b3fsclose').addEventListener('click', closeFs);
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && inFs) closeFs(); });
    document.addEventListener('fullscreenchange', function () {
      if (!document.fullscreenElement && inFs) closeFs();
      resize();
    });
    window.addEventListener('resize', resize);

    /* ---------- language ---------- */
    window.__body3dSetLang = function (lg) {
      LANG = lg;
      document.querySelectorAll('#app .b3-switch a')[0].textContent = pick(UI.viewSlices);
      document.querySelectorAll('#app .b3-subswitch a')[0].textContent = pick(UI.viewCT);
      document.querySelectorAll('#app .b3-subswitch a')[1].textContent = pick(UI.viewAtlas);
      document.getElementById('b3reset').textContent = pick(UI.reset);
      document.getElementById('b3fs').textContent = pick(UI.fullscreen);
      document.getElementById('b3fsclose').textContent = pick(UI.close);
      document.getElementById('b3hint').textContent = pick(UI.hint);
      document.querySelector('.b3-syslbl').textContent = pick(UI.systems);
      buildChips(); buildSelect(); renderPicked();
      if (selected) selEl.value = selected;
    };

    buildChips(); buildSelect(); renderPicked();
    resize();
    loadNext();

    var params = new URLSearchParams(location.search);
    var wantStruct = params.get('s');
    function finishLoad() {
      requestRender();
      if (wantStruct && meta.structures[wantStruct]) {
        if (!sysVisible[meta.structures[wantStruct].sys]) {
          sysVisible[meta.structures[wantStruct].sys] = true;
          buildChips(); applySelectionFx();
        }
        select(wantStruct, true);
      }
    }
    window.__body3d = {
      select: select, resetView: resetView, cam: cam, meshes: meshes,
      fps: function () { return fpsShown; },
      counts: function () {
        var tris = 0, n = 0;
        Object.keys(meshes).forEach(function (k) {
          n++; tris += meshes[k].geometry.index.count / 3;
        });
        return { structures: n, tris: tris, shell: !!shellMesh };
      },
      state: function () { return { selected: selected, soloKey: soloKey, ghost: ghost, inFs: inFs }; }
    };
  }
  return { boot: boot, UI: UI, storedLang: storedLang };
})();
