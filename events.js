/* Cigar Nexus /events/ behavior. External file for the strict CSP.
 * All content is in the HTML; this only filters by region, toggles cards,
 * opens a card from the URL hash and picks the next upcoming event. */
(function () {
  'use strict';
  var tabs = document.querySelectorAll('.ev-tab');
  var items = document.querySelectorAll('.ev-list > li[data-region]');
  var months = document.querySelectorAll('.ev-month');

  function apply(region) {
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-region') === region;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    items.forEach(function (el) { el.hidden = !(region === 'all' || el.getAttribute('data-region') === region); });
    months.forEach(function (m) { m.hidden = !m.querySelector('li[data-region]:not([hidden])'); });
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { apply(t.getAttribute('data-region')); }); });

  var btn = document.getElementById('ev-toggle-all');
  if (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('data-state') !== 'open';
      document.querySelectorAll('details.ev-card').forEach(function (c) {
        if (!c.closest('li[hidden]')) c.open = open;
      });
      btn.setAttribute('data-state', open ? 'open' : 'closed');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? btn.getAttribute('data-label-close') : btn.getAttribute('data-label-open');
    });
  }

  function openFromHash() {
    if (!location.hash || location.hash.length < 2) return;
    var el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el && el.tagName === 'DETAILS') {
      var li = el.closest('li[data-region]');
      if (li && li.hidden) apply('all');
      el.open = true;
      el.scrollIntoView({ block: 'start' });
    }
  }
  openFromHash();
  window.addEventListener('hashchange', openFromHash);

  // Next up: show the first band whose event has not ended yet (local date).
  var bands = document.querySelectorAll('.ev-next[data-end]');
  if (bands.length) {
    var d = new Date();
    var today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    var shown = null;
    bands.forEach(function (b) {
      var ok = !shown && b.getAttribute('data-end') >= today;
      b.hidden = !ok;
      if (ok) shown = b;
    });
    if (shown) {
      var start = shown.getAttribute('data-start');
      var slot = shown.querySelector('[data-countdown]');
      if (slot && start) {
        var days = Math.round((Date.parse(start + 'T00:00:00') - Date.parse(today + 'T00:00:00')) / 86400000);
        slot.textContent = days > 1 ? ' · in ' + days + ' days' : days === 1 ? ' · tomorrow' : ' · happening now';
      }
    }
  }
})();
