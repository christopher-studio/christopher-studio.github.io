/* landing-pilot.js — questions entrance, lane-f pilot (2026-12-25, DC-E9).
 *
 * Named return for the questions -> film route, wired with the shared
 * LayerLanding helper (../shared/landing.js):
 *  - Outbound (record links to any room): a delegated click handler saves the
 *    origin state (this page's URL, the clicked question card, the
 *    window scroll position and the current search term) via
 *    LayerLanding.saveOrigin, then appends ret/from to the link href
 *    and lets the navigation proceed in this tab (the card link's
 *    target="_blank" is dropped for wired record links, so the return
 *    button can restore this exact page state; room-top links keep
 *    the existing _blank behaviour).
 *  - Return: LayerLanding.restore re-opens the origin state. This page
 *    has no "open card" state — question cards are static articles —
 *    so the saved card is identified by its question text: restore's
 *    open callback re-applies the search term (if any), expands the
 *    folded shelf rows (2026-12-25 folded-index: shelves start closed)
 *    and the "more" batches until the card is rendered again, and
 *    restore then re-asserts the saved scroll position. (Pilot
 *    alternative to a card-open state, per lane-f brief.)
 */
(function () {
  'use strict';
  if (!window.LayerLanding) return;
  var NAME = '問いの入り口';

  function isRecordLink(a) {
    try {
      var u = new URL(a.getAttribute('href'), location.href);
      if (/\/questions\/?$/.test(u.pathname)) return false;
      return u.searchParams.has('card') || u.searchParams.has('film');
    } catch (e) { return false; }
  }
  function cardOf(a) {
    var el = a;
    while (el && el !== document.body) {
      if (el.classList && el.classList.contains('card')) return el;
      el = el.parentElement;
    }
    return null;
  }
  function cardText(card) {
    if (!card) return null;
    var q = card.querySelector('.q');
    return q ? q.textContent.trim() : null;
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    var a = t && t.closest ? t.closest('a.go') : null;
    if (!a || !isRecordLink(a)) return;
    var qtext = cardText(cardOf(a));
    var searchEl = document.getElementById('search');
    var token = window.LayerLanding.saveOrigin({
      name: NAME,
      card: qtext,
      extra: { qtext: qtext, search: searchEl ? searchEl.value : '' },
      containers: []
    });
    try {
      var u = new URL(a.getAttribute('href'), location.href);
      u.searchParams.set('ret', token);
      u.searchParams.set('from', NAME);
      a.setAttribute('href', u.toString());
    } catch (err) {}
    a.removeAttribute('target');
  }, true);

  function findCard(qtext) {
    if (!qtext) return null;
    var cards = document.querySelectorAll('.card');
    for (var i = 0; i < cards.length; i++) {
      if (cardText(cards[i]) === qtext) return cards[i];
    }
    return null;
  }

  function expandShelves() {
    var heads = document.querySelectorAll('#shelves .srowHead[aria-expanded="false"]');
    for (var i = 0; i < heads.length; i++) heads[i].click();
  }

  window.LayerLanding.restore({
    open: function (card, state) {
      var qtext = (state && state.extra && state.extra.qtext) || card;
      var search = state && state.extra ? state.extra.search : '';
      if (search) {
        var inp = document.getElementById('search');
        if (inp) {
          inp.value = search;
          if (typeof window.doSearch === 'function') window.doSearch(search);
        }
      }
      expandShelves();
      if (findCard(qtext)) return true;
      for (var i = 0; i < 40; i++) {
        var btns = document.querySelectorAll('button.more');
        if (!btns.length) break;
        for (var j = 0; j < btns.length; j++) btns[j].click();
        if (findCard(qtext)) return true;
      }
      return !!findCard(qtext);
    }
  }).then(function (r) { window.__LANDF_RESTORE__ = r; });
})();
