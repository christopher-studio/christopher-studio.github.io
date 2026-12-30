'use strict';
/* 名前タイピング・クイズ (Name-typing quiz) — additive module for the
 * "Inside the Body" viewer (body3d.html). Type a structure's name and
 * that structure lights up in the 3D body; find every structure in a
 * set across three rounds whose scaffolding shrinks (candidates ->
 * first-letter hints -> memory only). Structures whose answer was
 * revealed come back in a review round. Built on the viewer's public
 * hooks only (window.__uni, the meta globals); it never edits viewer
 * state directly, and it stays inert until the viewer has loaded.
 * Sets are resolved at runtime from the viewer's own structure names
 * (the canonical data) — no medical names are invented here. */
(function () {
  var LANGS = ['ja', 'en', 'ko', 'es', 'fr', 'zh', 'zht', 'pt', 'de', 'it'];
  function L10(ja, en, ko, es, fr, zh, zht, pt, de, it) {
    return { ja: ja, en: en, ko: ko, es: es, fr: fr, zh: zh, zht: zht, pt: pt, de: de, it: it };
  }
  var UI = {
    title: L10('名前タイピング・クイズ', 'Name-Typing Quiz', '이름 타이핑 퀴즈', 'Cuestionario de nombres', 'Quiz des noms', '名称输入测验', '名稱輸入測驗', 'Quiz de nomes', 'Namen-Tipp-Quiz', 'Quiz dei nomi'),
    lead: L10(
      '構造の名前を入力すると、3Dの体の中でその構造が光ります。セットの構造を全部探し当てるクイズです。ラウンドが進むとヒントが減っていきます。',
      'Type the name of a structure and it lights up inside the 3D body. Find every structure in the set — each round, the hints get smaller.',
      '구조의 이름을 입력하면 3D 몸속에서 그 구조가 빛납니다. 세트의 구조를 모두 찾는 퀴즈로, 라운드가 진행될수록 힌트가 줄어듭니다.',
      'Escribe el nombre de una estructura y se iluminará dentro del cuerpo 3D. Encuentra todas las estructuras del conjunto: en cada ronda las pistas son menores.',
      'Tapez le nom d’une structure et elle s’illumine dans le corps 3D. Trouvez toutes les structures de l’ensemble : à chaque manche, les indices diminuent.',
      '输入结构的名称，它就会在3D身体中亮起。找出套装中的全部结构——每一轮提示都会减少。',
      '輸入結構的名稱，它就會在3D身體中亮起。找出套裝中的全部結構——每一輪提示都會減少。',
      'Digite o nome de uma estrutura e ela acende dentro do corpo 3D. Encontre todas as estruturas do conjunto — a cada ronda, as pistas diminuem.',
      'Tippen Sie den Namen einer Struktur ein, und sie leuchtet im 3D-Körper auf. Finden Sie alle Strukturen des Sets — in jeder Runde werden die Hinweise weniger.',
      'Digita il nome di una struttura e si illumina dentro il corpo 3D. Trova tutte le strutture del set: a ogni round gli indizi diminuiscono.'),
    setSkull: L10('頭の骨', 'Skull bones', '머리뼈', 'Huesos del cráneo', 'Os du crâne', '头骨', '頭骨', 'Ossos do crânio', 'Schädelknochen', 'Ossa del cranio'),
    setSkullDesc: L10('自分の頭を手で触って確かめられる、8つの骨', 'The 8 skull bones you can feel with your own fingers', '자기 머리를 손으로 만져 확인할 수 있는 8개의 뼈', 'Los 8 huesos del cráneo que puedes tocar con tus propios dedos', 'Les 8 os du crâne que l’on peut toucher de ses propres doigts', '用自己的手就能摸到的8块头骨', '用自己的手就能摸到的8塊頭骨', 'Os 8 ossos do crânio que pode tocar com os próprios dedos', 'Die 8 Schädelknochen, die man mit den eigenen Fingern ertasten kann', 'Le 8 ossa del cranio che puoi toccare con le tue dita'),
    setOrgans: L10('内臓', 'Organs', '내장', 'Órganos', 'Organes', '内脏', '內臟', 'Órgãos', 'Organe', 'Organi'),
    setOrgansDesc: L10('実CTにも入っている、主な内臓12個', '12 major organs, including the ones from the real CT', '실제 CT에도 들어 있는 주요 내장 12개', '12 órganos principales, incluidos los de la TC real', '12 organes principaux, dont ceux du scanner réel', '包括真实CT在内的12个主要内脏', '包括真實CT在內的12個主要內臟', '12 órgãos principais, incluindo os da TC real', '12 wichtige Organe, darunter die aus dem echten CT', '12 organi principali, inclusi quelli della TC reale'),
    setBigBones: L10('大きな骨', 'Big bones', '큰 뼈', 'Huesos grandes', 'Grands os', '大骨', '大骨', 'Ossos grandes', 'Große Knochen', 'Ossa grandi'),
    setBigBonesDesc: L10('腕と脚の、大きな骨10個', '10 big bones of the arms and legs', '팔과 다리의 큰 뼈 10개', '10 huesos grandes de brazos y piernas', '10 grands os des bras et des jambes', '手臂和腿部的10块大骨', '手臂和腿部的10塊大骨', '10 ossos grandes dos braços e das pernas', '10 große Knochen der Arme und Beine', '10 ossa grandi di braccia e gambe'),
    nounSkull: L10('頭の骨', 'skull bones', '머리뼈', 'huesos del cráneo', 'os du crâne', '头骨', '頭骨', 'ossos do crânio', 'Schädelknochen', 'ossa del cranio'),
    nounOrgans: L10('内臓', 'organs', '내장', 'órganos', 'organes', '内脏', '內臟', 'órgãos', 'Organe', 'organi'),
    nounBigBones: L10('大きな骨', 'big bones', '큰 뼈', 'huesos grandes', 'grands os', '大骨', '大骨', 'ossos grandes', 'großen Knochen', 'ossa grandi'),
    start: L10('クイズをはじめる', 'Start the quiz', '퀴즈 시작', 'Empezar el cuestionario', 'Commencer le quiz', '开始测验', '開始測驗', 'Começar o quiz', 'Quiz starten', 'Inizia il quiz'),
    round1: L10('ラウンド1', 'Round 1', '라운드 1', 'Ronda 1', 'Manche 1', '第1轮', '第1輪', 'Ronda 1', 'Runde 1', 'Round 1'),
    round2: L10('ラウンド2', 'Round 2', '라운드 2', 'Ronda 2', 'Manche 2', '第2轮', '第2輪', 'Ronda 2', 'Runde 2', 'Round 2'),
    round3: L10('ラウンド3', 'Round 3', '라운드 3', 'Ronda 3', 'Manche 3', '第3轮', '第3輪', 'Ronda 3', 'Runde 3', 'Round 3'),
    roundReview: L10('復習ラウンド', 'Review round', '복습 라운드', 'Ronda de repaso', 'Manche de révision', '复习轮', '複習輪', 'Ronda de revisão', 'Wiederholungsrunde', 'Round di ripasso'),
    round1Desc: L10('候補つき：入力すると名前の候補が出ます', 'With candidates: name suggestions appear as you type', '후보 표시: 입력하면 이름 후보가 나옵니다', 'Con candidatos: aparecen sugerencias al escribir', 'Avec candidats : des suggestions apparaissent pendant la saisie', '有候选：输入时会出现名称候选', '有候選：輸入時會出現名稱候選', 'Com candidatos: surgem sugestões ao digitar', 'Mit Vorschlägen: Beim Tippen erscheinen Namensvorschläge', 'Con candidati: mentre digiti compaiono suggerimenti'),
    round2Desc: L10('頭文字ヒント：名前の最初の一文字だけが見えます', 'First-letter hints: only the first letter of each name is shown', '첫 글자 힌트: 이름의 첫 글자만 보입니다', 'Pista de la primera letra: solo se ve la primera letra de cada nombre', 'Indice de la première lettre : seule la première lettre de chaque nom est visible', '首字提示：只显示名称的第一个字', '首字提示：只顯示名稱的第一個字', 'Pista da primeira letra: só se vê a primeira letra de cada nome', 'Anfangsbuchstabe als Hinweis: Nur der erste Buchstabe jedes Namens ist sichtbar', 'Indizio della prima lettera: si vede solo la prima lettera di ogni nome'),
    round3Desc: L10('ヒントなし：記憶だけで探します', 'No hints: find them from memory', '힌트 없음: 기억만으로 찾습니다', 'Sin pistas: encuéntralos de memoria', 'Sans indice : trouvez-les de mémoire', '无提示：只凭记忆寻找', '無提示：只憑記憶尋找', 'Sem pistas: encontre-os de memória', 'Ohne Hinweise: Finden Sie sie aus dem Gedächtnis', 'Senza indizi: trovali a memoria'),
    reviewDesc: L10('答えを見た構造を、候補つきでもう一度探します', 'Find the structures you revealed, once more — with candidates', '답을 본 구조를 후보와 함께 다시 찾습니다', 'Busca de nuevo, con candidatos, las estructuras que revelaste', 'Recherchez, avec candidats, les structures que vous avez révélées', '带着候选，再找一次看过答案的结构', '帶著候選，再找一次看過答案的結構', 'Procure de novo, com candidatos, as estruturas que revelou', 'Suchen Sie die aufgedeckten Strukturen noch einmal — mit Vorschlägen', 'Cerca di nuovo, con i candidati, le strutture che hai rivelato'),
    progress: L10('{a} / {b} 見つけた', '{a} / {b} found', '{a} / {b} 찾음', '{a} / {b} encontradas', '{a} / {b} trouvées', '已找到 {a} / {b}', '已找到 {a} / {b}', '{a} / {b} encontradas', '{a} / {b} gefunden', '{a} / {b} trovate'),
    phInput: L10('構造の名前を入力（日本語・英語）', 'Type a structure name (Japanese or English)', '구조 이름 입력 (일본어·영어)', 'Escribe el nombre de una estructura (japonés o inglés)', 'Tapez le nom d’une structure (japonais ou anglais)', '输入结构名称（日语或英语）', '輸入結構名稱（日語或英語）', 'Digite o nome de uma estrutura (japonês ou inglês)', 'Namen einer Struktur eingeben (Japanisch oder Englisch)', 'Digita il nome di una struttura (giapponese o inglese)'),
    answerBtn: L10('答える', 'Answer', '답하기', 'Responder', 'Répondre', '回答', '回答', 'Responder', 'Antworten', 'Rispondi'),
    revealBtn: L10('答えを見る', 'Reveal answer', '답 보기', 'Ver la respuesta', 'Voir la réponse', '查看答案', '查看答案', 'Ver a resposta', 'Antwort zeigen', 'Mostra la risposta'),
    quit: L10('やめる', 'Quit', '그만두기', 'Salir', 'Arrêter', '退出', '退出', 'Sair', 'Beenden', 'Esci'),
    fbCorrect: L10('正解：{name}', 'Correct: {name}', '정답: {name}', 'Correcto: {name}', 'Correct : {name}', '正确：{name}', '正確：{name}', 'Correto: {name}', 'Richtig: {name}', 'Corretto: {name}'),
    fbAlready: L10('「{name}」はもう見つけています', 'You have already found “{name}”', '“{name}”은(는) 이미 찾았습니다', 'Ya encontraste “{name}”', 'Vous avez déjà trouvé « {name} »', '“{name}”已经找到了', '「{name}」已經找到了', 'Já encontrou “{name}”', '„{name}“ haben Sie bereits gefunden', 'Hai già trovato “{name}”'),
    fbNotInSet: L10('その構造は、このセットには入っていません', 'That structure is not in this set', '그 구조는 이 세트에 없습니다', 'Esa estructura no está en este conjunto', 'Cette structure n’est pas dans cet ensemble', '该结构不在这个套装中', '該結構不在這個套裝中', 'Essa estrutura não está neste conjunto', 'Diese Struktur ist nicht in diesem Set', 'Questa struttura non è in questo set'),
    fbNotFound: L10('その名前の構造は見つかりませんでした', 'No structure with that name was found', '그 이름의 구조를 찾지 못했습니다', 'No se encontró ninguna estructura con ese nombre', 'Aucune structure de ce nom n’a été trouvée', '没有找到这个名称的结构', '沒有找到這個名稱的結構', 'Não foi encontrada nenhuma estrutura com esse nome', 'Keine Struktur mit diesem Namen gefunden', 'Nessuna struttura con questo nome è stata trovata'),
    fbRevealed: L10('答えは「{name}」です（復習ラウンドでもう一度探します）', 'The answer is “{name}” (you will look for it again in the review round)', '답은 “{name}”입니다 (복습 라운드에서 다시 찾습니다)', 'La respuesta es “{name}” (la buscarás de nuevo en la ronda de repaso)', 'La réponse est « {name} » (vous la rechercherez dans la manche de révision)', '答案是“{name}”（将在复习轮中再找一次）', '答案是「{name}」（將在複習輪中再找一次）', 'A resposta é “{name}” (vai procurá-la de novo na ronda de revisão)', 'Die Antwort ist „{name}“ (Sie suchen sie in der Wiederholungsrunde erneut)', 'La risposta è “{name}” (la cercherai di nuovo nel round di ripasso)'),
    roundClear: L10('ラウンドクリア', 'Round clear', '라운드 클리어', 'Ronda superada', 'Manche réussie', '本轮完成', '本輪完成', 'Ronda concluída', 'Runde geschafft', 'Round superato'),
    nextRound: L10('次のラウンドへ', 'Next round', '다음 라운드로', 'Siguiente ronda', 'Manche suivante', '下一轮', '下一輪', 'Próxima ronda', 'Nächste Runde', 'Round successivo'),
    resultTitle: L10('結果', 'Results', '결과', 'Resultados', 'Résultats', '结果', '結果', 'Resultados', 'Ergebnis', 'Risultati'),
    declFull: L10('{noun}の{n}個を、名前だけで探せるようになりました。', 'You can now find all {n} {noun} by name alone.', '이제 {noun} {n}개를 이름만으로 찾을 수 있습니다.', 'Ya puedes encontrar los {n} {noun} solo por su nombre.', 'Vous pouvez désormais retrouver les {n} {noun} rien qu’avec leur nom.', '现在，你已经能只凭名称找到全部{n}个{noun}了。', '現在，你已經能只憑名稱找到全部{n}個{noun}了。', 'Já consegue encontrar os {n} {noun} só pelo nome.', 'Sie können jetzt alle {n} {noun} allein am Namen finden.', 'Ora sai trovare {n} {noun} solo dal nome.'),
    declReview: L10('{noun}の{n}個を探しました。答えを見た{r}個は、復習ラウンドで探し直しました。', 'You found the {n} {noun}. The {r} you revealed were practised again in the review round.', '{noun} {n}개를 찾았습니다. 답을 본 {r}개는 복습 라운드에서 다시 찾았습니다.', 'Encontraste los {n} {noun}. Los {r} que revelaste se practicaron de nuevo en la ronda de repaso.', 'Vous avez trouvé les {n} {noun}. Les {r} révélées ont été retravaillées dans la manche de révision.', '你找到了{n}个{noun}。看过答案的{r}个已在复习轮中重新找过。', '你找到了{n}個{noun}。看過答案的{r}個已在複習輪中重新找過。', 'Encontrou os {n} {noun}. Os {r} revelados foram praticados de novo na ronda de revisão.', 'Sie haben die {n} {noun} gefunden. Die {r} aufgedeckten wurden in der Wiederholungsrunde noch einmal geübt.', 'Hai trovato {n} {noun}. Le {r} rivelate sono state ripassate nel round di ripasso.'),
    statTime: L10('かかった時間', 'Time', '걸린 시간', 'Tiempo', 'Temps', '用时', '用時', 'Tempo', 'Zeit', 'Tempo'),
    statMiss: L10('はずれた回数', 'Misses', '틀린 횟수', 'Fallos', 'Erreurs', '答错次数', '答錯次數', 'Erros', 'Fehler', 'Errori'),
    statReveal: L10('答えを見た数', 'Revealed', '답을 본 수', 'Reveladas', 'Révélées', '看答案数', '看答案數', 'Reveladas', 'Aufgedeckt', 'Rivelate'),
    again: L10('もう一度', 'Play again', '다시 하기', 'Jugar otra vez', 'Rejouer', '再来一次', '再來一次', 'Jogar de novo', 'Noch einmal', 'Gioca ancora'),
    chooseSet: L10('セットを選ぶ', 'Choose a set', '세트 선택', 'Elegir un conjunto', 'Choisir un ensemble', '选择套装', '選擇套裝', 'Escolher um conjunto', 'Set wählen', 'Scegli un set'),
    bestLabel: L10('ベスト', 'Best', '베스트', 'Récord', 'Record', '最佳', '最佳', 'Recorde', 'Bestleistung', 'Record')
  };

  /* ---------- set definitions (resolved against the viewer's data) --- */
  function baseMatcher(base) {
    return function (en) { return en === base || en === 'left ' + base || en === 'right ' + base; };
  }
  var SET_DEFS = [
    { id: 'skull', nameKey: 'setSkull', descKey: 'setSkullDesc', nounKey: 'nounSkull', concepts: [
      'frontal bone', 'parietal bone', 'temporal bone', 'occipital bone',
      'nasal bone', 'zygomatic bone', 'maxilla', 'mandible'] },
    { id: 'organs', nameKey: 'setOrgans', descKey: 'setOrgansDesc', nounKey: 'nounOrgans', concepts: [
      'brain', 'heart',
      { base: 'lung', label: { ja: '肺', en: 'Lung', ko: '폐', es: 'Pulmón', fr: 'Poumon', zh: '肺', zht: '肺', pt: 'Pulmão', de: 'Lunge', it: 'Polmone' } },
      'liver', 'stomach', 'spleen', 'pancreas',
      'kidney', 'gallbladder', 'esophagus', 'trachea', 'urinary bladder'] },
    { id: 'bigbones', nameKey: 'setBigBones', descKey: 'setBigBonesDesc', nounKey: 'nounBigBones', concepts: [
      'femur', 'tibia', 'fibula', 'patella', 'humerus',
      'radius', 'ulna', 'clavicle', 'scapula', 'hip bone'] }
  ];
  function conceptMatcher(base) {
    if (base === 'lung') {
      return function (en) {
        return en === 'lung' || en === 'left lung' || en === 'right lung' ||
          /lobe of lung$/.test(en);
      };
    }
    if (base === 'urinary bladder') {
      return function (en) { return en === 'urinary bladder' || en === 'bladder'; };
    }
    return baseMatcher(base);
  }

  /* ---------- name helpers ---------- */
  var SIDE = {
    ja: ['左', '右'], zh: ['左', '右'], zht: ['左', '右'],
    en: ['left', 'right'],
    ko: ['왼쪽', '오른쪽', '좌측', '우측'],
    es: ['izquierdo', 'izquierda', 'derecho', 'derecha'],
    fr: ['gauche', 'droit', 'droite'],
    pt: ['esquerdo', 'esquerda', 'direito', 'direita'],
    de: ['linke', 'linker', 'linkes', 'rechte', 'rechter', 'rechtes'],
    it: ['sinistro', 'sinistra', 'destro', 'destra']
  };
  function norm(s) {
    return String(s == null ? '' : s).normalize('NFKC').toLowerCase()
      .replace(/[\s・･,、.·\-_'"“”«»「」『』]/g, '')
      .replace(/[（）()]/g, '');
  }
  function stripSide(name, lang) {
    var s = String(name || '');
    var words = SIDE[lang] || [];
    s = s.replace(/[（(]([^（）()]*)[）)]/g, function (m, inner) {
      var low = inner.toLowerCase();
      for (var i = 0; i < words.length; i++) if (low.indexOf(words[i]) >= 0) return '';
      return m;
    });
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (lang === 'ja' || lang === 'zh' || lang === 'zht' || lang === 'ko') {
        if (s.indexOf(w) === 0) { s = s.slice(w.length); break; }
      } else {
        var low = s.toLowerCase();
        if (low.indexOf(w + ' ') === 0) { s = s.slice(w.length + 1); break; }
        if (low.length > w.length + 1 && low.lastIndexOf(' ' + w) === low.length - w.length - 1) {
          s = s.slice(0, s.length - w.length - 1); break;
        }
      }
    }
    return s.replace(/\s+/g, ' ').trim();
  }
  function namesOf(e) {
    var out = [];
    if (e.names) LANGS.forEach(function (l) { if (e.names[l]) out.push({ lang: l, name: e.names[l] }); });
    if (e.ja) out.push({ lang: 'ja', name: e.ja });
    if (e.en) out.push({ lang: 'en', name: e.en });
    return out;
  }
  function nameIn(e, lang) {
    if (e.names && e.names[lang]) return e.names[lang];
    if (lang === 'ja') return e.ja || e.en || '';
    return e.en || e.ja || '';
  }
  function enNameOf(e) {
    return ((e.names && e.names.en) || e.en || '').toLowerCase().trim();
  }

  /* ---------- state ---------- */
  var LANG = 'ja';
  function curLang() {
    var v = null;
    try { v = localStorage.getItem('studio-lang'); } catch (e) {}
    return LANGS.indexOf(v) >= 0 ? v : 'ja';
  }
  function t(key) { var o = UI[key]; return (o && (o[LANG] || o.en || o.ja)) || ''; }
  function fill(str, map) {
    return String(str).replace(/\{(\w+)\}/g, function (m, k) { return map[k] != null ? map[k] : m; });
  }
  var meta = null, sets = [], globalIndex = null, G = null;
  var store = {};
  try { store = JSON.parse(localStorage.getItem('bodyquiz-v1') || '{}'); } catch (e) { store = {}; }
  function saveStore() {
    try { localStorage.setItem('bodyquiz-v1', JSON.stringify(store)); } catch (e) {}
  }
  function fmtTime(ms) {
    var s = Math.round(ms / 1000);
    return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
  }

  function resolveSets() {
    sets = [];
    SET_DEFS.forEach(function (def) {
      var concepts = [];
      def.concepts.forEach(function (entry) {
        var base = typeof entry === 'string' ? entry : entry.base;
        var label = typeof entry === 'string' ? null : entry.label;
        var match = conceptMatcher(base);
        var uids = [];
        Object.keys(meta.structures).forEach(function (uid) {
          var e = meta.structures[uid];
          if (match(enNameOf(e))) uids.push(uid);
        });
        if (!uids.length) return;
        uids.sort(function (a, b) {
          var ea = meta.structures[a], eb = meta.structures[b];
          var pa = ea.src === 'totalseg' ? 0 : 1, pb = eb.src === 'totalseg' ? 0 : 1;
          return pa - pb;
        });
        var answers = {};
        uids.forEach(function (uid) {
          namesOf(meta.structures[uid]).forEach(function (nm) {
            answers[norm(nm.name)] = true;
            var stripped = stripSide(nm.name, nm.lang);
            if (stripped) answers[norm(stripped)] = true;
          });
        });
        var first = meta.structures[uids[0]];
        var disp = stripSide(nameIn(first, LANG), LANG) || nameIn(first, LANG);
        if (LANG === 'en' && disp) disp = disp.charAt(0).toUpperCase() + disp.slice(1);
        if (label) {
          LANGS.forEach(function (l) { if (label[l]) answers[norm(label[l])] = true; });
          disp = label[LANG] || label.en || label.ja || disp;
        }
        concepts.push({ base: base, uids: uids, answers: answers, display: disp, found: false, revealed: false });
      });
      if (concepts.length >= 4) {
        sets.push({ id: def.id, nameKey: def.nameKey, descKey: def.descKey, nounKey: def.nounKey, concepts: concepts });
      }
    });
  }
  function buildGlobalIndex() {
    globalIndex = {};
    Object.keys(meta.structures).forEach(function (uid) {
      namesOf(meta.structures[uid]).forEach(function (nm) {
        globalIndex[norm(nm.name)] = uid;
        var stripped = stripSide(nm.name, nm.lang);
        if (stripped && !(norm(stripped) in globalIndex)) globalIndex[norm(stripped)] = uid;
      });
    });
  }

  /* ---------- DOM ---------- */
  var CSS = [
    '.bq-card{background:var(--surface,#fff);border:1px solid var(--line,#cfddd9);border-radius:var(--radius,16px);padding:14px;margin-top:14px}',
    '.bq-title{font-size:1.15rem;margin:0 0 4px;line-height:1.4}',
    '.bq-lead{margin:0 0 10px;color:var(--ink2,#47635e);font-size:.92rem}',
    '.bq-sets{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 12px}',
    '.bq-set{appearance:none;border:1px solid var(--line,#cfddd9);background:var(--surface,#fff);color:var(--ink,#122b28);border-radius:12px;padding:9px 13px;cursor:pointer;font-family:inherit;text-align:left;max-width:100%}',
    '.bq-set.on{border-color:var(--accent,#0b7285);background:var(--accent-soft,#d9edf0)}',
    '.bq-set b{font-size:.95rem;display:block}',
    '.bq-set span{font-size:.8rem;color:var(--ink2,#47635e);display:block;margin-top:1px}',
    '.bq-set .bq-best{font-size:.78rem;color:var(--accent,#0b7285);font-weight:700}',
    '.bq-start{appearance:none;border:1px solid var(--accent,#0b7285);background:var(--accent,#0b7285);color:var(--accent-ink,#fff);font-size:.95rem;font-weight:700;border-radius:999px;padding:9px 22px;cursor:pointer;font-family:inherit}',
    '.bq-btn{appearance:none;border:1px solid var(--accent,#0b7285);background:var(--surface,#fff);color:var(--accent,#0b7285);font-size:.88rem;font-weight:700;border-radius:999px;padding:8px 16px;cursor:pointer;font-family:inherit}',
    '.bq-roundbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:2px}',
    '.bq-round{font-weight:800;font-size:1.02rem}',
    '.bq-prog{font-size:.85rem;color:var(--ink2,#47635e);font-weight:700}',
    '.bq-rounddesc{margin:2px 0 10px;color:var(--ink2,#47635e);font-size:.88rem}',
    '.bq-slots{display:flex;flex-wrap:wrap;gap:7px;margin:0 0 12px}',
    '.bq-slot{display:inline-flex;align-items:center;gap:7px;border:1px dashed var(--line,#cfddd9);border-radius:999px;padding:5px 8px 5px 12px;font-size:.88rem;color:var(--ink2,#47635e);background:var(--surface2,#e3ecea)}',
    '.bq-slot.found{border-style:solid;border-color:var(--accent,#0b7285);background:var(--accent-soft,#d9edf0);color:var(--ink,#122b28);font-weight:700}',
    '.bq-slot .bq-check{color:var(--accent,#0b7285);font-weight:800}',
    '.bq-reveal{appearance:none;border:1px solid var(--line,#cfddd9);background:var(--surface,#fff);color:var(--ink2,#47635e);border-radius:999px;font-size:.72rem;font-weight:700;padding:3px 9px;cursor:pointer;font-family:inherit}',
    '.bq-inputrow{display:flex;gap:8px;flex-wrap:wrap}',
    '.bq-input{flex:1;min-width:200px;font-size:.95rem;padding:9px 11px;border:1px solid var(--line,#cfddd9);border-radius:10px;background:var(--surface,#fff);color:var(--ink,#122b28);font-family:inherit}',
    '.bq-cands{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}',
    '.bq-cand{appearance:none;border:1px solid var(--line,#cfddd9);background:var(--surface2,#e3ecea);color:var(--ink,#122b28);border-radius:999px;padding:5px 12px;font-size:.85rem;cursor:pointer;font-family:inherit}',
    '.bq-feedback{min-height:1.5em;margin:9px 0 2px;font-size:.92rem;font-weight:700}',
    '.bq-feedback.ok{color:var(--accent,#0b7285)}',
    '.bq-feedback.ng{color:#b3261e}',
    '.bq-playfoot{margin-top:6px}',
    '.bq-decl{font-size:1.05rem;font-weight:800;line-height:1.55;margin:4px 0 8px}',
    '.bq-stats{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:.9rem;color:var(--ink2,#47635e);margin:0 0 12px}',
    '.bq-stats b{color:var(--ink,#122b28)}',
    '.bq-stars{font-size:1.25rem;color:var(--accent,#0b7285);letter-spacing:.15em;margin:0 0 6px}',
    '.bq-rowbtns{display:flex;flex-wrap:wrap;gap:8px}'
  ].join('\n');

  var els = {};
  function el(tag, cls, text) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    if (text != null) d.textContent = text;
    return d;
  }
  function buildCard() {
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);
    var card = el('section', 'bq-card');
    card.id = 'bodyQuiz';
    var head = el('div');
    els.title = el('h2', 'bq-title');
    els.lead = el('p', 'bq-lead');
    head.appendChild(els.title); head.appendChild(els.lead);
    card.appendChild(head);

    /* home */
    els.home = el('div');
    els.setsBox = el('div', 'bq-sets');
    els.startBtn = el('button', 'bq-start');
    els.startBtn.id = 'bqStart';
    els.startBtn.addEventListener('click', startGame);
    els.home.appendChild(els.setsBox);
    els.home.appendChild(els.startBtn);
    card.appendChild(els.home);

    /* play */
    els.play = el('div');
    els.play.hidden = true;
    var rb = el('div', 'bq-roundbar');
    els.roundLbl = el('span', 'bq-round');
    els.prog = el('span', 'bq-prog');
    rb.appendChild(els.roundLbl); rb.appendChild(els.prog);
    els.play.appendChild(rb);
    els.roundDesc = el('p', 'bq-rounddesc');
    els.play.appendChild(els.roundDesc);
    els.slots = el('div', 'bq-slots');
    els.play.appendChild(els.slots);
    var ir = el('div', 'bq-inputrow');
    els.input = el('input', 'bq-input');
    els.input.type = 'text';
    els.input.setAttribute('autocomplete', 'off');
    els.input.setAttribute('autocapitalize', 'off');
    els.input.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); submitAnswer(); }
    });
    els.input.addEventListener('input', renderCandidates);
    els.answerBtn = el('button', 'bq-start');
    els.answerBtn.id = 'bqAnswer';
    els.answerBtn.addEventListener('click', submitAnswer);
    ir.appendChild(els.input); ir.appendChild(els.answerBtn);
    els.play.appendChild(ir);
    els.cands = el('div', 'bq-cands');
    els.play.appendChild(els.cands);
    els.feedback = el('p', 'bq-feedback');
    els.feedback.setAttribute('aria-live', 'polite');
    els.play.appendChild(els.feedback);
    var pf = el('div', 'bq-playfoot');
    els.quitBtn = el('button', 'bq-btn');
    els.quitBtn.id = 'bqQuit';
    els.quitBtn.addEventListener('click', quitGame);
    pf.appendChild(els.quitBtn);
    els.play.appendChild(pf);
    card.appendChild(els.play);

    /* interstitial */
    els.inter = el('div');
    els.inter.hidden = true;
    els.interTitle = el('h3', 'bq-title');
    els.interDesc = el('p', 'bq-lead');
    els.nextBtn = el('button', 'bq-start');
    els.nextBtn.id = 'bqNext';
    els.nextBtn.addEventListener('click', advanceRound);
    els.inter.appendChild(els.interTitle);
    els.inter.appendChild(els.interDesc);
    els.inter.appendChild(els.nextBtn);
    card.appendChild(els.inter);

    /* result */
    els.result = el('div');
    els.result.hidden = true;
    els.resTitle = el('h3', 'bq-title');
    els.stars = el('p', 'bq-stars');
    els.decl = el('p', 'bq-decl');
    els.stats = el('p', 'bq-stats');
    var rbtns = el('div', 'bq-rowbtns');
    els.againBtn = el('button', 'bq-start');
    els.againBtn.id = 'bqAgain';
    els.againBtn.addEventListener('click', function () { startGame(); });
    els.chooseBtn = el('button', 'bq-btn');
    els.chooseBtn.id = 'bqChoose';
    els.chooseBtn.addEventListener('click', showHome);
    rbtns.appendChild(els.againBtn); rbtns.appendChild(els.chooseBtn);
    els.result.appendChild(els.resTitle);
    els.result.appendChild(els.stars);
    els.result.appendChild(els.decl);
    els.result.appendChild(els.stats);
    els.result.appendChild(rbtns);
    card.appendChild(els.result);

    var vc = document.getElementById('viewerCard');
    if (vc && vc.parentNode) vc.parentNode.insertBefore(card, vc.nextSibling);
    else document.body.appendChild(card);
    return card;
  }

  var selectedSet = 0;
  function renderStatics() {
    els.title.textContent = t('title');
    els.lead.textContent = t('lead');
    els.startBtn.textContent = t('start');
    els.answerBtn.textContent = t('answerBtn');
    els.quitBtn.textContent = t('quit');
    els.input.placeholder = t('phInput');
    els.nextBtn.textContent = t('nextRound');
    els.resTitle.textContent = t('resultTitle');
    els.againBtn.textContent = t('again');
    els.chooseBtn.textContent = t('chooseSet');
    renderSetChips();
  }
  function renderSetChips() {
    els.setsBox.innerHTML = '';
    sets.forEach(function (s, i) {
      var b = el('button', 'bq-set' + (i === selectedSet ? ' on' : ''));
      var nm = el('b', null, t(s.nameKey));
      var ds = el('span', null, t(s.descKey));
      b.appendChild(nm); b.appendChild(ds);
      var rec = store[s.id];
      if (rec && rec.stars) {
        var stars = '';
        for (var k = 0; k < 3; k++) stars += k < rec.stars ? '★' : '☆';
        b.appendChild(el('span', 'bq-best', t('bestLabel') + ' ' + stars + (rec.time ? ' · ' + fmtTime(rec.time) : '')));
      }
      b.addEventListener('click', function () {
        selectedSet = i;
        renderSetChips();
      });
      els.setsBox.appendChild(b);
    });
  }
  function showHome() {
    G = null;
    els.home.hidden = false;
    els.play.hidden = true;
    els.inter.hidden = true;
    els.result.hidden = true;
    renderSetChips();
    if (window.__uni) window.__uni.select(null, false);
  }

  /* ---------- game flow ---------- */
  function roundName(r) {
    return r === 'R' ? t('roundReview') : t('round' + r);
  }
  function roundDesc(r) {
    return r === 'R' ? t('reviewDesc') : t('round' + r + 'Desc');
  }
  function activeConcepts() {
    if (!G) return [];
    if (G.round === 'R') return G.set.concepts.filter(function (c) { return G.review.indexOf(c) >= 0; });
    return G.set.concepts;
  }
  function startGame() {
    var set = sets[selectedSet];
    if (!set) return;
    set.concepts.forEach(function (c) { c.found = false; c.revealed = false; });
    G = { set: set, round: 1, misses: 0, reveals: 0, review: [], startedAt: Date.now() };
    els.home.hidden = true;
    els.result.hidden = true;
    els.inter.hidden = true;
    els.play.hidden = false;
    renderRound();
    var card = document.getElementById('bodyQuiz');
    if (card) card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function renderRound() {
    els.roundLbl.textContent = roundName(G.round);
    els.roundDesc.textContent = roundDesc(G.round);
    setFeedback('', '');
    els.input.value = '';
    els.cands.innerHTML = '';
    renderSlots();
    renderProgress();
    setTimeout(function () { els.input.focus({ preventScroll: true }); }, 60);
  }
  function renderProgress() {
    var act = activeConcepts();
    var n = act.filter(function (c) { return c.found; }).length;
    els.prog.textContent = fill(t('progress'), { a: n, b: act.length });
  }
  function hintOf(c) {
    var d = c.display || '';
    if (!d) return '？？？';
    var first = Array.from(d)[0];
    var rest = Array.from(d).slice(1).map(function () { return '＿'; }).join('');
    return first + rest;
  }
  function renderSlots() {
    els.slots.innerHTML = '';
    activeConcepts().forEach(function (c) {
      var s = el('span', 'bq-slot' + (c.found ? ' found' : ''));
      if (c.found) {
        var chk = el('span', 'bq-check', '✓');
        s.appendChild(chk);
        s.appendChild(el('span', null, c.display));
      } else {
        s.appendChild(el('span', null, G.round === 2 ? hintOf(c) : '？？？'));
        var rv = el('button', 'bq-reveal', t('revealBtn'));
        rv.addEventListener('click', function () { revealConcept(c); });
        s.appendChild(rv);
      }
      els.slots.appendChild(s);
    });
  }
  function setFeedback(msg, kind) {
    els.feedback.textContent = msg;
    els.feedback.className = 'bq-feedback' + (kind ? ' ' + kind : '');
  }
  function renderCandidates() {
    els.cands.innerHTML = '';
    if (!G || G.round === 2 || G.round === 3) return;
    var q = norm(els.input.value);
    if (!q) return;
    var shown = 0;
    activeConcepts().forEach(function (c) {
      if (c.found || shown >= 8) return;
      var hit = Object.keys(c.answers).some(function (a) { return a.indexOf(q) >= 0; });
      if (!hit) return;
      shown++;
      var b = el('button', 'bq-cand', c.display);
      b.addEventListener('click', function () { answerConcept(c, false); });
      els.cands.appendChild(b);
    });
  }
  function answerConcept(c, viaReveal) {
    c.found = true;
    if (window.__uni) window.__uni.select(c.uids[0], true);
    setFeedback(fill(t('fbCorrect'), { name: c.display }), 'ok');
    els.input.value = '';
    els.cands.innerHTML = '';
    renderSlots();
    renderProgress();
    checkRoundEnd();
  }
  function revealConcept(c) {
    if (c.found) return;
    c.revealed = true;
    G.reveals++;
    if (G.review.indexOf(c) < 0) G.review.push(c);
    c.found = true;
    if (window.__uni) window.__uni.select(c.uids[0], true);
    setFeedback(fill(t('fbRevealed'), { name: c.display }), 'ng');
    renderSlots();
    renderProgress();
    checkRoundEnd();
  }
  function submitAnswer() {
    if (!G) return;
    var q = norm(els.input.value);
    if (!q) return;
    var act = activeConcepts();
    var i, c;
    for (i = 0; i < act.length; i++) {
      c = act[i];
      if (!c.found && c.answers[q]) { answerConcept(c, false); return; }
    }
    for (i = 0; i < act.length; i++) {
      c = act[i];
      if (c.found && c.answers[q]) {
        setFeedback(fill(t('fbAlready'), { name: c.display }), 'ng');
        return;
      }
    }
    G.misses++;
    if (globalIndex && globalIndex[q]) setFeedback(t('fbNotInSet'), 'ng');
    else setFeedback(t('fbNotFound'), 'ng');
  }
  function checkRoundEnd() {
    var act = activeConcepts();
    if (!act.every(function (c) { return c.found; })) return;
    if (window.__uni) window.__uni.select(null, false);
    if (G.round === 1 || G.round === 2) {
      var next = G.round + 1;
      els.play.hidden = true;
      els.inter.hidden = false;
      els.interTitle.textContent = t('roundClear') + ' — ' + roundName(G.round);
      els.interDesc.textContent = roundName(next) + '：' + roundDesc(next);
      G.pendingNext = next;
    } else if (G.round === 3 && G.review.length) {
      els.play.hidden = true;
      els.inter.hidden = false;
      els.interTitle.textContent = t('roundClear') + ' — ' + roundName(3);
      els.interDesc.textContent = roundName('R') + '：' + roundDesc('R');
      G.pendingNext = 'R';
    } else {
      showResult();
    }
  }
  function advanceRound() {
    G.round = G.pendingNext;
    G.set.concepts.forEach(function (c) { c.found = false; });
    els.inter.hidden = true;
    els.play.hidden = false;
    renderRound();
  }
  function showResult() {
    els.play.hidden = true;
    els.inter.hidden = true;
    els.result.hidden = false;
    var set = G.set, n = set.concepts.length;
    var elapsed = Date.now() - G.startedAt;
    var stars = (G.reveals === 0 && G.misses <= 2) ? 3 : (G.reveals <= 2 ? 2 : 1);
    var s = '';
    for (var k = 0; k < 3; k++) s += k < stars ? '★' : '☆';
    els.stars.textContent = s;
    var noun = t(set.nounKey);
    if (G.reveals === 0) els.decl.textContent = fill(t('declFull'), { noun: noun, n: n });
    else els.decl.textContent = fill(t('declReview'), { noun: noun, n: n, r: G.reveals });
    els.stats.innerHTML = '';
    function stat(label, val) {
      var sp = el('span');
      sp.appendChild(document.createTextNode(label + ' '));
      var b = el('b', null, val);
      sp.appendChild(b);
      els.stats.appendChild(sp);
    }
    stat(t('statTime'), fmtTime(elapsed));
    stat(t('statMiss'), String(G.misses));
    stat(t('statReveal'), String(G.reveals));
    var prev = store[set.id];
    if (!prev || stars > prev.stars || (stars === prev.stars && elapsed < (prev.time || Infinity))) {
      store[set.id] = { stars: stars, time: elapsed, plays: (prev ? prev.plays || 0 : 0) + 1 };
    } else {
      prev.plays = (prev.plays || 0) + 1;
    }
    saveStore();
    G = null;
  }
  function quitGame() {
    showHome();
  }

  /* ---------- boot ---------- */
  function ready() {
    meta = window.BODY3D_UNI_META || window.BODY3D_FEM_META || null;
    return !!(window.__uni && window.__uni.loaded && window.__uni.loaded() && meta);
  }
  var tries = 0;
  var timer = setInterval(function () {
    tries++;
    if (ready()) {
      clearInterval(timer);
      LANG = curLang();
      resolveSets();
      if (!sets.length) return;
      buildGlobalIndex();
      buildCard();
      renderStatics();
      var sel = document.getElementById('langSel');
      if (sel) sel.addEventListener('change', function () {
        setTimeout(function () {
          LANG = curLang();
          resolveSets();
          if (G) { quitGame(); }
          renderStatics();
        }, 30);
      });
    } else if (tries > 400) {
      clearInterval(timer);
    }
  }, 300);
})();
