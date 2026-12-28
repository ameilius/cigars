/* Cigar Nexus Universal Cmd-K / Slash Entity Jump Bar
 * Uses 1.5px geometric stroke 24x24 SVG icons and static /search-index.json
 * Zero external dependencies.
 */
(function () {
  if (window.__cnJumpBarInit) return;
  window.__cnJumpBarInit = true;

  const ICONS = {
    brand: '<rect x="3" y="8" width="18" height="8" rx="2"/><circle cx="12" cy="12" r="4.5"/>',
    factory: '<path d="M3 20h18"/><path d="M4 20V10l5 3V10l5 3V7h6v13"/><path d="M17 11h1M17 15h1"/>',
    person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.8 3.1-6 7-6s7 2.2 7 6"/>',
    parent: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
    event: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 9h16"/>',
    guide: '<path d="M12 7a2 2 0 0 0-2-2H4v12h6a2 2 0 0 1 2 2"/><path d="M12 7a2 2 0 0 1 2-2h6v12h-6a2 2 0 0 0-2 2V7Z"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.2-4.2"/>',
    close: '<path d="m7 7 10 10M17 7 7 17"/>',
  };

  function svgIcon(name, size) {
    const s = size || 18;
    const p = ICONS[name] || ICONS.brand;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }

  let items = null;
  let selectedIndex = 0;
  let filtered = [];

  async function loadIndex() {
    if (items) return items;
    try {
      const res = await fetch("/search-index.json");
      if (!res.ok) throw new Error("HTTP " + res.status);
      items = await res.json();
    } catch (e) {
      items = [];
    }
    return items;
  }

  function buildModal() {
    if (document.getElementById("cn-jump-backdrop")) return;
    const wrap = document.createElement("div");
    wrap.id = "cn-jump-backdrop";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-label", "Jump to any Cigar Nexus profile, guide, or event");
    wrap.innerHTML = [
      '<div id="cn-jump-modal">',
      '  <div class="cn-jump-head">',
      '    ' + svgIcon("search", 20),
      '    <input id="cn-jump-input" type="text" autocomplete="off" spellcheck="false" placeholder="Jump to any brand, factory, blender, guide, or event..." />',
      '    <button type="button" class="cn-jump-close" aria-label="Close search">' + svgIcon("close", 18) + '</button>',
      '  </div>',
      '  <div id="cn-jump-results" role="listbox"></div>',
      '  <div class="cn-jump-foot">',
      '    <span>Up/Down to select, Enter to open, Esc to close</span>',
      '    <span id="cn-jump-count">225 indexed entries</span>',
      '  </div>',
      '</div>',
    ].join("");
    document.body.appendChild(wrap);

    const input = document.getElementById("cn-jump-input");
    const closeBtn = wrap.querySelector(".cn-jump-close");

    wrap.addEventListener("click", function (e) {
      if (e.target === wrap) closeJump();
    });
    closeBtn.addEventListener("click", closeJump);
    input.addEventListener("input", function () {
      selectedIndex = 0;
      renderResults(input.value);
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeJump();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (filtered.length > 0) {
          selectedIndex = (selectedIndex + 1) % filtered.length;
          updateSelection();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (filtered.length > 0) {
          selectedIndex = (selectedIndex - 1 + filtered.length) % filtered.length;
          updateSelection();
        }
      } else if (e.key === "Enter") {
        if (filtered[selectedIndex]) {
          window.location.href = filtered[selectedIndex].url;
        }
      }
    });
  }

  // Accent-insensitive matching so "padron" finds Padrón and "esteli" finds Estelí.
  function foldText(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function scoreItem(item, q) {
    const name = foldText(item.name);
    const meta = foldText(item.meta);
    const kind = foldText(item.kind);
    if (name === q) return 100;
    if (name.startsWith(q)) return 80;
    if (name.includes(q)) return 60;
    if (meta.includes(q) || kind.includes(q)) return 35;
    return 0;
  }

  function renderResults(rawQuery) {
    const listEl = document.getElementById("cn-jump-results");
    const countEl = document.getElementById("cn-jump-count");
    if (!listEl || !items) return;

    const q = foldText(rawQuery).trim();
    if (!q) {
      filtered = items.slice(0, 12);
    } else {
      filtered = items
        .map(function (it) { return { it: it, s: scoreItem(it, q) }; })
        .filter(function (x) { return x.s > 0; })
        .sort(function (a, b) { return b.s - a.s || a.it.name.localeCompare(b.it.name); })
        .slice(0, 14)
        .map(function (x) { return x.it; });
    }

    if (countEl) {
      countEl.textContent = q
        ? filtered.length + " matching of " + items.length
        : items.length + " indexed entries";
    }

    if (filtered.length === 0) {
      listEl.innerHTML = '<div class="cn-jump-empty">No matching profiles, guides, or events found.</div>';
      return;
    }

    listEl.innerHTML = filtered
      .map(function (it, idx) {
        const cls = idx === selectedIndex ? "cn-jump-item is-selected" : "cn-jump-item";
        return [
          '<a class="' + cls + '" href="' + it.url + '" role="option" data-idx="' + idx + '">',
          '  <span class="cn-jump-item__left">',
          '    <span class="cn-jump-item__icon">' + svgIcon(it.icon || "brand", 16) + '</span>',
          '    <span>',
          '      <span class="cn-jump-item__name">' + it.name + '</span>',
          it.meta ? '      <div class="cn-jump-item__meta">' + it.meta + '</div>' : "",
          '    </span>',
          '  </span>',
          '  <span class="cn-jump-item__kind">' + it.kind + '</span>',
          '</a>',
        ].join("");
      })
      .join("");
  }

  function updateSelection() {
    const nodes = document.querySelectorAll("#cn-jump-results .cn-jump-item");
    nodes.forEach(function (el, idx) {
      if (idx === selectedIndex) {
        el.classList.add("is-selected");
        el.scrollIntoView({ block: "nearest" });
      } else {
        el.classList.remove("is-selected");
      }
    });
  }

  async function openJump(prefill) {
    buildModal();
    await loadIndex();
    const wrap = document.getElementById("cn-jump-backdrop");
    const input = document.getElementById("cn-jump-input");
    wrap.classList.add("is-open");
    if (typeof prefill === "string") input.value = prefill;
    selectedIndex = 0;
    renderResults(input.value);
    setTimeout(function () { input.focus(); input.select(); }, 10);
  }

  function closeJump() {
    const wrap = document.getElementById("cn-jump-backdrop");
    if (wrap) wrap.classList.remove("is-open");
  }

  window.cnOpenJumpBar = openJump;

  document.addEventListener("click", function (e) {
    const trigger = e.target.closest && e.target.closest(".cn-jump-trigger");
    if (trigger) {
      e.preventDefault();
      openJump("");
    }
  });

  document.addEventListener("keydown", function (e) {
    const tag = (e.target && e.target.tagName) || "";
    const inField = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable);
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openJump("");
    } else if (!inField && e.key === "/") {
      e.preventDefault();
      openJump("");
    }
  });
})();
