(function () {
        var pathEl = document.getElementById('error404-path');
        var suggestEl = document.getElementById('error404-suggest');
        var rawPath = (window.location && window.location.pathname) || '';
        if (pathEl && rawPath && rawPath !== '/' && rawPath !== '/404.html' && rawPath !== '/404') {
          pathEl.textContent = rawPath;
          pathEl.classList.add('is-visible');
        }

        var PROFILES = [
          { id: 'padron', name: 'Padrón', href: '/node/padron/' },
          { id: 'padron1964', name: 'Padrón 1964 Anniversary', href: '/node/padron1964/' },
          { id: 'padron1926', name: 'Padrón Serie 1926', href: '/node/padron1926/' },
          { id: 'myfather', name: 'My Father', href: '/node/myfather/' },
          { id: 'arturo', name: 'Arturo Fuente', href: '/node/arturo/' },
          { id: 'davidoff', name: 'Davidoff', href: '/node/davidoff/' },
          { id: 'plasencia', name: 'Plasencia', href: '/node/plasencia/' },
          { id: 'ajfernandez', name: 'A.J. Fernandez', href: '/node/ajfernandez/' },
          { id: 'drewestate', name: 'Drew Estate', href: '/node/drewestate/' },
          { id: 'atabey', name: 'Atabey', href: '/node/atabey/' },
          { id: 'byron', name: 'Byron', href: '/node/byron/' },
          { id: 'stg', name: 'Scandinavian Tobacco Group', href: '/node/stg/' },
          { id: 'altadis', name: 'Altadis U.S.A.', href: '/node/altadis/' },
          { id: 'oliva', name: 'Oliva Cigar Co.', href: '/node/oliva/' },
          { id: 'perdomo', name: 'Perdomo', href: '/node/perdomo/' },
          { id: 'montecristonc', name: 'Montecristo (Non-Cuban)', href: '/node/montecristonc/' },
          { id: 'ryjnc', name: 'Romeo y Julieta (Non-Cuban)', href: '/node/ryjnc/' },
          { id: 'costaricatabacos', name: 'Tabacos de Costa Rica', href: '/node/costaricatabacos/' },
          { id: 'ligaprivada', name: 'Liga Privada', href: '/node/ligaprivada/' },
          { id: 'fuenteopusx', name: 'Fuente Fuente OpusX', href: '/node/fuenteopusx/' }
        ];
        var ALIASES = {
          attabey: 'atabey',
          fuente: 'arturo',
          arturofuente: 'arturo',
          'arturo-fuente': 'arturo',
          opusx: 'fuenteopusx',
          opus: 'fuenteopusx',
          montecristo: 'montecristonc',
          monte: 'montecristonc',
          romeo: 'ryjnc',
          romeoyjulieta: 'ryjnc',
          'romeo-y-julieta': 'ryjnc',
          ryj: 'ryjnc',
          liga: 'ligaprivada',
          'liga-privada': 'ligaprivada',
          aj: 'ajfernandez',
          'aj-fernandez': 'ajfernandez',
          drew: 'drewestate',
          'drew-estate': 'drewestate',
          scandinavian: 'stg',
          generalcigar: 'stg'
        };

        function cleanSlug(value) {
          return String(value || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9-]+/g, '')
            .replace(/^-+|-+$/g, '');
        }
        function distance(a, b) {
          if (a === b) return 0;
          var m = a.length;
          var n = b.length;
          if (!m) return n;
          if (!n) return m;
          var prev = [];
          var i, j;
          for (j = 0; j <= n; j++) prev[j] = j;
          for (i = 1; i <= m; i++) {
            var cur = [i];
            for (j = 1; j <= n; j++) {
              var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
              cur[j] = Math.min(cur[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
            }
            prev = cur;
          }
          return prev[n];
        }
        function findProfile(id) {
          for (var i = 0; i < PROFILES.length; i++) {
            if (PROFILES[i].id === id) return PROFILES[i];
          }
          return null;
        }

        var nodeMatch = rawPath.match(/\/node\/([^/]+)/i);
        var slug = cleanSlug(nodeMatch ? decodeURIComponent(nodeMatch[1]) : '');
        if (!slug || !suggestEl) return;

        var match = null;
        if (ALIASES[slug]) match = findProfile(ALIASES[slug]);
        if (!match) match = findProfile(slug);
        if (!match) {
          var best = null;
          var bestScore = 99;
          for (var k = 0; k < PROFILES.length; k++) {
            var candidate = PROFILES[k];
            var score = distance(slug, candidate.id);
            if (candidate.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().indexOf(slug) !== -1) score = Math.min(score, 1);
            if (score < bestScore) {
              bestScore = score;
              best = candidate;
            }
          }
          if (best && bestScore <= 2) match = best;
        }

        if (!match) return;
        suggestEl.innerHTML = '<p>Did you mean <a href="' + match.href + '">' + match.name + '</a>?</p>';
        suggestEl.classList.add('is-visible');
      })();
