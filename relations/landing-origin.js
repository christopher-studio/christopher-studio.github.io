/* landing-origin.js — relations web, DC-E9 named-return origin
 * wiring (2026-12-25 lane-g), built on the shared LayerLanding
 * helper (../shared/landing.js):
 *  - Outbound: a delegated capture click handler on the node
 *    popup's record link (#p-go, only when it carries a ?card=
 *    record address) saves this page's state — the selected
 *    node index and its title — via LayerLanding.saveOrigin,
 *    appends ret/from to the href, and drops target="_blank" so
 *    the destination's named return button can restore this
 *    exact state. Room-top links keep their existing behaviour.
 *  - Return: LayerLanding.restore re-focuses the saved node and
 *    re-opens its popup via the page's own focusNode(i, true).
 */
(function () {
  'use strict';
  if (!window.LayerLanding) return;
  var NAME = '関係の網';

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || t.id !== 'p-go') return;
    var a = t;
    var href = a.getAttribute('href') || '';
    if (!/\?card=/.test(href)) return;
    var idx = (typeof selected !== 'undefined') ? selected : -1;
    var title = '';
    try {
      if (idx >= 0 && typeof NODES !== 'undefined' && typeof titleOf === 'function') title = titleOf(NODES[idx]);
    } catch (err) {}
    var token = window.LayerLanding.saveOrigin({
      name: NAME,
      card: idx >= 0 ? String(idx) : null,
      extra: { node: idx, title: title },
      containers: []
    });
    try {
      var u = new URL(href, location.href);
      u.searchParams.set('ret', token);
      u.searchParams.set('from', NAME);
      a.setAttribute('href', u.toString());
    } catch (err) {}
    a.removeAttribute('target');
  }, true);

  window.LayerLanding.restore({
    open: function (card, state) {
      var idx = (state && state.extra && state.extra.node != null)
        ? state.extra.node
        : (card != null ? parseInt(card, 10) : -1);
      if (idx >= 0 && typeof focusNode === 'function') { focusNode(idx, true); return true; }
      return false;
    }
  });
})();
