/* Cigar Nexus 1.5px Geometric Stroke Icon System + Filter Bar Modes
 * Strict 24x24 viewBox, stroke="currentColor", stroke-width="1.5",
 * stroke-linecap="round", stroke-linejoin="round", aria-hidden="true".
 */
(function () {
  if (window.__cnAtelierIconsInit) return;
  window.__cnAtelierIconsInit = true;

  const PATHS = {
    map: '<polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><path d="M9 3v15M15 6v15"/>',
    directory: '<rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="4" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    guides: '<path d="M12 7a2 2 0 0 0-2-2H4v12h6a2 2 0 0 1 2 2"/><path d="M12 7a2 2 0 0 1 2-2h6v12h-6a2 2 0 0 0-2 2V7Z"/>',
    events: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 9h16"/>',
    about: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    brand: '<rect x="3" y="8" width="18" height="8" rx="2"/><circle cx="12" cy="12" r="4.5"/>',
    company: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
    factory: '<path d="M3 20h18"/><path d="M4 20V10l5 3V10l5 3V7h6v13"/><path d="M17 11h1M17 15h1"/>',
    person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.8 3.1-6 7-6s7 2.2 7 6"/>',
    sliders: '<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="var(--cn-surface, #1F1B17)"/><circle cx="15" cy="12" r="2" fill="var(--cn-surface, #1F1B17)"/><circle cx="10" cy="17" r="2" fill="var(--cn-surface, #1F1B17)"/>',
    zoomFit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    layers: '<polygon points="12 3 3 8 12 13 21 8 12 3"/><path d="m3 13 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
    external: '<path d="M14 5h5v5"/><path d="M10 14 19 5"/><path d="M19 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/>',
    share: '<circle cx="17" cy="6" r="2.5"/><circle cx="7" cy="12" r="2.5"/><circle cx="17" cy="18" r="2.5"/><path d="m9.2 10.8 5.6-3.4M9.2 13.2 5.6 3.4"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  };

  function iconHtml(name, size, extraClass) {
    const s = size || 16;
    const p = PATHS[name] || "";
    const cls = "cn-ico" + (extraClass ? " " + extraClass : "");
    return '<svg class="' + cls + '" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>";
  }

  function prependIcon(el, name, size) {
    if (!el || el.querySelector(".cn-ico")) return;
    el.insertAdjacentHTML("afterbegin", iconHtml(name, size));
  }

  function appendIcon(el, name, size) {
    if (!el || el.querySelector(".cn-ico-end")) return;
    el.insertAdjacentHTML("beforeend", iconHtml(name, size, "cn-ico-end"));
  }

  function wireNavIcons() {
    const navMap = {
      map: "map",
      directory: "directory",
      guides: "guides",
      events: "events",
      about: "about",
    };
    document.querySelectorAll(".site-header a").forEach(function (a) {
      const txt = (a.textContent || "").trim().toLowerCase();
      if (navMap[txt]) {
        a.classList.add("cn-nav-with-icon");
        prependIcon(a, navMap[txt], 15);
      }
    });
  }

  function wireDirectoryIcons() {
    const tabMap = {
      brands: "brand",
      companies: "company",
      people: "person",
      factories: "factory",
    };
    document.querySelectorAll(".dir-tab").forEach(function (btn) {
      const label = (btn.childNodes[0] && btn.childNodes[0].textContent || "").trim().toLowerCase();
      if (tabMap[label]) {
        btn.classList.add("cn-inline-icon");
        prependIcon(btn, tabMap[label], 15);
      }
    });
    document.querySelectorAll(".profile-directory__label").forEach(function (lbl) {
      const key = (lbl.textContent || "").trim().toLowerCase();
      if (tabMap[key]) {
        const parent = lbl.parentElement;
        if (parent) {
          const oldDot = parent.querySelector(".profile-directory__dot");
          if (oldDot) oldDot.style.display = "none";
        }
        lbl.classList.add("cn-inline-icon");
        prependIcon(lbl, tabMap[key], 20);
      }
    });
  }

  function wireNodeDossierIcons() {
    const nodeType = (document.body.getAttribute("data-node-type") || "").toLowerCase();
    const typeIcon = nodeType === "factory" ? "factory" : nodeType === "person" ? "person" : nodeType === "company" ? "company" : "brand";

    // Primary entity badge inside .node-meta-pills
    const firstPill = document.querySelector(".node-meta-pills > span:first-child");
    if (firstPill) {
      prependIcon(firstPill, typeIcon, 13);
    }

    // Official website link (replace raw ↗)
    document.querySelectorAll(".node-website-link").forEach(function (el) {
      el.childNodes.forEach(function (n) {
        if (n.nodeType === 3) n.textContent = n.textContent.replace(/[↗→]/g, "").trimStart();
      });
      const arrowSpan = el.querySelector("span[aria-hidden]");
      if (arrowSpan && /[↗→]/.test(arrowSpan.textContent || "")) arrowSpan.remove();
      prependIcon(el, "external", 15);
    });

    // View on interactive map (replace raw ←)
    document.querySelectorAll('.node-page a[href*="#node="], .node-page a[href*="?node="], .node-map-btn').forEach(function (el) {
      el.childNodes.forEach(function (n) {
        if (n.nodeType === 3) n.textContent = n.textContent.replace(/[←→]/g, "").trim();
      });
      prependIcon(el, "map", 15);
    });

    // All Cigar Nexus guides (replace raw →)
    document.querySelectorAll(".node-page a").forEach(function (el) {
      const t = (el.textContent || "").trim();
      if (/^All Cigar Nexus guides/i.test(t) || /^About Cigar Nexus/i.test(t)) {
        el.childNodes.forEach(function (n) {
          if (n.nodeType === 3) n.textContent = n.textContent.replace(/[→]/g, "").trim();
        });
        el.classList.add("cn-inline-icon");
        appendIcon(el, "arrowRight", 14);
      }
    });

    // Replace raw → / ← inside .connection-card__dir with 1.5px stroke SVG arrows
    document.querySelectorAll(".connection-card__dir").forEach(function (el) {
      const raw = (el.textContent || "").trim();
      el.innerHTML = iconHtml(raw === "←" ? "arrowLeft" : "arrowRight", 13);
    });

    // Upgrade Share & Report a correction icons to 1.5px stroke
    document.querySelectorAll(".drawer-share-btn, .node-share-btn, button[data-share]").forEach(function (btn) {
      const oldSvg = btn.querySelector("svg:not(.cn-ico)");
      if (oldSvg) oldSvg.outerHTML = iconHtml("share", 15);
      else prependIcon(btn, "share", 15);
    });
    document.querySelectorAll(".drawer-report-link").forEach(function (a) {
      const oldSvg = a.querySelector("svg:not(.cn-ico)");
      if (oldSvg) oldSvg.outerHTML = iconHtml("edit", 14);
      else prependIcon(a, "edit", 14);
    });
  }

  function wireMapIcons() {
    document.querySelectorAll('[data-map-action="zoomToFit"]').forEach(function (b) {
      b.classList.add("cn-inline-icon");
      prependIcon(b, "zoomFit", 15);
    });
    document.querySelectorAll('[data-map-action="resetZoom"]').forEach(function (b) {
      b.classList.add("cn-inline-icon");
      prependIcon(b, "reset", 15);
    });
    document.querySelectorAll('[data-map-action="showHowTo"]').forEach(function (b) {
      b.classList.add("cn-inline-icon");
      prependIcon(b, "compass", 15);
    });
    document.querySelectorAll(".graph-legend--overlay button, .legend-chip").forEach(function (b) {
      b.classList.add("cn-inline-icon");
      b.childNodes.forEach(function (n) {
        if (n.nodeType === 3) n.textContent = n.textContent.replace(/[▸▾]/g, "").trim();
      });
      const chev = b.querySelector(".legend-chip__chev");
      if (chev) chev.innerHTML = iconHtml("chevronDown", 14);
      prependIcon(b, "layers", 15);
    });

    // Observe drawer updates so View Full Profile, Share, Report icons stay 1.5px stroke
    const drawer = document.getElementById("drawer");
    if (drawer) {
      const upgradeDrawer = function () {
        drawer.querySelectorAll("a[href*='/node/']").forEach(function (a) {
          if (/View Full Profile/i.test(a.textContent || "")) {
            a.childNodes.forEach(function (n) {
              if (n.nodeType === 3) n.textContent = n.textContent.replace(/[→]/g, "").trim();
            });
            a.classList.add("cn-inline-icon");
            appendIcon(a, "arrowRight", 14);
          }
        });
        drawer.querySelectorAll(".drawer-share-btn").forEach(function (btn) {
          const oldSvg = btn.querySelector("svg:not(.cn-ico)");
          if (oldSvg) oldSvg.outerHTML = iconHtml("share", 15);
        });
        drawer.querySelectorAll(".drawer-report-link").forEach(function (a) {
          const oldSvg = a.querySelector("svg:not(.cn-ico)");
          if (oldSvg) oldSvg.outerHTML = iconHtml("edit", 14);
        });
      };
      upgradeDrawer();
      new MutationObserver(upgradeDrawer).observe(drawer, { childList: true, subtree: true });
    }
  }

  function setupFilterBarMode() {
    const filterChips = document.getElementById("filter-chips");
    if (!filterChips) return;

    const params = new URLSearchParams(window.location.search);
    const mode = params.get("filterMode") || "opt1"; // Option 1 (Compact Filters popover) locked in for production
    document.body.setAttribute("data-filter-mode", mode);

    const filterWrap = filterChips.parentElement;
    if (!filterWrap) return;

    const kindRow = filterChips.querySelector('[data-filter-group="kind"]');
    const countryRow = filterChips.querySelector('[data-filter-group="country"]');

    if (mode === "opt1") {
      // Option 1: Compact Filters Popover Button (1 slim unified bar above map on desktop + mobile)
      const bar = document.createElement("div");
      bar.className = "cn-fbar cn-fbar--opt1";
      bar.innerHTML = [
        '<button type="button" class="cn-fbtn cn-fbtn--primary" id="cn-f-toggle" aria-expanded="false">',
        iconHtml("sliders", 16),
        '<span>Filters</span>',
        '<span class="cn-fbadge">All (213)</span>',
        iconHtml("chevronDown", 14),
        '</button>',
        '<span class="cn-fmeta">213 names, 378 connections</span>',
        '<div class="cn-fbar__right">',
        '  <button type="button" class="cn-fbtn" data-proxy-action="zoomToFit">' + iconHtml("zoomFit", 15) + '<span>Zoom to fit</span></button>',
        '  <button type="button" class="cn-fbtn" data-proxy-action="resetZoom">' + iconHtml("reset", 15) + '<span>Reset</span></button>',
        '  <button type="button" class="cn-fbtn cn-fbtn--brass" data-proxy-action="showHowTo">' + iconHtml("compass", 15) + '<span>How to explore</span></button>',
        '</div>',
      ].join("");
      filterWrap.insertBefore(bar, filterChips);

      // Let script.js fill the badge and meta from the live filter state (no-op if data is not loaded yet)
      if (typeof window.updateCompactFilterBadge === "function") window.updateCompactFilterBadge();

      bar.querySelector("#cn-f-toggle").addEventListener("click", function () {
        const open = filterChips.classList.toggle("is-popover-open");
        this.setAttribute("aria-expanded", String(open));
      });
      bar.querySelectorAll("[data-proxy-action]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const act = btn.getAttribute("data-proxy-action");
          const real = document.querySelector('[data-map-action="' + act + '"]');
          if (real) real.click();
        });
      });
    } else if (mode === "opt2") {
      // Option 2: Desktop 1 Slim Row (Kind chips + Country dropdown); Mobile compact Filters + Country dropdown
      const countryBtn = document.createElement("button");
      countryBtn.type = "button";
      countryBtn.className = "cn-fbtn cn-country-trigger";
      countryBtn.setAttribute("aria-expanded", "false");
      countryBtn.innerHTML = iconHtml("globe", 15) + '<span>Country</span>' + iconHtml("chevronDown", 14);
      if (kindRow) kindRow.appendChild(countryBtn);

      const mobileBar = document.createElement("div");
      mobileBar.className = "cn-fbar cn-fbar--opt2-mobile";
      mobileBar.innerHTML = [
        '<button type="button" class="cn-fbtn cn-fbtn--primary" id="cn-m-filters">' + iconHtml("sliders", 15) + '<span>Filters</span><span class="cn-fbadge">All</span></button>',
        '<button type="button" class="cn-fbtn" id="cn-m-country">' + iconHtml("globe", 15) + '<span>Country</span>' + iconHtml("chevronDown", 14) + '</button>',
      ].join("");
      filterWrap.insertBefore(mobileBar, filterChips);

      const toggleCountry = function () {
        if (!countryRow) return;
        const open = countryRow.classList.toggle("is-dropdown-open");
        countryBtn.setAttribute("aria-expanded", String(open));
      };
      countryBtn.addEventListener("click", toggleCountry);
      mobileBar.querySelector("#cn-m-country").addEventListener("click", toggleCountry);
      mobileBar.querySelector("#cn-m-filters").addEventListener("click", function () {
        if (kindRow) kindRow.classList.toggle("is-mobile-open");
      });
    } else if (mode === "opt3") {
      // Option 3: Single-Row Horizontal Swipe Strip (keep chips inside #filter-chips so script.js populates counts!)
      filterWrap.classList.add("cn-swipe-wrap");
      filterChips.classList.add("cn-swipe-strip");
      // Flatten kind + country rows into one horizontal rail while keeping #filter-chips as ancestor
      const chips = Array.from(filterChips.querySelectorAll(".filter-chip"));
      filterChips.querySelectorAll(".filter-row__label").forEach(function (l) { l.style.display = "none"; });
      filterChips.querySelectorAll(".filter-row").forEach(function (r) { r.style.display = "contents"; });
    }
  }

  function runAll() {
    wireNavIcons();
    wireDirectoryIcons();
    wireNodeDossierIcons();
    wireMapIcons();
    setupFilterBarMode();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runAll);
  } else {
    runAll();
  }
})();
