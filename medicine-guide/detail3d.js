/* ==== DC-F4 fullscreen guard: LayerFSGuard inline expansion (layer-library/guard/fullscreen-guard.js v1.0.0, 2026-12-25) ==== */
if (!window.LayerFSGuard) {
/* LayerFSGuard — 全画面ガード（欠陥クラス DC-F4 の共通実装）
 *
 * 目的：全画面系が2本指操作でズレて復帰不能になる欠陥（ブラウザ側ピンチズーム／
 * スクロールとの競合、カメラの無制限化、部分リセット）を、全画面面で共通に防ぐ。
 *
 * 合格条件（DC-F4）：
 *  (1) 全画面中はページがジェスチャを完全所有する
 *      （touch-action:none、iOS の gesture イベント抑止、はみ出しスクロール遮断、
 *        全画面面に限った viewport ズーム無効化）。
 *  (2) アプリ側カメラ（移動・拡大・回転）は範囲制限され、対象が画面外へ消えない。
 *  (3) 視点リセットは位置・拡大・回転の全部を既定に戻す1操作。
 *      ダブルタップでのリセットも共通作法とする。
 *
 * 使い方（依存なし・素の JS）：
 *   var h = LayerFSGuard.lock(stageEl, { onReset: resetView });
 *   ... 全画面を抜けたら h.unlock();
 *   常時全画面の面（1画面ゲーム等）は読み込み直後に lock してよい。
 *
 * カメラを持つ面は自前のカメラ状態を clampCam で制限すること：
 *   cam = LayerFSGuard.clampCam(cam, { minZoom:.5, maxZoom:3,
 *          panX: LayerFSGuard.panLimit(vw, cw, cam.zoom, 40), ... });
 * リセットは「既定値オブジェクトを丸ごと代入し直す」形にし、回転だけ等の
 * 部分リセットにしないこと（部分リセットは DC-F4 の欠陥そのもの）。
 *
 * 注意：このファイル内に script 終了タグの文字列を書かないこと
 * （ページへインライン展開したときパーサが壊れる。motion/spring.js と同じ作法）。
 */
window.LayerFSGuard = (function () {
  'use strict';

  var STYLE_ID = 'fsg-style-v1';
  var VERSION = '1.0.0';

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent =
      'html.fsg-on, html.fsg-on body { overscroll-behavior: none !important; }' +
      '.fsg-root, .fsg-root * { touch-action: none !important; }' +
      /* v1.1 (2026-12-30): inside a fullscreen layer, drags and long
         presses are camera controls, never text gestures — suppress
         text selection and the iOS long-press callout at the root.
         Form fields keep normal text behaviour. */
      '.fsg-root, .fsg-root * { -webkit-user-select: none !important; user-select: none !important; -webkit-touch-callout: none !important; }' +
      '.fsg-root img { -webkit-user-drag: none !important; }' +
      '.fsg-root input, .fsg-root textarea { -webkit-user-select: text !important; user-select: text !important; -webkit-touch-callout: default !important; }';
    (document.head || document.documentElement).appendChild(st);
  }

  function viewportMeta() {
    return document.querySelector('meta[name="viewport"]');
  }

  /* ---- カメラ制限ヘルパー -------------------------------------------- */
  // cam: {x, y, zoom, rot}（rot は度。使わない面は省略可）
  // lim: {minZoom, maxZoom, panX, panY, rotMin, rotMax}
  //      panX/panY は数値（そのズームでの許容パン量）。rotMin/rotMax が
  //      両方 null の面は回転を制限しない（ただしリセットは既定へ戻す）。
  function clampCam(cam, lim) {
    var out = { x: cam.x || 0, y: cam.y || 0, zoom: cam.zoom == null ? 1 : cam.zoom };
    if (cam.rot != null) out.rot = cam.rot;
    lim = lim || {};
    if (lim.minZoom != null) out.zoom = Math.max(lim.minZoom, out.zoom);
    if (lim.maxZoom != null) out.zoom = Math.min(lim.maxZoom, out.zoom);
    if (lim.panX != null) out.x = Math.max(-lim.panX, Math.min(lim.panX, out.x));
    if (lim.panY != null) out.y = Math.max(-lim.panY, Math.min(lim.panY, out.y));
    if (out.rot != null && lim.rotMin != null && lim.rotMax != null) {
      out.rot = Math.max(lim.rotMin, Math.min(lim.rotMax, out.rot));
    }
    return out;
  }

  // コンテンツが画面外へ消えないパン上限：
  // 表示幅 view、コンテンツ幅 content（ズーム前）、現在ズーム zoom、余白 margin。
  // コンテンツの方が小さい場合は margin だけ動ける（中央寄せの遊び）。
  function panLimit(view, content, zoom, margin) {
    var over = (content * (zoom || 1) - view) / 2;
    return Math.max(0, over) + (margin || 0);
  }

  /* ---- ロック本体 ------------------------------------------------------ */
  function lock(root, opts) {
    opts = opts || {};
    injectStyle();
    var doc = document, rootEl = doc.documentElement;
    var breaches = [];           // visualViewport の異常検知ログ（検証用）
    var saved = {
      meta: null, metaExisted: false,
      htmlOverflow: rootEl.style.overflow,
      bodyOverflow: doc.body ? doc.body.style.overflow : ''
    };
    var meta = viewportMeta();
    if (meta) {
      saved.meta = meta.getAttribute('content');
      saved.metaExisted = true;
      var c = saved.meta || '';
      if (!/maximum-scale/.test(c)) {
        meta.setAttribute('content', c + (c ? ', ' : '') + 'maximum-scale=1.0, user-scalable=no');
      }
    }
    rootEl.classList.add('fsg-on');
    if (root) root.classList.add('fsg-root');
    // lockScroll:false は「ページ自体のスクロールが正当な面」（1画面に収まらない
    // ゲーム画面等）用。その場合もジェスチャ所有と viewport ロックは効く。
    if (opts.lockScroll !== false) {
      rootEl.style.overflow = 'hidden';
      if (doc.body) doc.body.style.overflow = 'hidden';
    }

    function onGesture(e) { e.preventDefault(); }
    function onTouchMove(e) {
      // 2本指以上の移動はページ側（アプリのカメラ）が所有する。
      // ブラウザ／WebView 側のズーム・スクロールへ渡さない。
      if (e.touches && e.touches.length >= 2) e.preventDefault();
    }
    function onWheel(e) {
      // デスクトップのトラックパッドピンチは ctrl+wheel で来る
      if (e.ctrlKey) e.preventDefault();
    }
    function onVV() {
      var vv = window.visualViewport;
      if (vv && vv.scale > 1.05) {
        breaches.push({ t: Date.now(), scale: vv.scale, offX: vv.offsetLeft, offY: vv.offsetTop });
        try { window.scrollTo(0, 0); } catch (err) {}
        if (opts.onBreach) opts.onBreach(vv);
      }
    }
    doc.addEventListener('gesturestart', onGesture, false);
    doc.addEventListener('gesturechange', onGesture, false);
    doc.addEventListener('gestureend', onGesture, false);
    doc.addEventListener('touchmove', onTouchMove, { passive: false, capture: true });
    doc.addEventListener('wheel', onWheel, { passive: false, capture: true });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', onVV);

    // ダブルタップでリセット（操作系の上のタップは除く）
    var lastTap = null;
    function isControl(t) {
      return !!(t && t.closest && t.closest('button, a, input, select, textarea, [data-fsg-keep]'));
    }
    function onTouchEnd(e) {
      if (opts.doubleTapReset === false || !opts.onReset) return;
      if (e.touches && e.touches.length > 0) return; // まだ指が残っている
      var t = e.target;
      if (!root || !root.contains(t) || isControl(t)) { lastTap = null; return; }
      var now = Date.now();
      if (lastTap && now - lastTap < 320) {
        lastTap = null;
        opts.onReset('doubletap');
      } else {
        lastTap = now;
      }
    }
    function onDblClick(e) {
      if (opts.doubleTapReset === false || !opts.onReset) return;
      if (!root || !root.contains(e.target) || isControl(e.target)) return;
      opts.onReset('dblclick');
    }
    if (root) {
      root.addEventListener('touchend', onTouchEnd, false);
      root.addEventListener('dblclick', onDblClick, false);
    }

    var unlocked = false;
    return {
      version: VERSION,
      breaches: breaches,
      reset: function (src) { if (opts.onReset) opts.onReset(src || 'api'); },
      unlock: function () {
        if (unlocked) return;
        unlocked = true;
        doc.removeEventListener('gesturestart', onGesture, false);
        doc.removeEventListener('gesturechange', onGesture, false);
        doc.removeEventListener('gestureend', onGesture, false);
        doc.removeEventListener('touchmove', onTouchMove, { capture: true });
        doc.removeEventListener('wheel', onWheel, { capture: true });
        if (window.visualViewport) window.visualViewport.removeEventListener('resize', onVV);
        if (root) {
          root.removeEventListener('touchend', onTouchEnd, false);
          root.removeEventListener('dblclick', onDblClick, false);
          root.classList.remove('fsg-root');
        }
        rootEl.classList.remove('fsg-on');
        rootEl.style.overflow = saved.htmlOverflow;
        if (doc.body) doc.body.style.overflow = saved.bodyOverflow;
        var m = viewportMeta();
        if (m && saved.metaExisted) m.setAttribute('content', saved.meta);
      }
    };
  }

  return { lock: lock, clampCam: clampCam, panLimit: panLimit, version: VERSION };
})();

}
/* ==== end LayerFSGuard ==== */

/* ============================================================
   Detail-page 3D structure viewer (add-on; does not modify the
   existing map/guide code).
   - Adds a single-molecule ball-and-stick 3D viewer to the
     ingredient detail (core + extended) chemistry section and to
     Famous Compounds cards, for every item that has real 3D data
     in the structure map (map3d-data.js, window.__MAP3D__.mol).
   - Geometry, CPK colours/radii, PCA normalisation, materials,
     lights and environment are the map's own (map3d.js buildView /
     molLocal / addLights / makeEnvTexture), so the molecule shown
     here is the same molecule, drawn the same way, as on the map.
   - three.js + map3d-data.js load lazily, only when a viewer is
     first opened. Rendering runs only while the viewer is open
     and on screen; closing the detail disposes the renderer.
   - Interaction grammar (guide-wide rule): in the detail page a
     vertical one-finger swipe always scrolls the page (canvas is
     touch-action: pan-y, so horizontal drags rotate); zoom lives
     in the fullscreen layer (drag + pinch + wheel there).
   - KEYS3D is the key set of window.__MAP3D__.mol, generated from
     map3d-data.js at build time (2026-12-24, 422 keys). Items in
     __MAP3D_IDS__ but not in mol (the 24 flat/2D-only entries)
     intentionally get no viewer; the viewer also re-verifies the
     data after load and removes itself if a molecule is missing.
   ============================================================ */
(function () {
  'use strict';

  var KEYS3D = {};
  ('acetaminophen,acyclovir_cream,allantoin,amlodipine,amoxicillin,apixaban,aspirin,atorvastatin,betamethasone,bisacodyl,bromhexine,caffeine,cetirizine,chlorhexidine,chlorpheniramine,clopidogrel,clotrimazole,codeine,dextromethorphan,diclofenac_gel,diphenhydramine,donepezil,doxylamine,famotidine,felbinac,fexofenadine,fm:6-gingerol,fm:6-shogaol,fm:acetaldehyde,fm:acetic-acid,fm:acetone,fm:acetylcholine,fm:acyclovir,fm:adenine,fm:adenosine,fm:aflatoxin-b1,fm:alanine,fm:allantoin,fm:allicin,fm:allyl-isothiocyanate,fm:alpha-linolenic-acid,fm:alpha-lipoic-acid,fm:alpha-tocopherol,fm:ambroxide,fm:amygdalin,fm:anandamide,fm:anethole,fm:apigenin,fm:arachidonic-acid,fm:arbutin,fm:arginine,fm:ascorbic-acid,fm:asparagine,fm:aspartame,fm:aspartic-acid,fm:astaxanthin,fm:atp,fm:azelaic-acid,fm:benzaldehyde,fm:benzoic-acid,fm:benzoyl-peroxide,fm:benzyl-alcohol,fm:beta-alanine,fm:beta-carotene,fm:beta-ionone,fm:betanin,fm:bht,fm:bilirubin,fm:biotin,fm:bixin,fm:caffeic-acid,fm:caffeine,fm:camphor,fm:capsaicin,fm:capsanthin,fm:carminic-acid,fm:carvone,fm:catechin,fm:cbd,fm:chlorogenic-acid,fm:chlorophyll-a,fm:cholesterol,fm:choline,fm:cinnamaldehyde,fm:citral,fm:citric-acid,fm:citronellol,fm:citrulline,fm:coenzyme-q10,fm:cortisol,fm:coumarin,fm:creatine,fm:creatinine,fm:crocin,fm:curcumin,fm:cyanidin,fm:cysteine,fm:cytosine,fm:d-limonene,fm:daidzein,fm:dha,fm:dhea,fm:diacetyl,fm:domoic-acid,fm:dopamine,fm:edta,fm:egcg,fm:ellagic-acid,fm:epa,fm:epicatechin,fm:epinephrine,fm:erythorbic-acid,fm:erythritol,fm:estradiol,fm:ethanol,fm:ethyl-acetate,fm:ethyl-butyrate,fm:ethyl-maltol,fm:ethyl-vanillin,fm:ethylene-glycol,fm:eucalyptol,fm:eugenol,fm:ferulic-acid,fm:folic-acid,fm:formaldehyde,fm:fructose,fm:fucoxanthin,fm:furaneol,fm:gaba,fm:galactose,fm:gallic-acid,fm:genistein,fm:geosmin,fm:geraniol,fm:glucose,fm:glutamic-acid,fm:glutamine,fm:glycerol,fm:glycine,fm:glycolic-acid,fm:glycyrrhizin,fm:guanine,fm:guanylic-acid,fm:heme,fm:hesperidin,fm:histamine,fm:histidine,fm:humulone,fm:hydrogen-peroxide,fm:indole,fm:inosinic-acid,fm:inositol,fm:isoamyl-acetate,fm:isoamyl-alcohol,fm:isoleucine,fm:isopropyl-alcohol,fm:kaempferol,fm:kojic-acid,fm:l-carnitine,fm:l-theanine,fm:lactic-acid,fm:lactose,fm:leucine,fm:limonin,fm:linalool,fm:linoleic-acid,fm:lutein,fm:lycopene,fm:lysine,fm:malic-acid,fm:maltitol,fm:maltol,fm:maltose,fm:melatonin,fm:menthol,fm:methanol,fm:methionine,fm:methyl-anthranilate,fm:methylparaben,fm:minoxidil,fm:muscone,fm:naringin,fm:natamycin,fm:niacin,fm:niacinamide,fm:nicotine,fm:norepinephrine,fm:oleic-acid,fm:oleuropein,fm:oxytocin,fm:palmitic-acid,fm:panthenol,fm:pantothenic-acid,fm:phenethyl-alcohol,fm:phenoxyethanol,fm:phenylalanine,fm:piperine,fm:progesterone,fm:proline,fm:propionic-acid,fm:propyl-gallate,fm:propylene-glycol,fm:punicalagin,fm:pyridoxine,fm:quercetin,fm:quinine,fm:resveratrol,fm:retinol,fm:riboflavin,fm:rosmarinic-acid,fm:rutin,fm:saccharin,fm:salicylic-acid,fm:saxitoxin,fm:serine,fm:serotonin,fm:sinigrin,fm:solanine,fm:sorbic-acid,fm:sorbitol,fm:squalane,fm:squalene,fm:stevioside,fm:succinic-acid,fm:sucralose,fm:sucrose,fm:sulforaphane,fm:tartaric-acid,fm:taurine,fm:testosterone,fm:tetrodotoxin,fm:thc,fm:theobromine,fm:thiamine,fm:threonine,fm:thymine,fm:thymol,fm:thyroxine,fm:tranexamic-acid,fm:trehalose,fm:triiodothyronine,fm:tryptophan,fm:tyrosine,fm:uracil,fm:urea,fm:uric-acid,fm:valine,fm:vanillin,fm:vitamin-b12,fm:vitamin-d2,fm:vitamin-d3,fm:vitamin-k1,fm:vitamin-k2,fm:xylitol,fm:zeaxanthin,glycyrrhetinic_acid,guaifenesin,hydrocortisone,ibuprofen,indomethacin,lemborexant,levothyroxine,loperamide,loratadine,losartan,loxoprofen,melatonin,metformin,minoxidil,naproxen,nicotine,omeprazole,oseltamivir,oxymetazoline,permethrin,phenothrin,pilocarpine,prednisolone,pseudoephedrine,ramelteon,rocuronium,salicylic_acid,sertraline,sulfamethoxazole_eye,sumatriptan,suvorexant,topiroxostat,tranexamic_acid,vitamin_d,warfarin,x_acetic_acid_otic,x_acetylcysteine,x_aciclovir_topical,x_acrivastine,x_adapalene,x_allantoin,x_amorolfine,x_antazoline_ophthalmic,x_azelaic_acid,x_azelastine,x_azulene_oral,x_beclomethasone_dipropionate_nasal,x_benfotiamine,x_benproperine,x_benzocaine_lozenge,x_benzocaine_oral,x_benzoyl_peroxide,x_benzydamine,x_berberine,x_betamethasone_valerate_topical,x_bifonazole,x_biotin,x_brompheniramine,x_budesonide_nasal,x_butenafine,x_caffeine_wakefulness,x_camphor_topical,x_capsaicin,x_carbinoxamine,x_chlorhexidine_mouthwash,x_chlorhexidine_topical,x_chlorzoxazone,x_cimetidine,x_cinnarizine,x_clemastine,x_clobetasone_butyrate,x_cloperastine,x_coenzyme_q10,x_crotamiton,x_cyclizine,x_cytisine,x_dexamethasone_oral_ointment,x_dexamethasone_topical,x_dicyclomine,x_dihydrocodeine,x_dl_methylephedrine,x_docosanol,x_doxylamine,x_doxylamine_cold_use,x_ebastine,x_epinastine,x_esomeprazole,x_ethenzamide,x_eugenol,x_felbinac_topical,x_flurbiprofen_lozenge,x_folic_acid,x_fursultiamine,x_glucosamine,x_glutathione,x_glycerin_enema_suppository,x_glycyrrhizin,x_hexylresorcinol,x_hydroquinone,x_ibuprofen_piconol,x_ibuprofen_topical,x_indometacin_topical,x_inositol,x_isopropylantipyrine,x_ketoconazole,x_ketoprofen_topical,x_ketotifen,x_l_cysteine,x_l_menthol_topical,x_lactulose,x_lansoprazole,x_levocetirizine,x_levonorgestrel_ec,x_lidocaine_topical,x_mebeverine,x_meclizine,x_mequitazine,x_methocarbamol,x_miconazole,x_minoxidil,x_mometasone_furoate_nasal,x_neomycin_topical,x_niacin,x_nicotine,x_noscapine,x_olopatadine,x_orlistat,x_ornithine,x_pantothenic_acid,x_penciclovir,x_permethrin,x_pheniramine_maleate_ophthalmic_combination,x_phenylephrine_oral,x_piroxicam_topical,x_pramoxine,x_prednisolone_valerate_acetate,x_promethazine,x_promethazine_cold_cough_use,x_pyridoxine,x_racecadotril,x_riboflavin,x_salicylic_acid,x_sorbitol,x_sulfur_topical,x_taurine,x_terbinafine,x_tetrahydrozoline_ophthalmic,x_thiamine,x_tioconazole,x_tipepidine,x_tocopherol_acetate,x_tolnaftate,x_tranexamic_acid_throat_otc_use,x_triamcinolone_acetonide_nasal,x_triamcinolone_acetonide_oral,x_trimebutine,x_triprolidine,x_undecylenic_acid,x_urea_topical,x_ursodeoxycholic_acid,x_ursodeoxycholic_acid_2,x_vitamin_a,x_vitamin_c,x_vitamin_d,x_vitamin_e,x_xylometazoline,zolpidem,carbamide_peroxide,carpronium,dimenhydrinate,ketotifen_eye,x_carbamide_peroxide_otic,x_cetylpyridinium_chloride,x_cetylpyridinium_chloride_mouthwash,x_cromolyn_sodium,x_dequalinium_chloride,x_dipotassium_glycyrrhizate,x_docusate_sodium,x_hyoscine_butylbromide,x_hyoscine_hydrobromide,x_magnesium_citrate,x_sodium_gualenate,x_trolamine_salicylate,fm:sodium-lauryl-sulfate,fm:acesulfame-potassium').split(',').forEach(function (k) { KEYS3D[k] = 1; });

  var T = {
    openBtn: { ja: '3D構造式を見る', en: 'View 3D structure', ko: '3D 구조 보기', es: 'Ver estructura 3D', fr: 'Voir la structure 3D', zh: '查看3D结构', zht: '查看3D結構', pt: 'Ver estrutura 3D', de: '3D-Struktur ansehen', it: 'Vedi struttura 3D' },
    closeBtn: { ja: '3Dを閉じる', en: 'Close 3D', ko: '3D 닫기', es: 'Cerrar 3D', fr: 'Fermer la 3D', zh: '关闭3D', zht: '關閉3D', pt: 'Fechar 3D', de: '3D schließen', it: 'Chiudi 3D' },
    loading: { ja: '読み込み中…', en: 'Loading…', ko: '불러오는 중…', es: 'Cargando…', fr: 'Chargement…', zh: '加载中…', zht: '載入中…', pt: 'Carregando…', de: 'Lädt…', it: 'Caricamento…' },
    hint: { ja: 'ドラッグで回転', en: 'Drag to rotate', ko: '드래그하여 회전', es: 'Arrastra para girar', fr: 'Glisser pour tourner', zh: '拖动旋转', zht: '拖動旋轉', pt: 'Arraste para girar', de: 'Ziehen zum Drehen', it: 'Trascina per ruotare' },
    hintFs: { ja: 'ドラッグで回転 ・ ピンチ／ホイールで拡大', en: 'Drag to rotate · pinch or scroll to zoom', ko: '드래그하여 회전 · 핀치/휠로 확대', es: 'Arrastra para girar · pellizca o rueda para ampliar', fr: 'Glisser pour tourner · pincer ou molette pour zoomer', zh: '拖动旋转 · 双指捏合或滚轮缩放', zht: '拖動旋轉 · 雙指捏合或滾輪縮放', pt: 'Arraste para girar · pinça ou roda para ampliar', de: 'Ziehen zum Drehen · Pinch oder Rad zum Zoomen', it: 'Trascina per ruotare · pizzica o rotella per zoomare' },
    fsBtn: { ja: '全画面', en: 'Fullscreen', ko: '전체 화면', es: 'Pantalla completa', fr: 'Plein écran', zh: '全屏', zht: '全螢幕', pt: 'Tela cheia', de: 'Vollbild', it: 'Schermo intero' },
    fsClose: { ja: '閉じる', en: 'Close', ko: '닫기', es: 'Cerrar', fr: 'Fermer', zh: '关闭', zht: '關閉', pt: 'Fechar', de: 'Schließen', it: 'Chiudi' }
  };
  function lang() {
    var l = window.LANG || document.documentElement.getAttribute('lang') || 'ja';
    return T.openBtn[l] ? l : 'en';
  }
  function tt(key) { var o = T[key]; var l = lang(); return o[l] || o.en || o.ja; }

  /* ---------------- styles ---------------- */
  var css = ''
    + '.d3d{margin:10px 0 2px;text-align:center}'
    + '.d3d-stage{margin-top:10px;background:var(--surface2);border:1px solid var(--line);border-radius:12px;padding:10px;text-align:left}'
    + '.d3d-cv{display:block;width:100%;height:min(74vw,320px);border-radius:8px;touch-action:pan-y;cursor:grab}'
    + '.d3d-cv:active{cursor:grabbing}'
    + '.d3d-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:8px}'
    + '.d3d-hint{font-size:.74rem;color:var(--ink2)}'
    + '.d3d-fsbtn{flex:0 0 auto;font:inherit;font-size:.78rem;font-weight:700;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:999px;padding:6px 14px;cursor:pointer;min-height:32px}'
    + '.d3d-fslayer{position:fixed;inset:0;z-index:100010;background:var(--bg);display:flex;flex-direction:column;padding:calc(10px + env(safe-area-inset-top,0px)) calc(10px + env(safe-area-inset-right,0px)) calc(10px + env(safe-area-inset-bottom,0px)) calc(10px + env(safe-area-inset-left,0px))}'
    + '.d3d-fslayer[hidden]{display:none}'
    + '.d3d-fslayer .d3d-stage{flex:1;display:flex;flex-direction:column;margin-top:0}'
    + '.d3d-fslayer .d3d-cv{flex:1;height:auto;touch-action:none}'
    + '.d3d-fsclose{align-self:flex-end;font:inherit;font-size:.85rem;font-weight:800;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:999px;padding:8px 18px;cursor:pointer;min-height:40px;margin-bottom:10px}';
  var styleEl = document.createElement('style');
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  /* ---------------- lazy libraries ---------------- */
  var libState = 0; /* 0 idle, 1 loading, 2 ready, 3 failed */
  var libWaiters = [];
  function loadScript(src, cb) {
    var s = document.createElement('script');
    s.src = src;
    s.onload = function () { cb(null); };
    s.onerror = function () { cb(new Error('load failed: ' + src)); };
    document.head.appendChild(s);
  }
  function ensureLibs(cb) {
    if (typeof THREE !== 'undefined' && window.__MAP3D__) { libState = 2; cb(true); return; }
    libWaiters.push(cb);
    if (libState === 1) return;
    libState = 1;
    var step2 = function () {
      if (window.__MAP3D__) { done(true); return; }
      loadScript('map3d-data.js', function (e) { done(!e && !!window.__MAP3D__); });
    };
    var done = function (ok) {
      libState = ok ? 2 : 3;
      var ws = libWaiters; libWaiters = [];
      ws.forEach(function (f) { try { f(ok); } catch (e) {} });
    };
    if (typeof THREE !== 'undefined') step2();
    else loadScript('../shared/three-r128.min.js', function (e) { if (e || typeof THREE === 'undefined') done(false); else step2(); });
  }

  /* ---------------- molecule data (map's own records) ---------------- */
  function molFor(key) {
    var D = window.__MAP3D__;
    if (!D || !D.mol) return null;
    var e = D.mol[key];
    if (!e) return null;
    var src = e.reuse ? D.mol[e.reuse] : e;
    if (!src || !src.el || !src.p || !src.b) return null;
    var atoms = src.el.map(function (el, i) {
      return { e: el, x: src.p[i * 3], y: src.p[i * 3 + 1], z: src.p[i * 3 + 2] };
    });
    var bonds = [];
    for (var i = 0; i < src.b.length; i += 3) bonds.push([src.b[i], src.b[i + 1], src.b[i + 2]]);
    return { atoms: atoms, bonds: bonds };
  }

  /* ---------------- map-identical geometry/materials ---------------- */
  var ELEM = {
    H:  { c: 0xf4f5f6, r: 0.30 }, C:  { c: 0x22262d, r: 0.42 }, N:  { c: 0x1f56d8, r: 0.42 },
    O:  { c: 0xe01e1e, r: 0.42 }, S:  { c: 0xf2b705, r: 0.55 }, Cl: { c: 0x1faa3c, r: 0.55 },
    F:  { c: 0x9fd44a, r: 0.38 }, P:  { c: 0x8e44ad, r: 0.55 }, Br: { c: 0x8f2d1e, r: 0.58 },
    I:  { c: 0x940094, r: 0.62 }, Na: { c: 0xab5cf2, r: 0.60 }, K:  { c: 0x8f4bd7, r: 0.68 },
    Ca: { c: 0x909090, r: 0.60 }, Mg: { c: 0x8aff00, r: 0.55 }, Zn: { c: 0x7d80b0, r: 0.48 },
    Fe: { c: 0xe06633, r: 0.50 }, Se: { c: 0xffa100, r: 0.50 }, Si: { c: 0xf0c8a0, r: 0.50 },
    Al: { c: 0xbfa6a6, r: 0.50 }, Co: { c: 0xf090a0, r: 0.48 }, Bi: { c: 0x9e4fb5, r: 0.60 },
    B:  { c: 0xffb5b5, r: 0.40 }, Li: { c: 0xcc80ff, r: 0.45 }
  };
  function elemOf(e) { return ELEM[e] || { c: 0xb060c0, r: 0.45 }; }

  function jacobiEigen(m) {
    var a = [[m[0], m[1], m[2]], [m[1], m[3], m[4]], [m[2], m[4], m[5]]];
    var v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (var sweep = 0; sweep < 60; sweep++) {
      var off = Math.sqrt(a[0][1] * a[0][1] + a[0][2] * a[0][2] + a[1][2] * a[1][2]);
      if (off < 1e-12) break;
      var pairs = [[0, 1], [0, 2], [1, 2]];
      for (var pi = 0; pi < 3; pi++) {
        var p = pairs[pi][0], q = pairs[pi][1];
        if (Math.abs(a[p][q]) < 1e-14) continue;
        var tau = (a[q][q] - a[p][p]) / (2 * a[p][q]);
        var tt2 = (tau >= 0 ? 1 : -1) / (Math.abs(tau) + Math.sqrt(1 + tau * tau));
        var cs = 1 / Math.sqrt(1 + tt2 * tt2), sn = tt2 * cs;
        for (var k = 0; k < 3; k++) {
          var akp = a[k][p], akq = a[k][q];
          a[k][p] = cs * akp - sn * akq;
          a[k][q] = sn * akp + cs * akq;
        }
        for (var k2 = 0; k2 < 3; k2++) {
          var apk = a[p][k2], aqk = a[q][k2];
          a[p][k2] = cs * apk - sn * aqk;
          a[q][k2] = sn * apk + cs * aqk;
        }
        for (var k3 = 0; k3 < 3; k3++) {
          var vkp = v[k3][p], vkq = v[k3][q];
          v[k3][p] = cs * vkp - sn * vkq;
          v[k3][q] = sn * vkp + cs * vkq;
        }
      }
    }
    return { values: [a[0][0], a[1][1], a[2][2]], vectors: v };
  }

  /* centroid -> PCA axes -> unit-radius normalisation (map3d molLocal, unchanged) */
  function molLocal(atoms) {
    var cx = 0, cy = 0, cz = 0, i;
    for (i = 0; i < atoms.length; i++) { cx += atoms[i].x; cy += atoms[i].y; cz += atoms[i].z; }
    cx /= atoms.length; cy /= atoms.length; cz /= atoms.length;
    var pts = atoms.map(function (at) { return [at.x - cx, at.y - cy, at.z - cz]; });
    var heavy = [];
    for (i = 0; i < atoms.length; i++) if (atoms[i].e !== 'H') heavy.push(i);
    if (heavy.length < 3) heavy = atoms.map(function (_, j) { return j; });
    var m = [0, 0, 0, 0, 0, 0];
    heavy.forEach(function (idx) {
      var p = pts[idx];
      m[0] += p[0] * p[0]; m[1] += p[0] * p[1]; m[2] += p[0] * p[2];
      m[3] += p[1] * p[1]; m[4] += p[1] * p[2]; m[5] += p[2] * p[2];
    });
    var eig = jacobiEigen(m);
    var order = [0, 1, 2].sort(function (x, y) { return eig.values[y] - eig.values[x]; });
    function axis(col) { return [eig.vectors[0][col], eig.vectors[1][col], eig.vectors[2][col]]; }
    var ax = [axis(order[0]), axis(order[1]), axis(order[2])];
    [0, 1].forEach(function (k) {
      var best = 0, bestAbs = -1;
      for (var j = 0; j < pts.length; j++) {
        var d = pts[j][0] * ax[k][0] + pts[j][1] * ax[k][1] + pts[j][2] * ax[k][2];
        if (Math.abs(d) > bestAbs) { bestAbs = Math.abs(d); best = d; }
      }
      if (best < 0) ax[k] = [-ax[k][0], -ax[k][1], -ax[k][2]];
    });
    ax[2] = [
      ax[0][1] * ax[1][2] - ax[0][2] * ax[1][1],
      ax[0][2] * ax[1][0] - ax[0][0] * ax[1][2],
      ax[0][0] * ax[1][1] - ax[0][1] * ax[1][0]
    ];
    var rp = pts.map(function (p) {
      return [
        p[0] * ax[0][0] + p[1] * ax[0][1] + p[2] * ax[0][2],
        p[0] * ax[1][0] + p[1] * ax[1][1] + p[2] * ax[1][2],
        p[0] * ax[2][0] + p[1] * ax[2][1] + p[2] * ax[2][2]
      ];
    });
    var R = 0;
    for (i = 0; i < rp.length; i++) {
      var rr = Math.sqrt(rp[i][0] * rp[i][0] + rp[i][1] * rp[i][1] + rp[i][2] * rp[i][2]) + elemOf(atoms[i].e).r;
      if (rr > R) R = rr;
    }
    var s = 1 / R;
    var P = rp.map(function (p) { return new THREE.Vector3(p[0] * s, p[1] * s, p[2] * s); });
    return { P: P, s: s };
  }

  function makeEnvTexture(renderer) {
    var cv = document.createElement('canvas');
    cv.width = 1024; cv.height = 512;
    var g = cv.getContext('2d');
    var grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#f8fafc'); grad.addColorStop(0.45, '#ffffff'); grad.addColorStop(1, '#c3ccd5');
    g.fillStyle = grad; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = '#aeb9c6'; g.fillRect(0, 400, 1024, 112);
    function softbox(x, y, w, h, a) {
      var rg = g.createRadialGradient(x + w / 2, y + h / 2, 4, x + w / 2, y + h / 2, w * 0.62);
      rg.addColorStop(0, 'rgba(255,255,255,' + a + ')');
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rg; g.fillRect(x - w * 0.2, y - h * 0.4, w * 1.4, h * 1.8);
      g.fillStyle = 'rgba(255,255,255,' + Math.min(1, a + 0.25) + ')';
      g.fillRect(x, y, w, h);
    }
    softbox(330, 26, 380, 120, 0.95);
    softbox(60, 90, 120, 220, 0.55);
    softbox(850, 80, 110, 240, 0.6);
    softbox(430, 330, 200, 60, 0.35);
    var tex = new THREE.CanvasTexture(cv);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    var pm = new THREE.PMREMGenerator(renderer);
    pm.compileEquirectangularShader();
    var rt = pm.fromEquirectangular(tex);
    tex.dispose(); pm.dispose();
    return rt.texture;
  }

  function makeBumpTexture() {
    var cv = document.createElement('canvas');
    cv.width = 256; cv.height = 256;
    var g = cv.getContext('2d');
    g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
    var seed = 987654321;
    function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    for (var i = 0; i < 5200; i++) {
      var x = rnd() * 256, y = rnd() * 256, r = 0.6 + rnd() * 2.2, v = 108 + Math.floor(rnd() * 40);
      var rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, 'rgba(' + v + ',' + v + ',' + v + ',0.55)');
      rg.addColorStop(1, 'rgba(128,128,128,0)');
      g.fillStyle = rg;
      g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
    }
    var tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    return tex;
  }

  function addLights(scene) {
    scene.add(new THREE.HemisphereLight(0xffffff, 0xd4dde6, 0.30));
    var key = new THREE.DirectionalLight(0xffffff, 1.00);
    key.position.set(4, 6, 6); scene.add(key);
    var fill = new THREE.DirectionalLight(0xeaf2ff, 0.28);
    fill.position.set(-6, 2, -2); scene.add(fill);
    var rim = new THREE.DirectionalLight(0xffffff, 0.32);
    rim.position.set(-2, 4, -7); scene.add(rim);
  }

  /* map buildView at dev=1 (the focused-molecule look) */
  function buildScene(mol, envTex, bumpTex) {
    var sphereGeo = new THREE.SphereGeometry(1, 48, 32);
    var cylGeo = new THREE.CylinderGeometry(1, 1, 1, 24, 1, true);
    var loc = molLocal(mol.atoms);
    var P = loc.P, s = loc.s;
    var mats = {};
    function matFor(e) {
      if (mats[e]) return mats[e];
      var info = elemOf(e);
      var gloss = new THREE.Color(info.c);
      gloss.convertSRGBToLinear();
      var mat = new THREE.MeshPhysicalMaterial({
        color: gloss, roughness: 0.30, metalness: 0.0,
        clearcoat: 0.55, clearcoatRoughness: 0.22, envMapIntensity: 0.85,
        bumpMap: bumpTex || null, bumpScale: 0.012,
        toneMapped: false
      });
      mats[e] = mat;
      return mat;
    }
    /* P4 photoreal (2026-12-29): matte grey bond rods as in real model kits, not chrome. */
    var stickMat = new THREE.MeshStandardMaterial({
      color: 0x9aa1a8, metalness: 0.15, roughness: 0.42, envMapIntensity: 0.6,
      bumpMap: bumpTex || null, bumpScale: 0.008
    });
    stickMat.color.convertSRGBToLinear();
    var group = new THREE.Group();
    var i, a;
    for (i = 0; i < mol.atoms.length; i++) {
      a = mol.atoms[i];
      var mesh = new THREE.Mesh(sphereGeo, matFor(a.e));
      mesh.position.copy(P[i]);
      var rad = elemOf(a.e).r * s;
      mesh.scale.set(rad, rad, rad);
      group.add(mesh);
    }
    var UP = new THREE.Vector3(0, 1, 0);
    mol.bonds.forEach(function (b) {
      var pa = P[b[0]], pb = P[b[1]], ord = b[2] || 1;
      if (!pa || !pb) return;
      var dir = new THREE.Vector3().subVectors(pb, pa);
      var len = dir.length(); dir.normalize();
      var perp = new THREE.Vector3().crossVectors(dir, Math.abs(dir.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0)).normalize();
      var offs = ord === 2 ? [-0.13 * s, 0.13 * s] : [0];
      var brad = (ord === 2 ? 0.09 : 0.13) * s;
      offs.forEach(function (off) {
        var cyl = new THREE.Mesh(cylGeo, stickMat);
        var mid = new THREE.Vector3().addVectors(pa, pb).multiplyScalar(0.5).addScaledVector(perp, off);
        cyl.position.copy(mid);
        cyl.scale.set(brad, len, brad);
        cyl.quaternion.setFromUnitVectors(UP, dir);
        group.add(cyl);
      });
    });
    group.rotation.set(-0.32, 0.62, 0.05);
    var scene = new THREE.Scene();
    if (envTex) scene.environment = envTex;
    addLights(scene);
    scene.add(group);
    var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    return { scene: scene, camera: camera, group: group, sphereGeo: sphereGeo, cylGeo: cylGeo, mats: mats, stickMat: stickMat };
  }

  /* ---------------- viewer ---------------- */
  var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var liveViewers = [];
  var rafId = null;

  function loop() {
    rafId = null;
    var anyAlive = false;
    for (var i = liveViewers.length - 1; i >= 0; i--) {
      var v = liveViewers[i];
      if (v.dead) { liveViewers.splice(i, 1); continue; }
      anyAlive = true;
      if (v.open && v.visible && !document.hidden) v.render();
    }
    if (anyAlive) rafId = requestAnimationFrame(loop);
  }
  function kickLoop() { if (rafId === null) rafId = requestAnimationFrame(loop); }

  var fsLayer = null, fsViewer = null, fsSaved = null;
  /* DC-F4 guard wiring (2026-12-25): while the fullscreen layer is open,
     LayerFSGuard owns all gestures; double-tap restores the FULL default
     view (rotation targets + zoom). Before this, exiting fullscreen reset
     zoom only -- a partial reset, and no in-fullscreen reset existed. */
  var fsgH = null, fsgOv = { h: null, b: null };
  function resetFsView() {
    if (!fsViewer) return;
    var v = fsViewer;
    v.tRotX = -0.32; v.tRotY = 0.62; v.rotX = -0.32; v.rotY = 0.62; v.zoom = 1;
    v.touch();
  }
  function fsgLockD() {
    if (!fsgH && window.LayerFSGuard) { fsgH = window.LayerFSGuard.lock(fsLayer, { onReset: resetFsView }); fsgOv = { h: null, b: null }; }
  }
  function fsgUnlockD() {
    if (!fsgH) return;
    var h = fsgH; fsgH = null;
    var ph = document.documentElement.style.overflow, pb = document.body ? document.body.style.overflow : '';
    if (ph !== 'hidden') fsgOv.h = ph;
    if (pb !== 'hidden') fsgOv.b = pb;
    h.unlock();
    if (fsgOv.h != null) document.documentElement.style.overflow = fsgOv.h;
    if (fsgOv.b != null && document.body) document.body.style.overflow = fsgOv.b;
    fsgOv = { h: null, b: null };
  }

  function ensureFsLayer() {
    if (fsLayer) return fsLayer;
    fsLayer = document.createElement('div');
    fsLayer.className = 'd3d-fslayer';
    fsLayer.hidden = true;
    fsLayer.innerHTML = '<button type="button" class="d3d-fsclose"></button><div class="d3d-fshost" style="flex:1;display:flex;min-height:0"></div>';
    document.body.appendChild(fsLayer);
    fsLayer.querySelector('.d3d-fsclose').addEventListener('click', closeFs);
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && fsViewer) closeFs(); });
    return fsLayer;
  }
  function openFs(v) {
    ensureFsLayer();
    if (fsViewer === v) return;
    if (fsViewer) closeFs();
    fsViewer = v;
    fsSaved = { parent: v.stage.parentNode, next: v.stage.nextSibling, bodyOverflow: document.body.style.overflow };
    fsLayer.querySelector('.d3d-fsclose').textContent = tt('fsClose');
    fsLayer.querySelector('.d3d-fshost').appendChild(v.stage);
    fsLayer.hidden = false;
    document.body.style.overflow = 'hidden';
    v.inFs = true;
    v.canvas.style.touchAction = 'none';
    v.resize();
    v.touch();
    fsgLockD();
  }
  function closeFs() {
    if (!fsViewer) return;
    var v = fsViewer; fsViewer = null;
    if (fsSaved && fsSaved.parent) {
      if (fsSaved.next && fsSaved.next.parentNode === fsSaved.parent) fsSaved.parent.insertBefore(v.stage, fsSaved.next);
      else fsSaved.parent.appendChild(v.stage);
      document.body.style.overflow = fsSaved.bodyOverflow || '';
    }
    fsSaved = null;
    fsLayer.hidden = true;
    v.inFs = false;
    v.canvas.style.touchAction = '';
    v.zoom = 1;
    v.resize();
    v.touch();
    fsgUnlockD();
  }

  function createViewer(mount, key) {
    var v = {
      key: key, mount: mount, dead: false, open: false, visible: false, inFs: false,
      renderer: null, built: null, envTex: null, bumpTex: null,
      rotX: -0.32, rotY: 0.62, tRotX: -0.32, tRotY: 0.62, zoom: 1,
      lastTouch: 0, io: null, ro: null
    };
    mount.innerHTML = ''
      + '<button type="button" class="btn d3d-btn"></button>'
      + '<div class="d3d-stage" hidden>'
      + '<canvas class="d3d-cv"></canvas>'
      + '<div class="d3d-bar"><span class="d3d-hint"></span><button type="button" class="d3d-fsbtn"></button></div>'
      + '</div>';
    v.btn = mount.querySelector('.d3d-btn');
    v.stage = mount.querySelector('.d3d-stage');
    v.canvas = mount.querySelector('.d3d-cv');
    v.hint = mount.querySelector('.d3d-hint');
    v.fsBtn = mount.querySelector('.d3d-fsbtn');
    v.applyLabels = function () {
      v.btn.textContent = v.open ? tt('closeBtn') : (v.busy ? tt('loading') : tt('openBtn'));
      v.hint.textContent = v.inFs ? tt('hintFs') : tt('hint');
      v.fsBtn.textContent = tt('fsBtn');
    };
    v.applyLabels();

    v.touch = function () { v.lastTouch = Date.now(); };
    v.resize = function () {
      if (!v.renderer || !v.built) return;
      var w = v.canvas.clientWidth, h = v.canvas.clientHeight;
      if (!w || !h) return;
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      v.renderer.setPixelRatio(dpr);
      v.renderer.setSize(w, h, false);
      v.built.camera.aspect = w / h;
      v.built.camera.updateProjectionMatrix();
    };
    v.render = function () {
      if (!v.renderer || !v.built) return;
      if (!REDUCED && Date.now() - v.lastTouch > 2500) v.tRotY += 0.0032;
      v.rotX += (v.tRotX - v.rotX) * 0.2;
      v.rotY += (v.tRotY - v.rotY) * 0.2;
      v.built.group.rotation.set(v.rotX, v.rotY, 0.05);
      var cam = v.built.camera;
      var t2 = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
      var dist = 1.14 / (t2 * Math.min(1, cam.aspect)) / v.zoom;
      cam.position.set(0, 0, dist);
      cam.lookAt(0, 0, 0);
      v.renderer.render(v.built.scene, cam);
    };
    v.initGL = function () {
      var mol = molFor(v.key);
      if (!mol) { v.fail(); return; }
      try {
        v.renderer = new THREE.WebGLRenderer({ canvas: v.canvas, antialias: true, alpha: true });
      } catch (e) { v.fail(); return; }
      v.renderer.outputEncoding = THREE.sRGBEncoding;
      v.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      v.renderer.toneMappingExposure = 1.02;
      v.renderer.setClearColor(0x000000, 0);
      try { v.envTex = makeEnvTexture(v.renderer); } catch (e) { v.envTex = null; }
      try { v.bumpTex = makeBumpTexture(); } catch (e) { v.bumpTex = null; }
      v.built = buildScene(mol, v.envTex, v.bumpTex);
      v.canvas.addEventListener('webglcontextlost', function (ev) { ev.preventDefault(); v.stopLoop(); }, false);
      v.resize();
      v.touch();
    };
    v.fail = function () {
      v.dead = true;
      if (mount.parentNode) mount.parentNode.removeChild(mount);
    };
    v.startLoop = function () {
      if (!v.io) {
        if (window.IntersectionObserver) {
          v.io = new IntersectionObserver(function (es) {
            es.forEach(function (en) { v.visible = en.isIntersecting; });
            kickLoop();
          }, { threshold: 0.02 });
          v.io.observe(v.canvas);
        } else v.visible = true;
      }
      if (window.ResizeObserver && !v.ro) {
        v.ro = new ResizeObserver(function () { v.resize(); });
        v.ro.observe(v.stage);
      }
      kickLoop();
    };
    v.stopLoop = function () {
      if (v.io) { v.io.disconnect(); v.io = null; }
      if (v.ro) { v.ro.disconnect(); v.ro = null; }
    };
    v.releaseGL = function () {
      v.open = false;
      v.stopLoop();
      if (v.built) {
        try {
          v.built.sphereGeo.dispose(); v.built.cylGeo.dispose();
          Object.keys(v.built.mats).forEach(function (k) { v.built.mats[k].dispose(); });
          v.built.stickMat.dispose();
        } catch (e) {}
        v.built = null;
      }
      try { if (v.envTex) v.envTex.dispose(); } catch (e) {}
      try { if (v.bumpTex) v.bumpTex.dispose(); } catch (e) {}
      v.envTex = null; v.bumpTex = null;
      if (v.renderer) {
        try { v.renderer.dispose(); v.renderer.forceContextLoss(); } catch (e) {}
        v.renderer = null;
      }
    };
    v.dispose = function () {
      if (v.dead) return;
      v.dead = true;
      if (fsViewer === v) closeFs();
      v.releaseGL();
    };

    /* pointer interaction */
    var pointers = {}, pinchD = 0;
    v.canvas.addEventListener('pointerdown', function (ev) {
      pointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      if (Object.keys(pointers).length === 2) {
        var ps = Object.values(pointers);
        pinchD = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
      }
      v.touch();
    });
    v.canvas.addEventListener('pointermove', function (ev) {
      var p = pointers[ev.pointerId];
      if (!p) return;
      var dx = ev.clientX - p.x, dy = ev.clientY - p.y;
      p.x = ev.clientX; p.y = ev.clientY;
      var n = Object.keys(pointers).length;
      if (n === 2 && v.inFs) {
        var ps = Object.values(pointers);
        var d = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
        if (pinchD > 0 && d > 0) v.zoom = Math.min(2.8, Math.max(0.55, v.zoom * (d / pinchD)));
        pinchD = d;
      } else if (n === 1) {
        v.tRotY += dx * 0.009;
        v.tRotX += dy * 0.009;
        if (v.tRotX > 1.35) v.tRotX = 1.35;
        if (v.tRotX < -1.35) v.tRotX = -1.35;
      }
      v.touch();
    });
    function endPointer(ev) { delete pointers[ev.pointerId]; if (Object.keys(pointers).length < 2) pinchD = 0; v.touch(); }
    v.canvas.addEventListener('pointerup', endPointer);
    v.canvas.addEventListener('pointercancel', endPointer);
    v.canvas.addEventListener('wheel', function (ev) {
      if (!v.inFs) return; /* inline: wheel belongs to page scroll */
      ev.preventDefault();
      v.zoom = Math.min(2.8, Math.max(0.55, v.zoom * (ev.deltaY < 0 ? 1.09 : 0.92)));
      v.touch();
    }, { passive: false });

    v.btn.addEventListener('click', function () {
      if (v.open) {
        if (fsViewer === v) closeFs();
        v.stage.hidden = true;
        v.releaseGL();
        v.applyLabels();
        return;
      }
      if (v.busy) return;
      v.busy = true; v.applyLabels();
      ensureLibs(function (ok) {
        v.busy = false;
        if (!ok || typeof THREE === 'undefined') { v.applyLabels(); return; }
        v.initGL();
        if (v.dead) return;
        v.open = true;
        v.stage.hidden = false;
        v.applyLabels();
        v.resize();
        v.startLoop();
        v.render();
      });
    });
    v.fsBtn.addEventListener('click', function () { openFs(v); });

    liveViewers.push(v);
    return v;
  }

  function teardownAll() {
    for (var i = liveViewers.length - 1; i >= 0; i--) liveViewers[i].dispose();
    liveViewers = [];
    if (fsViewer) closeFs();
  }

  /* ---------------- public hook for structview.js ----------------
     The structure-card fullscreen viewer (structview.js) reuses this
     module's catalogue and viewer instead of building a second 3D stack. */
  window.__DETAIL3D__ = {
    has: function (key) { return !!KEYS3D[key]; },
    create: function (mount, key) { return createViewer(mount, key); },
    open: function (v) { if (v && !v.open && !v.busy) v.btn.click(); },
    dispose: function (v) { if (v) { try { v.dispose(); } catch (e) {} } }
  };

  /* ---------------- injection: ingredient details ---------------- */
  function injectDetail(id) {
    if (!id || !KEYS3D[id]) return;
    var body = document.getElementById('detailBody');
    if (!body) return;
    var chem = body.querySelector('details.d-sec.chem');
    if (!chem || chem.querySelector('.d3d')) return;
    var mount = document.createElement('div');
    mount.className = 'd3d';
    mount.setAttribute('data-d3d-key', id);
    var box = chem.querySelector('.structbox');
    if (box && box.parentNode === chem) box.insertAdjacentElement('afterend', mount);
    else if (box) box.insertAdjacentElement('afterend', mount);
    else chem.appendChild(mount);
    createViewer(mount, id);
  }

  function wrapFn(name) {
    var orig = window[name];
    if (typeof orig !== 'function' || orig.__d3dWrapped) return !!orig;
    var wrapped = function () {
      teardownAll();
      var r = orig.apply(this, arguments);
      var a0 = arguments[0];
      var id = (typeof a0 === 'string') ? a0 : (a0 && a0.id);
      setTimeout(function () { injectDetail(id); }, 0);
      return r;
    };
    wrapped.__d3dWrapped = true;
    window[name] = wrapped;
    return true;
  }

  /* ---------------- injection: famous compound cards ---------------- */
  var fmBusy = false;
  function injectFamous() {
    if (fmBusy) return;
    var list = document.getElementById('fmList');
    if (!list) return;
    var details = list.querySelectorAll('.fm-detail');
    for (var i = 0; i < details.length; i++) {
      var d = details[i];
      if (d.querySelector('.d3d')) continue;
      var card = d.parentNode;
      var btn = card ? card.querySelector('[data-fm]') : null;
      if (!btn) continue;
      var key = 'fm:' + btn.getAttribute('data-fm');
      if (!KEYS3D[key]) continue;
      var mount = document.createElement('div');
      mount.className = 'd3d';
      mount.setAttribute('data-d3d-key', key);
      var box = d.querySelector('.structbox');
      if (box) box.insertAdjacentElement('afterend', mount);
      else d.appendChild(mount);
      createViewer(mount, key);
    }
    /* drop viewers whose mounts were re-rendered away */
    for (var j = liveViewers.length - 1; j >= 0; j--) {
      if (!liveViewers[j].mount.isConnected) liveViewers[j].dispose();
    }
  }

  /* ---------------- boot ---------------- */
  function boot() {
    var okD = wrapFn('openDetail');
    var okX = wrapFn('openXDetail');
    var list = document.getElementById('fmList');
    if (list && !list.__d3dObserved) {
      list.__d3dObserved = true;
      new MutationObserver(function () { injectFamous(); }).observe(list, { childList: true, subtree: true });
      injectFamous();
    }
    var overlay = document.getElementById('detailOverlay');
    if (overlay && !overlay.__d3dObserved) {
      overlay.__d3dObserved = true;
      new MutationObserver(function () {
        if (!overlay.classList.contains('open')) teardownAll();
      }).observe(overlay, { attributes: true, attributeFilter: ['class'] });
    }
    if (!okD || !okX || !list) setTimeout(boot, 700);
  }
  var lastLang = lang();
  setInterval(function () {
    if (lang() !== lastLang) {
      lastLang = lang();
      liveViewers.forEach(function (v) { v.applyLabels(); });
      if (fsLayer && !fsLayer.hidden) fsLayer.querySelector('.d3d-fsclose').textContent = tt('fsClose');
    }
  }, 800);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
