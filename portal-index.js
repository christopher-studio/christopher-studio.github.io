/* portal-index.js — cross-room index chunk registry (speed round2, 2026-12-26).
   Sources: studio-brain-autoadd/brain/assets/library-data.js + brain-globe/nobel-cards.js (+ library-i18n-*.js titles & snippets),
   cocktails/data/*.json (+ studio-i18n ck dicts / cocktails-data.json ingredient names),
   signs/ SIGNS dictionary (github-sync-hands canonical) + signs-i18n-<lang> names/cats/moves, photo-wall manifest.js
   + PHOTO_QUOTES + __PW_I18N_ALL__ tags/titles/quotes, studio-portal-src/papers/papers-data.js
   + papers-data-<lang>.js titles & digest conclusions.
   Row shape: [title, snippet, href, keywords?, {lang: title}?, {lang: snippet}?]. Regenerate when a room's data changes. */
window.__PIX__ = function (key, part, rows) {
  var P = window.__PORTAL_INDEX_PARTS__ = window.__PORTAL_INDEX_PARTS__ || {};
  (P[key] = P[key] || []).push([part, rows]);
};
window.__PORTAL_INDEX_CHUNKS__ = ["portal-index-chunk-brain-0.js","portal-index-chunk-brain-1.js","portal-index-chunk-brain-2.js","portal-index-chunk-brain-3.js","portal-index-chunk-brain-4.js","portal-index-chunk-brain-5.js","portal-index-chunk-brain-6.js","portal-index-chunk-brain-7.js","portal-index-chunk-cocktails-0.js","portal-index-chunk-hands-0.js","portal-index-chunk-photos-0.js","portal-index-chunk-papers-0.js","portal-index-chunk-digest-0.js","portal-index-chunk-film-0.js","portal-index-chunk-anime-0.js","portal-index-chunk-anime-1.js","portal-index-chunk-medicine-0.js","portal-index-chunk-tobacco-0.js","portal-index-chunk-free-0.js","portal-index-chunk-comics-0.js","portal-index-chunk-art-0.js","portal-index-chunk-games-0.js","portal-index-chunk-sound-0.js","portal-index-chunk-civ-0.js","portal-index-chunk-manner-0.js","portal-index-chunk-law-0.js","portal-index-chunk-arcade-0.js","portal-index-chunk-stars-0.js","portal-index-chunk-earth-0.js","portal-index-chunk-rooms-0.js"];
