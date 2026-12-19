/* Builds papers/papers-data.js — the STUDIO R (PAPERS) room's paper shelf.
 * Canonical source: yasashii-ronbun-preload/papers.json — every record with
 * status "done" (126 as of 2026-12-08). All content fields (summaries,
 * glossary, abstract, bibliographic meta) come from papers.json; where a
 * record also exists in the static space bundle, papers.json wins.
 * Notation: Japanese elementary texts (conclusion / body / terms) are written
 * in kanji with total furigana, stored as 漢字《よみ》 runs; papers/index.html
 * renders the notation as <ruby> when lang=ja. Junior/adult texts and all
 * other languages are plain text. probe-papers-ruby.cjs gates this.
 * Records with status "failed" are never included.
 * The space bundle (ts-spaces/yasasiilun-wen-2/index.html) is consulted ONLY
 * for the hand-written Japanese display titles (jaTitle), which papers.json
 * does not carry; JA_TITLES below covers records the bundle does not have.
 * Also emits papers-data-<lang>.js for en/ko/es/fr/zh/pt/de from the
 * canonical translation store (yasashii-ronbun-preload/i18n/<lang>.json,
 * keyed by paperId): each entry must mirror the Japanese record's shape
 * (same paragraph counts per level, same gloss size) or it is dropped and
 * the page falls back to Japanese for that paper.
 * Regenerate when papers.json or the i18n store changes:
 *   node papers/build-data.cjs
 */
const fs = require('fs');
const vm = require('vm');
const W = '/home/hatch/workspace/';

const slugify = id => String(id).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/* ---- Japanese display titles not carried by papers.json ---- */
const JA_TITLES = {
  '10.1038/378355a0': '太陽みたいな星のまわりを回る惑星を、はじめて見つけた',
  '10.1073/pnas.74.11.5088': '生きものは3つの大きなグループに分かれる',
  '10.1038/199947a0': '海の底が広がっている証拠を見つけた',
  '10.1016/0022-5193(67)90079-3': '細胞の中の小さな器官は、もとは別の生きものだった',
  '10.1113/jphysiol.1952.sp004764': '神経を流れる電気信号を、数式で表した',
  '10.1016/s0140-6736(84)91816-6': '胃の中にいた、曲がった菌を見つけた',
  '10.1126/science.6801762': 'タンパク質だけでできた「感染する粒」がある',
  '10.1016/0006-8993(71)90358-1': '脳の中に「場所の地図」を作る細胞がいた',
  '10.1113/jphysiol.1973.sp010273': '神経のつながりが強くなる仕組みを見つけた',
  '10.2307/2118559': 'フェルマーの最終定理を、ついに証明した',
  '10.1080/00031305.1975.10479121': 'モンティ・ホール問題を世に出した手紙',
  '10.1126/science.185.4157.1124': '人の判断は「頭の近道」にゆがめられる'
};
/* Faithful Japanese display titles for records neither JA_TITLES nor the
 * space bundle covers — papers/ja-titles.json (keyed by lowercase id).
 * Added 2026-12-08 so no paper falls back to its original-language title
 * in the Japanese view; probe-papers-titles.cjs gates this. */
let JA_TITLES_FILE = {};
try { JA_TITLES_FILE = JSON.parse(fs.readFileSync(__dirname + '/ja-titles.json', 'utf8')); }
catch (e) { console.warn('ja-titles.json unavailable:', e.message); }

/* Hand-written 「まだ分かっていないこと」 one-liners (total-ruby notation,
 * same as conclusions) — papers/unknowns.json, keyed by lowercase id.
 * Added 2026-12-11. Only papers whose own summary data explicitly states a
 * research-level unknown/limitation carry one; the rest omit the field
 * rather than invent an unresolved point the data does not support. */
let UNKNOWNS = {};
try { UNKNOWNS = JSON.parse(fs.readFileSync(__dirname + '/unknowns.json', 'utf8')); }
catch (e) { console.warn('unknowns.json unavailable:', e.message); }

/* jaTitle fallback from the space bundle (display title only — no content) */
const spaceJa = {};
try {
  const spaceHtml = fs.readFileSync(W + 'ts-spaces/yasasiilun-wen-2/index.html', 'utf8');
  const si = spaceHtml.indexOf('var PAPERS = [');
  let depth = 0, end = -1;
  for (let i = spaceHtml.indexOf('[', si); i < spaceHtml.length; i++) {
    if (spaceHtml[i] === '[') depth++;
    else if (spaceHtml[i] === ']') { depth--; if (!depth) { end = i + 1; break; } }
  }
  const SPACE = vm.runInNewContext('(' + spaceHtml.slice(spaceHtml.indexOf('[', si), end) + ')');
  for (const p of SPACE) if (p.id && p.jaTitle) spaceJa[String(p.id).toLowerCase()] = p.jaTitle;
} catch (e) { console.warn('space bundle jaTitle fallback unavailable:', e.message); }

function splitParas(body) {
  const sents = String(body || '').match(/[^。]*。/g) || [String(body || '')];
  if (sents.join('').length < 240 || sents.length < 3) return [sents.join('')];
  let cut = 1, best = Infinity;
  for (let i = 1; i < sents.length; i++) {
    const a = sents.slice(0, i).join('').length, b = sents.slice(i).join('').length;
    if (Math.abs(a - b) < best) { best = Math.abs(a - b); cut = i; }
  }
  return [sents.slice(0, cut).join(''), sents.slice(cut).join('')];
}

const pj = JSON.parse(fs.readFileSync(W + 'yasashii-ronbun-preload/papers.json', 'utf8'));
const out = [];
const have = new Set();
const pidByKey = {};
for (const rec of pj.papers) {
  if (rec.status !== 'done' || !rec.paper) continue;
  const id = rec.paper.doi || rec.input;
  if (!id) continue;
  const key = String(id).toLowerCase();
  if (have.has(key)) continue;
  const S = rec.summaries || {};
  const gloss = {};
  for (const lv of ['elementary', 'junior', 'adult']) {
    for (const t of (S[lv] && S[lv].terms) || []) {
      if (t.term && !(t.term in gloss)) gloss[t.term] = (t.simple || '') + (t.example ? '（たとえば：' + t.example + '）' : '');
    }
  }
  out.push({
    id,
    slug: slugify(id),
    cluster: rec.cluster || 'science',
    nobel: /ノーベル/.test(rec.note || ''),
    jaTitle: JA_TITLES[id] || JA_TITLES[key] || JA_TITLES_FILE[key] || spaceJa[key] || rec.paper.title,
    title: rec.paper.title,
    authors: (rec.paper.authors || []).join(', '),
    year: rec.paper.year,
    journal: rec.paper.venue || '',
    cited: rec.paper.citedBy || 0,
    url: rec.paper.url || (rec.paper.doi ? 'https://doi.org/' + rec.paper.doi : 'https://arxiv.org/abs/' + String(id).replace(/^arxiv:/i, '')),
    conclusion: S.elementary ? S.elementary.conclusion : '',
    ...(UNKNOWNS[key] ? { unknown: UNKNOWNS[key] } : {}),
    levels: {
      elem: splitParas(S.elementary && S.elementary.body),
      junior: splitParas(S.junior && S.junior.body),
      adult: splitParas(S.adult && S.adult.body)
    },
    gloss,
    abstract: rec.paper.abstract || '',
    limited: ['elementary', 'junior', 'adult'].some(lv => S[lv] && S[lv].basedOn === 'limited')
  });
  have.add(key);
  pidByKey[key] = rec.paper.paperId;
}

/* ---- sanity gates: the shelf must carry every done record, slugs unique,
   every level body + conclusion present ---- */
const slugs = new Set(out.map(p => p.slug));
if (slugs.size !== out.length) throw new Error('slug collision: ' + out.length + ' papers, ' + slugs.size + ' slugs');
for (const p of out) {
  if (!p.conclusion) throw new Error('missing conclusion: ' + p.id);
  for (const lv of ['elem', 'junior', 'adult']) {
    if (!p.levels[lv] || !p.levels[lv].join('')) throw new Error('missing level ' + lv + ': ' + p.id);
  }
}

/* perf split (2026-12-19): papers-data.js carries list/index fields only;
   detail fields (levels/gloss/abstract/unknown) go to papers-details.js,
   which papers/index.html lazy-loads on first paper open via detOf/openPaper. */
const DETAIL_FIELDS = ['levels', 'gloss', 'abstract', 'unknown'];
const indexRecs = out.map(p => {
  const rest = {};
  for (const k of Object.keys(p)) if (!DETAIL_FIELDS.includes(k)) rest[k] = p[k];
  return rest;
});
const details = {};
for (const p of out) {
  const d = {};
  for (const f of DETAIL_FIELDS) if (f in p) d[f] = p[f];
  details[p.slug] = d;
}
const js = '/* papers-data.js — generated by papers/build-data.cjs from\n' +
  '   yasashii-ronbun-preload/papers.json (status:"done" records only).\n' +
  '   Do not edit by hand. List/index fields only since 2026-12-19:\n' +
  '   detail fields (levels/gloss/abstract/unknown) live in\n' +
  '   papers-details.js, lazy-loaded on first paper open. */\n' +
  'window.__PAPERS__=' + JSON.stringify(indexRecs) + ';\n';
fs.writeFileSync(W + 'studio-portal-src/papers/papers-data.js', js);
console.log('papers:', out.length, '| bytes:', js.length);
/* 2026-12-19 publish fix: papers-details is emitted in TWO parts
   (papers-details.js + papers-details-2.js) — the GitHub connector's
   per-file snapshot limit is 858,790 B and the single file exceeds it.
   papers/index.html ensureDetails chain-loads both parts. */
const detKeys = Object.keys(details);
const detSizes = detKeys.map(k => JSON.stringify(details[k]).length + k.length + 2);
const detTotal = detSizes.reduce((x, y) => x + y, 0);
let detAcc = 0, detCut = 0;
while (detCut < detKeys.length && detAcc + detSizes[detCut] <= detTotal / 2) { detAcc += detSizes[detCut]; detCut++; }
const detH1 = {}, detH2 = {};
detKeys.slice(0, detCut).forEach(k => { detH1[k] = details[k]; });
detKeys.slice(detCut).forEach(k => { detH2[k] = details[k]; });
const detHdr = (name) => '/* ' + name + ' — generated by papers/build-data.cjs.\n' +
  '   Detail fields per paper (levels/gloss/abstract/unknown), keyed by\n' +
  '   slug; lazy-loaded by papers/index.html on first paper open\n' +
  '   (2026-12-19 perf round). Split into two parts (connector file-size\n' +
  '   limit); part 2 is papers-details-2.js. Do not edit by hand. */\n';
const djs = detHdr('papers-details.js') +
  'window.__PAPERS_DETAILS__=' + JSON.stringify(detH1) + ';\n';
fs.writeFileSync(W + 'studio-portal-src/papers/papers-details.js', djs);
console.log('papers details part1 bytes:', djs.length, '| keys:', detCut);
const djs2 = detHdr('papers-details-2.js') +
  'window.__PAPERS_DETAILS__=Object.assign(window.__PAPERS_DETAILS__||{},' + JSON.stringify(detH2) + ');\n';
fs.writeFileSync(W + 'studio-portal-src/papers/papers-details-2.js', djs2);
console.log('papers details part2 bytes:', djs2.length, '| keys:', detKeys.length - detCut);
const clusters = {};
for (const p of out) clusters[p.cluster] = (clusters[p.cluster] || 0) + 1;
console.log('clusters:', JSON.stringify(clusters));
console.log('nobel-linked:', out.filter(p => p.nobel).length, '| limited:', out.filter(p => p.limited).length, '| with abstract:', out.filter(p => p.abstract).length);

/* ---- per-language paper bodies ---- */
const LANGS7 = ['en', 'ko', 'es', 'fr', 'zh', 'pt', 'de', 'zht', 'it'];
for (const lang of LANGS7) {
  let store = {};
  try { store = JSON.parse(fs.readFileSync(W + 'yasashii-ronbun-preload/i18n/' + lang + '.json', 'utf8')); }
  catch (e) { console.warn('i18n store missing for ' + lang + ' — emitting empty pack'); }
  const pack = {};
  let skipped = 0;
  for (const p of out) {
    const pid = pidByKey[String(p.id).toLowerCase()];
    const e = pid != null ? store[String(pid)] : null;
    if (!e) continue;
    let ok = !!(e.title && e.conclusion && e.levels && e.gloss);
    if (ok) for (const lv of ['elem', 'junior', 'adult']) {
      const arr = e.levels[lv];
      if (!Array.isArray(arr) || arr.length !== p.levels[lv].length || !arr.join('')) { ok = false; break; }
    }
    /* Gloss counts are NOT required to match the JA gloss: since 2026-12-08
       the JA gloss keys carry ruby notation (漢字《よみ》), which legitimately
       splits some formerly merged keys and merges some formerly split ones,
       so JA and pack counts drift by a few entries either way. Pack gloss
       completeness is gated at translation time (verify-i18n.cjs) and at
       render time (probe-papers-i18n.cjs); here we only require a non-empty
       pack gloss when the JA gloss is non-empty. */
    if (ok && Object.keys(p.gloss).length && !Object.keys(e.gloss).length) ok = false;
    if (!ok) { skipped++; continue; }
    pack[p.slug] = { title: e.title, conclusion: e.conclusion, levels: e.levels, gloss: e.gloss };
    if (e.unknown) pack[p.slug].unknown = e.unknown;
  }
  const js = '/* papers-data-' + lang + '.js — generated by papers/build-data.cjs from\n' +
    '   yasashii-ronbun-preload/i18n/' + lang + '.json. Do not edit by hand. */\n' +
    'window.__PAPERS_I18N__=window.__PAPERS_I18N__||{};window.__PAPERS_I18N__[' + JSON.stringify(lang) + ']=' + JSON.stringify(pack) + ';\n';
  fs.writeFileSync(W + 'studio-portal-src/papers/papers-data-' + lang + '.js', js);
  console.log('i18n ' + lang + ': ' + Object.keys(pack).length + '/' + out.length + ' papers' + (skipped ? ' (' + skipped + ' dropped by integrity check)' : '') + ' | bytes: ' + js.length);
}
