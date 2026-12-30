/* Cigar Nexus /events/ behavior. External file for the strict CSP.
 * All content is in the HTML; this only filters by region, toggles cards,
 * opens a card from the URL hash and picks the next upcoming event. */
(function () {
  'use strict';
  var tabs = document.querySelectorAll('.ev-tab');
  var items = document.querySelectorAll('.ev-list > li[data-region]');
  var months = document.querySelectorAll('.ev-month');

  // Keep past events in the document and archive them at the bottom.
  // An event becomes past on the day after its end date (local time).
  var archiveMain = document.querySelector('body[data-node-id="events"] main.ev-page');
  if (archiveMain) {
    var now = new Date();
    var todayLocal = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
    var past = [];
    items.forEach(function (item, index) {
      var end = item.getAttribute('data-end');
      var card = item.querySelector('details.ev-card');
      if (!end || !/^\d{4}-\d{2}-\d{2}$/.test(end) || end >= todayLocal) return;
      if (!card || card.querySelector('.ev-date__d--tba')) return;
      past.push({ item: item, card: card, end: end, start: item.getAttribute('data-start') || end, index: index });
    });

    if (past.length) {
      past.sort(function (a, b) {
        if (a.end !== b.end) return a.end < b.end ? 1 : -1;
        if (a.start !== b.start) return a.start < b.start ? 1 : -1;
        return b.index - a.index;
      });
      var section = document.createElement('section');
      section.className = 'ev-month ev-past';
      section.id = 'past-events';
      section.setAttribute('aria-labelledby', 'past-events-heading');
      var heading = document.createElement('h2');
      heading.className = 'node-section-heading';
      heading.id = 'past-events-heading';
      heading.textContent = 'Past events';
      var list = document.createElement('ul');
      list.className = 'ev-list';
      section.appendChild(heading);
      section.appendChild(list);

      past.forEach(function (entry) {
        entry.card.classList.add('ev-card--past');
        var chips = entry.card.querySelector('.ev-card__chips');
        var label = document.createElement('span');
        label.className = 'ev-past-label';
        label.textContent = 'Past';
        chips.insertBefore(label, chips.firstChild);
        list.appendChild(entry.item);
      });

      var lastMonth = months[months.length - 1];
      lastMonth.parentNode.insertBefore(section, lastMonth.nextSibling);
      months.forEach(function (month) {
        if (!month.querySelector('.ev-list > li[data-region]')) month.remove();
      });
      months = document.querySelectorAll('.ev-month');
    }

    // Counts include archived events, which remain available under the same filters.
    tabs.forEach(function (tab) {
      var region = tab.getAttribute('data-region');
      var count = tab.querySelector('span');
      if (!count || !region) return;
      var n = 0;
      items.forEach(function (item) {
        if (region === 'all' || item.getAttribute('data-region') === region) n++;
      });
      count.textContent = String(n);
    });
  }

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
  // Keep collapsed pairs equal in height, but do not stretch a closed
  // neighbor when the other card in its desktop row is open.
  function syncRows() {
    document.querySelectorAll('body[data-node-id="events"] main.ev-page .ev-list').forEach(function (list) {
      var visible = Array.prototype.filter.call(list.querySelectorAll(':scope > li[data-region]'), function (li) {
        return !li.hidden;
      });
      for (var i = 0; i < visible.length; i += 2) {
        var pair = visible.slice(i, i + 2);
        var hasOpen = pair.some(function (li) { return !!li.querySelector(':scope > details.ev-card[open]'); });
        pair.forEach(function (li) { li.classList.toggle('ev-row-open', hasOpen); });
      }
    });
  }
  document.querySelectorAll('details.ev-card').forEach(function (card) {
    card.addEventListener('toggle', syncRows);
  });
  tabs.forEach(function (tab) { tab.addEventListener('click', syncRows); });
  syncRows();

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
