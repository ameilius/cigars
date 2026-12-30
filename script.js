// ============================================
// Cigar Nexus - Main Application Script
// D3.js v7 force-directed graph + warm cigar lounge UI
// ============================================

// -----------------------------
// Data (loaded from data.js)
// -----------------------------
let graphData = { nodes: [], links: [] };

// Drawer descriptions from descriptions.js (shared with SEO generator)
const descriptions = typeof drawerDescriptions !== 'undefined' ? drawerDescriptions : {};

// -----------------------------
// Helpers
// -----------------------------
function isFactoryNode(node) {
  return !!(node && node.type === 'factory');
}

const NODE_COLORS = {
  family: '#26A69A',    // luminous teal (family / independent)
  corporate: '#E2BC7A', // burnished brass (corporate / parent group)
  factory: '#D97736',   // warm terracotta (factories / growers)
};

function getNodeColor(node) {
  if (!node) return '#6b5b4f';
  if (isFactoryNode(node)) return NODE_COLORS.factory;
  if (node.group === 'corporate') return NODE_COLORS.corporate;
  if (node.group === 'family') return NODE_COLORS.family;
  return '#6b5b4f';
}

const MOBILE_MAP_MQ = window.matchMedia ? window.matchMedia('(max-width: 768px)') : null;

function getNodeRadius(node) {
  if (!node) return 6;
  if (MOBILE_MAP_MQ && MOBILE_MAP_MQ.matches) return getNodeRadiusBase(node) * 1.2;
  return getNodeRadiusBase(node);
}

function getNodeRadiusBase(node) {
  let base = 7;
  if (node.type === 'company') base = 9;
  if (isFactoryNode(node)) base = 8;
  if (node.type === 'person') base = 5.5;

  // Scale by connection count (landmark nodes bigger)
  const degree = (graphData.links || []).filter(l =>
    (l.source.id || l.source) === node.id || (l.target.id || l.target) === node.id
  ).length;
  const bonus = Math.min(5, Math.floor(degree / 3));
  return base + bonus;
}

const LINK_CATEGORIES = [
  { key: 'ownership', label: 'Ownership', color: '#26A69A', strokeWidth: 2.2, dash: null },
  { key: 'production', label: 'Production', color: '#D97736', strokeWidth: 1.5, dash: '5 3' },
  { key: 'partnership', label: 'Partnership', color: '#CEA661', strokeWidth: 1.5, dash: '2 4' },
];

function getLinkCategory(link) {
  const t = (link.type || '').toLowerCase();
  if (t.includes('owned') || t.includes('subsidiary') || t.includes('owns')) return 'ownership';
  if (t.includes('contract') || t.includes('manufactur') || t.includes('produced')) return 'production';
  if (t.includes('partnership') || t.includes('blended') || t.includes('partner') || t.includes('collaborat')) {
    return 'partnership';
  }
  return 'other';
}

function getLinkColor(link) {
  const cat = LINK_CATEGORIES.find(c => c.key === getLinkCategory(link));
  return cat ? cat.color : '#7A9A94';
}

const LEGEND_LINK_STROKE = '#7A9A94';

function buildLinkLegendSwatch(category) {
  const dashAttr = category.dash ? ` stroke-dasharray="${category.dash}"` : '';
  return `<svg class="legend-link-swatch" width="22" height="8" aria-hidden="true"><line x1="1" y1="4" x2="21" y2="4" stroke="${LEGEND_LINK_STROKE}" stroke-width="${category.strokeWidth}"${dashAttr} stroke-linecap="round"/></svg>`;
}

function setupGraphLegend() {
  const rowHTML = LINK_CATEGORIES.map(cat => `
    <div class="graph-legend__item">
      ${buildLinkLegendSwatch(cat)}
      <span>${cat.label}</span>
    </div>
  `).join('');

  document.querySelectorAll('[data-legend-rows]').forEach((rows) => {
    rows.innerHTML = rowHTML;
  });

  document.querySelectorAll('[data-legend-toggle]').forEach((toggle) => {
    const root = toggle.closest('.graph-legend');
    const panel = root?.querySelector('[data-legend-panel]');
    if (!panel) return;

    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const open = panel.classList.toggle('graph-legend__links-panel--open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      const chevron = toggle.querySelector('.graph-legend__chevron');
      if (chevron) chevron.textContent = open ? '▾' : '▸';
    });
  });

  document.querySelectorAll('[data-legend-expand]').forEach((toggle) => {
    const root = toggle.closest('.graph-legend--overlay');
    if (!root) return;

    const setExpanded = (expanded) => {
      root.classList.toggle('graph-legend--expanded', expanded);
      toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      const chevron = toggle.querySelector('.graph-legend__chevron');
      if (chevron) chevron.textContent = expanded ? '▾' : '▸';
      try {
        sessionStorage.setItem('cigarNexus_legendExpanded', expanded ? 'true' : 'false');
      } catch (_) {}
    };

    try {
      if (sessionStorage.getItem('cigarNexus_legendExpanded') === 'true') {
        setExpanded(true);
      }
    } catch (_) {}

    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setExpanded(!root.classList.contains('graph-legend--expanded'));
    });
  });
}

function escapeMetaLabel(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Brand/company logo or person portrait (people use `photo`, not `logo`). */
function getNodeVisual(node) {
  if (!node) return null;
  if (node.type === 'person' && node.photo && String(node.photo).trim()) {
    return { src: node.photo.trim(), kind: 'photo', altSuffix: 'portrait' };
  }
  if (node.logo && String(node.logo).trim()) {
    return { src: node.logo.trim(), kind: 'logo', altSuffix: 'logo' };
  }
  return null;
}

/** Legend-aligned meta pills for the drawer (visual only). */
function buildMetaPills(node) {
  const pills = [];
  const push = (label, variant) => {
    if (label) pills.push(`<span class="meta-pill meta-pill--${variant}">${escapeMetaLabel(label)}</span>`);
  };

  if (node.type) {
    let typeVariant = 'neutral';
    if (isFactoryNode(node)) typeVariant = 'factory';
    else if (node.type === 'brand') typeVariant = 'boutique';
    push(node.type, typeVariant);
  }
  if (node.group) {
    push(node.group, node.group === 'corporate' ? 'corporate' : 'family');
  }
  if (node.country) {
    const c = node.country.toLowerCase();
    if (c.includes('nicaragua')) push(node.country, 'nicaragua');
    else if (c.includes('dominican')) push(node.country, 'dominican');
    else if (c.includes('honduras')) push(node.country, 'honduras');
    else if (c === 'mexico') push('Mexico', 'neutral');
    else push(node.country, 'neutral');
  }
  return pills.join('');
}

let selectedNodeId = null;

// Link trace pulse on node select: set false to disable without reverting (rollback toggle)
const LINK_TRACE_ENABLED = true;
const LINK_TRACE_DURATION_MS = 680;
const LINK_TRACE_STAGGER_MS = 35;
let linkTraceTimer = null;
let heroLabelFrame = 0;

// 1-hop grey-out on node select: set false to restore the full-map look without a git revert
const FOCUS_DIM_ENABLED = true;
// Zoom-to-fit the selected node + 1-hop neighbors: set false to keep the old camera
const FOCUS_ZOOM_ENABLED = true;
// Homepage presentation pass. Set false to restore the previous heading, filters, map height, search prompt, text examples, and plain how-to copy.
const HOME_POLISH_ENABLED = true;
if (HOME_POLISH_ENABLED && document.body) document.body.classList.add('home-polish');

// Brand focus also lights its factory and the factory-mates (other nodes linked to that factory): set false for plain 1-hop focus
const FOCUS_FACTORY_MATES_ENABLED = true;
// Search-first hero card over the map: set false to restore the header-search-only homepage
const MAP_HERO_ENABLED = true;
if (MAP_HERO_ENABLED && document.body) document.body.classList.add('map-hero-on');

function linkEndId(end) {
  return end && end.id ? end.id : end;
}

function getDirectNeighborIds(nodeId) {
  const ids = new Set();
  const linksList = (graphData && graphData.links) || [];
  for (let i = 0; i < linksList.length; i++) {
    const s = linkEndId(linksList[i].source);
    const t = linkEndId(linksList[i].target);
    if (s === nodeId) ids.add(t);
    else if (t === nodeId) ids.add(s);
  }
  return ids;
}

function getNodeById(id) {
  return ((graphData && graphData.nodes) || []).find(n => n.id === id) || null;
}

// Factories a brand is linked to (empty for non-brands or when the flag is off)
function getFocusFactoryIds(nodeId) {
  const out = new Set();
  const node = getNodeById(nodeId);
  if (!FOCUS_FACTORY_MATES_ENABLED || !node || node.type !== 'brand') return out;
  getDirectNeighborIds(nodeId).forEach(id => {
    if (isFactoryNode(getNodeById(id))) out.add(id);
  });
  return out;
}

function getFocusNeighborIds(nodeId) {
  const ids = new Set();
  if (!nodeId) return ids;
  ids.add(nodeId);
  getDirectNeighborIds(nodeId).forEach(id => ids.add(id));
  // Factory-mates: everything else linked to this brand's factory
  getFocusFactoryIds(nodeId).forEach(fid => {
    getFactoryMateIds(nodeId, fid).forEach(id => ids.add(id));
  });
  return ids;
}

// Other brands and companies linked to a factory (people and other factories are not factory-mates)
function getFactoryMateIds(nodeId, factoryId) {
  const out = new Set();
  getDirectNeighborIds(factoryId).forEach(id => {
    if (id === nodeId) return;
    const n = getNodeById(id);
    if (n && (n.type === 'brand' || n.type === 'company')) out.add(id);
  });
  return out;
}

function updateFocusDim(nodeId) {
  if (!viewport) return;

  const nodeGroups = viewport.selectAll('.node-group');
  const labelEls = viewport.selectAll('text.node-label');

  if (!FOCUS_DIM_ENABLED || !nodeId) {
    nodeGroups.classed('node-dimmed', false).classed('node-focus', false);
    labelEls.classed('label-dimmed', false).classed('label-focus', false);
    return;
  }

  const focusIds = getFocusNeighborIds(nodeId);
  nodeGroups
    .classed('node-focus', d => focusIds.has(d.id))
    .classed('node-dimmed', d => !focusIds.has(d.id));
  labelEls
    .classed('label-focus', d => focusIds.has(d.id))
    .classed('label-dimmed', d => !focusIds.has(d.id));
}

function setSelectedNode(nodeId, options = {}) {
  selectedNodeId = nodeId || null;
  updateFocusExitControl();
  if (!viewport) return;
  viewport.selectAll('.node-group').classed('node-selected', d => d.id === nodeId);
  updateLinkHighlight(nodeId);
  updateFocusDim(nodeId);
  updateLabelVisibility();
  if (options.animate) animateLinkTrace(nodeId);
}

function clearSelectedNode() {
  selectedNodeId = null;
  cancelLinkTrace();
  updateFocusExitControl();
  if (!viewport) return;
  viewport.selectAll('.node-group').classed('node-selected', false);
  updateLinkHighlight(null);
  updateFocusDim(null);
  updateLabelVisibility();
}

function cancelLinkTrace() {
  if (linkTraceTimer) {
    clearTimeout(linkTraceTimer);
    linkTraceTimer = null;
  }
  if (!viewport) return;
  viewport.selectAll('.links line')
    .classed('link-trace', false)
    .classed('link-trace--reverse', false)
    .classed('link-trace--ownership', false)
    .classed('link-trace--production', false)
    .classed('link-trace--partnership', false)
    .classed('link-trace--other', false)
    .style('animation-delay', null)
    .style('animation-duration', null);
}

function animateLinkTrace(nodeId) {
  if (!LINK_TRACE_ENABLED || !viewport || !nodeId) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  cancelLinkTrace();

  const connected = [];
  viewport.selectAll('.links line').each(function(d) {
    const s = d.source.id || d.source;
    const t = d.target.id || d.target;
    if (s === nodeId || t === nodeId) connected.push({ el: this, data: d });
  });
  if (!connected.length) return;

  connected.forEach(({ el, data: d }, i) => {
    const s = d.source.id || d.source;
    const t = d.target.id || d.target;
    const reverse = t === nodeId;
    const cat = getLinkCategory(d);
    d3.select(el)
      .classed('link-trace', true)
      .classed('link-trace--reverse', reverse)
      .classed(`link-trace--${cat}`, true)
      .style('animation-delay', `${i * LINK_TRACE_STAGGER_MS}ms`)
      .style('animation-duration', `${LINK_TRACE_DURATION_MS}ms`);
  });

  linkTraceTimer = setTimeout(
    cancelLinkTrace,
    LINK_TRACE_DURATION_MS + connected.length * LINK_TRACE_STAGGER_MS + 50
  );
}

function updateLinkHighlight(nodeId) {
  if (!viewport) return;
  const lines = viewport.selectAll('.links line');
  if (!nodeId) {
    lines.attr('stroke-opacity', null).attr('stroke-width', null);
    return;
  }
  // Links on the selected node, plus links from its factory to the factory-mates
  const factories = getFocusFactoryIds(nodeId);
  const focusIds = getFocusNeighborIds(nodeId);
  const isLit = d => {
    const s = linkEndId(d.source);
    const t = linkEndId(d.target);
    if (s === nodeId || t === nodeId) return true;
    return (factories.has(s) && focusIds.has(t)) || (factories.has(t) && focusIds.has(s));
  };
  lines
    .attr('stroke-opacity', d => isLit(d) ? 1 : 0.1)
    .attr('stroke-width', d => isLit(d) ? 2.5 : 1.2);
}

function pulseDrawerOpen(el) {
  if (!el) return;
  el.classList.remove('drawer-open');
  void el.offsetWidth;
  requestAnimationFrame(() => el.classList.add('drawer-open'));
}

function mergeData() {
  // Clone so D3 can mutate positions/sources without touching baseGraphData
  const base = (typeof baseGraphData !== 'undefined' && baseGraphData) ? baseGraphData : { nodes: [], links: [] };
  graphData = {
    nodes: (base.nodes || []).map(n => ({ ...n })),
    links: (base.links || []).map(l => ({ ...l }))
  };
}

// -----------------------------
// Filters & Search State
// -----------------------------
let activeFilters = new Set(['all']);
let searchTerm = '';
let searchOverlayOpen = false;

// Desktop search auto-zoom (debounced; does not affect mobile search overlay)
const DESKTOP_SEARCH_ZOOM_MIN = 1024;
const SEARCH_ZOOM_DEBOUNCE_MS = 350;
const SEARCH_ZOOM_MAX_MATCHES = 12;
const SEARCH_ZOOM_SETTLE_MS = 900;
let searchZoomTimer = null;
let searchZoomGeneration = 0;

function normalizeSearchText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

// -----------------------------
// D3 Graph Variables
// -----------------------------
let svg, viewport, simulation, nodes, links, labels;
let zoomBehavior;
let currentTransform = d3.zoomIdentity;
let graphWidth = 800, graphHeight = 620;

// -----------------------------
// Initialize Everything
// -----------------------------
function applyHomePolish() {
  if (!HOME_POLISH_ENABLED) return;
  const search = document.getElementById('search');
  if (search) search.placeholder = 'Search brands, people, factories…';
  fillMapCount();
}

function fillMapCount() {
  const el = document.getElementById('map-page-count');
  if (!el || !graphData) return;
  const names = (graphData.nodes || []).length;
  const pairs = new Set();
  for (const link of graphData.links || []) {
    const s = link.source && link.source.id ? link.source.id : link.source;
    const t = link.target && link.target.id ? link.target.id : link.target;
    if (!s || !t || s === t) continue;
    pairs.add(s < t ? s + '\0' + t : t + '\0' + s);
  }
  el.textContent = names + ' names, ' + pairs.size + ' connections';
  el.hidden = false;
  // Keep the compact filter bar meta in sync with the header count
  const meta = document.querySelector('.cn-fmeta');
  if (meta) meta.textContent = el.textContent;
}

function initializeApp() {
  mergeData();
  applyHomePolish();

  // Populate filter chip counts (defensive)
  try {
    updateFilterChipCounts();
  } catch (e) {
    console.warn('Filter counts failed (non-fatal):', e);
  }

  // Initial filter state, from ?country= and ?kind= when present (shareable map views)
  activeFilters = new Set(['all']);
  try {
    applyMapFiltersFromUrl();
  } catch (e) {
    console.warn('Map view URL filters failed (non-fatal):', e);
  }
  syncFilterChipStates();
  setupMapViewCopy();

  setupSearch();
  setupMapHero();
  setupFilterStatus();
  setupUrlHistory();
  setupGraphLegend();
  setupDragHint();
  initMobileSheetDismiss();

  // Initialize the graph (wrapped so one error doesn't kill filters or drawer)
  try {
    initializeGraph();
  } catch (e) {
    console.error('initializeGraph threw:', e);
  }

  // The compact filter bar may have been built before the graph data loaded
  updateCompactFilterBadge();

  // Escape: search overlay, then leave node focus, then drawer
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (searchOverlayOpen) {
      closeSearchOverlay();
      return;
    }
    if (selectedNodeId || currentDrawerNode) {
      exitMapFocus();
      return;
    }
    closeDrawer();
  });

  // Initial render of any saved state
  console.log('Cigar Nexus initialized. Nodes:', graphData.nodes.length, 'Links:', graphData.links.length);

  // First-visit guide (after age gate if shown)
  setTimeout(() => maybeShowFirstVisitGuide(), 500);
}

let introGuideShown = false;

function maybeShowFirstVisitGuide() {
  if (introGuideShown) return;

  // Shared ?node= links take priority over the first-visit intro
  if (getNodeIdFromUrl()) {
    introGuideShown = true;
    return;
  }

  const seen = localStorage.getItem('cigarNexus_seenIntro') === 'true' ||
               sessionStorage.getItem('cigarNexus_seenIntro') === 'true';
  if (seen) {
    introGuideShown = true;
    // Returning desktop users: show the guide in the sidebar instead of a blank panel
    if (window.innerWidth >= 1024 && !new URLSearchParams(window.location.search).get('node')) {
      showDesktopHowTo();
    }
    return;
  }

  const ageGate = document.getElementById('age-gate');
  if (ageGate && getComputedStyle(ageGate).display !== 'none') {
    return;
  }

  introGuideShown = true;

  if (window.innerWidth >= 1024) {
    showDesktopHowTo();
  } else {
    showMobileWelcome();
  }
}

// -----------------------------
// Filter Chips
// -----------------------------

function toggleFilter(key, element) {
  if (key === 'all') {
    activeFilters.clear();
    activeFilters.add('all');
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('filter-active'));
    if (element) element.classList.add('filter-active');
  } else {
    activeFilters.delete('all');

    // Robust lookup using data-key instead of fragile textContent (which now includes counts)
    const allChip = Array.from(document.querySelectorAll('.filter-chip'))
      .find(c => c.getAttribute('data-key') === 'all');
    if (allChip) allChip.classList.remove('filter-active');

    if (activeFilters.has(key)) {
      activeFilters.delete(key);
      if (element) element.classList.remove('filter-active');
    } else {
      activeFilters.add(key);
      if (element) element.classList.add('filter-active');
    }
    if (activeFilters.size === 0) {
      activeFilters.add('all');
      if (allChip) allChip.classList.add('filter-active');
    }
  }
  applyFiltersAndSearch();
  syncMapViewUrl();
}

// -----------------------------
// Core D3 Graph
// -----------------------------
function initializeGraph() {
  const container = document.getElementById('graph');
  if (!container) return;

  try {
    // Clear any previous
    container.innerHTML = '';

    const rect = container.getBoundingClientRect();
    graphWidth = rect.width || 800;
    graphHeight = rect.height || 620;

    svg = d3.select('#graph')
      .append('svg')
      .attr('width', '100%')
      .attr('height', '100%')
      .attr('viewBox', `0 0 ${graphWidth} ${graphHeight}`)
      .style('background', 'transparent');

    // Zoom layer
    viewport = svg.append('g').attr('class', 'viewport');

    // Layers for links and nodes
    const linkLayer = viewport.append('g').attr('class', 'links');
    const nodeLayer = viewport.append('g').attr('class', 'nodes');
    const labelLayer = viewport.append('g').attr('class', 'labels');

    links = linkLayer.selectAll('line');
    nodes = nodeLayer.selectAll('g');
    labels = labelLayer.selectAll('text');

    // Zoom behavior
    zoomBehavior = d3.zoom()
      .scaleExtent([0.25, 4])
      .on('zoom', (event) => {
        currentTransform = event.transform;
        viewport.attr('transform', currentTransform);
        updateLabelVisibility();
      });

    svg.call(zoomBehavior);
    setupClearSelectionGestures();

    // Build simulation
    simulation = d3.forceSimulation()
      .force('link', d3.forceLink().id(d => d.id).distance(70).strength(0.85))
      .force('charge', d3.forceManyBody().strength(-310))
      .force('collide', d3.forceCollide().radius(d => getNodeRadius(d) + 6).strength(0.85))
      .force('x', d3.forceX(graphWidth / 2).strength(0.06))
      .force('y', d3.forceY(graphHeight / 2).strength(0.06))
      .force('center', d3.forceCenter(graphWidth / 2, graphHeight / 2));

    // Initial render
    updateGraph();

    // Handle resize
    window.addEventListener('resize', () => {
      const newRect = container.getBoundingClientRect();
      if (newRect.width > 50) {
        graphWidth = newRect.width;
        graphHeight = newRect.height || 620;
        svg.attr('viewBox', `0 0 ${graphWidth} ${graphHeight}`);
        simulation.force('center', d3.forceCenter(graphWidth / 2, graphHeight / 2));
        simulation.alpha(0.3).restart();
      }
    });

    // Initial zoom to fit after first layout
    setTimeout(() => {
      zoomToFit(true);
    }, 650);

    // Deep linking support: ?node=ID opens the drawer (deferred if age gate is still visible)
    setTimeout(() => tryApplyPendingNodeDeepLink(), 800);

  } catch (err) {
    console.error('Failed to initialize graph (nodes may not appear):', err);
    // Try a minimal fallback render so the page isn't completely dead
    try {
      const fallback = document.getElementById('graph');
      if (fallback) fallback.innerHTML = '<div style="padding:20px;color:#6B8A84;font-size:13px;">Graph failed to load. Try refreshing the page (Ctrl+Shift+R).</div>';
    } catch (_) {}
  }
}

function updateGraph() {
  if (!viewport || !simulation) {
    console.warn('updateGraph called before graph was initialized');
    return;
  }

  cancelLinkTrace();

  let filteredData;
  try {
    filteredData = getFilteredData();
  } catch (e) {
    console.error('getFilteredData failed:', e);
    filteredData = { nodes: graphData.nodes || [], links: graphData.links || [] };
  }

  // Links
  const linkSel = viewport.select('.links').selectAll('line')
    .data(filteredData.links, d => d.source.id + '-' + d.target.id);

  linkSel.exit().remove();

  const linkEnter = linkSel.enter().append('line')
    .attr('class', 'link')
    .attr('stroke', d => getLinkColor(d))
    .attr('data-type', d => (d.type || '').toLowerCase());

  links = linkEnter.merge(linkSel)
    .attr('stroke', d => getLinkColor(d))
    .attr('data-type', d => (d.type || '').toLowerCase())
    .attr('data-category', d => getLinkCategory(d));

  // Nodes
  const nodeSel = viewport.select('.nodes').selectAll('g.node-group')
    .data(filteredData.nodes, d => d.id);

  nodeSel.exit().remove();

  const nodeEnter = nodeSel.enter().append('g')
    .attr('class', 'node-group')
    .attr('cursor', 'pointer')
    .call(d3.drag()
      .on('start', dragStarted)
      .on('drag', dragged)
      .on('end', dragEnded))
    .on('click', (event, d) => {
      event.stopPropagation();
      showDrawer(d);
    });

  nodeEnter.append('circle')
    .attr('class', 'node')
    .attr('r', d => getNodeRadius(d))
    .attr('fill', d => getNodeColor(d))
    .attr('stroke', '#0F0D0B')
    .attr('stroke-width', 2.5)
    .attr('stroke-opacity', 0.9);

  nodes = nodeEnter.merge(nodeSel);

  // Labels (created separately for zoom control)
  const labelSel = viewport.select('.labels').selectAll('text.node-label')
    .data(filteredData.nodes, d => d.id);

  labelSel.exit().remove();

  const labelEnter = labelSel.enter().append('text')
    .attr('class', 'node-label')
    .attr('text-anchor', 'middle')
    .attr('dy', d => getNodeRadius(d) + 12)
    .attr('font-size', '9.5px')
    .attr('fill', '#F4E9D6')
    .attr('paint-order', 'stroke')
    .attr('stroke', '#0F0D0B')
    .attr('stroke-width', 3)
    .attr('stroke-linejoin', 'round')
    .text(d => d.name)
    .attr('title', d => d.name)
    .style('pointer-events', 'none')
    .style('opacity', 0);

  labels = labelEnter.merge(labelSel)
    .attr('title', d => d.name);

  // Update simulation
  simulation.nodes(filteredData.nodes);
  simulation.force('link').links(filteredData.links);
  simulation.alpha(0.6).restart();

  simulation.on('tick', () => {
    links
      .attr('x1', d => d.source.x)
      .attr('y1', d => d.source.y)
      .attr('x2', d => d.target.x)
      .attr('y2', d => d.target.y);

    viewport.selectAll('.node-group')
      .attr('transform', d => `translate(${d.x},${d.y})`);

    labels
      .attr('x', d => d.x)
      .attr('y', d => d.y);

    // Hero mode: keep focused labels collision-free while the layout is still moving
    if (MAP_HERO_ENABLED && selectedNodeId && !heroLabelFrame) {
      heroLabelFrame = requestAnimationFrame(() => { heroLabelFrame = 0; updateLabelVisibility(); });
    }
  });

  simulation.on('end.heroLabels', () => { if (MAP_HERO_ENABLED && selectedNodeId) updateLabelVisibility(); });

  if (selectedNodeId) setSelectedNode(selectedNodeId);
  else {
    updateLinkHighlight(null);
    updateFocusDim(null);
  }

  updateLabelVisibility();
}

function updateLabelVisibility() {
  if (!labels || !currentTransform) return;
  const scale = currentTransform.k || 1;
  const focusIds = (FOCUS_DIM_ENABLED && selectedNodeId)
    ? getFocusNeighborIds(selectedNodeId)
    : null;
  const placements = (MAP_HERO_ENABLED && focusIds) ? computeFocusLabelPlacements(selectedNodeId, focusIds, scale) : null;

  // Show labels when reasonably zoomed in, or for high-degree nodes when zoomed out (landmarks).
  // In 1-hop focus mode, only the selected node and its neighbors keep labels.
  labels.each(function(d) {
    const el = d3.select(this);
    const degree = (graphData.links || []).filter(l =>
      (l.source.id || l.source) === d.id || (l.target.id || l.target) === d.id
    ).length;
    const isLandmark = degree >= 5;

    let show = false;
    if (focusIds) {
      show = focusIds.has(d.id);
    } else if (scale > 0.72) {
      show = true;
    } else if (scale > 0.38 && isLandmark) {
      show = true;
      el.attr('font-size', '8.5px').attr('dy', getNodeRadius(d) + 11);
    }

    // Hero mode: focused labels get a readable size when zoomed out and a collision-free spot
    if (MAP_HERO_ENABLED) {
      const place = placements ? placements.get(d.id) : null;
      if (place) {
        el.attr('font-size', place.fs + 'px').attr('dx', place.dx).attr('dy', place.dy).classed('label-boost', true);
      } else if (el.classed('label-boost')) {
        el.attr('font-size', '9.5px').attr('dx', null).attr('dy', getNodeRadius(d) + 12).classed('label-boost', false);
      }
      if (placements && show && !place) show = false; // no free spot: key labels only
    }

    const opacity = show ? ((scale > 0.9 || focusIds) ? 0.95 : 0.75) : 0;
    el.style('opacity', opacity);
  });
}

// Greedy label layout for the focus set: selected node, factories and factory-mates first.
// Each label tries below, above, right, left (then further out); the first spot that clears
// already-placed labels and the focused bubbles wins, and is nudged to stay inside the map.
function computeFocusLabelPlacements(nodeId, focusIds, k) {
  const out = new Map();
  const factories = getFocusFactoryIds(nodeId);
  const items = [];
  labels.each(function(d) {
    if (focusIds.has(d.id) && hasNodeCoords(d)) items.push(d);
  });
  const rank = d => d.id === nodeId ? 0 : (factories.has(d.id) ? 1 : (d.type === 'brand' || d.type === 'company' ? 2 : 3));
  items.sort((a, b) => rank(a) - rank(b));

  const fsGraph = k < 0.9 ? Math.min(17, 8.5 / k) : 9.5;
  const fs = fsGraph * k;                 // screen px
  const h = fs * 1.35;
  const gap = 3;
  const W = graphWidth;
  const H = graphHeight;
  const boxes = [];
  const sx = d => k * d.x + currentTransform.x;
  const sy = d => k * d.y + currentTransform.y;

  // The hero's compact bar and the bubbles are obstacles too
  const inset = getHeroTopInset();
  if (inset > 0) boxes.push({ x0: 0, x1: W, y0: 0, y1: inset });
  items.forEach(d => {
    const r = getNodeRadius(d) * k + 2;
    boxes.push({ x0: sx(d) - r, x1: sx(d) + r, y0: sy(d) - r, y1: sy(d) + r });
  });
  const hit = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

  items.forEach(d => {
    const w = String(d.name || '').length * fs * 0.52 + 8;
    const cx = sx(d);
    const cy = sy(d);
    const r = getNodeRadius(d) * k + gap;
    const spots = [
      [0, r + h / 2], [0, -(r + h / 2)], [r + w / 2, 0], [-(r + w / 2), 0],
      [0, r + h * 1.5], [0, -(r + h * 1.5)], [r + w / 2, h], [-(r + w / 2), h],
      [r + w / 2, -h], [-(r + w / 2), -h]
    ];
    let chosen = null;
    for (const [ox, oy] of spots) {
      let bx = cx + ox;
      const by = cy + oy;
      // Keep inside the map: slide sideways (and drop the spot if it still does not fit)
      const shift = Math.max(6 - (bx - w / 2), 0) - Math.max((bx + w / 2) - (W - 6), 0);
      bx += shift;
      const box = { x0: bx - w / 2, x1: bx + w / 2, y0: by - h / 2, y1: by + h / 2 };
      if (box.x0 < 2 || box.x1 > W - 2 || box.y0 < 2 || box.y1 > H - 2) continue;
      if (boxes.some(b => hit(box, b))) continue;
      chosen = { box, bx, by };
      break;
    }
    // The selected node and factories always keep a label, even if it has to overlap
    if (!chosen && rank(d) <= 1) {
      const bx = Math.min(Math.max(cx, w / 2 + 6), W - w / 2 - 6);
      const by = cy + r + h / 2;
      chosen = { box: { x0: bx - w / 2, x1: bx + w / 2, y0: by - h / 2, y1: by + h / 2 }, bx, by };
    }
    if (!chosen) return;
    boxes.push(chosen.box);
    out.set(d.id, {
      fs: fsGraph,
      dx: (chosen.bx - cx) / k,
      dy: (chosen.by + fs * 0.35 - cy) / k
    });
  });
  return out;
}

function getFilteredData() {
  let filteredNodes = [...graphData.nodes];
  let filteredLinks = [...graphData.links];

  const hasAll = activeFilters.has('all') || activeFilters.size === 0;

  if (!hasAll) {
    const ownershipActive = ['family', 'corporate'].filter(k => activeFilters.has(k));
    const countryActive = ['nicaragua', 'dominican', 'honduras', 'mexico', 'costa rica'].filter(k => activeFilters.has(k));
    const typeActive = ['boutique', 'factory'].filter(k => activeFilters.has(k));

    filteredNodes = filteredNodes.filter(n => {
      const country = (n.country || '').toLowerCase();

      if (ownershipActive.length > 0) {
        const matchesOwnership = ownershipActive.some(k =>
          (k === 'family' && n.group === 'family') ||
          (k === 'corporate' && n.group === 'corporate')
        );
        if (!matchesOwnership) return false;
      }

      if (countryActive.length > 0) {
        const matchesCountry = countryActive.some(k =>
          (k === 'nicaragua' && country.includes('nicaragua')) ||
          (k === 'dominican' && country.includes('dominican')) ||
          (k === 'honduras' && country.includes('honduras')) ||
          (k === 'mexico' && country.includes('mexico')) ||
          (k === 'costa rica' && country.includes('costa rica'))
        );
        if (!matchesCountry) return false;
      }

      if (typeActive.length > 0) {
        const matchesType = typeActive.some(k =>
          (k === 'boutique' && n.type === 'brand' && n.group === 'family') ||
          (k === 'factory' && isFactoryNode(n))
        );
        if (!matchesType) return false;
      }

      return true;
    });
  }

  if (searchTerm) {
    const term = searchTerm;
    filteredNodes = filteredNodes.filter(n =>
      normalizeSearchText(n.name).includes(term) ||
      normalizeSearchText(n.type).includes(term) ||
      normalizeSearchText(n.country).includes(term) ||
      normalizeSearchText(n.id).includes(term)
    );
  }

  const visibleIds = new Set(filteredNodes.map(n => n.id));
  filteredLinks = filteredLinks.filter(l => {
    const s = (l.source.id || l.source);
    const t = (l.target.id || l.target);
    return visibleIds.has(s) && visibleIds.has(t);
  });

  return { nodes: filteredNodes, links: filteredLinks };
}

function applyFiltersAndSearch() {
  if (simulation) updateGraph();
  if (searchOverlayOpen) renderSearchResults();
  updateSearchMobileBadge();
  updateFilterStatus();
  updateCompactFilterBadge();
}

// Compact Filters button badge: reflects the active chips and the visible node count
const COMPACT_FILTER_LABELS = {
  family: 'Family',
  corporate: 'Corporate',
  boutique: 'Boutique',
  factory: 'Factory',
  nicaragua: 'Nicaragua',
  dominican: 'Dominican',
  honduras: 'Honduras',
  mexico: 'Mexico',
  'costa rica': 'Costa Rica'
};

function updateCompactFilterBadge() {
  const badges = document.querySelectorAll('.cn-fbadge');
  // Skip until mergeData has run (the filter bar can be built before script.js boots)
  if (!badges.length || !graphData || !(graphData.nodes || []).length) return;
  const total = (graphData.nodes || []).length;
  const keys = [...MAP_VIEW_KIND_KEYS, ...MAP_VIEW_COUNTRY_KEYS].filter(k => activeFilters.has(k));
  let text;
  if (!keys.length) {
    text = 'All (' + total + ')';
  } else {
    const visible = getFilteredData().nodes.length;
    if (keys.length <= 2) {
      text = keys.map(k => COMPACT_FILTER_LABELS[k] || k).join(' \u00b7 ') + ' (' + visible + ')';
    } else {
      text = keys.length + ' filters (' + visible + ')';
    }
  }
  badges.forEach(b => {
    b.textContent = text;
    b.classList.toggle('is-filtered', keys.length > 0);
  });
  const meta = document.querySelector('.cn-fmeta');
  const countEl = document.getElementById('map-page-count');
  if (meta && countEl && countEl.textContent) meta.textContent = countEl.textContent;
}
window.updateCompactFilterBadge = updateCompactFilterBadge;

function isMapFiltered() {
  const hasAll = activeFilters.has('all') || activeFilters.size === 0;
  return !hasAll || !!searchTerm;
}

function resetMapViewFilters() {
  activeFilters.clear();
  activeFilters.add('all');
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('filter-active'));
  const allChip = document.querySelector('.filter-chip[data-key="all"]');
  if (allChip) allChip.classList.add('filter-active');
  clearSearch();
  syncMapViewUrl();
}

function setupFilterStatus() {
  const el = document.getElementById('filter-status');
  if (!el) return;
  el.addEventListener('click', (e) => {
    if (e.target.closest('[data-filter-reset]')) {
      e.preventDefault();
      resetMapViewFilters();
    }
  });
  updateFilterStatus();
}

function updateFilterStatus() {
  const el = document.getElementById('filter-status');
  if (!el) return;

  const total = (graphData.nodes || []).length;
  if (!total || !isMapFiltered()) {
    el.hidden = true;
    el.textContent = '';
    return;
  }

  const visible = getFilteredData().nodes.length;
  el.hidden = false;

  if (visible === 0) {
    el.innerHTML = 'No nodes match. <button type="button" class="filter-status__clear" data-filter-reset>clear filters</button>';
    return;
  }

  const noun = visible === 1 ? 'node' : 'nodes';
  el.textContent = `Showing ${visible} of ${total} ${noun}`;
}

// -----------------------------
// Search (desktop inline + mobile overlay)
// -----------------------------
function updateSearchClearButton(input, clearBtn) {
  if (!clearBtn || !input) return;
  if (input.value.length > 0) clearBtn.classList.remove('hidden');
  else clearBtn.classList.add('hidden');
}

function syncSearchInputs(sourceInput) {
  const desktop = document.getElementById('search');
  const mobile = document.getElementById('search-mobile');
  [desktop, mobile].forEach(el => {
    if (el && el !== sourceInput) el.value = searchTerm;
  });
  updateSearchClearButton(desktop, document.getElementById('search-clear'));
  updateSearchClearButton(mobile, document.getElementById('search-mobile-clear'));
}

function updateSearchMobileBadge() {
  const badge = document.getElementById('search-mobile-badge');
  if (!badge) return;
  if (searchTerm && !searchOverlayOpen) badge.classList.remove('hidden');
  else badge.classList.add('hidden');
}

function onSearchInput(value, sourceInput) {
  searchTerm = normalizeSearchText(value.trim());
  syncSearchInputs(sourceInput);
  applyFiltersAndSearch();
  scheduleDesktopSearchZoom();
}

function bindSearchInput(input, clearBtn) {
  if (!input) return;
  input.addEventListener('input', (e) => onSearchInput(e.target.value, input));
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      input.value = '';
      onSearchInput('', input);
      input.focus();
    });
  }
}

function clearSearch() {
  searchTerm = '';
  const desktop = document.getElementById('search');
  const mobile = document.getElementById('search-mobile');
  if (desktop) desktop.value = '';
  if (mobile) mobile.value = '';
  updateSearchClearButton(desktop, document.getElementById('search-clear'));
  updateSearchClearButton(mobile, document.getElementById('search-mobile-clear'));
  applyFiltersAndSearch();
  if (searchOverlayOpen) renderSearchResults();
  scheduleDesktopSearchZoom();
}

function isDesktopSearchZoomEligible() {
  return window.innerWidth >= DESKTOP_SEARCH_ZOOM_MIN && !searchOverlayOpen;
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getFilteredNodeBounds(extraPadding = 48) {
  const { nodes } = getFilteredData();
  const positioned = nodes.filter(hasNodeCoords);
  if (!positioned.length) return null;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const n of positioned) {
    const pad = getNodeRadius(n) + extraPadding;
    minX = Math.min(minX, n.x - pad);
    minY = Math.min(minY, n.y - pad);
    maxX = Math.max(maxX, n.x + pad);
    maxY = Math.max(maxY, n.y + pad);
  }

  if (!isFinite(minX) || !isFinite(maxX)) return null;
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

// Nodes the focus camera fits. For a brand with a factory in hero mode this is the core set (the brand,
// its factories, factory-mates and any neighbor that sits close by); far-flung members stay highlighted
// but do not drag the camera out to minimum zoom.
function getCameraNodeIds(nodeId, positioned) {
  const factories = getFocusFactoryIds(nodeId);
  const all = new Set(positioned.map(n => n.id));
  if (!MAP_HERO_ENABLED || !factories.size) return all;
  const pos = new Map(positioned.map(n => [n.id, n]));
  const anchors = [nodeId, ...factories].map(id => pos.get(id)).filter(Boolean);
  if (!anchors.length) return all;
  const cx = anchors.reduce((a, n) => a + n.x, 0) / anchors.length;
  const cy = anchors.reduce((a, n) => a + n.y, 0) / anchors.length;
  const dist = n => Math.hypot(n.x - cx, n.y - cy);
  const others = positioned.filter(n => n.id !== nodeId && !factories.has(n.id));
  if (!others.length) return all;
  const sorted = others.map(dist).sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const limit = Math.max(median * 1.25, 100);
  const keep = new Set([nodeId, ...factories]);
  others.forEach(n => { if (dist(n) <= limit) keep.add(n.id); });
  return keep;
}

function getFocusNodeBounds(nodeId, extraPadding = 42) {
  if (!nodeId || !viewport) return null;
  const focusIds = getFocusNeighborIds(nodeId);
  let positioned = [];
  viewport.selectAll('.node-group').each(function(d) {
    if (focusIds.has(d.id) && hasNodeCoords(d)) positioned.push(d);
  });
  if (!positioned.length) return null;
  const camIds = getCameraNodeIds(nodeId, positioned);
  positioned = positioned.filter(n => camIds.has(n.id));

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const n of positioned) {
    const padY = getNodeRadius(n) + extraPadding;
    // Wide labels sit centered under the bubble: pad sideways so they are not clipped at the map edge
    const padX = Math.max(padY, String(n.name || '').length * 1.7 + 8);
    minX = Math.min(minX, n.x - padX);
    minY = Math.min(minY, n.y - padY);
    maxX = Math.max(maxX, n.x + padX);
    maxY = Math.max(maxY, n.y + padY);
  }

  // Labels sit below the bubble
  maxY += 16;

  if (!isFinite(minX) || !isFinite(maxX)) return null;
  return { x: minX, y: minY, width: Math.max(maxX - minX, 24), height: Math.max(maxY - minY, 24) };
}

function waitForSearchLayoutSettle(callback, generation) {
  if (!simulation) {
    callback();
    return;
  }

  let settled = false;
  const finish = () => {
    if (settled || generation !== searchZoomGeneration) return;
    settled = true;
    simulation.on('end.searchZoom', null);
    callback();
  };

  simulation.on('end.searchZoom', finish);
  setTimeout(finish, SEARCH_ZOOM_SETTLE_MS);
}

function scheduleDesktopSearchZoom() {
  if (!isDesktopSearchZoomEligible()) return;
  if (searchZoomTimer) clearTimeout(searchZoomTimer);
  searchZoomTimer = setTimeout(runDesktopSearchZoom, SEARCH_ZOOM_DEBOUNCE_MS);
}

function runDesktopSearchZoom() {
  searchZoomTimer = null;
  if (!isDesktopSearchZoomEligible() || !svg || !viewport) return;

  const generation = ++searchZoomGeneration;
  const matchCount = getFilteredData().nodes.length;

  const executeZoom = () => {
    if (generation !== searchZoomGeneration) return;

    const silent = prefersReducedMotion();
    if (!searchTerm) {
      zoomToFit(silent);
      return;
    }
    if (matchCount === 0 || matchCount > SEARCH_ZOOM_MAX_MATCHES) return;
    zoomToFit(silent, { searchMode: true });
  };

  waitForSearchLayoutSettle(executeZoom, generation);
}

function getSearchMatches() {
  if (!searchTerm) return [];
  const { nodes } = getFilteredData();
  return [...nodes].sort((a, b) => {
    const aName = normalizeSearchText(a.name);
    const bName = normalizeSearchText(b.name);
    const aStarts = aName.startsWith(searchTerm);
    const bStarts = bName.startsWith(searchTerm);
    if (aStarts !== bStarts) return aStarts ? -1 : 1;
    return aName.localeCompare(bName);
  });
}

function renderSearchResults() {
  const list = document.getElementById('search-results');
  const empty = document.getElementById('search-empty');
  const hint = document.getElementById('search-hint');
  if (!list) return;

  if (!searchTerm) {
    list.innerHTML = '';
    if (empty) empty.classList.add('hidden');
    if (hint) hint.classList.remove('hidden');
    return;
  }

  const matches = getSearchMatches();
  if (hint) hint.classList.add('hidden');

  if (matches.length === 0) {
    list.innerHTML = '';
    if (empty) empty.classList.remove('hidden');
    return;
  }

  if (empty) empty.classList.add('hidden');
  list.innerHTML = matches.map(node => `
    <button type="button"
            class="search-result-item"
            data-node-id="${escapeMetaLabel(node.id)}"
            role="option"
            aria-label="Open ${escapeMetaLabel(node.name)}">
      <span class="search-result-item__name">${escapeMetaLabel(node.name)}</span>
      <span class="search-result-item__meta">${buildMetaPills(node)}</span>
    </button>
  `).join('');

  list.querySelectorAll('.search-result-item').forEach(btn => {
    btn.addEventListener('click', () => selectSearchResult(btn.getAttribute('data-node-id')));
  });
}

function openSearchOverlay() {
  const overlay = document.getElementById('search-overlay');
  if (!overlay || window.innerWidth >= 1024) return;

  closeDrawer();
  overlay.classList.remove('hidden');
  overlay.setAttribute('aria-hidden', 'false');
  searchOverlayOpen = true;
  document.body.style.overflow = 'hidden';

  const mobileInput = document.getElementById('search-mobile');
  if (mobileInput) {
    mobileInput.value = searchTerm;
    updateSearchClearButton(mobileInput, document.getElementById('search-mobile-clear'));
    requestAnimationFrame(() => mobileInput.focus());
  }
  renderSearchResults();
  updateSearchMobileBadge();
}

function closeSearchOverlay() {
  const overlay = document.getElementById('search-overlay');
  if (!overlay || overlay.classList.contains('hidden')) return;

  overlay.classList.add('hidden');
  overlay.setAttribute('aria-hidden', 'true');
  searchOverlayOpen = false;

  const ageGate = document.getElementById('age-gate');
  const gateVisible = ageGate && getComputedStyle(ageGate).display !== 'none';
  if (!gateVisible) document.body.style.overflow = '';

  updateSearchMobileBadge();

  // Overlay close restores body scroll: graph size may change on mobile
  requestAnimationFrame(refreshGraphDimensions);
}

function selectSearchResult(nodeId) {
  const node = graphData.nodes.find(n => n.id === nodeId);
  if (!node) return;

  closeSearchOverlay();
  closeDrawer({ keepMapFocus: false, suppressDefault: true, skipUrlUpdate: true });

  const zoomOpts = { raiseForDrawer: window.innerWidth < 1024 };

  // Keep search filter active so the graph layout still matches the tapped result
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      refreshGraphDimensions();
      if (simulation) simulation.alpha(0.25).restart();
      waitForLiveNode(node.id, (live) => {
        currentDrawerNode = node;
        setSelectedNode(node.id);
        applyFocusCamera(node.id, { ...zoomOpts, live });
        showDrawer(node, { zoomToFocus: false });
      });
    });
  });
}

function setupSearch() {
  bindSearchInput(document.getElementById('search'), document.getElementById('search-clear'));
  bindSearchInput(document.getElementById('search-mobile'), document.getElementById('search-mobile-clear'));

  const openBtn = document.getElementById('search-mobile-open');
  if (openBtn) openBtn.addEventListener('click', openSearchOverlay);

  const cancelBtn = document.getElementById('search-overlay-cancel');
  if (cancelBtn) cancelBtn.addEventListener('click', closeSearchOverlay);
}

// -----------------------------
// Map hero: search-first card over the map
// -----------------------------
const HERO_MAX_RESULTS = 6;
let heroActiveIndex = -1;
let heroMatches = [];

function stripParen(text) {
  return String(text || '').replace(/\s*\([^)]*\)\s*$/, '').trim();
}

function describeHeroNode(node) {
  const factories = [...getFocusFactoryIds(node.id)].map(id => getNodeById(id)).filter(Boolean);
  if (factories.length) {
    const first = stripParen(factories[0].name);
    const extra = factories.length > 1 ? ' +' + (factories.length - 1) : '';
    return 'Made at ' + first + extra;
  }
  if (isFactoryNode(node)) {
    const n = getDirectNeighborIds(node.id).size;
    return 'Factory, ' + n + ' connections';
  }
  const country = node.country
    ? (node.country.length <= 3 ? node.country.toUpperCase() : node.country.charAt(0).toUpperCase() + node.country.slice(1))
    : '';
  return [node.type ? node.type.charAt(0).toUpperCase() + node.type.slice(1) : '', country].filter(Boolean).join(', ');
}

function heroSearch(query) {
  const q = normalizeSearchText(query.trim());
  if (!q) return [];
  const scored = [];
  (graphData.nodes || []).forEach(n => {
    const name = normalizeSearchText(n.name);
    let score = -1;
    if (name.startsWith(q)) score = 0;
    else if (name.split(/[\s.\-/]+/).some(w => w.startsWith(q))) score = 1;
    else if (name.includes(q)) score = 2;
    else if ((n.productLines || []).some(l => normalizeSearchText(l).includes(q))) score = 3;
    if (score < 0) return;
    // Brands first (the "cigar you smoke"), then companies, then factories and people
    const typeRank = n.type === 'brand' ? 0 : (n.type === 'company' ? 1 : (isFactoryNode(n) ? 2 : 3));
    scored.push({ n, score, typeRank, name });
  });
  scored.sort((a, b) => a.score - b.score || a.typeRank - b.typeRank || a.name.localeCompare(b.name));
  return scored.slice(0, HERO_MAX_RESULTS).map(x => x.n);
}

function renderHeroList() {
  const input = document.getElementById('map-hero-input');
  const list = document.getElementById('map-hero-list');
  if (!input || !list) return;
  const q = input.value.trim();
  heroMatches = heroSearch(q);
  heroActiveIndex = heroMatches.length ? 0 : -1;
  if (!q) {
    list.hidden = true;
    list.innerHTML = '';
    input.setAttribute('aria-expanded', 'false');
    return;
  }
  if (!heroMatches.length) {
    list.innerHTML = '<li class="map-hero__empty" role="presentation">No match. Try a brand, maker, or factory.</li>';
  } else {
    list.innerHTML = heroMatches.map((n, i) => `
      <li role="option" id="map-hero-opt-${i}" class="map-hero__opt${i === heroActiveIndex ? ' is-active' : ''}" data-hero-pick="${escapeMetaLabel(n.id)}" aria-selected="${i === heroActiveIndex}">
        <span class="map-hero__opt-name">${escapeMetaLabel(n.name)}</span>
        <span class="map-hero__opt-meta">${escapeMetaLabel(describeHeroNode(n))}</span>
      </li>`).join('');
  }
  list.hidden = false;
  input.setAttribute('aria-expanded', 'true');
}

function setHeroActive(index) {
  const list = document.getElementById('map-hero-list');
  const input = document.getElementById('map-hero-input');
  if (!list || !heroMatches.length) return;
  heroActiveIndex = (index + heroMatches.length) % heroMatches.length;
  list.querySelectorAll('.map-hero__opt').forEach((el, i) => {
    el.classList.toggle('is-active', i === heroActiveIndex);
    el.setAttribute('aria-selected', i === heroActiveIndex ? 'true' : 'false');
  });
  if (input) input.setAttribute('aria-activedescendant', 'map-hero-opt-' + heroActiveIndex);
}

function closeHeroList() {
  const list = document.getElementById('map-hero-list');
  const input = document.getElementById('map-hero-input');
  if (list) { list.hidden = true; list.innerHTML = ''; }
  if (input) { input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); }
  heroMatches = [];
  heroActiveIndex = -1;
}

// -----------------------------
// GA4 custom events (no new scripts: uses the existing gtag, beacon transport, never blocks navigation)
// -----------------------------
function trackEvent(name, params) {
  try {
    if (typeof gtag !== 'function') return;
    gtag('event', name, Object.assign({ transport_type: 'beacon' }, params || {}));
  } catch (e) {}
}

const HERO_NO_RESULT_DELAY_MS = 1500;
const trackedHeroNoResultTerms = new Set();
let heroNoResultTimer = null;

function normalizeHeroNoResultTerm(raw) {
  const term = String(raw || '').trim().toLowerCase().slice(0, 60);
  return term.length >= 3 ? term : '';
}

function clearHeroNoResultTimer() {
  if (heroNoResultTimer) {
    clearTimeout(heroNoResultTimer);
    heroNoResultTimer = null;
  }
}

function trackHeroNoResultsIfNeeded() {
  const input = document.getElementById('map-hero-input');
  if (!input) return;
  const raw = input.value;
  const term = normalizeHeroNoResultTerm(raw);
  if (!term) return;
  if (heroSearch(raw).length) return;
  if (trackedHeroNoResultTerms.has(term)) return;
  trackedHeroNoResultTerms.add(term);
  trackEvent('search_no_results', { search_term: term });
}

function scheduleHeroNoResults() {
  clearHeroNoResultTimer();
  const input = document.getElementById('map-hero-input');
  if (!input) return;
  const term = normalizeHeroNoResultTerm(input.value);
  if (!term || heroSearch(input.value).length) return;
  heroNoResultTimer = setTimeout(() => {
    heroNoResultTimer = null;
    trackHeroNoResultsIfNeeded();
  }, HERO_NO_RESULT_DELAY_MS);
}

function flushHeroNoResults() {
  clearHeroNoResultTimer();
  trackHeroNoResultsIfNeeded();
}

let lastTrackedSheetId = null;
function trackSheetOpen(node) {
  if (!node || lastTrackedSheetId === node.id) return;
  lastTrackedSheetId = node.id;
  trackEvent('node_sheet_open', { node_id: node.id, node_type: node.type || 'unknown' });
}

// Same path as picking a result in the mobile search overlay: select, focus camera, open the node sheet/drawer
function heroPick(nodeId, method) {
  const picked = getNodeById(nodeId);
  if (!picked) return;
  trackEvent('hero_search_select', { node_id: nodeId, node_type: picked.type || 'unknown', method: method || 'typed' });
  const input = document.getElementById('map-hero-input');
  if (input) { input.value = ''; input.blur(); }
  closeHeroList();
  dismissMobileWelcomeQuiet();
  // Phones: bring the whole map into view first so the highlighted cluster is not below the fold
  if (window.innerWidth < 1024) {
    const wrap = document.getElementById('graph-container');
    if (wrap) window.scrollTo({ top: Math.max(0, wrap.getBoundingClientRect().top + window.scrollY - 8), behavior: 'auto' });
  }
  selectSearchResult(nodeId);
}

function dismissMobileWelcomeQuiet() {
  try {
    if (typeof dismissMobileWelcome === 'function') dismissMobileWelcome(false);
  } catch (e) { /* non-fatal */ }
}

function heroClear() {
  const input = document.getElementById('map-hero-input');
  exitMapFocus();
  if (input) {
    input.value = '';
    // Leave the keyboard closed on phones; desktop gets the caret back
    if (window.innerWidth >= 1024) input.focus();
  }
  closeHeroList();
}

function updateMapHero() {
  const root = document.getElementById('map-hero');
  if (!root) return;
  const card = root.querySelector('.map-hero__card');
  const bar = document.getElementById('map-hero-bar');
  const node = selectedNodeId ? getNodeById(selectedNodeId) : null;
  root.classList.toggle('map-hero--compact', !!node);
  if (card) card.hidden = !!node;
  if (bar) bar.hidden = !node;
  if (node) {
    const nameEl = document.getElementById('map-hero-bar-name');
    const subEl = document.getElementById('map-hero-bar-sub');
    if (nameEl) nameEl.textContent = node.name;
    if (subEl) {
      const mateIds = new Set();
      getFocusFactoryIds(node.id).forEach(fid => getFactoryMateIds(node.id, fid).forEach(id => mateIds.add(id)));
      const mates = mateIds.size;
      subEl.textContent = describeHeroNode(node);
      if (getFocusFactoryIds(node.id).size && mates > 0) {
        const count = document.createElement('span');
        count.className = 'map-hero__bar-count';
        count.textContent = ' \u00b7 ' + mates + (mates === 1 ? ' other made there' : ' others made there');
        subEl.appendChild(count);
      }
    }
  }
}

function setupMapHero() {
  const root = document.getElementById('map-hero');
  if (!root || !MAP_HERO_ENABLED) return;
  root.hidden = false;
  const input = document.getElementById('map-hero-input');
  if (input) {
    input.addEventListener('input', () => { renderHeroList(); scheduleHeroNoResults(); });
    input.addEventListener('focus', () => { if (input.value.trim()) renderHeroList(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setHeroActive(heroActiveIndex + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setHeroActive(heroActiveIndex - 1); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        const pick = heroMatches[heroActiveIndex];
        if (pick) heroPick(pick.id);
        else flushHeroNoResults();
      } else if (e.key === 'Escape') {
        const list = document.getElementById('map-hero-list');
        if (list && !list.hidden) { e.stopPropagation(); closeHeroList(); }
      }
    });
    input.addEventListener('blur', () => { flushHeroNoResults(); setTimeout(closeHeroList, 150); });
  }
  root.addEventListener('pointerdown', (e) => {
    // Keep the input focused long enough for the tap on a result to register
    if (e.target.closest('[data-hero-pick]') && input === document.activeElement) e.preventDefault();
  });
  root.addEventListener('click', (e) => {
    const pick = e.target.closest('[data-hero-pick]');
    if (pick) heroPick(pick.getAttribute('data-hero-pick'), pick.classList.contains('map-hero__chip') ? 'chip' : 'typed');
  });
  const clearBtn = document.getElementById('map-hero-clear');
  if (clearBtn) clearBtn.addEventListener('click', heroClear);
  updateMapHero();
}

// Update the counts shown inside each filter chip (full dataset totals)
function updateFilterChipCounts() {
  const chips = document.querySelectorAll('#filter-chips [data-key]');
  const nodes = graphData.nodes || [];
  if (!chips.length || !nodes.length) return;

  chips.forEach(chip => {
    const key = chip.getAttribute('data-key');
    const countSpan = chip.querySelector('.chip-count');
    if (!countSpan) return;

    let count = nodes.length;
    if (key === 'family') {
      count = nodes.filter(n => n.group === 'family').length;
    } else if (key === 'corporate') {
      count = nodes.filter(n => n.group === 'corporate').length;
    } else if (key === 'nicaragua') {
      count = nodes.filter(n => (n.country || '').toLowerCase().includes('nicaragua')).length;
    } else if (key === 'dominican') {
      count = nodes.filter(n => (n.country || '').toLowerCase().includes('dominican')).length;
    } else if (key === 'honduras') {
      count = nodes.filter(n => (n.country || '').toLowerCase().includes('honduras')).length;
    } else if (key === 'mexico') {
      count = nodes.filter(n => (n.country || '').toLowerCase().includes('mexico')).length;
    } else if (key === 'costa rica') {
      count = nodes.filter(n => (n.country || '').toLowerCase().includes('costa rica')).length;
    } else if (key === 'boutique') {
      count = nodes.filter(n => n.type === 'brand' && n.group === 'family').length;
    } else if (key === 'factory') {
      count = nodes.filter(n => isFactoryNode(n)).length;
    }
    // 'all' keeps total
    countSpan.textContent = `(${count})`;
  });
}

// -----------------------------
// Desktop drag hint (one-time): set false to disable / rollback
// -----------------------------
const DRAG_HINT_ENABLED = true;
const DRAG_HINT_STORAGE_KEY = 'cigarNexus_seenDragHint';

function isDesktopGraphView() {
  return window.matchMedia('(min-width: 1024px)').matches;
}

function hasSeenDragHint() {
  try {
    return localStorage.getItem(DRAG_HINT_STORAGE_KEY) === 'true';
  } catch (_) {
    return false;
  }
}

function dismissDragHint(persist = true) {
  const el = document.getElementById('drag-hint');
  if (!el) return;
  el.classList.add('hidden');
  el.setAttribute('aria-hidden', 'true');
  if (persist) {
    try { localStorage.setItem(DRAG_HINT_STORAGE_KEY, 'true'); } catch (_) {}
  }
}

function maybeShowDragHint() {
  if (!DRAG_HINT_ENABLED || !isDesktopGraphView() || hasSeenDragHint()) return;
  if (isAgeGateVisible()) return;

  const el = document.getElementById('drag-hint');
  if (!el) return;

  el.classList.remove('hidden');
  el.setAttribute('aria-hidden', 'false');
}

function scheduleDragHint() {
  if (!DRAG_HINT_ENABLED) return;
  setTimeout(() => {
    if (!isAgeGateVisible()) maybeShowDragHint();
  }, 2400);
}

function setupDragHint() {
  const el = document.getElementById('drag-hint');
  if (!el) return;

  const dismissBtn = el.querySelector('.drag-hint__dismiss');
  if (dismissBtn) dismissBtn.addEventListener('click', () => dismissDragHint(true));

  window.addEventListener('resize', () => {
    if (!isDesktopGraphView()) dismissDragHint(false);
    else if (!hasSeenDragHint()) maybeShowDragHint();
  });

  scheduleDragHint();
}

// -----------------------------
// Drag handlers
// -----------------------------
function dragStarted(event, d) {
  if (!event.active) simulation.alphaTarget(0.2).restart();
  d.fx = d.x;
  d.fy = d.y;
  if (DRAG_HINT_ENABLED && isDesktopGraphView() && !hasSeenDragHint()) {
    dismissDragHint(true);
  }
}

function dragged(event, d) {
  d.fx = event.x;
  d.fy = event.y;
}

function dragEnded(event, d) {
  if (!event.active) simulation.alphaTarget(0);
  d.fx = null;
  d.fy = null;
}

// -----------------------------
// Zoom Controls
// -----------------------------
function zoomToFit(silent = false, options = {}) {
  if (!svg || !viewport) return;

  const searchMode = !!options.searchMode;
  const paddingFactor = searchMode ? 0.65 : 0.92;
  const maxScale = searchMode ? 2.4 : 1.6;

  let bounds = searchMode ? getFilteredNodeBounds(48) : null;
  if (!bounds || !bounds.width || !bounds.height) {
    bounds = viewport.node().getBBox();
  }
  if (!bounds.width || !bounds.height) return;

  const fullWidth = graphWidth;
  const fullHeight = graphHeight;
  const midX = bounds.x + bounds.width / 2;
  const midY = bounds.y + bounds.height / 2;

  const scale = Math.min(
    maxScale,
    paddingFactor / Math.max(bounds.width / fullWidth, bounds.height / fullHeight)
  );
  const tx = fullWidth / 2 - scale * midX;
  const ty = fullHeight / 2 - scale * midY;

  svg.transition().duration(silent ? 0 : 650).call(
    zoomBehavior.transform,
    d3.zoomIdentity.translate(tx, ty).scale(scale)
  );
}

function resetZoom() {
  if (!svg) return;
  clearSelectedNode();
  currentDrawerNode = null;
  svg.transition().duration(550).call(zoomBehavior.transform, d3.zoomIdentity);
}

function updateFocusExitControl() {
  const on = !!selectedNodeId;
  const pill = document.getElementById('focus-exit');
  const drawerBtn = document.getElementById('focus-exit-drawer');
  [pill, drawerBtn].forEach(el => {
    if (!el) return;
    el.classList.toggle('hidden', !on);
    el.setAttribute('aria-hidden', on ? 'false' : 'true');
  });
  if (on) dismissDragHint(false);
  updateMapHero();
}

function exitMapFocus() {
  const shouldRefit = FOCUS_ZOOM_ENABLED && !!(selectedNodeId || currentDrawerNode);
  closeDrawer({ keepMapFocus: false });
  if (shouldRefit && svg) zoomToFit(prefersReducedMotion());
}

function setupClearSelectionGestures() {
  if (!svg) return;
  const root = svg.node();
  if (!root || root.dataset.focusExitBound === '1') return;
  root.dataset.focusExitBound = '1';

  let ptr = null;
  root.addEventListener('pointerdown', (e) => {
    ptr = { x: e.clientX, y: e.clientY };
  });
  root.addEventListener('click', (e) => {
    if (!selectedNodeId) return;
    if (ptr && Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y) > 12) return;
    const target = e.target;
    if (target && target.closest && target.closest('g.node-group')) return;
    exitMapFocus();
  });
}

function refreshGraphDimensions() {
  const container = document.getElementById('graph');
  if (!container || !svg) return;
  const rect = container.getBoundingClientRect();
  if (rect.width < 50 || rect.height < 50) return;

  graphWidth = rect.width;
  graphHeight = rect.height;
  svg.attr('viewBox', `0 0 ${graphWidth} ${graphHeight}`);

  if (simulation) {
    simulation.force('x', d3.forceX(graphWidth / 2).strength(0.06));
    simulation.force('y', d3.forceY(graphHeight / 2).strength(0.06));
    simulation.force('center', d3.forceCenter(graphWidth / 2, graphHeight / 2));
  }
}

function getLiveNode(nodeId) {
  if (!viewport) return null;
  let live = null;
  viewport.selectAll('.node-group').each(function(d) {
    if (d.id === nodeId) live = d;
  });
  return live;
}

function hasNodeCoords(node) {
  return node && typeof node.x === 'number' && typeof node.y === 'number' && !isNaN(node.x) && !isNaN(node.y);
}

// Smoothly zoom + center on a specific node (used by search, examples, deep links)
function zoomToNode(targetNode, options = {}) {
  if (!svg || !viewport || !targetNode || !simulation) return false;

  refreshGraphDimensions();

  const nodeId = targetNode.id || targetNode;
  const live = getLiveNode(nodeId);
  const d = live || targetNode;

  if (!hasNodeCoords(d)) return false;

  const scale = options.scale ?? 1.9;
  const focusY = options.raiseForDrawer ? graphHeight * 0.3 : graphHeight / 2;
  const tx = graphWidth / 2 - scale * d.x;
  const ty = focusY - scale * d.y;
  const duration = options.duration ?? 620;

  const transform = d3.zoomIdentity.translate(tx, ty).scale(scale);
  if (duration <= 0) {
    svg.call(zoomBehavior.transform, transform);
  } else {
    svg.transition().duration(duration).call(zoomBehavior.transform, transform);
  }
  return true;
}

// Space the hero's compact bar takes at the top of the map (0 when the hero is off)
function getHeroTopInset() {
  if (!MAP_HERO_ENABLED) return 0;
  const bar = document.getElementById('map-hero-bar');
  const wrap = document.getElementById('graph');
  if (!bar || !wrap || bar.hidden) return window.innerWidth >= 1024 ? 120 : 112;
  const b = bar.getBoundingClientRect();
  const g = wrap.getBoundingClientRect();
  if (!b.height) return window.innerWidth >= 1024 ? 120 : 112;
  return Math.max(0, b.bottom - g.top + 16);
}

function zoomToFocusNeighborhood(nodeId, options = {}) {
  if (!svg || !viewport || !nodeId) return false;

  refreshGraphDimensions();

  const bounds = getFocusNodeBounds(nodeId, options.padding ?? 42);
  if (!bounds || !bounds.width || !bounds.height) {
    const live = getLiveNode(nodeId);
    if (live) return zoomToNode(live, options);
    return false;
  }

  const raiseForDrawer = !!options.raiseForDrawer;
  const viewW = graphWidth;
  // Keep the focus cluster clear of the hero's compact bar at the top of the map
  const heroInset = getHeroTopInset();
  const top0 = raiseForDrawer ? graphHeight * 0.04 : 0;
  const bottom0 = raiseForDrawer ? graphHeight * 0.56 : graphHeight;
  const viewTop = Math.min(Math.max(top0, heroInset), bottom0 - 120);
  const viewH = bottom0 - viewTop;
  const focusY = viewTop + viewH / 2;
  const paddingFactor = options.paddingFactor ?? 0.72;
  const maxScale = options.maxScale ?? 2.15;
  const minScale = options.minScale ?? 0.5;

  const scale = Math.max(
    minScale,
    Math.min(
      maxScale,
      paddingFactor / Math.max(bounds.width / viewW, bounds.height / viewH)
    )
  );

  const midX = bounds.x + bounds.width / 2;
  const midY = bounds.y + bounds.height / 2;
  const tx = graphWidth / 2 - scale * midX;
  const ty = focusY - scale * midY;
  const duration = prefersReducedMotion() ? 0 : (options.duration ?? 620);

  const transform = d3.zoomIdentity.translate(tx, ty).scale(scale);
  if (duration <= 0) {
    svg.call(zoomBehavior.transform, transform);
  } else {
    svg.transition().duration(duration).call(zoomBehavior.transform, transform);
  }
  return true;
}

function applyFocusCamera(nodeId, options = {}) {
  if (!nodeId) return false;
  if (FOCUS_ZOOM_ENABLED) return zoomToFocusNeighborhood(nodeId, options);
  const live = options.live || getLiveNode(nodeId);
  if (live) return zoomToNode(live, options);
  return false;
}

function waitForLiveNode(nodeId, callback, attempt = 0) {
  const live = getLiveNode(nodeId);
  if (hasNodeCoords(live)) {
    callback(live);
    return;
  }
  if (attempt < 60) {
    requestAnimationFrame(() => waitForLiveNode(nodeId, callback, attempt + 1));
  }
}

function focusNodeOnMap(node, options = {}) {
  if (!node) return;
  waitForLiveNode(node.id, (live) => {
    currentDrawerNode = node;
    setSelectedNode(node.id);
    refreshGraphDimensions();
    applyFocusCamera(node.id, { ...options, live });
  });
}

function expandGraphWithFocus(node) {
  if (!node) return;

  const zoomOpts = { raiseForDrawer: window.innerWidth < 1024 };
  const live = getLiveNode(node.id);
  const pinX = live?.x;
  const pinY = live?.y;

  if (live && hasNodeCoords(live)) {
    live.fx = pinX;
    live.fy = pinY;
  }

  searchTerm = '';
  const desktop = document.getElementById('search');
  const mobile = document.getElementById('search-mobile');
  if (desktop) desktop.value = '';
  if (mobile) mobile.value = '';
  updateSearchClearButton(desktop, document.getElementById('search-clear'));
  updateSearchClearButton(mobile, document.getElementById('search-mobile-clear'));
  applyFiltersAndSearch();
  updateSearchMobileBadge();

  const refocus = () => {
    refreshGraphDimensions();
    const target = getLiveNode(node.id);
    if (!target || !hasNodeCoords(target)) return;
    currentDrawerNode = node;
    setSelectedNode(node.id);
    applyFocusCamera(node.id, { ...zoomOpts, live: target });
  };

  requestAnimationFrame(refocus);

  const releasePin = () => {
    if (simulation) simulation.on('end.expandFocus', null);
    const target = getLiveNode(node.id);
    if (target) {
      target.fx = null;
      target.fy = null;
    }
    setTimeout(refocus, 120);
  };

  if (simulation) {
    simulation.on('end.expandFocus', releasePin);
    setTimeout(releasePin, 1600);
  }
}

// -----------------------------
// Drawer (Desktop + Mobile)
// -----------------------------
let currentDrawerNode = null;
let mobileDrawerHideTimer = null;
let suppressUrlSync = false;

/** Legacy map/page IDs → current data.js ids (typos, renames). */
const NODE_ID_ALIASES = {
  attabey: 'atabey',
};

function resolveNodeId(rawId) {
  if (!rawId) return null;
  const id = String(rawId);
  return NODE_ID_ALIASES[id] || id;
}

function getNodeIdFromUrl() {
  const raw = new URLSearchParams(window.location.search).get('node');
  if (!raw) return null;
  const resolved = resolveNodeId(raw);
  // Canonicalize alias in the address bar when the real node exists
  if (resolved !== raw && graphData?.nodes?.some(n => n.id === resolved)) {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('node', resolved);
      window.history.replaceState(window.history.state || {}, '', url);
    } catch (_) {}
  }
  return resolved;
}

function isAgeGateVisible() {
  const gate = document.getElementById('age-gate');
  return !!(gate && getComputedStyle(gate).display !== 'none');
}

function applyNodeDeepLink({ syncUrl = 'replace' } = {}) {
  const nodeId = getNodeIdFromUrl();
  if (!nodeId) return false;
  const node = graphData.nodes.find(n => n.id === nodeId);
  if (!node) {
    clearNodeUrl({ replace: true });
    return false;
  }
  focusNodeOnMap(node, { raiseForDrawer: window.innerWidth < 1024 });
  showDrawer(node, { syncUrl, animateTrace: false, zoomToFocus: false });
  return true;
}

function tryApplyPendingNodeDeepLink() {
  if (!getNodeIdFromUrl() || isAgeGateVisible()) return false;
  return applyNodeDeepLink({ syncUrl: 'replace' });
}

const SHARE_PRODUCTION_ORIGIN = 'https://cigarnexus.app';

function isLocalDevHost() {
  const host = window.location.hostname;
  return !host
    || host === 'localhost'
    || host === '127.0.0.1'
    || window.location.protocol === 'file:';
}

function buildNodeMapShareUrl(nodeId) {
  const origin = isLocalDevHost() ? SHARE_PRODUCTION_ORIGIN : window.location.origin;
  const path = isLocalDevHost() ? '/' : (window.location.pathname || '/');
  const url = new URL(origin + path);
  url.searchParams.set('node', nodeId);
  return url.toString();
}

function canUseNativeShare(shareUrl) {
  if (typeof navigator.share !== 'function' || !window.isSecureContext) return false;
  if (isLocalDevHost()) return false;

  try {
    const parsed = new URL(shareUrl);
    if (parsed.protocol !== 'https:') return false;
  } catch (_) {
    return false;
  }

  // Desktop Chrome's Web Share often throws RESULT_CODE_KILLED_BAD_MESSAGE: use clipboard instead
  const isDesktopPointer = window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches;
  return !isDesktopPointer;
}

async function tryNativeShare({ title, text, url }) {
  const payloads = [{ url }, { title, url }, { title, text, url }];
  for (const payload of payloads) {
    try {
      await navigator.share(payload);
      return 'shared';
    } catch (err) {
      if (err && err.name === 'AbortError') return 'aborted';
    }
  }
  return 'failed';
}

const SHARE_ICON_SVG = '<svg class="drawer-share-btn__icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>';

const REPORT_ICON_SVG = '<svg class="drawer-report-link__icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';

/** "Report a correction" goes to the contact form, prefilled with this profile. */
function buildReportCorrectionHref(id) {
  return `/contact.html?topic=correction&page=${encodeURIComponent(`/node/${id}/`)}`;
}

function escapeHtmlAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}

function buildDrawerProfileActionsHtml(node) {
  const id = String(node.id || '');
  const name = escapeMetaLabel(node.name || id);
  const mapUrl = buildNodeMapShareUrl(id);
  const profileUrl = `${isLocalDevHost() ? SHARE_PRODUCTION_ORIGIN : window.location.origin}/node/${id}/`;
  const reportHref = escapeHtmlAttr(buildReportCorrectionHref(id));
  return `<div class="drawer-profile-actions">
    <a href="/node/${id}/" class="drawer-profile-link">View Full Profile →</a>
    <button type="button" class="drawer-share-btn" data-node-id="${id}" aria-label="Share ${name} on the map">${SHARE_ICON_SVG}<span class="drawer-share-btn__label">Share</span></button>
    <a href="${reportHref}" class="drawer-report-link" aria-label="Report a correction for ${name}">${REPORT_ICON_SVG}<span class="drawer-report-link__label">Report a correction</span></a>
  </div>`;
}

async function copyTextToClipboard(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (_) {}

  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch (_) {
    return false;
  }
}

function showShareCopiedFeedback(button) {
  const label = button.querySelector('.drawer-share-btn__label');
  const original = label ? label.textContent : 'Share';
  if (label) label.textContent = 'Copied!';
  button.classList.add('drawer-share-btn--copied');
  button.disabled = true;
  setTimeout(() => {
    if (label) label.textContent = original;
    button.classList.remove('drawer-share-btn--copied');
    button.disabled = false;
  }, 2000);
}

async function shareNodeProfile(nodeId, buttonEl) {
  const node = graphData.nodes.find(n => n.id === nodeId);
  if (!node) return;

  const url = buildNodeMapShareUrl(nodeId);
  const displayName = node.name || node.id;
  const title = `${displayName} | Cigar Nexus`;
  const text = `See how ${displayName} connects across the cigar industry on Cigar Nexus`;

  if (canUseNativeShare(url)) {
    const result = await tryNativeShare({ title, text, url });
    if (result === 'shared' || result === 'aborted') return;
  }

  const copied = await copyTextToClipboard(url);
  if (copied && buttonEl) showShareCopiedFeedback(buttonEl);
}

function pushNodeUrl(nodeId) {
  const url = new URL(window.location.href);
  if (url.searchParams.get('node') === nodeId) return;
  url.searchParams.set('node', nodeId);
  window.history.pushState({ nodeId }, '', url);
}

function clearNodeUrl({ replace = false } = {}) {
  const url = new URL(window.location.href);
  if (!url.searchParams.has('node')) return;
  url.searchParams.delete('node');
  const next = url.pathname + url.search + url.hash;
  if (replace) {
    window.history.replaceState({}, '', next);
  } else {
    window.history.pushState({}, '', next);
  }
}

function syncUrlForDrawer(node, mode) {
  if (suppressUrlSync || mode === 'skip' || !node) return;
  if (mode === 'replace') {
    const url = new URL(window.location.href);
    url.searchParams.set('node', node.id);
    window.history.replaceState({ nodeId: node.id }, '', url);
    return;
  }
  pushNodeUrl(node.id);
}

function openDrawerFromUrl(nodeId) {
  const node = graphData.nodes.find(n => n.id === nodeId);
  if (!node) {
    clearNodeUrl({ replace: true });
    return;
  }
  if (currentDrawerNode?.id !== nodeId) {
    closeDrawer({ keepMapFocus: false, suppressDefault: true, skipUrlUpdate: true });
  }
  focusNodeOnMap(node, { raiseForDrawer: window.innerWidth < 1024 });
  showDrawer(node, { syncUrl: 'skip', animateTrace: false, zoomToFocus: false });
}

function setupUrlHistory() {
  window.addEventListener('popstate', () => {
    suppressUrlSync = true;
    try {
      applyMapFiltersFromUrl();
      syncFilterChipStates();
      applyFiltersAndSearch();
    } catch (e) {
      console.warn('Map view URL filters failed (non-fatal):', e);
    }
    const nodeId = getNodeIdFromUrl();
    if (nodeId) {
      openDrawerFromUrl(nodeId);
    } else {
      closeDrawer({
        keepMapFocus: false,
        suppressDefault: window.innerWidth >= 1024,
        skipUrlUpdate: true
      });
    }
    suppressUrlSync = false;
  });
}

function showDrawer(node, options = {}) {
  currentDrawerNode = node;
  trackSheetOpen(node);

  const isMobile = window.innerWidth < 1024;

  // Restore normal section labels + visibility if we were previously showing the intro
  const connSection = document.querySelector('#drawer-connections')?.parentElement;
  let connLabel = connSection ? connSection.querySelector('.text-xs.font-semibold') : null;
  if (!connLabel && connSection) {
    connLabel = Array.from(connSection.querySelectorAll('div')).find(d => /start here|start with a house|connections/i.test(d.textContent || ''));
  }
  if (connLabel && /start here|start with a house/i.test(connLabel.textContent)) connLabel.textContent = 'Connections';

  const mConnSection = document.querySelector('#drawer-connections-mobile')?.parentElement;
  let mConnLabel = mConnSection ? mConnSection.querySelector('.text-xs.font-semibold') : null;
  if (!mConnLabel && mConnSection) {
    mConnLabel = Array.from(mConnSection.querySelectorAll('div')).find(d => /start here|start with a house|connections/i.test(d.textContent || ''));
  }
  if (mConnLabel && /start here|start with a house/i.test(mConnLabel.textContent)) mConnLabel.textContent = 'Connections';

  // Reset intro sections without redeclaring variables that exist later in the function
  const _pw = document.getElementById('drawer-product-lines-wrap');
  if (_pw) _pw.style.display = '';

  const _mpw = document.getElementById('drawer-product-lines-wrap-mobile');
  if (_mpw) _mpw.style.display = '';

  // Desktop drawer
  const drawer = document.getElementById('drawer');
  const titleEl = document.getElementById('drawer-title');
  const metaEl = document.getElementById('drawer-meta');
  const descEl = document.getElementById('drawer-description');
  const connEl = document.getElementById('drawer-connections');
  const productLinesWrap = document.getElementById('drawer-product-lines-wrap');
  const productLinesEl = document.getElementById('drawer-product-lines');

  // Mobile drawer
  const mDrawer = document.getElementById('drawer-mobile');
  const mTitle = document.getElementById('drawer-title-mobile');
  const mMeta = document.getElementById('drawer-meta-mobile');
  const mDesc = document.getElementById('drawer-description-mobile');
  const mConn = document.getElementById('drawer-connections-mobile');
  const mProductLinesWrap = document.getElementById('drawer-product-lines-wrap-mobile');
  const mProductLinesEl = document.getElementById('drawer-product-lines-mobile');

  const name = node.name || node.id;

  // Logo or person portrait in drawer (desktop + mobile)
  const logoContainerDesktop = document.getElementById('drawer-logo-container');
  const logoImgDesktop = document.getElementById('drawer-logo');
  const logoContainerMobile = document.getElementById('drawer-logo-container-mobile');
  const logoImgMobile = document.getElementById('drawer-logo-mobile');
  const visual = getNodeVisual(node);

  const isLightPlateLogo = (src) => !!(src && window.CN_LIGHT_PLATE_LOGOS && window.CN_LIGHT_PLATE_LOGOS.has(String(src).replace(/^\/+/, '')));
  const applyDrawerVisual = (container, img) => {
    if (!container || !img) return;
    container.classList.remove('drawer-image-container--person', 'cn-logo-plate--light');
    if (visual) {
      img.src = visual.src;
      img.alt = `${name} ${visual.altSuffix}`;
      if (visual.kind === 'photo') container.classList.add('drawer-image-container--person');
      else if (isLightPlateLogo(visual.src)) container.classList.add('cn-logo-plate--light');
      container.classList.remove('hidden');
    } else {
      container.classList.add('hidden');
    }
  };

  applyDrawerVisual(logoContainerDesktop, logoImgDesktop);
  applyDrawerVisual(logoContainerMobile, logoImgMobile);

  const metaHTML = buildMetaPills(node);
  setSelectedNode(node.id, { animate: options.animateTrace !== false });
  if (options.zoomToFocus !== false && FOCUS_ZOOM_ENABLED) {
    waitForLiveNode(node.id, () => {
      applyFocusCamera(node.id, {
        raiseForDrawer: isMobile,
        duration: options.zoomDuration
      });
    });
  }

  const desc = descriptions[node.id] || "A notable node in the cigar industry with connections to the brands and factories shown in the graph.";

  // Connections
  const connections = graphData.links.filter(l => {
    const s = (l.source.id || l.source);
    const t = (l.target.id || l.target);
    return s === node.id || t === node.id;
  });

  let connHTML = '';
  if (connections.length === 0) {
    connHTML = '<div class="text-xs text-[#6B8A84] italic">No direct connections shown with current filters.</div>';
  } else {
    connections.slice(0, 12).forEach(l => {
      const otherId = (l.source.id || l.source) === node.id ? (l.target.id || l.target) : (l.source.id || l.source);
      const other = graphData.nodes.find(n => n.id === otherId);
      const otherName = other ? other.name : otherId;
      const relType = l.type || 'related';

      connHTML += `
        <div class="connection-item flex flex-col gap-1 px-2.5 py-2 rounded-xl bg-white border border-[#CFE0DC] text-xs">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="connection-type font-medium text-[10px] px-1.5 py-0.5 rounded bg-[#ECF4F2] text-[#6B8A84]" data-rel="${relType}">${relType}</span>
            <span class="text-[#CEA661] text-xs">→</span>
          </div>
          <span class="connection-name font-medium text-[#1A3330] hover:text-[#14817A] cursor-pointer leading-snug" 
                title="${otherName}" data-node-id="${otherId}">${otherName}</span>
        </div>`;
    });
  }

  // Product Lines / Notable Cigars
  let productLinesHTML = '';
  const hasProductLines = node.productLines && node.productLines.length > 0;

  if (hasProductLines) {
    productLinesHTML = node.productLines.map(line => 
      `<span class="inline-block px-2.5 py-0.5 text-xs rounded-full bg-white border border-[#CFE0DC] text-[#14817A]">${line}</span>`
    ).join('');
  }

  if (!isMobile && drawer) {
    titleEl.textContent = name;
    metaEl.innerHTML = metaHTML;
    descEl.textContent = desc;
    connEl.innerHTML = connHTML;

    const deskLinkSlot = document.getElementById('drawer-dedicated-link');
    if (deskLinkSlot) deskLinkSlot.innerHTML = buildDrawerProfileActionsHtml(node);

    if (productLinesEl) productLinesEl.innerHTML = productLinesHTML;
    if (productLinesWrap) productLinesWrap.style.display = hasProductLines ? 'block' : 'none';

    drawer.classList.remove('hidden', 'drawer-panel--guide');
    drawer.style.display = 'flex';
    pulseDrawerOpen(drawer);
  }

  if (isMobile && mDrawer) {
    mDrawer.classList.remove('drawer-panel--howto');
    if (mobileDrawerHideTimer) {
      clearTimeout(mobileDrawerHideTimer);
      mobileDrawerHideTimer = null;
    }
    mTitle.textContent = name;
    mMeta.innerHTML = metaHTML;
    mDesc.textContent = desc;
    mConn.innerHTML = connHTML;

    const mobLinkSlot = document.getElementById('drawer-dedicated-link-mobile');
    if (mobLinkSlot) mobLinkSlot.innerHTML = buildDrawerProfileActionsHtml(node);

    if (mProductLinesEl) mProductLinesEl.innerHTML = productLinesHTML;
    if (mProductLinesWrap) mProductLinesWrap.style.display = hasProductLines ? 'block' : 'none';

    mDrawer.classList.remove('hidden');
    mDrawer.style.display = 'flex';
    resetMobileSheetDragStyles(mDrawer);
    pulseDrawerOpen(mDrawer);

    // Backdrop
    createOrShowBackdrop();
  }

  // Mobile auto scroll to top of sheet
  if (isMobile && mDrawer) {
    mDrawer.scrollTop = 0;
  }

  syncUrlForDrawer(node, options.syncUrl ?? 'push');
}

function showDrawerFromId(id) {
  const node = graphData.nodes.find(n => n.id === id);
  if (node) {
    closeDrawer({ keepMapFocus: false, suppressDefault: true, skipUrlUpdate: true });
    const zoomOpts = { raiseForDrawer: window.innerWidth < 1024 };
    focusNodeOnMap(node, zoomOpts);
    setTimeout(() => showDrawer(node, { zoomToFocus: false }), 420);
  }
}

function closeDrawer({ keepMapFocus = true, suppressDefault = false, skipUrlUpdate = false } = {}) {
  const drawer = document.getElementById('drawer');
  const mDrawer = document.getElementById('drawer-mobile');
  const node = currentDrawerNode;
  lastTrackedSheetId = null;
  const shouldExpandGraph = keepMapFocus && searchTerm && node;

  if (shouldExpandGraph) {
    // Restore full graph but keep the selected node pinned and in view
    expandGraphWithFocus(node);
  } else if (keepMapFocus && node) {
    setSelectedNode(node.id);
    refreshGraphDimensions();
    // Sheet is gone: fit the cluster in the full graph, not the upper third
    focusNodeOnMap(node, {
      raiseForDrawer: false,
      duration: prefersReducedMotion() ? 0 : 420
    });
  } else {
    clearSelectedNode();
    currentDrawerNode = null;
  }

  // Clear dedicated page CTAs (prevents stale links on next open)
  const dLink = document.getElementById('drawer-dedicated-link');
  if (dLink) dLink.innerHTML = '';
  const mLink = document.getElementById('drawer-dedicated-link-mobile');
  if (mLink) mLink.innerHTML = '';
  if (!keepMapFocus) clearDrawerVisuals();

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (drawer) {
    drawer.classList.remove('drawer-open');
    if (window.innerWidth >= 1024 && !suppressDefault) {
      showDesktopHowTo();
    } else {
      drawer.classList.remove('drawer-panel--guide');
      drawer.style.display = 'none';
    }
  }
  if (mDrawer) {
    mDrawer.classList.remove('drawer-open', 'drawer-panel--howto');
    if (mobileDrawerHideTimer) {
      clearTimeout(mobileDrawerHideTimer);
      mobileDrawerHideTimer = null;
    }
    const hideMobile = () => {
      resetMobileSheetDragStyles(mDrawer);
      mDrawer.style.display = 'none';
      mDrawer.classList.add('hidden');
      mobileDrawerHideTimer = null;
    };
    if (!reducedMotion) {
      mobileDrawerHideTimer = setTimeout(hideMobile, 280);
    } else {
      hideMobile();
    }
  }
  removeBackdrop();

  if (!keepMapFocus && !skipUrlUpdate && !suppressUrlSync) {
    clearNodeUrl();
  }
}


// -----------------------------
// Mobile bottom sheet: swipe down to dismiss
// -----------------------------
const SHEET_DISMISS_RATIO = 0.3;
const SHEET_DISMISS_MAX_PX = 120;
const SHEET_FLICK_PX_PER_MS = 0.5;
const SHEET_SNAP_MS = 220;
const SHEET_SLOP_PX = 8;
const SHEET_RUBBER = 0.22;
const SHEET_RUBBER_MAX = 28;

function isMobileSheetView() {
  return window.matchMedia('(max-width: 1023px)').matches;
}

function isMobileSheetOpen(sheet) {
  if (!sheet || sheet.classList.contains('hidden')) return false;
  const display = sheet.style.display || getComputedStyle(sheet).display;
  return display !== 'none';
}

function resetMobileSheetDragStyles(sheet) {
  if (!sheet) return;
  sheet.classList.remove('drawer-sheet-dragging', 'drawer-sheet-snapping');
  sheet.style.transform = '';
  sheet.style.transition = '';
  sheet.style.opacity = '';
  sheet.style.animation = '';
  const backdrop = document.getElementById('drawer-backdrop');
  if (backdrop) {
    backdrop.style.opacity = '';
    backdrop.style.transition = '';
  }
}

function initMobileSheetDismiss() {
  const sheet = document.getElementById('drawer-mobile');
  if (!sheet || sheet.dataset.sheetDismissBound === '1') return;
  sheet.dataset.sheetDismissBound = '1';

  const handle = document.getElementById('drawer-mobile-handle') || sheet.querySelector(':scope > div:first-child');
  const header = sheet.querySelector('.drawer-sheet-header') || sheet.querySelector(':scope > div.p-5.border-b');
  const scroller = sheet.querySelector('.drawer-sheet-scroll') || sheet.querySelector(':scope > div.p-5.flex-1');

  let drag = null;

  function scrollerAtTop() {
    return !scroller || scroller.scrollTop <= 0;
  }

  function regionFromEvent(e) {
    const t = e.target;
    if (!(t instanceof Element)) return null;
    if (handle && handle.contains(t)) return 'handle';
    if (header && header.contains(t)) return 'header';
    if (scroller && scroller.contains(t)) return 'scroll';
    return 'scroll';
  }

  function clearDragListeners() {
    window.removeEventListener('pointermove', onPointerMove, true);
    window.removeEventListener('pointerup', onPointerUp, true);
    window.removeEventListener('pointercancel', onPointerUp, true);
  }

  function onPointerDown(e) {
    if (!isMobileSheetView() || !isMobileSheetOpen(sheet)) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const region = regionFromEvent(e);
    if (!region) return;
    if (region === 'scroll' && !scrollerAtTop()) return;

    drag = {
      id: e.pointerId,
      startY: e.clientY,
      startX: e.clientX,
      lastY: e.clientY,
      lastT: e.timeStamp,
      samples: [{ y: e.clientY, t: e.timeStamp }],
      region,
      active: false
    };
    window.addEventListener('pointermove', onPointerMove, { passive: false, capture: true });
    window.addEventListener('pointerup', onPointerUp, { capture: true });
    window.addEventListener('pointercancel', onPointerUp, { capture: true });
  }

  function onPointerMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const dy = e.clientY - drag.startY;
    const dx = e.clientX - drag.startX;
    drag.samples.push({ y: e.clientY, t: e.timeStamp });
    if (drag.samples.length > 8) drag.samples.shift();
    drag.lastY = e.clientY;
    drag.lastT = e.timeStamp;

    if (!drag.active) {
      if (Math.abs(dy) < SHEET_SLOP_PX && Math.abs(dx) < SHEET_SLOP_PX) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.2 || dy < 0) {
        clearDragListeners();
        drag = null;
        return;
      }
      if (drag.region === 'scroll' && !scrollerAtTop()) {
        clearDragListeners();
        drag = null;
        return;
      }
      drag.active = true;
      try { sheet.setPointerCapture(e.pointerId); } catch (_) {}
      sheet.classList.add('drawer-sheet-dragging');
      sheet.classList.remove('drawer-sheet-snapping');
      sheet.style.animation = 'none';
      sheet.style.transition = 'none';
    }

    if (e.cancelable) e.preventDefault();
    const offset = dy >= 0 ? dy : Math.max(-SHEET_RUBBER_MAX, dy * SHEET_RUBBER);
    sheet.style.transform = 'translateY(' + offset + 'px)';
    const backdrop = document.getElementById('drawer-backdrop');
    if (backdrop) {
      const h = sheet.offsetHeight || 1;
      backdrop.style.opacity = String(Math.max(0.15, 1 - Math.max(0, offset) / h));
    }
  }

  function flickVelocity() {
    if (!drag || drag.samples.length < 2) return 0;
    const now = drag.samples[drag.samples.length - 1];
    let first = drag.samples[0];
    for (let i = 0; i < drag.samples.length; i++) {
      if (now.t - drag.samples[i].t <= 100) {
        first = drag.samples[i];
        break;
      }
    }
    const dt = now.t - first.t;
    if (dt <= 0) return 0;
    return (now.y - first.y) / dt;
  }

  function onPointerUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const wasActive = drag.active;
    const dy = (typeof e.clientY === 'number' ? e.clientY : drag.lastY) - drag.startY;
    const v = flickVelocity();
    clearDragListeners();
    try {
      if (sheet.hasPointerCapture && sheet.hasPointerCapture(e.pointerId)) {
        sheet.releasePointerCapture(e.pointerId);
      }
    } catch (_) {}
    drag = null;
    if (!wasActive) return;

    const height = sheet.offsetHeight || 1;
    const threshold = Math.min(height * SHEET_DISMISS_RATIO, SHEET_DISMISS_MAX_PX);
    const shouldClose = dy > threshold || v > SHEET_FLICK_PX_PER_MS;
    const reduced = prefersReducedMotion();

    sheet.classList.remove('drawer-sheet-dragging');

    if (shouldClose) {
      if (reduced) {
        resetMobileSheetDragStyles(sheet);
        closeDrawer();
        return;
      }
      sheet.classList.add('drawer-sheet-snapping');
      sheet.style.transition = 'transform ' + SHEET_SNAP_MS + 'ms cubic-bezier(0.32, 0.72, 0, 1), opacity ' + SHEET_SNAP_MS + 'ms ease';
      sheet.style.transform = 'translateY(' + Math.max(height, dy) + 'px)';
      sheet.style.opacity = '0';
      closeDrawer();
      return;
    }

    if (reduced) {
      resetMobileSheetDragStyles(sheet);
      return;
    }
    sheet.classList.add('drawer-sheet-snapping');
    sheet.style.transition = 'transform ' + SHEET_SNAP_MS + 'ms cubic-bezier(0.32, 0.72, 0, 1)';
    sheet.style.transform = 'translateY(0)';
    const backdrop = document.getElementById('drawer-backdrop');
    if (backdrop) {
      backdrop.style.transition = 'opacity 0.22s ease';
      backdrop.style.opacity = '1';
    }
    let cleaned = false;
    const done = () => {
      if (cleaned) return;
      cleaned = true;
      sheet.removeEventListener('transitionend', done);
      resetMobileSheetDragStyles(sheet);
    };
    sheet.addEventListener('transitionend', done);
    setTimeout(done, SHEET_SNAP_MS + 40);
  }

  sheet.addEventListener('pointerdown', onPointerDown);
}

function createOrShowBackdrop() {
  let backdrop = document.getElementById('drawer-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = 'drawer-backdrop';
    backdrop.className = 'fixed inset-0 bg-black/40 z-40 lg:hidden';
    backdrop.onclick = () => closeDrawer({ keepMapFocus: true });
    document.body.appendChild(backdrop);
  }
  backdrop.style.display = 'block';
}

function removeBackdrop() {
  const backdrop = document.getElementById('drawer-backdrop');
  if (backdrop) backdrop.style.display = 'none';
}

// ============================================
// Onboarding "How to" intro
// ============================================

const INTRO_EXAMPLES = [
  { id: 'padron', name: 'Padrón', blurb: 'Nicaragua family icon' },
  { id: 'warped', name: 'Warped', blurb: 'Modern boutique' },
  { id: 'davidoff', name: 'Davidoff', blurb: 'Luxury corporate' },
  { id: 'myfather', name: 'My Father', blurb: 'Nicaragua powerhouse' }
];

const HOME_HOUSES = [
  { id: 'arturo', name: 'Arturo Fuente' },
  { id: 'padron', name: 'Padrón' },
  { id: 'drewestate', name: 'Drew Estate' },
  { id: 'oliva', name: 'Oliva' },
  { id: 'myfather', name: 'My Father' },
  { id: 'davidoff', name: 'Davidoff' }
];

function buildHowToIntro(mobile) {
  const choose = mobile
    ? 'Tap a house below, or any bubble.'
    : (MAP_HERO_ENABLED ? 'Search a cigar above, or click any bubble.' : 'Click a house below, or any bubble.');
  const reset = mobile
    ? (MAP_HERO_ENABLED ? 'Show on map keeps that cluster. Clear resets it.' : 'Show on map keeps that cluster. Show full map clears it.')
    : (MAP_HERO_ENABLED ? 'Clear brings the whole industry back.' : 'Show full map brings the whole industry back.');
  return `<div class="howto">
    <p class="howto__lead">Each bubble is a house, a person, or a factory. The lines show who owns it, and where it is made.</p>
    <div class="howto__key" aria-label="Bubble colors">
      <span><i class="howto__dot howto__dot--family"></i>Family</span>
      <span><i class="howto__dot howto__dot--corporate"></i>Corporate</span>
      <span><i class="howto__dot howto__dot--factory"></i>Factory</span>
    </div>
    <ol class="howto__steps">
      <li class="howto__step"><span class="howto__mark">1</span><span class="howto__copy"><strong>Choose</strong>${choose}</span></li>
      <li class="howto__step"><span class="howto__mark">2</span><span class="howto__copy"><strong>Focus</strong>Neighbors stay bright. The rest fades back.</span></li>
      <li class="howto__step"><span class="howto__mark">3</span><span class="howto__copy"><strong>Reset</strong>${reset}</span></li>
    </ol>
  </div>`;
}

function buildIntroHouseButtons(mobile) {
  const nodesById = new Map(((graphData && graphData.nodes) || []).map(n => [n.id, n]));
  const buttons = HOME_HOUSES.map(({ id, name }) => {
    const node = nodesById.get(id);
    if (!node) return '';
    const logoPlate = (node.logo && window.CN_LIGHT_PLATE_LOGOS && window.CN_LIGHT_PLATE_LOGOS.has(String(node.logo).replace(/^\/+/, ''))) ? ' cn-logo-plate--light' : '';
    const logo = node.logo
      ? `<span class="intro-house__logo${logoPlate}"><img src="${escapeHtmlAttr(node.logo)}" alt=""></span>`
      : '';
    return `<button type="button" class="intro-house" data-example-id="${id}">${logo}<span class="intro-house__name">${escapeMetaLabel(name)}</span></button>`;
  }).join('');
  const gestures = mobile
    ? ['Drag to pan', 'Pinch to zoom', 'Tap a bubble']
    : ['Drag to move', 'Scroll to zoom', 'Click a bubble'];
  const gestureHtml = `<div class="howto__gestures">${gestures.map(label => `<span>${escapeMetaLabel(label)}</span>`).join('')}</div>`;
  return `<div class="intro-houses">${buttons}</div>${gestureHtml}`;
}

function buildIntroExampleButtons(mobile) {
  if (HOME_POLISH_ENABLED) return buildIntroHouseButtons(mobile);
  const gridGap = mobile ? 'gap-2.5' : 'gap-2';
  const btnClass = mobile
    ? 'example-pill text-left px-3.5 py-3 rounded-2xl bg-white border-2 border-[#CFE0DC] active:bg-[#ECF4F2] active:scale-[0.985] transition-all text-[15px] font-semibold text-[#1A3330]'
    : 'example-pill text-left px-3 py-2 rounded-2xl bg-white border border-[#CFE0DC] hover:border-[#CEA661] active:scale-[0.985] transition-all text-sm font-medium text-[#1A3330]';
  const blurbClass = mobile
    ? 'block text-xs font-normal text-[#6B8A84] mt-0.5'
    : 'text-[10px] text-[#6B8A84] font-normal';
  const tip = mobile
    ? 'Pinch to zoom • Drag to pan • Tap nodes for full info'
    : 'Drag nodes • Scroll/pinch to zoom • Tap anything for details';
  const tipClass = mobile ? 'mt-3 text-xs text-[#6B8A84]' : 'mt-3 text-[11px] text-[#6B8A84]';

  const buttons = INTRO_EXAMPLES.map(({ id, name, blurb }) => {
    const label = mobile
      ? `${name} <span class="${blurbClass}">${blurb}</span>`
      : `${name}<br><span class="${blurbClass}">${blurb}</span>`;
    return `<button type="button" data-example-id="${id}" class="${btnClass}">${label}</button>`;
  }).join('');

  return `<div class="grid grid-cols-2 ${gridGap}">${buttons}</div><div class="${tipClass}">${tip}</div>`;
}

function clearDrawerVisuals() {
  const pairs = [
    ['drawer-logo-container', 'drawer-logo'],
    ['drawer-logo-container-mobile', 'drawer-logo-mobile']
  ];
  for (const [cid, iid] of pairs) {
    const container = document.getElementById(cid);
    const img = document.getElementById(iid);
    if (container) {
      container.classList.add('hidden');
      container.classList.remove('drawer-image-container--person');
    }
    if (img) {
      img.removeAttribute('src');
      img.alt = '';
    }
  }
}

function findConnectionsLabel(connEl) {
  const section = connEl ? connEl.parentElement : null;
  if (!section) return null;
  return section.querySelector('.text-xs.font-semibold')
    || Array.from(section.querySelectorAll('div')).find(d => /connections/i.test(d.textContent || ''))
    || null;
}

function selectExample(nodeId) {
  const node = graphData.nodes.find(n => n.id === nodeId);
  if (!node) return;

  closeDrawer({ keepMapFocus: false, suppressDefault: true, skipUrlUpdate: true });

  const zoomOpts = { raiseForDrawer: window.innerWidth < 1024 };
  focusNodeOnMap(node, zoomOpts);

  setTimeout(() => {
    showDrawer(node, { zoomToFocus: false });
    try { sessionStorage.setItem('cigarNexus_seenIntro', 'true'); } catch (e) {}
  }, 420);
}

function showDesktopHowTo() {
  if (window.innerWidth < 1024) {
    showMobileHowTo();
    return;
  }

  const drawer = document.getElementById('drawer');
  if (!drawer) return;

  const parent = drawer.parentElement;
  if (parent && parent.classList.contains('hidden')) {
    parent.classList.remove('hidden');
    parent.style.display = 'block';
  }

  const titleEl = document.getElementById('drawer-title');
  const metaEl = document.getElementById('drawer-meta');
  const descEl = document.getElementById('drawer-description');
  const connEl = document.getElementById('drawer-connections');
  const connLabel = findConnectionsLabel(connEl);
  const productWrap = document.getElementById('drawer-product-lines-wrap');

  if (!titleEl || !descEl) return;

  titleEl.textContent = 'How to Explore';
  if (metaEl) metaEl.innerHTML = `<span class="meta-pill meta-pill--guide">Interactive Map</span>`;
  clearSelectedNode();
  clearDrawerVisuals();

  descEl.innerHTML = HOME_POLISH_ENABLED
    ? buildHowToIntro(false)
    : `Explore the cigar world. Click any node to see who makes it, who owns it and where it's rolled.<br><br>Click empty space or Show full map to see the whole graph again. Use the filters above the graph to focus on Family vs Corporate, countries, or Boutique brands.`;

  if (connLabel) connLabel.textContent = HOME_POLISH_ENABLED ? 'Start with a house' : 'START HERE: Tap an example';
  if (connEl) connEl.innerHTML = buildIntroExampleButtons(false);
  const deskLink = document.getElementById('drawer-dedicated-link');
  if (deskLink) deskLink.innerHTML = '';

  if (productWrap) productWrap.style.display = 'none';

  drawer.style.display = 'flex';
  drawer.classList.remove('hidden');
  drawer.classList.toggle('drawer-panel--guide', HOME_POLISH_ENABLED);
  pulseDrawerOpen(drawer);
}

function showMobileWelcome() {
  const el = document.getElementById('mobile-welcome');
  if (!el) return;
  // The map hero is the starting point now: skip the separate first-visit tip card
  if (MAP_HERO_ENABLED) {
    try { localStorage.setItem('cigarNexus_seenIntro', 'true'); } catch (e) {}
    return;
  }
  // Mobile: the tip card shows once; mark it seen as soon as it appears
  if (MOBILE_MAP_MQ && MOBILE_MAP_MQ.matches) {
    try { localStorage.setItem('cigarNexus_seenIntro', 'true'); } catch (e) {}
  }
  el.classList.remove('hidden');
  el.setAttribute('aria-hidden', 'false');
}

function dismissMobileWelcome(openGuide = false) {
  const el = document.getElementById('mobile-welcome');
  if (el) {
    el.classList.add('hidden');
    el.setAttribute('aria-hidden', 'true');
  }
  try { localStorage.setItem('cigarNexus_seenIntro', 'true'); } catch (e) {}
  if (openGuide) showMobileHowTo();
}

function showMobileHowTo() {
  const mDrawer = document.getElementById('drawer-mobile');
  if (!mDrawer) return;

  dismissMobileWelcome(false);

  const mTitle = document.getElementById('drawer-title-mobile');
  const mMeta = document.getElementById('drawer-meta-mobile');
  const mDesc = document.getElementById('drawer-description-mobile');
  const mConn = document.getElementById('drawer-connections-mobile');
  const connLabel = findConnectionsLabel(mConn);
  const mProductWrap = document.getElementById('drawer-product-lines-wrap-mobile');

  if (!mTitle || !mDesc) return;

  mTitle.textContent = 'How to Explore';
  if (mMeta) mMeta.innerHTML = `<span class="meta-pill meta-pill--guide">Interactive Map</span>`;
  clearDrawerVisuals();

  mDesc.innerHTML = HOME_POLISH_ENABLED
    ? buildHowToIntro(true)
    : `Explore the cigar world. Tap any bubble to see who makes it, who owns it and where it's rolled.<br><br>Tap Show on map to close the card and see that bubble and its connections. Show full map resets to the whole graph. Filters above the map let you narrow by ownership, country, or boutique.`;

  if (connLabel) connLabel.textContent = HOME_POLISH_ENABLED ? 'Start with a house' : 'START HERE';
  if (mConn) mConn.innerHTML = buildIntroExampleButtons(true);
  const mobLink = document.getElementById('drawer-dedicated-link-mobile');
  if (mobLink) mobLink.innerHTML = '';
  const focusBtn = document.getElementById('focus-exit-drawer');
  if (focusBtn) {
    focusBtn.classList.add('hidden');
    focusBtn.setAttribute('aria-hidden', 'true');
  }

  if (mProductWrap) mProductWrap.style.display = 'none';

  mDrawer.classList.add('drawer-panel--howto');
  mDrawer.style.display = 'flex';
  mDrawer.classList.remove('hidden');
  resetMobileSheetDragStyles(mDrawer);
  pulseDrawerOpen(mDrawer);
  createOrShowBackdrop();
}

function showHowTo() {
  if (selectedNodeId || currentDrawerNode) {
    exitMapFocus();
    return;
  }

  const isMobile = window.innerWidth < 1024;
  const drawerEl = document.getElementById('drawer');
  const drawerVisible = drawerEl && (drawerEl.offsetParent !== null || getComputedStyle(drawerEl).display !== 'none');

  if (!isMobile && drawerVisible) {
    showDesktopHowTo();
  } else {
    showMobileHowTo();
  }
}

// Early exposure so buttons work even if later code has issues
window.zoomToFit = zoomToFit;
window.resetZoom = resetZoom;
window.toggleFilter = toggleFilter;
window.closeDrawer = closeDrawer;
window.exitMapFocus = exitMapFocus;
window.showDrawerFromId = showDrawerFromId;
window.shareNodeProfile = shareNodeProfile;
window.zoomToNode = zoomToNode;
window.showHowTo = showHowTo;
window.showMobileWelcome = showMobileWelcome;
window.dismissMobileWelcome = dismissMobileWelcome;
window.maybeShowFirstVisitGuide = maybeShowFirstVisitGuide;
window.selectExample = selectExample;
window.openSearchOverlay = openSearchOverlay;
window.closeSearchOverlay = closeSearchOverlay;
window.selectSearchResult = selectSearchResult;

// -----------------------------
// Age Verification Gate
// -----------------------------
function initAgeGate() {
  const gate = document.getElementById('age-gate');
  if (!gate) return;

  // Check if user has already verified
  if (localStorage.getItem('cigarNexus_ageVerified') === 'true') {
    gate.style.display = 'none';
    return;
  }

  // Show the gate
  gate.style.display = 'flex';
  document.body.style.overflow = 'hidden';

  const yesBtn = document.getElementById('age-yes');
  const noBtn = document.getElementById('age-no');

  if (yesBtn) {
    yesBtn.addEventListener('click', () => {
      localStorage.setItem('cigarNexus_ageVerified', 'true');
      gate.style.display = 'none';
      document.body.style.overflow = '';
      setTimeout(() => {
        if (tryApplyPendingNodeDeepLink()) {
          introGuideShown = true;
        } else {
          maybeShowFirstVisitGuide();
        }
        scheduleDragHint();
      }, 350);
    });
  }

  if (noBtn) {
    noBtn.addEventListener('click', () => {
      // Redirect away from age-restricted content
      window.location.href = 'https://www.google.com';
    });
  }
}

// -----------------------------
// Shareable map views (?country= and ?kind=)
// -----------------------------
// Values match the chip data-key attributes. Country slugs follow data.js:
// nicaragua, dominican, honduras, mexico, "costa rica".
const MAP_VIEW_KIND_KEYS = ['family', 'corporate', 'boutique', 'factory'];
const MAP_VIEW_COUNTRY_KEYS = ['nicaragua', 'dominican', 'honduras', 'mexico', 'costa rica'];
// Friendly spellings accepted on input and rewritten to the canonical slug.
const MAP_VIEW_COUNTRY_ALIASES = {
  'dominican-republic': 'dominican',
  'dominican republic': 'dominican',
  'dr': 'dominican',
  'costa-rica': 'costa rica',
  'costarica': 'costa rica'
};
const MAP_VIEW_KIND_ALIASES = {
  'family-independent': 'family',
  'corporate-group': 'corporate',
  'factory-grower': 'factory',
  'factories': 'factory'
};

function normalizeMapViewValue(raw) {
  return String(raw || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[_+]+/g, ' ')
    .replace(/\s+/g, ' ');
}

function parseMapViewParam(params, name, keys, aliases) {
  const out = [];
  for (const raw of params.getAll(name)) {
    for (const part of String(raw).split(',')) {
      const v = normalizeMapViewValue(part);
      if (!v) continue;
      const key = keys.includes(v) ? v : (aliases[v] || aliases[v.replace(/\s+/g, '-')] || null);
      if (key && !out.includes(key)) out.push(key);
    }
  }
  // Keep chip order so the URL is stable no matter how it was typed
  return keys.filter(k => out.includes(k));
}

function readMapViewFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return {
    kinds: parseMapViewParam(params, 'kind', MAP_VIEW_KIND_KEYS, MAP_VIEW_KIND_ALIASES),
    countries: parseMapViewParam(params, 'country', MAP_VIEW_COUNTRY_KEYS, MAP_VIEW_COUNTRY_ALIASES)
  };
}

/** Set activeFilters from the URL, then rewrite the URL to its canonical form. */
function applyMapFiltersFromUrl() {
  const { kinds, countries } = readMapViewFromUrl();
  const next = new Set([...kinds, ...countries]);
  activeFilters = next.size ? next : new Set(['all']);
  syncMapViewUrl();
}

function syncFilterChipStates() {
  const chips = document.querySelectorAll('#filter-chips .filter-chip[data-key]');
  if (!chips.length) return;
  const showAll = activeFilters.has('all') || activeFilters.size === 0;
  chips.forEach(chip => {
    const key = chip.getAttribute('data-key');
    const on = showAll ? key === 'all' : activeFilters.has(key);
    chip.classList.toggle('filter-active', on);
  });
}

/**
 * Write the active country and kind chips into the URL with replaceState.
 * ?node= and any other params are kept. No filters means no country/kind params.
 */
function syncMapViewUrl() {
  try {
    const url = new URL(window.location.href);
    const countries = MAP_VIEW_COUNTRY_KEYS.filter(k => activeFilters.has(k));
    const kinds = MAP_VIEW_KIND_KEYS.filter(k => activeFilters.has(k));
    const node = url.searchParams.get('node');

    const ordered = new URLSearchParams();
    if (node) ordered.set('node', node);
    for (const [k, v] of url.searchParams.entries()) {
      if (k === 'node' || k === 'country' || k === 'kind') continue;
      ordered.append(k, v);
    }
    if (countries.length) ordered.set('country', countries.join(','));
    if (kinds.length) ordered.set('kind', kinds.join(','));

    let search = ordered.toString();
    // Keep multi-value commas and the Costa Rica space readable
    search = search.replace(/%2C/g, ',').replace(/country=costa\+/g, 'country=costa%20');
    const next = url.pathname + (search ? '?' + search : '') + url.hash;
    const current = url.pathname + url.search + url.hash;
    if (next !== current) {
      window.history.replaceState(window.history.state || {}, '', next);
    }
  } catch (_) {}
}

function buildMapViewShareUrl() {
  syncMapViewUrl();
  if (!isLocalDevHost()) return window.location.href;
  // Local previews copy the production link, same as the node Share button
  const url = new URL(window.location.href);
  return SHARE_PRODUCTION_ORIGIN + '/' + url.search + url.hash;
}

let mapViewCopyTimer = null;

function setMapViewCopyState(state) {
  const btn = document.getElementById('map-view-copy');
  if (!btn) return;
  const label = btn.querySelector('.map-view-copy__label');
  const status = document.getElementById('map-view-copy-status');
  const text = state === 'copied' ? 'Link copied' : (state === 'failed' ? 'Copy failed' : 'Copy link to this view');
  if (label) label.textContent = text;
  btn.classList.toggle('is-copied', state === 'copied');
  if (status) status.textContent = state === 'copied' ? 'Link copied' : (state === 'failed' ? 'Could not copy the link' : '');
  clearTimeout(mapViewCopyTimer);
  if (state !== 'idle') {
    mapViewCopyTimer = setTimeout(() => setMapViewCopyState('idle'), 2000);
  }
}

function setupMapViewCopy() {
  const btn = document.getElementById('map-view-copy');
  if (!btn || btn.dataset.bound === 'true') return;
  btn.dataset.bound = 'true';
  btn.addEventListener('click', async () => {
    const ok = await copyTextToClipboard(buildMapViewShareUrl());
    setMapViewCopyState(ok ? 'copied' : 'failed');
  });
}

// -----------------------------
// Boot
// -----------------------------

function bindCspSafeUi() {
  if (bindCspSafeUi.bound) return;
  bindCspSafeUi.bound = true;
  document.addEventListener('click', (event) => {
    const chip = event.target.closest('#filter-chips .filter-chip[data-key]');
    if (chip) {
      toggleFilter(chip.getAttribute('data-key'), chip);
      return;
    }

    const actionEl = event.target.closest('[data-map-action]');
    if (actionEl) {
      const action = actionEl.getAttribute('data-map-action');
      if (action === 'exitMapFocus') exitMapFocus();
      else if (action === 'zoomToFit') zoomToFit();
      else if (action === 'resetZoom') resetZoom();
      else if (action === 'showHowTo') showHowTo();
      else if (action === 'closeDrawer') closeDrawer();
      else if (action === 'dismissMobileWelcome') {
        dismissMobileWelcome(actionEl.getAttribute('data-open-guide') === 'true');
      }
      return;
    }

    const shareBtn = event.target.closest('.drawer-share-btn[data-node-id]');
    if (shareBtn) {
      shareNodeProfile(shareBtn.dataset.nodeId, shareBtn);
      return;
    }

    const conn = event.target.closest('.connection-name[data-node-id]');
    if (conn) {
      showDrawerFromId(conn.getAttribute('data-node-id'));
      return;
    }

    const example = event.target.closest('[data-example-id]');
    if (example) {
      selectExample(example.getAttribute('data-example-id'));
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  bindCspSafeUi();
  initAgeGate();      // Age verification first
  initializeApp();
});

// Also expose a manual refresh if needed
window.CigarNexus = {
  reinitialize: initializeApp,
  getData: () => graphData
};

// Mobile map: collapse the in-flow legend into a chip (max-width 768px only)
(function initMobileLegendChip() {
  function setup() {
    if (!MOBILE_MAP_MQ || !MOBILE_MAP_MQ.matches) return;
    const legend = document.querySelector('.graph-legend--flow');
    if (!legend || legend.querySelector('.legend-chip')) return;
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'legend-chip';
    chip.setAttribute('aria-expanded', 'false');
    chip.innerHTML = '<span class="legend-chip__dots" aria-hidden="true"><i style="background:#26A69A"></i><i style="background:#CEA661"></i><i style="background:#D97736"></i></span>Legend<span class="legend-chip__chev" aria-hidden="true">▸</span>';
    chip.addEventListener('click', () => {
      const open = legend.classList.toggle('legend-open');
      chip.setAttribute('aria-expanded', String(open));
    });
    legend.prepend(chip);
    legend.classList.add('legend-collapsible');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup);
  else setup();
})();
