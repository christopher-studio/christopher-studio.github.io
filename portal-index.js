/* portal-index.js — cross-room index chunk registry (speed round2,
   2026-12-26). The index ships as per-room chunks loaded in parallel
   by portal-late/cross-search.js, which assembles the same
   window.__PORTAL_INDEX__ object the monolith used to define.
   Row shape: [title, snippet, href, keywords?, {lang: title}?, {lang: snippet}?].
   Regenerate with gen-portal-index.cjs (emits this stub + chunks). */
window.__PIX__ = function (key, part, rows) {
  var P = window.__PORTAL_INDEX_PARTS__ = window.__PORTAL_INDEX_PARTS__ || {};
  (P[key] = P[key] || []).push([part, rows]);
};
window.__PORTAL_INDEX_CHUNKS__ = ["portal-index-chunk-brain-0.js","portal-index-chunk-brain-1.js","portal-index-chunk-brain-2.js","portal-index-chunk-brain-3.js","portal-index-chunk-brain-4.js","portal-index-chunk-brain-5.js","portal-index-chunk-brain-6.js","portal-index-chunk-brain-7.js","portal-index-chunk-cocktails-0.js","portal-index-chunk-hands-0.js","portal-index-chunk-photos-0.js","portal-index-chunk-papers-0.js","portal-index-chunk-digest-0.js","portal-index-chunk-film-0.js","portal-index-chunk-anime-0.js","portal-index-chunk-anime-1.js","portal-index-chunk-medicine-0.js","portal-index-chunk-tobacco-0.js","portal-index-chunk-free-0.js","portal-index-chunk-rooms-0.js"];
