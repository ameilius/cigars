(function () {
      var tabs = [].slice.call(document.querySelectorAll('.dir-tab'));
      var sections = [].slice.call(document.querySelectorAll('.dir-section'));
      var input = document.getElementById('dir-filter');
      var empty = document.getElementById('dir-empty');
      var letters = [].slice.call(document.querySelectorAll('.dir-az__l'));
      if (!tabs.length || !sections.length) return;
      var active = window.matchMedia('(max-width: 640px)').matches ? 'brand' : 'all';
      function norm(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
      function apply() {
        var q = norm(input ? input.value.trim() : '');
        var any = false;
        sections.forEach(function (sec) {
          var onTab = active === 'all' || q || sec.dataset.type === active;
          var shown = 0;
          [].slice.call(sec.querySelectorAll('.dir-item')).forEach(function (li) {
            var hit = !q || norm(li.textContent).indexOf(q) !== -1;
            li.classList.toggle('is-hidden', !hit);
            if (hit) shown++;
          });
          [].slice.call(sec.querySelectorAll('.dir-letter')).forEach(function (h) {
            var l = h.dataset.letter;
            var has = !!sec.querySelector('.dir-item[data-letter="' + l + '"]:not(.is-hidden)');
            h.classList.toggle('is-hidden', !has);
          });
          sec.hidden = !(onTab && shown);
          if (!sec.hidden) any = true;
        });
        if (empty) empty.hidden = any;
        tabs.forEach(function (t) { t.classList.toggle('is-active', t.dataset.tab === active && !q); });
        letters.forEach(function (b) {
          b.disabled = !document.querySelector('.dir-section:not([hidden]) .dir-letter[data-letter="' + b.dataset.jump + '"]:not(.is-hidden)');
        });
      }
      tabs.forEach(function (t) { t.addEventListener('click', function () { active = t.dataset.tab; if (input) input.value = ''; apply(); window.scrollTo({ top: document.querySelector('.dir-toolbar').offsetTop - 4, behavior: 'smooth' }); }); });
      letters.forEach(function (b) { b.addEventListener('click', function () {
        var h = document.querySelector('.dir-section:not([hidden]) .dir-letter[data-letter="' + b.dataset.jump + '"]:not(.is-hidden)');
        if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }); });
      if (input) input.addEventListener('input', apply);
      apply();
    })();
