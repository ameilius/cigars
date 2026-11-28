(function () {
  function canUseNativeShare(shareUrl) {
    if (typeof navigator.share !== 'function' || !window.isSecureContext) return false;
    try {
      if (new URL(shareUrl).protocol !== 'https:') return false;
    } catch (_) {
      return false;
    }
    // Desktop Chrome Web Share is flaky, prefer clipboard (matches map drawer)
    var isDesktop = window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches;
    return !isDesktop;
  }

  async function tryNativeShare(payload) {
    var variants = [{ url: payload.url }, { title: payload.title, url: payload.url }, payload];
    for (var i = 0; i < variants.length; i++) {
      try {
        await navigator.share(variants[i]);
        return 'shared';
      } catch (err) {
        if (err && err.name === 'AbortError') return 'aborted';
      }
    }
    return 'failed';
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  function showCopied(button) {
    var label = button.querySelector('.drawer-share-btn__label');
    var original = label ? label.textContent : 'Share';
    if (label) label.textContent = 'Copied!';
    button.classList.add('drawer-share-btn--copied');
    button.disabled = true;
    setTimeout(function () {
      if (label) label.textContent = original;
      button.classList.remove('drawer-share-btn--copied');
      button.disabled = false;
    }, 2000);
  }

  async function shareProfile(button) {
    var url = button.getAttribute('data-share-url') || window.location.href;
    var name = button.getAttribute('data-share-name') || document.title;
    var title = button.getAttribute('data-share-title') || (name + ' | Cigar Nexus');
    var text = 'See how ' + name + ' connects across the cigar industry on Cigar Nexus';

    if (canUseNativeShare(url)) {
      var result = await tryNativeShare({ title: title, text: text, url: url });
      if (result === 'shared' || result === 'aborted') return;
    }

    var copied = await copyText(url);
    if (copied) showCopied(button);
  }

  document.querySelectorAll('.drawer-share-btn[data-share-url]').forEach(function (btn) {
    btn.addEventListener('click', function () { shareProfile(btn); });
  });
})();

// GA4 events: reuse the existing gtag, beacon transport, never blocks navigation
(function () {
  function track(name, extra) {
    try {
      if (typeof gtag !== 'function') return;
      var p = { node_id: document.body.getAttribute('data-node-id') || '(none)', transport_type: 'beacon' };
      for (var k in extra) p[k] = extra[k];
      gtag('event', name, p);
    } catch (_) {}
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var rel = (a.getAttribute('rel') || '').split(/\s+/);
    if (rel.indexOf('sponsored') !== -1) {
      track('affiliate_click', { destination: 'famous_smoke_shop' });
    } else if ((a.getAttribute('href') || '').indexOf('/?node=') === 0) {
      track('show_on_map', { node_type: document.body.getAttribute('data-node-type') || 'unknown' });
    }
  }, true);
})();
