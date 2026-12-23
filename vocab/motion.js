/* VOCAB motion (2026-12-23, delegated decision — library item A):
   Anime.js v5 standard types 1 (stagger) and 3 (count-up), applied to the
   two spots they were defined for: the genre sections appearing in order,
   and the masthead total reaching its real value. Motion only — no colour,
   size or layout changes; initial states are set by the library at run
   time, never in CSS, so a failed load leaves the page exactly as before.
   Each effect runs once per page load (language switches re-render text
   without re-animating). prefers-reduced-motion: effectively instant. */
import { animate, stagger } from './anime.esm.min.js';

var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var staggerDone = false;
var counterDone = false;

function tryStagger() {
  if (staggerDone) return;
  var secs = document.querySelectorAll('#genreList .gsec');
  if (!secs.length) return;
  staggerDone = true;
  animate(secs, {
    opacity: [0, 1],
    y: [14, 0],
    duration: reduce ? 1 : 520,
    delay: reduce ? 0 : stagger(45),
    ease: 'outCubic'
  });
}

function tryCounter() {
  if (counterDone) return;
  var el = document.getElementById('totalCount');
  if (!el || !el.textContent) return;
  var m = el.textContent.match(/^([\d,]+)(.*)$/);
  if (!m) return;
  counterDone = true;
  var target = parseInt(m[1].replace(/,/g, ''), 10);
  var suffix = m[2] || '';
  if (reduce || !target) return;
  var obj = { v: 0 };
  animate(obj, {
    v: target,
    duration: 1300,
    ease: 'outExpo',
    onUpdate: function () { el.textContent = Math.round(obj.v).toLocaleString() + suffix; },
    onComplete: function () { el.textContent = target.toLocaleString() + suffix; }
  });
}

var mo = new MutationObserver(function () { tryStagger(); tryCounter(); });
mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
tryStagger();
tryCounter();
setTimeout(function () { mo.disconnect(); }, 20000);
