/* Cigar Nexus /contact.html. External file for the strict CSP.
 * Prefills topic and page from the query string, renders Cloudflare Turnstile
 * (explicit render), and posts the form as JSON to /api/contact. */
(function () {
  'use strict';

  var TOPICS = { correction: 1, add: 1, festival: 1, general: 1, press: 1 };

  var form = document.getElementById('contact-form');
  var success = document.getElementById('contact-success');
  var topic = document.getElementById('topic');
  var page = document.getElementById('page');
  var chip = document.getElementById('page-chip');
  var chipName = document.getElementById('page-chip-name');
  var again = document.getElementById('contact-again');
  var statusEl = document.getElementById('contact-status');
  var submitBtn = document.getElementById('contact-submit');
  var tsEl = document.getElementById('contact-turnstile');
  if (!form || !topic || !page) return;

  function fld(id) { return document.getElementById(id); }

  var widgetId = null;
  var token = '';
  var sending = false;

  function normalizePage(raw) {
    if (!raw) return '';
    var v = String(raw).trim();
    try { v = decodeURIComponent(v); } catch (e) {}
    if (!v) return '';
    if (/^https?:\/\//i.test(v)) {
      try {
        var u = new URL(v);
        if (/(^|\.)cigarnexus\.app$/i.test(u.hostname)) v = u.pathname;
        else return v;
      } catch (e) { return v; }
    }
    if (v.charAt(0) !== '/') v = '/' + v;
    if (v.indexOf('/node/') === 0 || v.indexOf('/events/') === 0) {
      if (v.charAt(v.length - 1) !== '/') v += '/';
    }
    return v;
  }

  function titleCase(slug) {
    return slug.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  function prettyName(path) {
    var m = path.match(/^\/node\/([^/]+)\/$/);
    if (m) return titleCase(m[1]);
    var e = path.match(/^\/events\/([^/]+)\/$/);
    if (e) return titleCase(e[1]);
    if (path === '/events/') return 'Events calendar';
    return '';
  }

  function updateChip() {
    var path = normalizePage(page.value);
    var name = prettyName(path);
    if (name && chip && chipName) {
      chipName.textContent = name;
      chip.href = path;
      chip.classList.add('is-on');
      chip.hidden = false;
    } else if (chip) {
      chip.classList.remove('is-on');
      chip.hidden = true;
    }
  }

  function applyQuery() {
    var q = new URLSearchParams(location.search);
    var t = (q.get('topic') || '').toLowerCase();
    if (TOPICS[t]) topic.value = t;
    var p = q.get('page');
    if (p) page.value = normalizePage(p).slice(0, 300);
    updateChip();
  }

  function setStatus(msg) {
    if (!statusEl) return;
    if (msg) {
      statusEl.textContent = msg;
      statusEl.hidden = false;
    } else {
      statusEl.textContent = '';
      statusEl.hidden = true;
    }
  }

  function setSending(on) {
    sending = on;
    if (submitBtn) {
      submitBtn.disabled = on;
      submitBtn.textContent = on ? 'Sending…' : 'Send';
    }
  }

  function resetWidget() {
    token = '';
    if (window.turnstile && widgetId !== null) {
      try { window.turnstile.reset(widgetId); } catch (e) {}
    }
  }

  function showSuccess() {
    form.classList.add('is-hidden');
    if (success) {
      success.classList.add('is-on');
      success.hidden = false;
    }
  }

  function showForm() {
    form.reset();
    applyQuery();
    setStatus('');
    resetWidget();
    form.classList.remove('is-hidden');
    if (success) {
      success.classList.remove('is-on');
      success.hidden = true;
    }
  }

  window.cnTurnstileReady = function () {
    if (!tsEl || !window.turnstile || widgetId !== null) return;
    widgetId = window.turnstile.render(tsEl, {
      sitekey: tsEl.getAttribute('data-sitekey'),
      action: 'contact',
      theme: 'light',
      callback: function (t) { token = t; },
      'expired-callback': function () { token = ''; },
      'error-callback': function () { token = ''; }
    });
  };
  if (window.turnstile) window.cnTurnstileReady();

  page.addEventListener('input', updateChip);
  page.addEventListener('change', updateChip);
  if (again) again.addEventListener('click', showForm);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    setStatus('');

    var msg = fld('message').value.trim();
    if (!topic.value) { setStatus('Please choose a topic.'); topic.focus(); return; }
    if (msg.length < 2) { setStatus('Please write a message.'); fld('message').focus(); return; }
    var email = fld('email').value.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setStatus('That email address does not look right. Leave it blank if you do not need a reply.'); fld('email').focus(); return; }
    if (!token && window.turnstile && widgetId !== null) {
      try { token = window.turnstile.getResponse(widgetId) || ''; } catch (err) {}
    }
    if (!token) { setStatus('Please wait for the spam check to finish, then press Send again.'); return; }

    var payload = {
      topic: topic.value,
      page: normalizePage(page.value),
      name: fld('name').value.trim(),
      email: email,
      message: msg,
      company: fld('company') ? fld('company').value : '',
      'cf-turnstile-response': token
    };

    setSending(true);
    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      credentials: 'same-origin'
    }).then(function (r) {
      return r.json().catch(function () { return { ok: false }; });
    }).then(function (data) {
      setSending(false);
      resetWidget();
      if (data && data.ok) {
        showSuccess();
      } else {
        setStatus((data && data.error) || 'Something went wrong. Please try again, or email contact@cigarnexus.app.');
      }
    }).catch(function () {
      setSending(false);
      resetWidget();
      setStatus('Could not reach the server. Please try again, or email contact@cigarnexus.app.');
    });
  });

  applyQuery();
})();
