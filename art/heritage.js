/* ART — World Heritage collection (additive module; does not modify app.js/data.js/museum.js)
   Data: window.HERITAGE_DATA from whc-data.js (renamed from heritage-data.js to avoid collision with the ART globe heritage-data.js) (UNESCO DataHub master + Wikidata labels).
   Grammar mirrors the main wall: tiles -> detail overlay, chip filters (not sticky), facts grid, lens section. */
(function () {
  'use strict';
  var DATA = window.HERITAGE_DATA || [];
  /* perf lane 2 (2026-12-25): detail-only fields (descriptions, lenses,
     facts) live in whc-detail-*.js, fetched on demand only (speed fix
     2026-12-26: background prefetch removed) and merged into DATA in
     place; openDetail waits for the merge. */
  var WHC_DETAIL_CHUNKS = 3, whcDetailPromise = null, whcDetailMerged = false;
  function mergeWhcDetail() {
    var byId = {};
    (window.WHC_DETAIL_PARTS || []).forEach(function (p) { for (var k in p) byId[k] = p[k]; });
    DATA.forEach(function (r) {
      var dd = byId[String(r.id)];
      if (dd) for (var k in dd) r[k] = dd[k];
    });
    whcDetailMerged = true;
  }
  function ensureWhcDetail() {
    if (whcDetailMerged) return Promise.resolve();
    if (!whcDetailPromise) {
      whcDetailPromise = new Promise(function (res) {
        var left = WHC_DETAIL_CHUNKS;
        if (!left) { mergeWhcDetail(); res(); return; }
        for (var i = 1; i <= WHC_DETAIL_CHUNKS; i++) {
          var sc = document.createElement('script');
          sc.src = 'whc-detail-' + i + '.js';
          sc.onload = sc.onerror = function () { if (--left === 0) { mergeWhcDetail(); res(); } };
          document.head.appendChild(sc);
        }
      });
    }
    return whcDetailPromise;
  }

  /* perf lane 2 (2026-12-25): wall tile backgrounds load only when the tile
     approaches the viewport (was: every tile fetched its full image at
     page load, ~68MB across the walls). Fallback without IO: set at once. */
  var bgObs = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) {
        var el = e.target;
        el.style.backgroundImage = 'url(' + el.getAttribute('data-bg') + ')';
        el.removeAttribute('data-bg');
        bgObs.unobserve(el);
      }
    });
  }, { rootMargin: '900px 0px' }) : null;
  function lazyBgEl(el) {
    if (!bgObs) {
      el.style.backgroundImage = 'url(' + el.getAttribute('data-bg') + ')';
      el.removeAttribute('data-bg');
      return;
    }
    bgObs.observe(el);
  }

  var LANGS = ['ja', 'en', 'ko', 'es', 'fr', 'zh', 'zht', 'pt', 'de', 'it'];
  var STR = {
    ja: {
      title: '世界遺産', sub: 'ユネスコ世界遺産リスト全件 — 登録年・基準・国・分類の実データと、文化財・保存学の視点で読む。',
      searchPh: '遺産名・国名で検索', grpRegion: '地域', grpCat: '分類', grpState: '状態', grpSort: '並び順',
      all: 'すべて', dangerOnly: '危機遺産のみ', count: function (n, t) { return n + ' 件 / 全 ' + t + ' 件'; },
      sortNew: '登録年（新しい順）', sortOld: '登録年（古い順）', sortName: '名前順',
      fCountry: '国', fRegion: '地域', fYear: '登録年', fCat: '分類', fCriteria: '登録基準',
      fArea: '登録面積', fComp: '構成資産', fCoord: '座標', ha: 'ha', sites: '件',
      danger: '危機遺産リスト掲載', dangerSince: '年から危機遺産リストに掲載',
      lensTitle: '文化財・保存学の視点', officialDesc: 'ユネスコ公式の概要',
      descNote: '公式概要は英語（ユネスコ世界遺産センター）。日本語の概要は上の要約を参照。',
      unescoPage: 'ユネスコ公式ページ', wikidata: 'Wikidata', related: '同じ地域の遺産',
      back: '← 戻る', close: '閉じる', zoomOpen: '大きく見る', zoomHint: 'ピンチ / ホイールで拡大、ドラッグで移動',
      noPhoto: '写真未取得', credit: '写真', trans: '国境を越える遺産', serial: 'シリアル遺産（連続遺産）',
      empty: '条件に合う遺産がありません。検索語や絞り込みを変えてみてください。', more: 'もっと見る', eraUnit: '年'
    },
    en: {
      title: 'World Heritage', sub: 'The complete UNESCO World Heritage List — real inscription data (year, criteria, country, category) read through conservation and heritage studies.',
      searchPh: 'Search by site or country name', grpRegion: 'Region', grpCat: 'Category', grpState: 'Status', grpSort: 'Sort',
      all: 'All', dangerOnly: 'In Danger only', count: function (n, t) { return n + ' of ' + t + ' properties'; },
      sortNew: 'Year (newest first)', sortOld: 'Year (oldest first)', sortName: 'Name',
      fCountry: 'Country', fRegion: 'Region', fYear: 'Inscribed', fCat: 'Category', fCriteria: 'Criteria',
      fArea: 'Area', fComp: 'Components', fCoord: 'Coordinates', ha: 'ha', sites: '',
      danger: 'On the List of World Heritage in Danger', dangerSince: 'On the Danger List since ',
      lensTitle: 'Conservation & Heritage Studies Viewpoint', officialDesc: 'UNESCO official summary',
      descNote: '', unescoPage: 'UNESCO official page', wikidata: 'Wikidata', related: 'More from this region',
      back: '← Back', close: 'Close', zoomOpen: 'Enlarge', zoomHint: 'Pinch / scroll to zoom, drag to pan',
      noPhoto: 'No photo yet', credit: 'Photo', trans: 'Transboundary property', serial: 'Serial property',
      empty: 'No properties match these filters. Try a different search word or change the filters.', more: 'Show more', eraUnit: ''
    },
    ko: {
      title: '세계유산',
      sub: '유네스코 세계유산 목록 전체 — 등록 연도·기준·국가·분류의 실제 데이터를 보존과학과 유산 연구의 시선으로 읽는다.',
      searchPh: '유산 이름·국가 이름으로 검색',
      grpRegion: '지역',
      grpCat: '분류',
      grpState: '상태',
      grpSort: '정렬',
      all: '전체',
      dangerOnly: '위기 유산만',
      count: function (n, t) { return n + '건 / 전체 ' + t + '건'; },
      sortNew: '등록 연도(최신순)',
      sortOld: '등록 연도(오래된 순)',
      sortName: '이름순',
      fCountry: '국가',
      fRegion: '지역',
      fYear: '등록 연도',
      fCat: '분류',
      fCriteria: '등록 기준',
      fArea: '면적',
      fComp: '구성 자산',
      fCoord: '좌표',
      ha: 'ha',
      sites: '건',
      danger: '세계유산 위기 목록에 등재',
      dangerSince: '년부터 위기 목록에 등재',
      lensTitle: '문화재·보존과학의 시점',
      officialDesc: '유네스코 공식 개요',
      descNote: '',
      unescoPage: '유네스코 공식 페이지',
      wikidata: '위키데이터',
      related: '같은 지역의 다른 유산',
      back: '← 뒤로',
      close: '닫기',
      zoomOpen: '크게 보기',
      zoomHint: '핀치 / 스크롤로 확대, 드래그로 이동',
      noPhoto: '사진 없음',
      credit: '사진',
      trans: '국경을 넘는 유산',
      serial: '연속 유산',
      empty: '조건에 맞는 유산이 없습니다. 검색어나 필터를 바꿔 보세요.',
      more: '더 보기',
      eraUnit: '년',
      compWord: '개 구성 자산'
    },
    es: {
      title: 'Patrimonio Mundial',
      sub: 'La lista completa del Patrimonio Mundial de la UNESCO: datos reales de inscripción (año, criterios, país, categoría) leídos desde la conservación y los estudios del patrimonio.',
      searchPh: 'Buscar por sitio o país',
      grpRegion: 'Región',
      grpCat: 'Categoría',
      grpState: 'Estado',
      grpSort: 'Ordenar',
      all: 'Todo',
      dangerOnly: 'Solo en peligro',
      count: function (n, t) { return n + ' de ' + t + ' bienes'; },
      sortNew: 'Año (más reciente primero)',
      sortOld: 'Año (más antiguo primero)',
      sortName: 'Nombre',
      fCountry: 'País',
      fRegion: 'Región',
      fYear: 'Inscripción',
      fCat: 'Categoría',
      fCriteria: 'Criterios',
      fArea: 'Superficie',
      fComp: 'Componentes',
      fCoord: 'Coordenadas',
      ha: 'ha',
      sites: '',
      danger: 'En la Lista del Patrimonio Mundial en Peligro',
      dangerSince: 'En la Lista de Peligro desde ',
      lensTitle: 'Punto de vista de la conservación y los estudios del patrimonio',
      officialDesc: 'Resumen oficial de la UNESCO',
      descNote: '',
      unescoPage: 'Página oficial de la UNESCO',
      wikidata: 'Wikidata',
      related: 'Más de esta región',
      back: '← Volver',
      close: 'Cerrar',
      zoomOpen: 'Ampliar',
      zoomHint: 'Pellizca / desplázate para ampliar, arrastra para mover',
      noPhoto: 'Aún sin foto',
      credit: 'Foto',
      trans: 'Bien transfronterizo',
      serial: 'Bien en serie',
      empty: 'Ningún bien coincide con estos filtros. Prueba con otra palabra o cambia los filtros.',
      more: 'Mostrar más',
      eraUnit: '',
      compWord: ' componentes'
    },
    fr: {
      title: 'Patrimoine mondial',
      sub: 'La liste complète du patrimoine mondial de l’UNESCO — des données d’inscription réelles (année, critères, pays, catégorie) lues sous l’angle de la conservation et des études du patrimoine.',
      searchPh: 'Rechercher par site ou par pays',
      grpRegion: 'Région',
      grpCat: 'Catégorie',
      grpState: 'État',
      grpSort: 'Tri',
      all: 'Tout',
      dangerOnly: 'En péril seulement',
      count: function (n, t) { return n + ' sur ' + t + ' biens'; },
      sortNew: 'Année (plus récente d’abord)',
      sortOld: 'Année (plus ancienne d’abord)',
      sortName: 'Nom',
      fCountry: 'Pays',
      fRegion: 'Région',
      fYear: 'Inscription',
      fCat: 'Catégorie',
      fCriteria: 'Critères',
      fArea: 'Superficie',
      fComp: 'Composantes',
      fCoord: 'Coordonnées',
      ha: 'ha',
      sites: '',
      danger: 'Sur la Liste du patrimoine mondial en péril',
      dangerSince: 'Sur la Liste du péril depuis ',
      lensTitle: 'Point de vue de la conservation et des études du patrimoine',
      officialDesc: 'Résumé officiel de l’UNESCO',
      descNote: '',
      unescoPage: 'Page officielle de l’UNESCO',
      wikidata: 'Wikidata',
      related: 'Autres biens de cette région',
      back: '← Retour',
      close: 'Fermer',
      zoomOpen: 'Agrandir',
      zoomHint: 'Pincez / faites défiler pour zoomer, glissez pour déplacer',
      noPhoto: 'Pas encore de photo',
      credit: 'Photo',
      trans: 'Bien transfrontalier',
      serial: 'Bien en série',
      empty: 'Aucun bien ne correspond à ces filtres. Essayez un autre mot ou modifiez les filtres.',
      more: 'Afficher plus',
      eraUnit: '',
      compWord: ' composantes'
    },
    zh: {
      title: '世界遗产',
      sub: '联合国教科文组织《世界遗产名录》全表——以真实的列入数据（年份、标准、国家、类别），从保护与遗产研究的视角来读。',
      searchPh: '按遗产或国家名称搜索',
      grpRegion: '地区',
      grpCat: '类别',
      grpState: '状态',
      grpSort: '排序',
      all: '全部',
      dangerOnly: '仅濒危遗产',
      count: function (n, t) { return n + ' 处 / 共 ' + t + ' 处'; },
      sortNew: '列入年份（由新到旧）',
      sortOld: '列入年份（由旧到新）',
      sortName: '名称',
      fCountry: '国家',
      fRegion: '地区',
      fYear: '列入年份',
      fCat: '类别',
      fCriteria: '列入标准',
      fArea: '面积',
      fComp: '组成部分',
      fCoord: '坐标',
      ha: '公顷',
      sites: '处',
      danger: '列入《濒危世界遗产名录》',
      dangerSince: '起列入濒危名录',
      lensTitle: '文物保护与遗产研究的视角',
      officialDesc: '联合国教科文组织官方简介',
      descNote: '',
      unescoPage: '教科文组织官方页面',
      wikidata: '维基数据',
      related: '同一地区的其他遗产',
      back: '← 返回',
      close: '关闭',
      zoomOpen: '放大查看',
      zoomHint: '双指捏合 / 滚动放大，拖动平移',
      noPhoto: '暂无照片',
      credit: '照片',
      trans: '跨境遗产',
      serial: '系列遗产',
      empty: '没有符合条件的遗产。请换个搜索词或调整筛选条件。',
      more: '显示更多',
      eraUnit: '年',
      compWord: '个组成部分'
    },
    zht: {
      title: '世界遺產',
      sub: '聯合國教科文組織《世界遺產名錄》全表——以真實的列入數據（年份、標準、國家、類別），從保護與遺產研究的視角來讀。',
      searchPh: '按遺產或國家名稱搜尋',
      grpRegion: '地區',
      grpCat: '類別',
      grpState: '狀態',
      grpSort: '排序',
      all: '全部',
      dangerOnly: '僅瀕危遺產',
      count: function (n, t) { return n + ' 處 / 共 ' + t + ' 處'; },
      sortNew: '列入年份（由新到舊）',
      sortOld: '列入年份（由舊到新）',
      sortName: '名稱',
      fCountry: '國家',
      fRegion: '地區',
      fYear: '列入年份',
      fCat: '類別',
      fCriteria: '列入標準',
      fArea: '面積',
      fComp: '組成部分',
      fCoord: '座標',
      ha: '公頃',
      sites: '處',
      danger: '列入《瀕危世界遺產名錄》',
      dangerSince: '起列入瀕危名錄',
      lensTitle: '文物保護與遺產研究的視角',
      officialDesc: '聯合國教科文組織官方簡介',
      descNote: '',
      unescoPage: '教科文組織官方頁面',
      wikidata: '維基數據',
      related: '同一地區的其他遺產',
      back: '← 返回',
      close: '關閉',
      zoomOpen: '放大查看',
      zoomHint: '雙指捏合 / 滾動放大，拖動平移',
      noPhoto: '暫無照片',
      credit: '照片',
      trans: '跨境遺產',
      serial: '系列遺產',
      empty: '沒有符合條件的遺產。請換個搜尋詞或調整篩選條件。',
      more: '顯示更多',
      eraUnit: '年',
      compWord: '個組成部分'
    },
    pt: {
      title: 'Património Mundial',
      sub: 'A Lista completa do Património Mundial da UNESCO — dados reais de inscrição (ano, critérios, país, categoria) lidos pela conservação e pelos estudos do património.',
      searchPh: 'Pesquisar por sítio ou país',
      grpRegion: 'Região',
      grpCat: 'Categoria',
      grpState: 'Estado',
      grpSort: 'Ordenar',
      all: 'Tudo',
      dangerOnly: 'Só em perigo',
      count: function (n, t) { return n + ' de ' + t + ' bens'; },
      sortNew: 'Ano (mais recente primeiro)',
      sortOld: 'Ano (mais antigo primeiro)',
      sortName: 'Nome',
      fCountry: 'País',
      fRegion: 'Região',
      fYear: 'Inscrição',
      fCat: 'Categoria',
      fCriteria: 'Critérios',
      fArea: 'Área',
      fComp: 'Componentes',
      fCoord: 'Coordenadas',
      ha: 'ha',
      sites: '',
      danger: 'Na Lista do Património Mundial em Perigo',
      dangerSince: 'Na Lista de Perigo desde ',
      lensTitle: 'Ponto de vista da conservação e dos estudos do património',
      officialDesc: 'Resumo oficial da UNESCO',
      descNote: '',
      unescoPage: 'Página oficial da UNESCO',
      wikidata: 'Wikidata',
      related: 'Mais desta região',
      back: '← Voltar',
      close: 'Fechar',
      zoomOpen: 'Ampliar',
      zoomHint: 'Belisque / role para ampliar, arraste para mover',
      noPhoto: 'Ainda sem foto',
      credit: 'Foto',
      trans: 'Bem transfronteiriço',
      serial: 'Bem em série',
      empty: 'Nenhum bem corresponde a estes filtros. Tente outra palavra ou mude os filtros.',
      more: 'Mostrar mais',
      eraUnit: '',
      compWord: ' componentes'
    },
    de: {
      title: 'Welterbe',
      sub: 'Die vollständige UNESCO-Welterbeliste — echte Eintragungsdaten (Jahr, Kriterien, Land, Kategorie), gelesen aus der Perspektive von Denkmalpflege und Heritage Studies.',
      searchPh: 'Nach Stätte oder Land suchen',
      grpRegion: 'Region',
      grpCat: 'Kategorie',
      grpState: 'Status',
      grpSort: 'Sortierung',
      all: 'Alle',
      dangerOnly: 'Nur gefährdete',
      count: function (n, t) { return n + ' von ' + t + ' Stätten'; },
      sortNew: 'Jahr (neueste zuerst)',
      sortOld: 'Jahr (älteste zuerst)',
      sortName: 'Name',
      fCountry: 'Land',
      fRegion: 'Region',
      fYear: 'Eingetragen',
      fCat: 'Kategorie',
      fCriteria: 'Kriterien',
      fArea: 'Fläche',
      fComp: 'Bestandteile',
      fCoord: 'Koordinaten',
      ha: 'ha',
      sites: '',
      danger: 'Auf der Liste des gefährdeten Welterbes',
      dangerSince: 'Seit ',
      lensTitle: 'Blickwinkel der Denkmalpflege und Heritage Studies',
      officialDesc: 'Offizielle UNESCO-Zusammenfassung',
      descNote: '',
      unescoPage: 'Offizielle UNESCO-Seite',
      wikidata: 'Wikidata',
      related: 'Mehr aus dieser Region',
      back: '← Zurück',
      close: 'Schließen',
      zoomOpen: 'Vergrößern',
      zoomHint: 'Zum Zoomen kneifen / scrollen, zum Verschieben ziehen',
      noPhoto: 'Noch kein Foto',
      credit: 'Foto',
      trans: 'Grenzüberschreitende Stätte',
      serial: 'Serielle Stätte',
      empty: 'Keine Stätte entspricht diesen Filtern. Versuchen Sie ein anderes Suchwort oder ändern Sie die Filter.',
      more: 'Mehr anzeigen',
      eraUnit: '',
      compWord: ' Bestandteile'
    },
    it: {
      title: 'Patrimonio Mondiale',
      sub: 'L’elenco completo del Patrimonio Mondiale UNESCO — dati reali di iscrizione (anno, criteri, paese, categoria) letti attraverso la conservazione e gli studi sul patrimonio.',
      searchPh: 'Cerca per sito o paese',
      grpRegion: 'Regione',
      grpCat: 'Categoria',
      grpState: 'Stato',
      grpSort: 'Ordina',
      all: 'Tutto',
      dangerOnly: 'Solo in pericolo',
      count: function (n, t) { return n + ' di ' + t + ' beni'; },
      sortNew: 'Anno (più recente prima)',
      sortOld: 'Anno (più antico prima)',
      sortName: 'Nome',
      fCountry: 'Paese',
      fRegion: 'Regione',
      fYear: 'Iscrizione',
      fCat: 'Categoria',
      fCriteria: 'Criteri',
      fArea: 'Superficie',
      fComp: 'Componenti',
      fCoord: 'Coordinate',
      ha: 'ha',
      sites: '',
      danger: 'Nella Lista del Patrimonio Mondiale in Pericolo',
      dangerSince: 'Nella Lista del Pericolo dal ',
      lensTitle: 'Punto di vista della conservazione e degli studi sul patrimonio',
      officialDesc: 'Riassunto ufficiale UNESCO',
      descNote: '',
      unescoPage: 'Pagina ufficiale UNESCO',
      wikidata: 'Wikidata',
      related: 'Altri beni di questa regione',
      back: '← Indietro',
      close: 'Chiudi',
      zoomOpen: 'Ingrandisci',
      zoomHint: 'Pizzica / scorri per ingrandire, trascina per spostare',
      noPhoto: 'Foto non ancora disponibile',
      credit: 'Foto',
      trans: 'Bene transfrontaliero',
      serial: 'Bene seriale',
      empty: 'Nessun bene corrisponde a questi filtri. Prova un’altra parola o cambia i filtri.',
      more: 'Mostra altro',
      eraUnit: '',
      compWord: ' componenti'
    }
  };
  var REGION_JA = { africa: 'アフリカ', arab: 'アラブ諸国', asia: 'アジア・太平洋', europe: 'ヨーロッパ・北米', latin: 'ラテンアメリカ・カリブ海' };
  var REGION_EN = { africa: 'Africa', arab: 'Arab States', asia: 'Asia and the Pacific', europe: 'Europe and North America', latin: 'Latin America and the Caribbean' };
  var CAT_JA = { cultural: '文化遺産', natural: '自然遺産', mixed: '複合遺産' };
  var CAT_EN = { cultural: 'Cultural', natural: 'Natural', mixed: 'Mixed' };
  /*U10-DC-B8*/ var REGION_I18N = {
    ko: { africa: '아프리카', arab: '아랍 국가', asia: '아시아·태평양', europe: '유럽·북아메리카', latin: '라틴아메리카·카리브' },
    es: { africa: 'África', arab: 'Estados Árabes', asia: 'Asia y el Pacífico', europe: 'Europa y América del Norte', latin: 'América Latina y el Caribe' },
    fr: { africa: 'Afrique', arab: 'États arabes', asia: 'Asie et Pacifique', europe: 'Europe et Amérique du Nord', latin: 'Amérique latine et Caraïbes' },
    zh: { africa: '非洲', arab: '阿拉伯国家', asia: '亚洲及太平洋', europe: '欧洲与北美', latin: '拉丁美洲与加勒比' },
    zht: { africa: '非洲', arab: '阿拉伯國家', asia: '亞洲及太平洋', europe: '歐洲與北美', latin: '拉丁美洲與加勒比' },
    pt: { africa: 'África', arab: 'Estados Árabes', asia: 'Ásia e Pacífico', europe: 'Europa e América do Norte', latin: 'América Latina e Caraíbas' },
    de: { africa: 'Afrika', arab: 'Arabische Staaten', asia: 'Asien und Pazifik', europe: 'Europa und Nordamerika', latin: 'Lateinamerika und Karibik' },
    it: { africa: 'Africa', arab: 'Stati Arabi', asia: 'Asia e Pacifico', europe: 'Europa e Nord America', latin: 'America Latina e Caraibi' },
  };
  /*U10-DC-B8*/ var CAT_I18N = {
    ko: { cultural: '문화유산', natural: '자연유산', mixed: '복합유산' },
    es: { cultural: 'Cultural', natural: 'Natural', mixed: 'Mixto' },
    fr: { cultural: 'Culturel', natural: 'Naturel', mixed: 'Mixte' },
    zh: { cultural: '文化遗产', natural: '自然遗产', mixed: '混合遗产' },
    zht: { cultural: '文化遺產', natural: '自然遺產', mixed: '混合遺產' },
    pt: { cultural: 'Cultural', natural: 'Natural', mixed: 'Misto' },
    de: { cultural: 'Kulturerbe', natural: 'Naturerbe', mixed: 'Gemischtes Erbe' },
    it: { cultural: 'Culturale', natural: 'Naturale', mixed: 'Misto' },
  };
  /*U10-DC-B8*/ var COUNTRY_I18N = {
    ko: { "Ecuador": '에콰도르', "Germany": '독일', "Canada": '캐나다', "Tunisia": '튀니지', "Ethiopia": '에티오피아', "Syria": '시리아', "Senegal": '세네갈', "United States": '미국', "Poland": '폴란드', "Belarus": '벨라루스', "Ghana": '가나', "Tanzania": '탄자니아', "Bulgaria": '불가리아', "Norway": '노르웨이', "Democratic Republic of the Congo": '콩고민주공화국', "Guatemala": '과테말라', "Cyprus": '키프로스', "France": '프랑스', "Egypt": '이집트', "Italy": '이탈리아', "Vatican City": '바티칸 시국', "Croatia": '크로아티아', "Serbia": '세르비아', "North Macedonia": '북마케도니아', "Albania": '알바니아', "Montenegro": '몬테네그로', "Algeria": '알제리', "Iran": '이란', "Mali": '말리', "Nepal": '네팔', "Brazil": '브라질', "Honduras": '온두라스', "Malta": '몰타', "Panama": '파나마', "Pakistan": '파키스탄', "Argentina": '아르헨티나', "Australia": '호주', "Jerusalem (Site proposed by Jordan)": '예루살렘(요르단이 신청한 유적)', "Guinea": '기니', "Ivory Coast": '코트디부아르', "Morocco": '모로코', "Haiti": '아이티', "Libya": '리비아', "Seychelles": '세이셸', "Yemen": '예멘', "Sri Lanka": '스리랑카', "Cuba": '쿠바', "Costa Rica": '코스타리카', "Portugal": '포르투갈', "Afghanistan": '아프가니스탄', "India": '인도', "Sudan": '수단', "Switzerland": '스위스', "Peru": '페루', "Iraq": '이라크', "Colombia": '콜롬비아', "Malawi": '말라위', "Lebanon": '레바논', "Zimbabwe": '짐바브웨', "Spain": '스페인', "Bangladesh": '방글라데시', "Benin": '베냉', "Jordan": '요르단', "Turkey": '튀르키예', "United Kingdom": '영국', "Slovenia": '슬로베니아', "Greece": '그리스', "Hungary": '헝가리', "Cameroon": '카메룬', "Mexico": '멕시코', "Bolivia": '볼리비아', "New Zealand": '뉴질랜드', "Oman": '오만', "People's Republic of China": '중국', "Central African Republic": '중앙아프리카공화국', "Laos": '라오스', "Madagascar": '마다가스카르', "Philippines": '필리핀', "Mauritania": '모리타니', "Zambia": '잠비아', "Dominican Republic": '도미니카공화국', "Ukraine": '우크라이나', "Russia": '러시아', "Lithuania": '리투아니아', "Uzbekistan": '우즈베키스탄', "Sweden": '스웨덴', "Niger": '니제르', "Thailand": '태국', "Finland": '핀란드', "Romania": '루마니아', "Indonesia": '인도네시아', "Mozambique": '모잠비크', "Nicaragua": '니카라과', "Czech Republic": '체코', "Slovakia": '슬로바키아', "Paraguay": '파라과이', "Venezuela": '베네수엘라', "Republic of Ireland": '아일랜드', "Japan": '일본', "Cambodia": '캄보디아', "Vietnam": '베트남', "El Salvador": '엘살바도르', "Uganda": '우간다', "Republic of the Congo": '콩고공화국', "Denmark": '덴마크', "Luxembourg": '룩셈부르크', "Georgia": '조지아', "Chile": '칠레', "South Korea": '한국', "Kingdom of the Netherlands": '네덜란드 왕국', "Uruguay": '우루과이', "Burkina Faso": '부르키나파소', "The Gambia": '감비아', "Belize": '벨리즈', "Mongolia": '몽골', "Austria": '오스트리아', "Armenia": '아르메니아', "Kenya": '케냐', "Dominica": '도미니카 연방', "Estonia": '에스토니아', "Latvia": '라트비아', "Solomon Islands": '솔로몬 제도', "Belgium": '벨기에', "Turkmenistan": '투르크메니스탄', "Papua New Guinea": '파푸아뉴기니', "Saint Kitts and Nevis": '세인트키츠 네비스', "South Africa": '남아프리카공화국', "Nigeria": '나이지리아', "Suriname": '수리남', "Bosnia and Herzegovina": '보스니아 헤르체고비나', "Azerbaijan": '아제르바이잔', "Lesotho": '레소토', "Malaysia": '말레이시아', "Botswana": '보츠와나', "Israel": '이스라엘', "North Korea": '북한', "Kazakhstan": '카자흐스탄', "Togo": '토고', "Tajikistan": '타지키스탄', "Gabon": '가봉', "Iceland": '아이슬란드', "Andorra": '안도라', "Saint Lucia": '세인트루시아', "Moldova": '몰도바', "Bahrain": '바레인', "Mauritius": '모리셔스', "Kyrgyzstan": '키르기스스탄', "San Marino": '산마리노', "Namibia": '나미비아', "Vanuatu": '바누아투', "Saudi Arabia": '사우디아라비아', "Cape Verde": '카보베르데', "Kiribati": '키리바시', "Marshall Islands": '마셜 제도', "United Arab Emirates": '아랍에미리트', "Jamaica": '자메이카', "Barbados": '바베이도스', "Palau": '팔라우', "Fiji": '피지', "Chad": '차드', "Qatar": '카타르', "Guinea-Bissau": '기니비사우', "Palestine": '팔레스타인', "Myanmar": '미얀마', "Singapore": '싱가포르', "Antigua and Barbuda": '앤티가 바부다', "Federated States of Micronesia": '미크로네시아 연방', "Angola": '앙골라', "Eritrea": '에리트레아', "Rwanda": '르완다', "Sierra Leone": '시에라리온', "São Tomé and Príncipe": '상투메 프린시페', "Comoros": '코모로', "South Sudan": '남수단' },
    es: { "Ecuador": 'Ecuador', "Germany": 'Alemania', "Canada": 'Canadá', "Tunisia": 'Túnez', "Ethiopia": 'Etiopía', "Syria": 'Siria', "Senegal": 'Senegal', "United States": 'Estados Unidos', "Poland": 'Polonia', "Belarus": 'Bielorrusia', "Ghana": 'Ghana', "Tanzania": 'Tanzania', "Bulgaria": 'Bulgaria', "Norway": 'Noruega', "Democratic Republic of the Congo": 'República Democrática del Congo', "Guatemala": 'Guatemala', "Cyprus": 'Chipre', "France": 'Francia', "Egypt": 'Egipto', "Italy": 'Italia', "Vatican City": 'Ciudad del Vaticano', "Croatia": 'Croacia', "Serbia": 'Serbia', "North Macedonia": 'Macedonia del Norte', "Albania": 'Albania', "Montenegro": 'Montenegro', "Algeria": 'Argelia', "Iran": 'Irán', "Mali": 'Malí', "Nepal": 'Nepal', "Brazil": 'Brasil', "Honduras": 'Honduras', "Malta": 'Malta', "Panama": 'Panamá', "Pakistan": 'Pakistán', "Argentina": 'Argentina', "Australia": 'Australia', "Jerusalem (Site proposed by Jordan)": 'Jerusalén (sitio propuesto por Jordania)', "Guinea": 'Guinea', "Ivory Coast": 'Costa de Marfil', "Morocco": 'Marruecos', "Haiti": 'Haití', "Libya": 'Libia', "Seychelles": 'Seychelles', "Yemen": 'Yemen', "Sri Lanka": 'Sri Lanka', "Cuba": 'Cuba', "Costa Rica": 'Costa Rica', "Portugal": 'Portugal', "Afghanistan": 'Afganistán', "India": 'India', "Sudan": 'Sudán', "Switzerland": 'Suiza', "Peru": 'Perú', "Iraq": 'Irak', "Colombia": 'Colombia', "Malawi": 'Malaui', "Lebanon": 'Líbano', "Zimbabwe": 'Zimbabue', "Spain": 'España', "Bangladesh": 'Bangladés', "Benin": 'Benín', "Jordan": 'Jordania', "Turkey": 'Turquía', "United Kingdom": 'Reino Unido', "Slovenia": 'Eslovenia', "Greece": 'Grecia', "Hungary": 'Hungría', "Cameroon": 'Camerún', "Mexico": 'México', "Bolivia": 'Bolivia', "New Zealand": 'Nueva Zelanda', "Oman": 'Omán', "People's Republic of China": 'República Popular China', "Central African Republic": 'República Centroafricana', "Laos": 'Laos', "Madagascar": 'Madagascar', "Philippines": 'Filipinas', "Mauritania": 'Mauritania', "Zambia": 'Zambia', "Dominican Republic": 'República Dominicana', "Ukraine": 'Ucrania', "Russia": 'Rusia', "Lithuania": 'Lituania', "Uzbekistan": 'Uzbekistán', "Sweden": 'Suecia', "Niger": 'Níger', "Thailand": 'Tailandia', "Finland": 'Finlandia', "Romania": 'Rumania', "Indonesia": 'Indonesia', "Mozambique": 'Mozambique', "Nicaragua": 'Nicaragua', "Czech Republic": 'República Checa', "Slovakia": 'Eslovaquia', "Paraguay": 'Paraguay', "Venezuela": 'Venezuela', "Republic of Ireland": 'Irlanda', "Japan": 'Japón', "Cambodia": 'Camboya', "Vietnam": 'Vietnam', "El Salvador": 'El Salvador', "Uganda": 'Uganda', "Republic of the Congo": 'República del Congo', "Denmark": 'Dinamarca', "Luxembourg": 'Luxemburgo', "Georgia": 'Georgia', "Chile": 'Chile', "South Korea": 'Corea del Sur', "Kingdom of the Netherlands": 'Reino de los Países Bajos', "Uruguay": 'Uruguay', "Burkina Faso": 'Burkina Faso', "The Gambia": 'Gambia', "Belize": 'Belice', "Mongolia": 'Mongolia', "Austria": 'Austria', "Armenia": 'Armenia', "Kenya": 'Kenia', "Dominica": 'Dominica', "Estonia": 'Estonia', "Latvia": 'Letonia', "Solomon Islands": 'Islas Salomón', "Belgium": 'Bélgica', "Turkmenistan": 'Turkmenistán', "Papua New Guinea": 'Papúa Nueva Guinea', "Saint Kitts and Nevis": 'San Cristóbal y Nieves', "South Africa": 'Sudáfrica', "Nigeria": 'Nigeria', "Suriname": 'Surinam', "Bosnia and Herzegovina": 'Bosnia y Herzegovina', "Azerbaijan": 'Azerbaiyán', "Lesotho": 'Lesoto', "Malaysia": 'Malasia', "Botswana": 'Botsuana', "Israel": 'Israel', "North Korea": 'Corea del Norte', "Kazakhstan": 'Kazajistán', "Togo": 'Togo', "Tajikistan": 'Tayikistán', "Gabon": 'Gabón', "Iceland": 'Islandia', "Andorra": 'Andorra', "Saint Lucia": 'Santa Lucía', "Moldova": 'Moldavia', "Bahrain": 'Baréin', "Mauritius": 'Mauricio', "Kyrgyzstan": 'Kirguistán', "San Marino": 'San Marino', "Namibia": 'Namibia', "Vanuatu": 'Vanuatu', "Saudi Arabia": 'Arabia Saudita', "Cape Verde": 'Cabo Verde', "Kiribati": 'Kiribati', "Marshall Islands": 'Islas Marshall', "United Arab Emirates": 'Emiratos Árabes Unidos', "Jamaica": 'Jamaica', "Barbados": 'Barbados', "Palau": 'Palaos', "Fiji": 'Fiyi', "Chad": 'Chad', "Qatar": 'Catar', "Guinea-Bissau": 'Guinea-Bisáu', "Palestine": 'Palestina', "Myanmar": 'Myanmar', "Singapore": 'Singapur', "Antigua and Barbuda": 'Antigua y Barbuda', "Federated States of Micronesia": 'Estados Federados de Micronesia', "Angola": 'Angola', "Eritrea": 'Eritrea', "Rwanda": 'Ruanda', "Sierra Leone": 'Sierra Leona', "São Tomé and Príncipe": 'Santo Tomé y Príncipe', "Comoros": 'Comoras', "South Sudan": 'Sudán del Sur' },
    fr: { "Ecuador": 'Équateur', "Germany": 'Allemagne', "Canada": 'Canada', "Tunisia": 'Tunisie', "Ethiopia": 'Éthiopie', "Syria": 'Syrie', "Senegal": 'Sénégal', "United States": 'États-Unis', "Poland": 'Pologne', "Belarus": 'Biélorussie', "Ghana": 'Ghana', "Tanzania": 'Tanzanie', "Bulgaria": 'Bulgarie', "Norway": 'Norvège', "Democratic Republic of the Congo": 'République démocratique du Congo', "Guatemala": 'Guatemala', "Cyprus": 'Chypre', "France": 'France', "Egypt": 'Égypte', "Italy": 'Italie', "Vatican City": 'Cité du Vatican', "Croatia": 'Croatie', "Serbia": 'Serbie', "North Macedonia": 'Macédoine du Nord', "Albania": 'Albanie', "Montenegro": 'Monténégro', "Algeria": 'Algérie', "Iran": 'Iran', "Mali": 'Mali', "Nepal": 'Népal', "Brazil": 'Brésil', "Honduras": 'Honduras', "Malta": 'Malte', "Panama": 'Panama', "Pakistan": 'Pakistan', "Argentina": 'Argentine', "Australia": 'Australie', "Jerusalem (Site proposed by Jordan)": 'Jérusalem (site proposé par la Jordanie)', "Guinea": 'Guinée', "Ivory Coast": 'Côte d’Ivoire', "Morocco": 'Maroc', "Haiti": 'Haïti', "Libya": 'Libye', "Seychelles": 'Seychelles', "Yemen": 'Yémen', "Sri Lanka": 'Sri Lanka', "Cuba": 'Cuba', "Costa Rica": 'Costa Rica', "Portugal": 'Portugal', "Afghanistan": 'Afghanistan', "India": 'Inde', "Sudan": 'Soudan', "Switzerland": 'Suisse', "Peru": 'Pérou', "Iraq": 'Irak', "Colombia": 'Colombie', "Malawi": 'Malawi', "Lebanon": 'Liban', "Zimbabwe": 'Zimbabwe', "Spain": 'Espagne', "Bangladesh": 'Bangladesh', "Benin": 'Bénin', "Jordan": 'Jordanie', "Turkey": 'Turquie', "United Kingdom": 'Royaume-Uni', "Slovenia": 'Slovénie', "Greece": 'Grèce', "Hungary": 'Hongrie', "Cameroon": 'Cameroun', "Mexico": 'Mexique', "Bolivia": 'Bolivie', "New Zealand": 'Nouvelle-Zélande', "Oman": 'Oman', "People's Republic of China": 'République populaire de Chine', "Central African Republic": 'République centrafricaine', "Laos": 'Laos', "Madagascar": 'Madagascar', "Philippines": 'Philippines', "Mauritania": 'Mauritanie', "Zambia": 'Zambie', "Dominican Republic": 'République dominicaine', "Ukraine": 'Ukraine', "Russia": 'Russie', "Lithuania": 'Lituanie', "Uzbekistan": 'Ouzbékistan', "Sweden": 'Suède', "Niger": 'Niger', "Thailand": 'Thaïlande', "Finland": 'Finlande', "Romania": 'Roumanie', "Indonesia": 'Indonésie', "Mozambique": 'Mozambique', "Nicaragua": 'Nicaragua', "Czech Republic": 'Tchéquie', "Slovakia": 'Slovaquie', "Paraguay": 'Paraguay', "Venezuela": 'Venezuela', "Republic of Ireland": 'Irlande', "Japan": 'Japon', "Cambodia": 'Cambodge', "Vietnam": 'Vietnam', "El Salvador": 'Salvador', "Uganda": 'Ouganda', "Republic of the Congo": 'République du Congo', "Denmark": 'Danemark', "Luxembourg": 'Luxembourg', "Georgia": 'Géorgie', "Chile": 'Chili', "South Korea": 'Corée du Sud', "Kingdom of the Netherlands": 'Royaume des Pays-Bas', "Uruguay": 'Uruguay', "Burkina Faso": 'Burkina Faso', "The Gambia": 'Gambie', "Belize": 'Belize', "Mongolia": 'Mongolie', "Austria": 'Autriche', "Armenia": 'Arménie', "Kenya": 'Kenya', "Dominica": 'Dominique', "Estonia": 'Estonie', "Latvia": 'Lettonie', "Solomon Islands": 'Îles Salomon', "Belgium": 'Belgique', "Turkmenistan": 'Turkménistan', "Papua New Guinea": 'Papouasie-Nouvelle-Guinée', "Saint Kitts and Nevis": 'Saint-Christophe-et-Niévès', "South Africa": 'Afrique du Sud', "Nigeria": 'Nigéria', "Suriname": 'Suriname', "Bosnia and Herzegovina": 'Bosnie-Herzégovine', "Azerbaijan": 'Azerbaïdjan', "Lesotho": 'Lesotho', "Malaysia": 'Malaisie', "Botswana": 'Botswana', "Israel": 'Israël', "North Korea": 'Corée du Nord', "Kazakhstan": 'Kazakhstan', "Togo": 'Togo', "Tajikistan": 'Tadjikistan', "Gabon": 'Gabon', "Iceland": 'Islande', "Andorra": 'Andorre', "Saint Lucia": 'Sainte-Lucie', "Moldova": 'Moldavie', "Bahrain": 'Bahreïn', "Mauritius": 'Maurice', "Kyrgyzstan": 'Kirghizistan', "San Marino": 'Saint-Marin', "Namibia": 'Namibie', "Vanuatu": 'Vanuatu', "Saudi Arabia": 'Arabie saoudite', "Cape Verde": 'Cap-Vert', "Kiribati": 'Kiribati', "Marshall Islands": 'Îles Marshall', "United Arab Emirates": 'Émirats arabes unis', "Jamaica": 'Jamaïque', "Barbados": 'Barbade', "Palau": 'Palaos', "Fiji": 'Fidji', "Chad": 'Tchad', "Qatar": 'Qatar', "Guinea-Bissau": 'Guinée-Bissau', "Palestine": 'Palestine', "Myanmar": 'Myanmar', "Singapore": 'Singapour', "Antigua and Barbuda": 'Antigua-et-Barbuda', "Federated States of Micronesia": 'États fédérés de Micronésie', "Angola": 'Angola', "Eritrea": 'Érythrée', "Rwanda": 'Rwanda', "Sierra Leone": 'Sierra Leone', "São Tomé and Príncipe": 'Sao Tomé-et-Principe', "Comoros": 'Comores', "South Sudan": 'Soudan du Sud' },
    zh: { "Ecuador": '厄瓜多尔', "Germany": '德国', "Canada": '加拿大', "Tunisia": '突尼斯', "Ethiopia": '埃塞俄比亚', "Syria": '叙利亚', "Senegal": '塞内加尔', "United States": '美国', "Poland": '波兰', "Belarus": '白俄罗斯', "Ghana": '加纳', "Tanzania": '坦桑尼亚', "Bulgaria": '保加利亚', "Norway": '挪威', "Democratic Republic of the Congo": '刚果民主共和国', "Guatemala": '危地马拉', "Cyprus": '塞浦路斯', "France": '法国', "Egypt": '埃及', "Italy": '意大利', "Vatican City": '梵蒂冈城', "Croatia": '克罗地亚', "Serbia": '塞尔维亚', "North Macedonia": '北马其顿', "Albania": '阿尔巴尼亚', "Montenegro": '黑山', "Algeria": '阿尔及利亚', "Iran": '伊朗', "Mali": '马里', "Nepal": '尼泊尔', "Brazil": '巴西', "Honduras": '洪都拉斯', "Malta": '马耳他', "Panama": '巴拿马', "Pakistan": '巴基斯坦', "Argentina": '阿根廷', "Australia": '澳大利亚', "Jerusalem (Site proposed by Jordan)": '耶路撒冷（约旦申报的遗产）', "Guinea": '几内亚', "Ivory Coast": '科特迪瓦', "Morocco": '摩洛哥', "Haiti": '海地', "Libya": '利比亚', "Seychelles": '塞舌尔', "Yemen": '也门', "Sri Lanka": '斯里兰卡', "Cuba": '古巴', "Costa Rica": '哥斯达黎加', "Portugal": '葡萄牙', "Afghanistan": '阿富汗', "India": '印度', "Sudan": '苏丹', "Switzerland": '瑞士', "Peru": '秘鲁', "Iraq": '伊拉克', "Colombia": '哥伦比亚', "Malawi": '马拉维', "Lebanon": '黎巴嫩', "Zimbabwe": '津巴布韦', "Spain": '西班牙', "Bangladesh": '孟加拉国', "Benin": '贝宁', "Jordan": '约旦', "Turkey": '土耳其', "United Kingdom": '英国', "Slovenia": '斯洛文尼亚', "Greece": '希腊', "Hungary": '匈牙利', "Cameroon": '喀麦隆', "Mexico": '墨西哥', "Bolivia": '玻利维亚', "New Zealand": '新西兰', "Oman": '阿曼', "People's Republic of China": '中国', "Central African Republic": '中非共和国', "Laos": '老挝', "Madagascar": '马达加斯加', "Philippines": '菲律宾', "Mauritania": '毛里塔尼亚', "Zambia": '赞比亚', "Dominican Republic": '多米尼加共和国', "Ukraine": '乌克兰', "Russia": '俄罗斯', "Lithuania": '立陶宛', "Uzbekistan": '乌兹别克斯坦', "Sweden": '瑞典', "Niger": '尼日尔', "Thailand": '泰国', "Finland": '芬兰', "Romania": '罗马尼亚', "Indonesia": '印度尼西亚', "Mozambique": '莫桑比克', "Nicaragua": '尼加拉瓜', "Czech Republic": '捷克', "Slovakia": '斯洛伐克', "Paraguay": '巴拉圭', "Venezuela": '委内瑞拉', "Republic of Ireland": '爱尔兰', "Japan": '日本', "Cambodia": '柬埔寨', "Vietnam": '越南', "El Salvador": '萨尔瓦多', "Uganda": '乌干达', "Republic of the Congo": '刚果共和国', "Denmark": '丹麦', "Luxembourg": '卢森堡', "Georgia": '格鲁吉亚', "Chile": '智利', "South Korea": '韩国', "Kingdom of the Netherlands": '荷兰王国', "Uruguay": '乌拉圭', "Burkina Faso": '布基纳法索', "The Gambia": '冈比亚', "Belize": '伯利兹', "Mongolia": '蒙古', "Austria": '奥地利', "Armenia": '亚美尼亚', "Kenya": '肯尼亚', "Dominica": '多米尼克', "Estonia": '爱沙尼亚', "Latvia": '拉脱维亚', "Solomon Islands": '所罗门群岛', "Belgium": '比利时', "Turkmenistan": '土库曼斯坦', "Papua New Guinea": '巴布亚新几内亚', "Saint Kitts and Nevis": '圣基茨和尼维斯', "South Africa": '南非', "Nigeria": '尼日利亚', "Suriname": '苏里南', "Bosnia and Herzegovina": '波斯尼亚和黑塞哥维那', "Azerbaijan": '阿塞拜疆', "Lesotho": '莱索托', "Malaysia": '马来西亚', "Botswana": '博茨瓦纳', "Israel": '以色列', "North Korea": '朝鲜', "Kazakhstan": '哈萨克斯坦', "Togo": '多哥', "Tajikistan": '塔吉克斯坦', "Gabon": '加蓬', "Iceland": '冰岛', "Andorra": '安道尔', "Saint Lucia": '圣卢西亚', "Moldova": '摩尔多瓦', "Bahrain": '巴林', "Mauritius": '毛里求斯', "Kyrgyzstan": '吉尔吉斯斯坦', "San Marino": '圣马力诺', "Namibia": '纳米比亚', "Vanuatu": '瓦努阿图', "Saudi Arabia": '沙特阿拉伯', "Cape Verde": '佛得角', "Kiribati": '基里巴斯', "Marshall Islands": '马绍尔群岛', "United Arab Emirates": '阿拉伯联合酋长国', "Jamaica": '牙买加', "Barbados": '巴巴多斯', "Palau": '帕劳', "Fiji": '斐济', "Chad": '乍得', "Qatar": '卡塔尔', "Guinea-Bissau": '几内亚比绍', "Palestine": '巴勒斯坦', "Myanmar": '缅甸', "Singapore": '新加坡', "Antigua and Barbuda": '安提瓜和巴布达', "Federated States of Micronesia": '密克罗尼西亚联邦', "Angola": '安哥拉', "Eritrea": '厄立特里亚', "Rwanda": '卢旺达', "Sierra Leone": '塞拉利昂', "São Tomé and Príncipe": '圣多美和普林西比', "Comoros": '科摩罗', "South Sudan": '南苏丹' },
    zht: { "Ecuador": '厄瓜多爾', "Germany": '德國', "Canada": '加拿大', "Tunisia": '突尼西亞', "Ethiopia": '衣索比亞', "Syria": '敘利亞', "Senegal": '塞內加爾', "United States": '美國', "Poland": '波蘭', "Belarus": '白俄羅斯', "Ghana": '迦納', "Tanzania": '坦尚尼亞', "Bulgaria": '保加利亞', "Norway": '挪威', "Democratic Republic of the Congo": '剛果民主共和國', "Guatemala": '瓜地馬拉', "Cyprus": '賽普勒斯', "France": '法國', "Egypt": '埃及', "Italy": '義大利', "Vatican City": '梵蒂岡城', "Croatia": '克羅埃西亞', "Serbia": '塞爾維亞', "North Macedonia": '北馬其頓', "Albania": '阿爾巴尼亞', "Montenegro": '黑山', "Algeria": '阿爾及利亞', "Iran": '伊朗', "Mali": '馬利', "Nepal": '尼泊爾', "Brazil": '巴西', "Honduras": '宏都拉斯', "Malta": '馬爾他', "Panama": '巴拿馬', "Pakistan": '巴基斯坦', "Argentina": '阿根廷', "Australia": '澳大利亞', "Jerusalem (Site proposed by Jordan)": '耶路撒冷（約旦申報的遺產）', "Guinea": '幾內亞', "Ivory Coast": '象牙海岸', "Morocco": '摩洛哥', "Haiti": '海地', "Libya": '利比亞', "Seychelles": '塞席爾', "Yemen": '葉門', "Sri Lanka": '斯里蘭卡', "Cuba": '古巴', "Costa Rica": '哥斯大黎加', "Portugal": '葡萄牙', "Afghanistan": '阿富汗', "India": '印度', "Sudan": '蘇丹', "Switzerland": '瑞士', "Peru": '秘魯', "Iraq": '伊拉克', "Colombia": '哥倫比亞', "Malawi": '馬拉威', "Lebanon": '黎巴嫩', "Zimbabwe": '辛巴威', "Spain": '西班牙', "Bangladesh": '孟加拉', "Benin": '貝南', "Jordan": '約旦', "Turkey": '土耳其', "United Kingdom": '英國', "Slovenia": '斯洛維尼亞', "Greece": '希臘', "Hungary": '匈牙利', "Cameroon": '喀麥隆', "Mexico": '墨西哥', "Bolivia": '玻利維亞', "New Zealand": '紐西蘭', "Oman": '阿曼', "People's Republic of China": '中國', "Central African Republic": '中非共和國', "Laos": '寮國', "Madagascar": '馬達加斯加', "Philippines": '菲律賓', "Mauritania": '茅利塔尼亞', "Zambia": '尚比亞', "Dominican Republic": '多明尼加共和國', "Ukraine": '烏克蘭', "Russia": '俄羅斯', "Lithuania": '立陶宛', "Uzbekistan": '烏茲別克斯坦', "Sweden": '瑞典', "Niger": '尼日', "Thailand": '泰國', "Finland": '芬蘭', "Romania": '羅馬尼亞', "Indonesia": '印度尼西亞', "Mozambique": '莫三比克', "Nicaragua": '尼加拉瓜', "Czech Republic": '捷克', "Slovakia": '斯洛伐克', "Paraguay": '巴拉圭', "Venezuela": '委內瑞拉', "Republic of Ireland": '愛爾蘭', "Japan": '日本', "Cambodia": '柬埔寨', "Vietnam": '越南', "El Salvador": '薩爾瓦多', "Uganda": '烏干達', "Republic of the Congo": '剛果共和國', "Denmark": '丹麥', "Luxembourg": '盧森堡', "Georgia": '喬治亞', "Chile": '智利', "South Korea": '韓國', "Kingdom of the Netherlands": '荷蘭王國', "Uruguay": '烏拉圭', "Burkina Faso": '布吉納法索', "The Gambia": '甘比亞', "Belize": '貝里斯', "Mongolia": '蒙古', "Austria": '奧地利', "Armenia": '亞美尼亞', "Kenya": '肯亞', "Dominica": '多明尼克', "Estonia": '愛沙尼亞', "Latvia": '拉脫維亞', "Solomon Islands": '索羅門群島', "Belgium": '比利時', "Turkmenistan": '土庫曼斯坦', "Papua New Guinea": '巴布亞新幾內亞', "Saint Kitts and Nevis": '聖基茨和尼維斯', "South Africa": '南非', "Nigeria": '奈及利亞', "Suriname": '蘇利南', "Bosnia and Herzegovina": '波士尼亞與赫塞哥維納', "Azerbaijan": '亞塞拜然', "Lesotho": '賴索托', "Malaysia": '馬來西亞', "Botswana": '波札那', "Israel": '以色列', "North Korea": '北韓', "Kazakhstan": '哈薩克斯坦', "Togo": '多哥', "Tajikistan": '塔吉克斯坦', "Gabon": '加彭', "Iceland": '冰島', "Andorra": '安道爾', "Saint Lucia": '聖露西亞', "Moldova": '摩爾多瓦', "Bahrain": '巴林', "Mauritius": '模里西斯', "Kyrgyzstan": '吉爾吉斯斯坦', "San Marino": '聖馬利諾', "Namibia": '納米比亞', "Vanuatu": '萬那杜', "Saudi Arabia": '沙烏地阿拉伯', "Cape Verde": '維德角', "Kiribati": '吉里巴斯', "Marshall Islands": '馬紹爾群島', "United Arab Emirates": '阿拉伯聯合大公國', "Jamaica": '牙買加', "Barbados": '巴貝多', "Palau": '帛琉', "Fiji": '斐濟', "Chad": '查德', "Qatar": '卡達', "Guinea-Bissau": '幾內亞比索', "Palestine": '巴勒斯坦', "Myanmar": '緬甸', "Singapore": '新加坡', "Antigua and Barbuda": '安地瓜和巴布達', "Federated States of Micronesia": '密克羅尼西亞聯邦', "Angola": '安哥拉', "Eritrea": '厄利垂亞', "Rwanda": '盧安達', "Sierra Leone": '獅子山', "São Tomé and Príncipe": '聖多美和普林西比', "Comoros": '葛摩', "South Sudan": '南蘇丹' },
    pt: { "Ecuador": 'Equador', "Germany": 'Alemanha', "Canada": 'Canadá', "Tunisia": 'Tunísia', "Ethiopia": 'Etiópia', "Syria": 'Síria', "Senegal": 'Senegal', "United States": 'Estados Unidos', "Poland": 'Polónia', "Belarus": 'Bielorrússia', "Ghana": 'Gana', "Tanzania": 'Tanzânia', "Bulgaria": 'Bulgária', "Norway": 'Noruega', "Democratic Republic of the Congo": 'República Democrática do Congo', "Guatemala": 'Guatemala', "Cyprus": 'Chipre', "France": 'França', "Egypt": 'Egito', "Italy": 'Itália', "Vatican City": 'Cidade do Vaticano', "Croatia": 'Croácia', "Serbia": 'Sérvia', "North Macedonia": 'Macedónia do Norte', "Albania": 'Albânia', "Montenegro": 'Montenegro', "Algeria": 'Argélia', "Iran": 'Irão', "Mali": 'Mali', "Nepal": 'Nepal', "Brazil": 'Brasil', "Honduras": 'Honduras', "Malta": 'Malta', "Panama": 'Panamá', "Pakistan": 'Paquistão', "Argentina": 'Argentina', "Australia": 'Austrália', "Jerusalem (Site proposed by Jordan)": 'Jerusalém (sítio proposto pela Jordânia)', "Guinea": 'Guiné', "Ivory Coast": 'Costa do Marfim', "Morocco": 'Marrocos', "Haiti": 'Haiti', "Libya": 'Líbia', "Seychelles": 'Seicheles', "Yemen": 'Iémen', "Sri Lanka": 'Sri Lanka', "Cuba": 'Cuba', "Costa Rica": 'Costa Rica', "Portugal": 'Portugal', "Afghanistan": 'Afeganistão', "India": 'Índia', "Sudan": 'Sudão', "Switzerland": 'Suíça', "Peru": 'Peru', "Iraq": 'Iraque', "Colombia": 'Colômbia', "Malawi": 'Maláui', "Lebanon": 'Líbano', "Zimbabwe": 'Zimbábue', "Spain": 'Espanha', "Bangladesh": 'Bangladesh', "Benin": 'Benim', "Jordan": 'Jordânia', "Turkey": 'Turquia', "United Kingdom": 'Reino Unido', "Slovenia": 'Eslovénia', "Greece": 'Grécia', "Hungary": 'Hungria', "Cameroon": 'Camarões', "Mexico": 'México', "Bolivia": 'Bolívia', "New Zealand": 'Nova Zelândia', "Oman": 'Omã', "People's Republic of China": 'República Popular da China', "Central African Republic": 'República Centro-Africana', "Laos": 'Laos', "Madagascar": 'Madagáscar', "Philippines": 'Filipinas', "Mauritania": 'Mauritânia', "Zambia": 'Zâmbia', "Dominican Republic": 'República Dominicana', "Ukraine": 'Ucrânia', "Russia": 'Rússia', "Lithuania": 'Lituânia', "Uzbekistan": 'Usbequistão', "Sweden": 'Suécia', "Niger": 'Níger', "Thailand": 'Tailândia', "Finland": 'Finlândia', "Romania": 'Roménia', "Indonesia": 'Indonésia', "Mozambique": 'Moçambique', "Nicaragua": 'Nicarágua', "Czech Republic": 'Chéquia', "Slovakia": 'Eslováquia', "Paraguay": 'Paraguai', "Venezuela": 'Venezuela', "Republic of Ireland": 'Irlanda', "Japan": 'Japão', "Cambodia": 'Camboja', "Vietnam": 'Vietname', "El Salvador": 'El Salvador', "Uganda": 'Uganda', "Republic of the Congo": 'República do Congo', "Denmark": 'Dinamarca', "Luxembourg": 'Luxemburgo', "Georgia": 'Geórgia', "Chile": 'Chile', "South Korea": 'Coreia do Sul', "Kingdom of the Netherlands": 'Reino dos Países Baixos', "Uruguay": 'Uruguai', "Burkina Faso": 'Burkina Faso', "The Gambia": 'Gâmbia', "Belize": 'Belize', "Mongolia": 'Mongólia', "Austria": 'Áustria', "Armenia": 'Arménia', "Kenya": 'Quénia', "Dominica": 'Dominica', "Estonia": 'Estónia', "Latvia": 'Letónia', "Solomon Islands": 'Ilhas Salomão', "Belgium": 'Bélgica', "Turkmenistan": 'Turquemenistão', "Papua New Guinea": 'Papua-Nova Guiné', "Saint Kitts and Nevis": 'São Cristóvão e Neves', "South Africa": 'África do Sul', "Nigeria": 'Nigéria', "Suriname": 'Suriname', "Bosnia and Herzegovina": 'Bósnia e Herzegovina', "Azerbaijan": 'Azerbaijão', "Lesotho": 'Lesoto', "Malaysia": 'Malásia', "Botswana": 'Botsuana', "Israel": 'Israel', "North Korea": 'Coreia do Norte', "Kazakhstan": 'Cazaquistão', "Togo": 'Togo', "Tajikistan": 'Tajiquistão', "Gabon": 'Gabão', "Iceland": 'Islândia', "Andorra": 'Andorra', "Saint Lucia": 'Santa Lúcia', "Moldova": 'Moldávia', "Bahrain": 'Barém', "Mauritius": 'Maurícia', "Kyrgyzstan": 'Quirguistão', "San Marino": 'San Marino', "Namibia": 'Namíbia', "Vanuatu": 'Vanuatu', "Saudi Arabia": 'Arábia Saudita', "Cape Verde": 'Cabo Verde', "Kiribati": 'Kiribati', "Marshall Islands": 'Ilhas Marshall', "United Arab Emirates": 'Emirados Árabes Unidos', "Jamaica": 'Jamaica', "Barbados": 'Barbados', "Palau": 'Palau', "Fiji": 'Fiji', "Chad": 'Chade', "Qatar": 'Catar', "Guinea-Bissau": 'Guiné-Bissau', "Palestine": 'Palestina', "Myanmar": 'Myanmar', "Singapore": 'Singapura', "Antigua and Barbuda": 'Antígua e Barbuda', "Federated States of Micronesia": 'Estados Federados da Micronésia', "Angola": 'Angola', "Eritrea": 'Eritreia', "Rwanda": 'Ruanda', "Sierra Leone": 'Serra Leoa', "São Tomé and Príncipe": 'São Tomé e Príncipe', "Comoros": 'Comores', "South Sudan": 'Sudão do Sul' },
    de: { "Ecuador": 'Ecuador', "Germany": 'Deutschland', "Canada": 'Kanada', "Tunisia": 'Tunesien', "Ethiopia": 'Äthiopien', "Syria": 'Syrien', "Senegal": 'Senegal', "United States": 'Vereinigte Staaten', "Poland": 'Polen', "Belarus": 'Belarus', "Ghana": 'Ghana', "Tanzania": 'Tansania', "Bulgaria": 'Bulgarien', "Norway": 'Norwegen', "Democratic Republic of the Congo": 'Demokratische Republik Kongo', "Guatemala": 'Guatemala', "Cyprus": 'Zypern', "France": 'Frankreich', "Egypt": 'Ägypten', "Italy": 'Italien', "Vatican City": 'Vatikanstadt', "Croatia": 'Kroatien', "Serbia": 'Serbien', "North Macedonia": 'Nordmazedonien', "Albania": 'Albanien', "Montenegro": 'Montenegro', "Algeria": 'Algerien', "Iran": 'Iran', "Mali": 'Mali', "Nepal": 'Nepal', "Brazil": 'Brasilien', "Honduras": 'Honduras', "Malta": 'Malta', "Panama": 'Panama', "Pakistan": 'Pakistan', "Argentina": 'Argentinien', "Australia": 'Australien', "Jerusalem (Site proposed by Jordan)": 'Jerusalem (von Jordanien vorgeschlagene Stätte)', "Guinea": 'Guinea', "Ivory Coast": 'Elfenbeinküste', "Morocco": 'Marokko', "Haiti": 'Haiti', "Libya": 'Libyen', "Seychelles": 'Seychellen', "Yemen": 'Jemen', "Sri Lanka": 'Sri Lanka', "Cuba": 'Kuba', "Costa Rica": 'Costa Rica', "Portugal": 'Portugal', "Afghanistan": 'Afghanistan', "India": 'Indien', "Sudan": 'Sudan', "Switzerland": 'Schweiz', "Peru": 'Peru', "Iraq": 'Irak', "Colombia": 'Kolumbien', "Malawi": 'Malawi', "Lebanon": 'Libanon', "Zimbabwe": 'Simbabwe', "Spain": 'Spanien', "Bangladesh": 'Bangladesch', "Benin": 'Benin', "Jordan": 'Jordanien', "Turkey": 'Türkei', "United Kingdom": 'Vereinigtes Königreich', "Slovenia": 'Slowenien', "Greece": 'Griechenland', "Hungary": 'Ungarn', "Cameroon": 'Kamerun', "Mexico": 'Mexiko', "Bolivia": 'Bolivien', "New Zealand": 'Neuseeland', "Oman": 'Oman', "People's Republic of China": 'Volksrepublik China', "Central African Republic": 'Zentralafrikanische Republik', "Laos": 'Laos', "Madagascar": 'Madagaskar', "Philippines": 'Philippinen', "Mauritania": 'Mauretanien', "Zambia": 'Sambia', "Dominican Republic": 'Dominikanische Republik', "Ukraine": 'Ukraine', "Russia": 'Russland', "Lithuania": 'Litauen', "Uzbekistan": 'Usbekistan', "Sweden": 'Schweden', "Niger": 'Niger', "Thailand": 'Thailand', "Finland": 'Finnland', "Romania": 'Rumänien', "Indonesia": 'Indonesien', "Mozambique": 'Mosambik', "Nicaragua": 'Nicaragua', "Czech Republic": 'Tschechien', "Slovakia": 'Slowakei', "Paraguay": 'Paraguay', "Venezuela": 'Venezuela', "Republic of Ireland": 'Irland', "Japan": 'Japan', "Cambodia": 'Kambodscha', "Vietnam": 'Vietnam', "El Salvador": 'El Salvador', "Uganda": 'Uganda', "Republic of the Congo": 'Republik Kongo', "Denmark": 'Dänemark', "Luxembourg": 'Luxemburg', "Georgia": 'Georgien', "Chile": 'Chile', "South Korea": 'Südkorea', "Kingdom of the Netherlands": 'Königreich der Niederlande', "Uruguay": 'Uruguay', "Burkina Faso": 'Burkina Faso', "The Gambia": 'Gambia', "Belize": 'Belize', "Mongolia": 'Mongolei', "Austria": 'Österreich', "Armenia": 'Armenien', "Kenya": 'Kenia', "Dominica": 'Dominica', "Estonia": 'Estland', "Latvia": 'Lettland', "Solomon Islands": 'Salomonen', "Belgium": 'Belgien', "Turkmenistan": 'Turkmenistan', "Papua New Guinea": 'Papua-Neuguinea', "Saint Kitts and Nevis": 'St. Kitts und Nevis', "South Africa": 'Südafrika', "Nigeria": 'Nigeria', "Suriname": 'Suriname', "Bosnia and Herzegovina": 'Bosnien und Herzegowina', "Azerbaijan": 'Aserbaidschan', "Lesotho": 'Lesotho', "Malaysia": 'Malaysia', "Botswana": 'Botswana', "Israel": 'Israel', "North Korea": 'Nordkorea', "Kazakhstan": 'Kasachstan', "Togo": 'Togo', "Tajikistan": 'Tadschikistan', "Gabon": 'Gabun', "Iceland": 'Island', "Andorra": 'Andorra', "Saint Lucia": 'St. Lucia', "Moldova": 'Moldau', "Bahrain": 'Bahrain', "Mauritius": 'Mauritius', "Kyrgyzstan": 'Kirgisistan', "San Marino": 'San Marino', "Namibia": 'Namibia', "Vanuatu": 'Vanuatu', "Saudi Arabia": 'Saudi-Arabien', "Cape Verde": 'Kap Verde', "Kiribati": 'Kiribati', "Marshall Islands": 'Marshallinseln', "United Arab Emirates": 'Vereinigte Arabische Emirate', "Jamaica": 'Jamaika', "Barbados": 'Barbados', "Palau": 'Palau', "Fiji": 'Fidschi', "Chad": 'Tschad', "Qatar": 'Katar', "Guinea-Bissau": 'Guinea-Bissau', "Palestine": 'Palästina', "Myanmar": 'Myanmar', "Singapore": 'Singapur', "Antigua and Barbuda": 'Antigua und Barbuda', "Federated States of Micronesia": 'Föderierte Staaten von Mikronesien', "Angola": 'Angola', "Eritrea": 'Eritrea', "Rwanda": 'Ruanda', "Sierra Leone": 'Sierra Leone', "São Tomé and Príncipe": 'São Tomé und Príncipe', "Comoros": 'Komoren', "South Sudan": 'Südsudan' },
    it: { "Ecuador": 'Ecuador', "Germany": 'Germania', "Canada": 'Canada', "Tunisia": 'Tunisia', "Ethiopia": 'Etiopia', "Syria": 'Siria', "Senegal": 'Senegal', "United States": 'Stati Uniti', "Poland": 'Polonia', "Belarus": 'Bielorussia', "Ghana": 'Ghana', "Tanzania": 'Tanzania', "Bulgaria": 'Bulgaria', "Norway": 'Norvegia', "Democratic Republic of the Congo": 'Repubblica Democratica del Congo', "Guatemala": 'Guatemala', "Cyprus": 'Cipro', "France": 'Francia', "Egypt": 'Egitto', "Italy": 'Italia', "Vatican City": 'Città del Vaticano', "Croatia": 'Croazia', "Serbia": 'Serbia', "North Macedonia": 'Macedonia del Nord', "Albania": 'Albania', "Montenegro": 'Montenegro', "Algeria": 'Algeria', "Iran": 'Iran', "Mali": 'Mali', "Nepal": 'Nepal', "Brazil": 'Brasile', "Honduras": 'Honduras', "Malta": 'Malta', "Panama": 'Panama', "Pakistan": 'Pakistan', "Argentina": 'Argentina', "Australia": 'Australia', "Jerusalem (Site proposed by Jordan)": 'Gerusalemme (sito proposto dalla Giordania)', "Guinea": 'Guinea', "Ivory Coast": 'Costa d’Avorio', "Morocco": 'Marocco', "Haiti": 'Haiti', "Libya": 'Libia', "Seychelles": 'Seychelles', "Yemen": 'Yemen', "Sri Lanka": 'Sri Lanka', "Cuba": 'Cuba', "Costa Rica": 'Costa Rica', "Portugal": 'Portogallo', "Afghanistan": 'Afghanistan', "India": 'India', "Sudan": 'Sudan', "Switzerland": 'Svizzera', "Peru": 'Perù', "Iraq": 'Iraq', "Colombia": 'Colombia', "Malawi": 'Malawi', "Lebanon": 'Libano', "Zimbabwe": 'Zimbabwe', "Spain": 'Spagna', "Bangladesh": 'Bangladesh', "Benin": 'Benin', "Jordan": 'Giordania', "Turkey": 'Turchia', "United Kingdom": 'Regno Unito', "Slovenia": 'Slovenia', "Greece": 'Grecia', "Hungary": 'Ungheria', "Cameroon": 'Camerun', "Mexico": 'Messico', "Bolivia": 'Bolivia', "New Zealand": 'Nuova Zelanda', "Oman": 'Oman', "People's Republic of China": 'Repubblica Popolare Cinese', "Central African Republic": 'Repubblica Centrafricana', "Laos": 'Laos', "Madagascar": 'Madagascar', "Philippines": 'Filippine', "Mauritania": 'Mauritania', "Zambia": 'Zambia', "Dominican Republic": 'Repubblica Dominicana', "Ukraine": 'Ucraina', "Russia": 'Russia', "Lithuania": 'Lituania', "Uzbekistan": 'Uzbekistan', "Sweden": 'Svezia', "Niger": 'Niger', "Thailand": 'Thailandia', "Finland": 'Finlandia', "Romania": 'Romania', "Indonesia": 'Indonesia', "Mozambique": 'Mozambico', "Nicaragua": 'Nicaragua', "Czech Republic": 'Repubblica Ceca', "Slovakia": 'Slovacchia', "Paraguay": 'Paraguay', "Venezuela": 'Venezuela', "Republic of Ireland": 'Irlanda', "Japan": 'Giappone', "Cambodia": 'Cambogia', "Vietnam": 'Vietnam', "El Salvador": 'El Salvador', "Uganda": 'Uganda', "Republic of the Congo": 'Repubblica del Congo', "Denmark": 'Danimarca', "Luxembourg": 'Lussemburgo', "Georgia": 'Georgia', "Chile": 'Cile', "South Korea": 'Corea del Sud', "Kingdom of the Netherlands": 'Regno dei Paesi Bassi', "Uruguay": 'Uruguay', "Burkina Faso": 'Burkina Faso', "The Gambia": 'Gambia', "Belize": 'Belize', "Mongolia": 'Mongolia', "Austria": 'Austria', "Armenia": 'Armenia', "Kenya": 'Kenya', "Dominica": 'Dominica', "Estonia": 'Estonia', "Latvia": 'Lettonia', "Solomon Islands": 'Isole Salomone', "Belgium": 'Belgio', "Turkmenistan": 'Turkmenistan', "Papua New Guinea": 'Papua Nuova Guinea', "Saint Kitts and Nevis": 'Saint Kitts e Nevis', "South Africa": 'Sudafrica', "Nigeria": 'Nigeria', "Suriname": 'Suriname', "Bosnia and Herzegovina": 'Bosnia ed Erzegovina', "Azerbaijan": 'Azerbaigian', "Lesotho": 'Lesotho', "Malaysia": 'Malesia', "Botswana": 'Botswana', "Israel": 'Israele', "North Korea": 'Corea del Nord', "Kazakhstan": 'Kazakistan', "Togo": 'Togo', "Tajikistan": 'Tagikistan', "Gabon": 'Gabon', "Iceland": 'Islanda', "Andorra": 'Andorra', "Saint Lucia": 'Santa Lucia', "Moldova": 'Moldavia', "Bahrain": 'Bahrein', "Mauritius": 'Mauritius', "Kyrgyzstan": 'Kirghizistan', "San Marino": 'San Marino', "Namibia": 'Namibia', "Vanuatu": 'Vanuatu', "Saudi Arabia": 'Arabia Saudita', "Cape Verde": 'Capo Verde', "Kiribati": 'Kiribati', "Marshall Islands": 'Isole Marshall', "United Arab Emirates": 'Emirati Arabi Uniti', "Jamaica": 'Giamaica', "Barbados": 'Barbados', "Palau": 'Palau', "Fiji": 'Figi', "Chad": 'Ciad', "Qatar": 'Qatar', "Guinea-Bissau": 'Guinea-Bissau', "Palestine": 'Palestina', "Myanmar": 'Myanmar', "Singapore": 'Singapore', "Antigua and Barbuda": 'Antigua e Barbuda', "Federated States of Micronesia": 'Stati Federati di Micronesia', "Angola": 'Angola', "Eritrea": 'Eritrea', "Rwanda": 'Ruanda', "Sierra Leone": 'Sierra Leone', "São Tomé and Príncipe": 'São Tomé e Príncipe', "Comoros": 'Comore', "South Sudan": 'Sudan del Sud' },
  };
  /*U10-DC-B8*/ function regionName(k) { var l = lang(); if (l === 'ja') return REGION_JA[k]; if (l === 'en') return REGION_EN[k]; return (REGION_I18N[l] || {})[k] || REGION_EN[k]; }
  /*U10-DC-B8*/ function catName(k) { var l = lang(); if (l === 'ja') return CAT_JA[k]; if (l === 'en') return CAT_EN[k]; return (CAT_I18N[l] || {})[k] || CAT_EN[k]; }
  /*U10-DC-B8*/ function countryName(c) { var l = lang(); if (l === 'ja') return c.ja; if (l === 'en') return c.en; return ((COUNTRY_I18N[l] || {})[c.en]) || c.en; }

  function lang() {
    var l = 'ja';
    try { l = localStorage.getItem('art-lang') || 'ja'; } catch (e) {}
    return LANGS.indexOf(l) >= 0 ? l : 'ja';
  }
  function ui() { return STR[lang()] || STR.en; }
  function nameOf(r) {
    var l = lang();
    return r.name[l] || r.name.en || '';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var state = { q: '', region: 'all', cat: 'all', danger: false, sort: 'new', shown: 120 };
  var histStack = [];

  var sec, wallEl, countEl, searchEl;
  function build() {
    sec = document.getElementById('heritageSec');
    if (!sec) return;
    wallEl = document.getElementById('hWall');
    countEl = document.getElementById('hCount');
    searchEl = document.getElementById('hSearch');
    var S = ui();
    document.getElementById('hBack').textContent = S.back;
    document.getElementById('hClose').textContent = S.close;
    document.getElementById('hZoomBtn').textContent = S.zoomOpen;
    document.getElementById('hZoomClose').textContent = S.close;
    document.getElementById('hZoomHint').textContent = S.zoomHint;
    document.getElementById('hTitle').textContent = S.title;
    document.getElementById('hSub').textContent = S.sub;
    searchEl.placeholder = S.searchPh;
    document.getElementById('hGrpRegion').textContent = S.grpRegion;
    document.getElementById('hGrpCat').textContent = S.grpCat;
    document.getElementById('hGrpState').textContent = S.grpState;
    document.getElementById('hGrpSort').textContent = S.grpSort;
    buildChips('hRegionChips', [['all', S.all]].concat(Object.keys(REGION_JA).map(function (k) {
      return [k, regionName(k)];
    })), 'region');
    buildChips('hCatChips', [['all', S.all], ['cultural', catName('cultural')],
      ['natural', catName('natural')], ['mixed', catName('mixed')]], 'cat');
    buildChips('hSortChips', [['new', S.sortNew], ['old', S.sortOld], ['name', S.sortName]], 'sort');
    var dBtn = document.getElementById('hDangerChip');
    dBtn.textContent = S.dangerOnly;
    dBtn.setAttribute('aria-pressed', state.danger ? 'true' : 'false');
    dBtn.onclick = function () { state.danger = !state.danger; state.shown = 120; dBtn.setAttribute('aria-pressed', state.danger ? 'true' : 'false'); render(); };
    searchEl.value = state.q;
    searchEl.oninput = function () { state.q = searchEl.value.trim().toLowerCase(); state.shown = 120; render(); };
    render();
  }
  function buildChips(id, items, key) {
    var box = document.getElementById(id);
    box.innerHTML = '';
    items.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.textContent = it[1];
      b.setAttribute('aria-pressed', state[key] === it[0] ? 'true' : 'false');
      b.onclick = function () { state[key] = it[0]; state.shown = 120; build(); };
      box.appendChild(b);
    });
  }
  function filtered() {
    var q = state.q;
    var out = DATA.filter(function (r) {
      if (state.region !== 'all' && r.region !== state.region) return false;
      if (state.cat !== 'all' && r.cat !== state.cat) return false;
      if (state.danger && !r.danger) return false;
      if (q) {
        var hay = '';
        LANGS.forEach(function (l) { hay += ' ' + (r.name[l] || ''); });
        r.countries.forEach(function (c) { hay += ' ' + c.ja + ' ' + c.en; });
        if (hay.toLowerCase().indexOf(q) < 0) return false;
      }
      return true;
    });
    if (state.sort === 'new') out.sort(function (a, b) { return b.year - a.year || a.id - b.id; });
    else if (state.sort === 'old') out.sort(function (a, b) { return a.year - b.year || a.id - b.id; });
    else out.sort(function (a, b) { return nameOf(a).localeCompare(nameOf(b), lang()); });
    return out;
  }
  function tileHTML(r) {
    var S = ui();
    var meta = r.countries.map(function (c) { return countryName(c); }).join(lang() === 'ja' ? '、' : ', ') +
      ' · ' + r.year + S.eraUnit + ' · ' + catName(r.cat) + (r.danger ? ' · ' + S.danger : '');
    var img = r.img
      ? '<div class="tile-img" data-bg="' + esc(r.img) + '" role="img" aria-label="' + esc(nameOf(r)) + '"></div>'
      : '<div class="tile-img h-nophoto"><span>' + esc(nameOf(r).slice(0, 1)) + '</span><em>' + esc(S.noPhoto) + '</em></div>';
    return img + '<div class="tile-cap"><p class="tile-title">' + esc(nameOf(r)) + '</p><p class="tile-meta">' + esc(meta) + '</p></div>';
  }
  function render() {
    var S = ui();
    var list = filtered();
    countEl.textContent = S.count(list.length, DATA.length);
    var show = list.slice(0, state.shown);
    wallEl.innerHTML = '';
    if (!show.length) {
      wallEl.innerHTML = '<p class="empty-note">' + esc(S.empty) + '</p>';
      return;
    }
    show.forEach(function (r) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'tile'; b.innerHTML = tileHTML(r);
      b.onclick = function () { openDetail(r, false); };
      wallEl.appendChild(b);
      var timg = b.querySelector('[data-bg]');
      if (timg) lazyBgEl(timg);
    });
    if (list.length > state.shown) {
      var more = document.createElement('button');
      more.type = 'button'; more.className = 'h-more'; more.textContent = S.more + ' (' + (list.length - state.shown) + ')';
      more.onclick = function () { state.shown += 240; render(); };
      wallEl.appendChild(more);
    }
  }

  /* ---------- detail ---------- */
  var detailEl, detailIn, current = null;
  function fact(dt, dd) { return '<div class="fact"><dt>' + esc(dt) + '</dt><dd>' + dd + '</dd></div>'; }
  function detailHTML(r) {
    var S = ui(), ja = lang() === 'ja';
    var name = nameOf(r);
    var sub = (lang() !== 'en' && r.name.en && r.name.en !== name) ? '<p class="d-artist">' + esc(r.name.en) + '</p>' : '';
    var sum = ja ? r.sumJa : (r.descEn || r.sumJa);
    var h = '';
    if (r.img) {
      h += '<div class="d-hero"><img id="hHeroImg" src="' + esc(r.img) + '" alt="' + esc(name) + '"></div>';
      h += '<p class="d-credit">' + esc(S.credit) + ': ' + esc(r.credit || 'Wikimedia Commons') + (r.license ? ' · ' + esc(r.license) : '') + '</p>';
    } else {
      h += '<div class="d-hero h-nophoto-hero"><span>' + esc(name.slice(0, 1)) + '</span><em>' + esc(S.noPhoto) + '</em></div>';
    }
    h += '<div class="d-head"><h2 class="d-title">' + esc(name) + '</h2>' + sub + '</div>';
    if (r.danger) h += '<p class="h-danger">' + esc(S.danger) + (r.dangerYear ? ' — ' + esc(S.dangerSince) + r.dangerYear : '') + '</p>';
    h += '<p class="d-sum">' + esc(sum) + '</p>';
    var crit = r.criteria.length ? r.criteria.map(function (c) { return '(' + c + ')'; }).join(' ') : '—';
    var area = r.areaHa ? (Number(r.areaHa).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' ' + S.ha) : '—';
    var comp = r.components > 1 ? (r.components + (ja ? ' ' + S.sites : (S.compWord || ' components'))) : '—';
    var coord = (r.lat != null) ? (Math.abs(r.lat).toFixed(4) + '° ' + (r.lat >= 0 ? 'N' : 'S') + ', ' + Math.abs(r.lon).toFixed(4) + '° ' + (r.lon >= 0 ? 'E' : 'W')) : '—';
    h += '<dl class="facts">' +
      fact(S.fCountry, esc(r.countries.map(function (c) { return countryName(c); }).join(ja ? '、' : ', ')) + (r.transboundary ? ' · ' + esc(S.trans) : '')) +
      fact(S.fRegion, esc(regionName(r.region))) +
      fact(S.fYear, r.year + (r.secondaryYears && String(r.secondaryYears) !== String(r.year) ? ' / ' + esc(String(r.secondaryYears)) : '')) +
      fact(S.fCat, esc(catName(r.cat)) + (r.components > 1 ? ' · ' + esc(S.serial) : '')) +
      fact(S.fCriteria, esc(crit)) +
      fact(S.fArea, esc(area)) +
      fact(S.fComp, esc(comp)) +
      fact(S.fCoord, esc(coord)) +
      '</dl>';
    var lens = ja ? r.lensJa : (r.lensEn || r.lensJa);
    h += '<section class="lens-sec"><h3>' + esc(S.lensTitle) + '</h3><div class="lens"><p>' + esc(lens) + '</p></div></section>';
    var off = '';
    if (!ja && r.descEn && r.descEn !== sum) off = r.descEn;
    if (lang() === 'es' && r.descEs) off = r.descEs;
    if (lang() === 'fr' && r.descFr) off = r.descFr;
    if (lang() === 'zh' && r.descZh) off = r.descZh;
    if (ja && r.descEn) off = r.descEn;
    if (off) {
      h += '<section class="lens-sec"><h3>' + esc(S.officialDesc) + '</h3><div class="lens"><p>' + esc(off) + '</p>' +
        (ja ? '<p class="h-note">' + esc(S.descNote) + '</p>' : '') + '</div></section>';
    }
    h += '<p class="h-links"><a href="https://whc.unesco.org/en/list/' + r.id + '" target="_blank" rel="noopener">' + esc(S.unescoPage) + '</a>' +
      (r.qid ? ' · <a href="https://www.wikidata.org/wiki/' + esc(r.qid) + '" target="_blank" rel="noopener">' + esc(S.wikidata) + '</a>' : '') + '</p>';
    var rel = DATA.filter(function (x) { return x.region === r.region && x.id !== r.id; })
      .sort(function (a, b) { return Math.abs(a.year - r.year) - Math.abs(b.year - r.year); }).slice(0, 8);
    if (rel.length) {
      h += '<section class="lens-sec"><h3>' + esc(S.related) + '</h3><div class="rel-row">';
      rel.forEach(function (x) {
        h += '<button type="button" class="rel" data-rel="' + x.id + '">' +
          (x.img ? '<div class="rel-img" style="background-image:url(' + esc(x.img) + ')"></div>' : '<div class="rel-img h-nophoto"><span>' + esc(nameOf(x).slice(0, 1)) + '</span></div>') +
          '<p>' + esc(nameOf(x)) + '</p></button>';
      });
      h += '</div></section>';
    }
    return h;
  }
  function openDetail(r, push) {
    if (!whcDetailMerged) { ensureWhcDetail().then(function () { openDetailNow(r, push); }); return; }
    openDetailNow(r, push);
  }
  function openDetailNow(r, push) {
    if (current && push !== true) histStack.push(current);
    current = r;
    detailIn.innerHTML = detailHTML(r);
    detailEl.hidden = false;
    detailEl.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    document.getElementById('hBack').style.visibility = histStack.length ? 'visible' : 'hidden';
    var hero = document.getElementById('hHeroImg');
    if (hero) hero.onclick = function () { openZoom(r); };
    detailIn.querySelectorAll('[data-rel]').forEach(function (el) {
      el.onclick = function () {
        var t = DATA.find(function (x) { return x.id === Number(el.getAttribute('data-rel')); });
        if (t) openDetail(t, false);
      };
    });
  }
  function closeDetail() {
    detailEl.hidden = true; current = null; histStack = [];
    document.body.style.overflow = '';
  }
  function backDetail() {
    var prev = histStack.pop();
    if (prev) { current = null; openDetail(prev, true); }
    document.getElementById('hBack').style.visibility = histStack.length ? 'visible' : 'hidden';
  }

  /* ---------- zoom ---------- */
  var zoomEl, zoomImg, zScale = 1, zX = 0, zY = 0;
  function applyZ() { zoomImg.style.transform = 'translate(-50%,-50%) translate(' + zX + 'px,' + zY + 'px) scale(' + zScale + ')'; }
  function openZoom(r) {
    if (!r.img) return;
    document.getElementById('hZoomTitle').textContent = nameOf(r);
    zoomImg.src = r.img; zScale = 1; zX = 0; zY = 0; applyZ();
    zoomEl.hidden = false;
  }
  function initZoom() {
    var stage = document.getElementById('hZoomStage');
    var pts = {};
    stage.addEventListener('wheel', function (e) {
      e.preventDefault();
      zScale = Math.min(6, Math.max(1, zScale * (e.deltaY < 0 ? 1.15 : 0.87))); applyZ();
    }, { passive: false });
    stage.addEventListener('pointerdown', function (e) { pts[e.pointerId] = { x: e.clientX, y: e.clientY }; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return;
      var p = pts[e.pointerId];
      if (Object.keys(pts).length === 1) { zX += e.clientX - p.x; zY += e.clientY - p.y; }
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(pts).length === 2) {
        var arr = Object.values(pts);
        var d = Math.hypot(arr[0].x - arr[1].x, arr[0].y - arr[1].y);
        if (stage._pd) { zScale = Math.min(6, Math.max(1, zScale * d / stage._pd)); }
        stage._pd = d;
      }
      applyZ();
    });
    function up(e) { delete pts[e.pointerId]; if (!Object.keys(pts).length) stage._pd = null; }
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    document.getElementById('hZoomClose').onclick = function () { zoomEl.hidden = true; };
  }

  function init() {
    detailEl = document.getElementById('hDetail');
    detailIn = document.getElementById('hDetailIn');
    zoomEl = document.getElementById('hZoom');
    zoomImg = document.getElementById('hZoomImg');
    if (!detailEl) return;
    document.getElementById('hClose').onclick = closeDetail;
    document.getElementById('hBack').onclick = backDetail;
    document.getElementById('hZoomBtn').onclick = function () { if (current) openZoom(current); };
    var sel = document.getElementById('langSel');
    if (sel) sel.addEventListener('change', function () { setTimeout(function () { build(); if (current) openDetail(current, true); }, 30); });
    // follow the study tab: the heritage section belongs to the collection view
    var bS = document.getElementById('artTabStudy'), bM = document.getElementById('artTabMain');
    if (bS) bS.addEventListener('click', function () { sec.style.display = 'none'; });
    if (bM) bM.addEventListener('click', function () { sec.style.display = ''; });
    initZoom();
    build();
  }
  /* universe-deeplink hook (2026-12-24): open a heritage detail by UNESCO id. */
  window.ART_openHeritage = function (id) {
    var r = DATA.find(function (x) { return String(x.id) === String(id); });
    if (!r) return false;
    openDetail(r);
    return true;
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
