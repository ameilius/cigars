/**
 * Builds /events/ (index) and /events/<slug>/ detail pages from content/events.js.
 * Called by scripts/generate-node-pages.js (npm run build:site, CI and the VPS deploy),
 * which also renders the OG cards and adds the URLs to sitemap.xml.
 *
 * Facts only: everything shown comes from content/events.js, which is checked against
 * each organizer's own site. Update dates there, then rebuild.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://cigarnexus.app';
const EVENTS_CSS_VERSION = '1';
const EVENTS_JS_VERSION = '1';
const OUT_DIR = path.join(ROOT, 'events');

function loadEventsData() {
  const file = path.join(ROOT, 'content', 'events.js');
  delete require.cache[require.resolve(file)];
  return require(file);
}

function esc(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const KIND_PILL = { 'Festival': 'family', 'Festival week': 'family', 'International': 'corporate', 'Trade only': 'factory', 'Brand event': 'neutral' };
const CARD_CLASS = { 'Festival': '', 'Festival week': '', 'International': 'intl', 'Trade only': 'trade', 'Brand event': 'brand' };

function nodeKind(n) {
  if (!n) return 'other';
  if (n.type === 'factory') return 'factory';
  if (n.group === 'corporate') return 'corporate';
  if (n.group === 'family') return 'family';
  return 'other';
}

function where(ev) { return `${ev.city}, ${ev.st}`; }
function eventUrl(slug) { return `/events/${slug}/`; }
function eventHref(slug, guides) { return guides[slug] ? eventUrl(slug) : `/events/#${slug}`; }
function slugId(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

function validate(data, nodesById) {
  const seen = new Set();
  const regions = new Set(data.REGIONS.map(r => r[0]));
  for (const ev of data.EVENTS) {
    if (!/^[a-z0-9-]+$/.test(ev.slug)) throw new Error(`events: bad slug ${ev.slug}`);
    if (seen.has(ev.slug)) throw new Error(`events: duplicate slug ${ev.slug}`);
    seen.add(ev.slug);
    if (!regions.has(ev.region)) throw new Error(`events: ${ev.slug} has unknown region ${ev.region}`);
    if (!(ev.kind in KIND_PILL)) throw new Error(`events: ${ev.slug} has unknown kind ${ev.kind}`);
    if (!/^https:\/\//.test(ev.url)) throw new Error(`events: ${ev.slug} needs an https official url`);
    for (const [id] of ev.att || []) {
      if (!nodesById.has(id)) throw new Error(`events: ${ev.slug} names unknown node id ${id}`);
    }
  }
  for (const slug of Object.keys(data.GUIDES)) {
    if (!seen.has(slug)) throw new Error(`events: guide ${slug} has no matching event`);
    const j = data.GUIDES[slug].jsonld || {};
    for (const k of ['name', 'startDate', 'endDate', 'location', 'organizer', 'description']) {
      if (!j[k]) throw new Error(`events: guide ${slug} jsonld missing ${k}`);
    }
  }
}

/** nodeId -> [{ slug, name, href, note, dateLabel }] using only the verified attendee lists. */
function festivalsByNode(data) {
  const data_ = data || loadEventsData();
  const map = new Map();
  const sorted = [...data_.EVENTS].sort((a, b) => a.sort.localeCompare(b.sort));
  for (const ev of sorted) {
    for (const [id, note] of ev.att || []) {
      if (!map.has(id)) map.set(id, []);
      const list = map.get(id);
      if (!list.some(x => x.slug === ev.slug)) {
        list.push({ slug: ev.slug, name: ev.name, href: eventHref(ev.slug, data_.GUIDES), note, dateLabel: ev.date_label });
      }
    }
  }
  return map;
}

function buildNodeFestivalsHtml(nodeId, map) {
  const list = map && map.get(nodeId);
  if (!list || !list.length) return '';
  const links = list.map(f =>
    `<a href="${esc(f.href)}" title="${esc(f.note)}">${esc(f.name)}</a>`).join('<span class="node-festivals__sep" aria-hidden="true">·</span>');
  return `<p class="node-festivals"><span class="node-festivals__label">Festivals</span> ${links}</p>`;
}

/** OG card specs for og-cards.js (same renderer and style as node cards). */
function eventOgCards(data) {
  const d = data || loadEventsData();
  const next = upcoming(d.EVENTS)[0];
  const dated = d.EVENTS.filter(e => e.status !== 'tba').length;
  const cards = [{
    id: 'events',
    name: 'Cigar Festivals 2026 to 2027',
    typeLabel: 'Events',
    country: 'Dates verified ' + d.VERIFIED,
    facts: [
      next ? { label: 'Next up', value: `${next.name} · ${shortDate(next)}` } : { label: 'Listed', value: `${d.EVENTS.length} annual festivals` },
      { label: 'Listed', value: `${d.EVENTS.length} annual festivals, ${dated} with dates` },
    ],
  }];
  for (const [slug, g] of Object.entries(d.GUIDES)) {
    const ev = d.EVENTS.find(e => e.slug === slug);
    cards.push({
      id: `event-${slug}`,
      name: g.jsonld.name,
      typeLabel: ev.kind === 'International' ? 'Festival' : ev.kind,
      country: g.ogPlace || '',
      facts: g.ogFacts.map(([label, value]) => ({ label, value })),
    });
  }
  return cards;
}

function shortDate(ev) {
  return ev.date_label.replace(/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat), /, '').replace(/, \d{4}$/, '');
}

function upcoming(events, todayIso) {
  const today = todayIso || new Date().toISOString().slice(0, 10);
  return [...events]
    .filter(e => e.status !== 'tba' && e.end && e.end >= today)
    .sort((a, b) => a.sort.localeCompare(b.sort));
}

function eventSitemapPaths(data) {
  const d = data || loadEventsData();
  return ['/events/', ...Object.keys(d.GUIDES).map(eventUrl)];
}

/* ---------- shared page chrome (taken from the node template so it stays in sync) ---------- */

function chromeFromNodeTemplate(templateHtml, active = 'Events') {
  const style = '<link rel="stylesheet" href="/tokens.css">\n    <link rel="stylesheet" href="/atelier.css">';
  let header = (templateHtml.match(/<header class="site-header">[\s\S]*?<\/header>/) || [''])[0];
  let footer = (templateHtml.match(/<footer class="site-footer">[\s\S]*?<\/footer>/) || [''])[0];
  if (!header || !footer) throw new Error('events: could not extract chrome from node-template.html');
  const hrefs = { Events: '/events/', Guides: '/guides/' };
  if (active !== null && !hrefs[active]) throw new Error('chromeFromNodeTemplate: unknown nav section ' + active);
  header = header.replace(/\.\.\/\.\.\//g, '/');
  // Clear default active state inherited from node-template.html before applying section state
  header = header.replace(/\s+nav-link--active/g, '').replace(/\s+aria-current="page"/g, '');
  if (active !== null) header = header
    .replace('<a href="' + hrefs[active] + '" class="nav-link px-2 sm:px-3 py-1.5 hover:bg-white/10 rounded-2xl text-[#DCEBE8] transition-colors">' + active + '</a>',
      '<a href="' + hrefs[active] + '" class="nav-link nav-link--active px-2 sm:px-3 py-1.5 rounded-2xl text-[#CEA661] font-medium transition-colors" aria-current="page">' + active + '</a>');
  if (active !== null && !header.includes('aria-current="page">' + active + '</a>')) throw new Error('events: ' + active + ' nav link missing in node-template.html');
  return { style, header, footer };
}

function footerFor(chrome, name, mailto) {
  return chrome.footer
    .replace(/\{\{REPORT_MAILTO\}\}/g, esc(mailto))
    .replace(/\{\{NAME\}\}/g, esc(name));
}

/** "Report a correction" goes to the contact form, prefilled with the page path. */
function mailtoFor(name, pageUrl, topic = 'correction') {
  let pagePath = String(pageUrl || '');
  try { pagePath = new URL(pagePath).pathname; } catch (e) { /* already a path */ }
  return `/contact.html?topic=${topic}&page=${encodeURIComponent(pagePath)}`;
}

function head({ title, description, canonical, ogImage, ogAlt, ogType, jsonld, chrome }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <!-- Google tag (gtag.js) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-L18XE906QZ"></script>
    <script src="/gtag-init.js"></script>

    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="index, follow">
    <link rel="canonical" href="${canonical}">

    <title>${esc(title)}</title>
    <meta name="title" content="${esc(title)}">
    <meta name="description" content="${esc(description)}">
    <meta name="theme-color" content="#CEA661">
    <meta name="author" content="Cigar Nexus">
    <meta name="google-adsense-account" content="ca-pub-6907935392505946">

    <meta property="og:type" content="${ogType}">
    <meta property="og:url" content="${canonical}">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:image" content="${esc(ogImage)}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${esc(ogAlt)}">
    <meta property="og:site_name" content="Cigar Nexus">

    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:site" content="@cigarnexus">
    <meta name="twitter:title" content="${esc(title)}">
    <meta name="twitter:description" content="${esc(description)}">
    <meta name="twitter:image" content="${esc(ogImage)}">
    <meta name="twitter:image:alt" content="${esc(ogAlt)}">

    <link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="shortcut icon" href="/favicon.ico" />
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/site.webmanifest" />

    <link rel="preload" href="/fonts/AlloVariableFriendly.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="/tailwind.css">
    <link rel="stylesheet" href="/styles.css?v=11">
    <link rel="stylesheet" href="/events.css?v=${EVENTS_CSS_VERSION}">

    <script type="application/ld+json">
${JSON.stringify(jsonld, null, 2).replace(/</g, '\\u003c')}
    </script>
    ${chrome.style}
</head>
`;
}

function ogFor(ogCards, id) {
  const c = ogCards && ogCards[id];
  if (c) return `${SITE}${c.path}?v=${c.version}`;
  return `${SITE}/social-preview.jpg`;
}

const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
const PEN = '<svg class="drawer-report-link__icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';
const SHARE = '<svg class="drawer-share-btn__icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>';

function chip(id, note, nodesById) {
  const n = nodesById.get(id);
  const k = nodeKind(n);
  const t = note ? ` title="${esc(note)}"` : '';
  return `<a href="/node/${id}/" class="related-chip related-chip--${k} inline-flex items-center px-3 py-1.5 text-sm rounded-2xl bg-white border border-[#CFE0DC] text-[#1A3330] hover:border-[#CEA661] hover:text-[#14817A] transition-colors"${t}><span class="related-chip__dot" aria-hidden="true"></span>${esc(n.name)}</a>`;
}

function pill(ev) { return `<span class="meta-pill meta-pill--${KIND_PILL[ev.kind]}">${esc(ev.kind)}</span>`; }

/* ---------- index ---------- */

function card(ev, data, nodesById) {
  const cc = CARD_CLASS[ev.kind];
  const tba = ev.day === 'TBA';
  const att = (ev.att || []).map(([id, note]) => chip(id, note, nodesById)).join('');
  const attHtml = ev.att && ev.att.length
    ? `<p class="ev-att-note">${esc(ev.att_note)}</p><div class="ev-att">${att}</div>`
    : `<p class="ev-att--none">${esc(ev.att_note)}</p>`;
  const guide = data.GUIDES[ev.slug];
  const pageUrl = `${SITE}/events/#${ev.slug}`;
  return `<li data-region="${ev.region}"${!tba && ev.status !== 'tba' && ev.end ? ' data-end="' + esc(ev.end) + '" data-start="' + esc(ev.sort) + '"' : ''}><details class="ev-card${cc ? ' ev-card--' + cc : ''}" id="${ev.slug}">
  <summary>
    <span class="ev-date" aria-hidden="true"><span class="ev-date__m">${esc(ev.mon)}</span><span class="ev-date__d${tba ? ' ev-date__d--tba' : ''}">${esc(ev.day)}</span></span>
    <span class="ev-card__main">
      <h3 class="ev-card__title">${esc(ev.name)}</h3>
      <span class="ev-card__meta"><span class="ev-when">${esc(ev.date_label)}</span> · ${esc(where(ev))}</span>
      <span class="ev-card__chips">${pill(ev)}<span class="ev-verified">Verified ${esc(data.VERIFIED)}</span>${guide ? '<span class="ev-card__guide">Full guide</span>' : ''}</span>
    </span>
    <span class="ev-chev" aria-hidden="true">${CHEV}</span>
  </summary>
  <div class="ev-panel">
    <div class="ev-panel__grid">
      <div>
        <p class="ev-blurb">${esc(ev.blurb)}</p>
        <dl class="ev-facts">
          <dt>Where</dt><dd>${esc(ev.venue)}, ${esc(where(ev))}</dd>
          <dt>Organizer</dt><dd>${esc(ev.org)}</dd>
          <dt>Recurs</dt><dd>${esc(ev.recur)}</dd>
        </dl>
      </div>
      <div>
        <h4 class="ev-h">On the map</h4>
        ${attHtml}
      </div>
    </div>
    <div class="ev-actions">
      <div class="ev-actions__buttons">
        ${guide ? `<a class="ev-guide" href="${eventUrl(ev.slug)}" aria-label="Full guide: dates, schedule and brands" title="Full guide: dates, schedule and brands">Read full guide</a>` : ''}
        <a class="ev-cta" href="${esc(ev.url)}" target="_blank" rel="noopener noreferrer">Official site · ${esc(ev.url_label)}</a>
      </div>
      <a class="drawer-report-link" href="${esc(mailtoFor(ev.name, pageUrl))}" aria-label="Report a correction for ${esc(ev.name)}">${PEN}<span class="drawer-report-link__label">Report a correction</span></a>
    </div>
  </div>
</details></li>`;
}

function buildIndex(data, nodesById, ogCards, chrome) {
  const sorted = [...data.EVENTS].sort((a, b) => a.sort.localeCompare(b.sort));
  const order = [];
  const groups = {};
  for (const ev of sorted) {
    if (!groups[ev.month]) { groups[ev.month] = []; order.push(ev.month); }
    groups[ev.month].push(ev);
  }
  const counts = {};
  for (const ev of data.EVENTS) counts[ev.region] = (counts[ev.region] || 0) + 1;
  const total = data.EVENTS.length;
  const tabs = [`<button type="button" class="ev-tab is-active" data-region="all" aria-pressed="true">All <span>${total}</span></button>`]
    .concat(data.REGIONS.filter(([k]) => counts[k]).map(([k, lab]) =>
      `<button type="button" class="ev-tab" data-region="${k}" aria-pressed="false">${esc(lab)} <span>${counts[k]}</span></button>`)).join('\n');

  const sections = order.map(m => {
    const id = 'm-' + slugId(m);
    return `<section class="ev-month" aria-labelledby="${id}"><h2 class="node-section-heading" id="${id}">${esc(m)}</h2><ul class="ev-list">
${groups[m].map(ev => card(ev, data, nodesById)).join('\n')}
</ul></section>`;
  }).join('\n');

  // Next-up bands: every upcoming dated event; events.js shows the first one not yet over.
  const ups = upcoming(data.EVENTS);
  const bands = ups.map((ev, i) => {
    const guide = data.GUIDES[ev.slug];
    return `<aside class="ev-next" data-start="${ev.sort}" data-end="${ev.end}" aria-label="Next event"${i ? ' hidden' : ''}>
  <div><p class="ev-next__k">Next up<span data-countdown></span></p><p class="ev-next__t">${esc(ev.name)}</p><p class="ev-next__s"><span class="ev-next__when">${esc(ev.date_label)}</span> · ${esc(where(ev))}</p></div>
  <div class="ev-next__acts">${guide ? `<a class="ev-guide" href="${eventUrl(ev.slug)}">Full guide</a>` : `<a class="ev-guide" href="#${ev.slug}">Details</a>`}<a class="ev-cta" href="${esc(ev.url)}" target="_blank" rel="noopener noreferrer">Official site</a></div>
</aside>`;
  }).join('\n');

  const canonical = `${SITE}/events/`;
  const title = 'Cigar Festivals 2026-2027: Dates and Brands Attending | Cigar Nexus';
  const description = `${total} annual cigar festivals with verified 2026 and 2027 dates, official links and the brands each event names: Big Smoke, ProCigar, Puro Sabor and more.`;
  const ogImage = ogFor(ogCards, 'events');
  const ogAlt = 'Cigar Festivals 2026 to 2027: annual cigar festival calendar on Cigar Nexus';

  const itemList = {
    '@type': 'ItemList',
    name: 'Annual cigar festivals and events',
    itemListOrder: 'https://schema.org/ItemListOrderAscending',
    numberOfItems: sorted.length,
    itemListElement: sorted.map((ev, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: ev.name,
      url: data.GUIDES[ev.slug] ? `${SITE}${eventUrl(ev.slug)}` : `${SITE}/events/#${ev.slug}`,
    })),
  };
  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#page`,
        url: canonical,
        name: 'Cigar festivals and events',
        description,
        dateModified: data.VERIFIED_ISO,
        isPartOf: { '@type': 'WebSite', '@id': `${SITE}/#website`, name: 'Cigar Nexus', url: `${SITE}/` },
        image: ogImage,
        mainEntity: itemList,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Map', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Events', item: canonical },
        ],
      },
    ],
  };

  const lede = `${total} annual festivals and big cigar events. Dates and official links are checked against each organizer's own site. Brands and cigarmakers appear only when the event names them, and each one opens its profile on the map.`;
  const key = `<p class="ev-key"><span><i style="background:#13817b"></i>Festival</span><span><i style="background:#CEA661"></i>International</span><span><i style="background:#b45309"></i>Trade only</span><span><i style="background:#6b5b4f"></i>Brand event</span><span>Last verified ${esc(data.VERIFIED)} against each organizer's site</span></p>`;
  const foot = `<p class="ev-foot"><b>How we list events.</b> Only recurring festivals with an official site. One-off shop nights are out of scope. Dates move, so confirm on the organizer's site before you book. Know one we missed? <a href="/contact.html?topic=festival">Tell us</a>.</p>`;

  return head({ title, description, canonical, ogImage, ogAlt, ogType: 'website', jsonld, chrome })
    + `<body class="text-[#1A3330]" data-node-id="events" data-node-type="events">
  <a href="#main" class="skip-link">Skip to content</a>
  ${chrome.header}

  <main id="main" tabindex="-1" class="ev-page max-w-screen-xl mx-auto px-6 py-10 sm:py-12">
    <header class="directory-page__hero mb-8">
      <p class="profile-directory__kicker">Cigar Nexus</p>
      <h1 class="directory-page__title">Cigar festivals and events</h1>
      <p class="directory-page__lede">${esc(lede)}</p>
      <p class="directory-page__actions"><a href="/">Explore the map</a> · <a href="/directory.html">Industry directory</a> · <a href="${esc(mailtoFor('Events calendar', canonical, 'festival'))}">Report a correction</a></p>
    </header>
${bands}
    <div class="ev-toolbar"><div class="ev-toolbar__row"><div class="ev-tabs" role="group" aria-label="Filter by region">
${tabs}
</div><button type="button" class="ev-link-btn" id="ev-toggle-all" aria-expanded="false" data-label-open="Expand all" data-label-close="Collapse all">Expand all</button></div>${key}</div>
${sections}
${foot}
  </main>

  ${footerFor(chrome, 'Cigar Nexus events', mailtoFor('Events calendar', canonical, 'festival'))}

  <script src="/events.js?v=${EVENTS_JS_VERSION}"></script>
  <script src="/jump-bar.js" defer><\/script>\n  <script src="/icons-atelier.js" defer><\/script>\n</body>
</html>
`;
}

/* ---------- detail pages ---------- */

function placeLd(p) {
  const address = { '@type': 'PostalAddress' };
  for (const k of ['streetAddress', 'addressLocality', 'addressRegion', 'postalCode', 'addressCountry']) if (p[k]) address[k] = p[k];
  return { '@type': 'Place', name: p.name, address };
}

function eventJsonLd(ev, g, canonical, ogImage) {
  const j = g.jsonld;
  const out = {
    '@type': 'Event',
    '@id': `${canonical}#event`,
    name: j.name,
    description: j.description,
    startDate: j.startDate,
    endDate: j.endDate,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: j.location.length === 1 ? placeLd(j.location[0]) : j.location.map(placeLd),
    organizer: { '@type': 'Organization', name: j.organizer.name, url: j.organizer.url },
    url: ev.url,
    image: [ogImage],
  };
  if (j.isAccessibleForFree) out.isAccessibleForFree = true;
  if (j.offers && j.offers.length) {
    const offers = j.offers.map(o => ({ '@type': 'Offer', name: o.name, price: o.price, priceCurrency: o.priceCurrency, url: o.url }));
    out.offers = offers.length === 1 ? offers[0] : offers;
  }
  return out;
}

function buildDetail(ev, g, data, nodesById, ogCards, chrome) {
  const canonical = `${SITE}${eventUrl(ev.slug)}`;
  const ogImage = ogFor(ogCards, `event-${ev.slug}`);
  const ogAlt = `${g.jsonld.name}: ${g.ogFacts.map(f => f[1]).join(', ')}`;
  const mailto = mailtoFor(ev.name, canonical);
  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      eventJsonLd(ev, g, canonical, ogImage),
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Map', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Events', item: `${SITE}/events/` },
          { '@type': 'ListItem', position: 3, name: ev.name, item: canonical },
        ],
      },
    ],
  };
  const host = ev.url_label;
  const kind = CARD_CLASS[ev.kind] === 'intl' ? 'corporate' : 'family';
  const pills = [pill(ev), ...(g.pills || []).map(p => `<span class="meta-pill meta-pill--neutral">${esc(p)}</span>`)].join('');
  const src = (u) => `<p class="ev-src">Source: <a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u.replace(/^https?:\/\/(www\.)?/, ''))}</a></p>`;

  const sections = [];
  if (g.schedule) {
    sections.push(`<section class="mt-8" aria-labelledby="schedule"><h2 id="schedule" class="node-section-heading">${esc(g.schedule.heading)}</h2>
        <ul class="ev-sched">
${g.schedule.items.map(([d, t]) => `          <li><b>${esc(d)}</b><span>${esc(t)}</span></li>`).join('\n')}
        </ul>
        ${src(g.schedule.source)}
      </section>`);
  }
  if (g.prices) {
    sections.push(`<section class="mt-8" aria-labelledby="prices"><h2 id="prices" class="node-section-heading">${esc(g.prices.heading)}</h2>
        <table class="ev-table2"><thead><tr><th scope="col">Ticket</th><th scope="col">Price</th></tr></thead><tbody>
${g.prices.rows.map(([a, b]) => `          <tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('\n')}
        </tbody></table>
        ${g.prices.note ? `<p class="ev-note">${esc(g.prices.note)}</p>` : ''}
      </section>`);
  }
  if (g.addresses) {
    sections.push(`<section class="mt-8" aria-labelledby="venues"><h2 id="venues" class="node-section-heading">Venues</h2>
        <ul class="ev-addr">
${g.addresses.map(([a, b]) => `          <li><b>${esc(a)}</b>, ${esc(b)}</li>`).join('\n')}
        </ul>
      </section>`);
  }
  if (ev.att && ev.att.length) {
    const cards = ev.att.map(([id, note]) => {
      const n = nodesById.get(id);
      return `<li class="connection-item connection-card connection-card--${nodeKind(n)}"><span class="connection-card__top"><span class="connection-role"><span class="connection-type" data-rel="${esc(note)}" title="${esc(note)}">${esc(note)}</span></span></span><a class="connection-card__link" href="/node/${id}/"><span class="connection-card__dot" aria-hidden="true"></span>${esc(n.name)}</a></li>`;
    }).join('\n');
    sections.push(`<section class="mt-8" aria-labelledby="named"><h2 id="named" class="node-section-heading">${esc(g.namedHeading || 'Brands and makers named by the event')}</h2>
        <p class="ev-note" style="margin:-.25rem 0 .75rem">${esc(g.namedNote || ev.att_note)}</p>
        <ul class="connection-grid" role="list">
${cards}
        </ul>
      </section>`);
  }
  if (g.history) {
    sections.push(`<section class="mt-8" aria-labelledby="history"><h2 id="history" class="node-section-heading">History</h2>
        <div class="node-body prose max-w-none text-[#3D5A55]"><p>${esc(g.history)}</p></div>
      </section>`);
  }
  if (g.editions) {
    sections.push(`<section class="mt-8" aria-labelledby="editions"><h2 id="editions" class="node-section-heading">Editions</h2>
        <table class="ev-table2"><thead><tr><th scope="col">Year</th><th scope="col">Dates</th><th scope="col">Note</th></tr></thead><tbody>
${g.editions.map(([y, d, n]) => `          <tr><td>${esc(y)}</td><td>${esc(d)}</td><td>${esc(n)}</td></tr>`).join('\n')}
        </tbody></table>
      </section>`);
  }

  return head({ title: g.title, description: g.metaDescription, canonical, ogImage, ogAlt, ogType: 'article', jsonld, chrome })
    + `<body class="text-[#1A3330]" data-node-id="event-${ev.slug}" data-node-type="event">
  <a href="#main" class="skip-link">Skip to content</a>
  ${chrome.header}

  <main id="main" tabindex="-1" class="node-page">
    <nav aria-label="Breadcrumb" class="text-sm text-[#3D5A55] mb-6">
      <ol class="flex flex-wrap items-center gap-1.5">
        <li><a href="/" class="hover:text-[#14817A] transition-colors">Map</a></li>
        <li aria-hidden="true" class="text-[#CEA661] text-xs select-none">›</li>
        <li><a href="/events/" class="hover:text-[#14817A] transition-colors">Events</a></li>
        <li aria-hidden="true" class="text-[#CEA661] text-xs select-none">›</li>
        <li class="text-[#1A3330] font-medium" aria-current="page">${esc(ev.name)}</li>
      </ol>
    </nav>

    <article>
      <header class="node-header">
        <div class="node-hero node-hero--${kind}">
          <div class="node-hero__logo"><div class="ev-hero-date" aria-hidden="true"><span class="ev-date__m">${esc(g.hero.mon)}</span><span class="ev-date__d">${esc(g.hero.day)}</span><small>${esc(g.hero.year)}</small></div></div>
          <div class="node-hero__identity">
            <h1 class="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1A3330]">${esc(ev.name)} ${esc(g.hero.year)}</h1>
            <p class="node-summary"><span class="node-summary__part"><span class="node-summary__label">When</span> ${g.when}</span><span class="node-summary__sep" aria-hidden="true">·</span><span class="node-summary__part"><span class="node-summary__label">Where</span> ${esc(g.where)}</span></p>
            <div class="node-meta-pills flex flex-wrap gap-1.5 mt-3">${pills}</div>
            <p class="node-website-link mt-2.5 mb-0"><a href="${esc(ev.url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-sm font-medium text-[#14817A] hover:text-[#CEA661] transition-colors"><span aria-hidden="true" class="text-[#CEA661]">↗</span><span>Official site</span><span class="text-[#3D5A55] font-normal hidden sm:inline">· ${esc(host)}</span></a></p>
            <div class="node-profile-actions">
              <button type="button" class="drawer-share-btn" data-share-url="${canonical}" data-share-name="${esc(ev.name)}" data-share-title="${esc(g.title)}" aria-label="Share ${esc(ev.name)}">${SHARE}<span class="drawer-share-btn__label">Share</span></button>
              <a href="${esc(mailto)}" class="drawer-report-link" aria-label="Report a correction for ${esc(ev.name)}">${PEN}<span class="drawer-report-link__label">Report a correction</span></a>
            </div>
          </div>
        </div>
      </header>

      <div class="node-body prose max-w-none text-[#3D5A55]">
${g.body.map(p => `        <p>${esc(p)}</p>`).join('\n')}
      </div>

      ${sections.join('\n\n      ')}

      <div class="node-cta-row">
        <a href="/events/" class="node-cta-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#ECF4F2] bg-[#14817A] rounded-2xl hover:bg-[#0D5A55] transition-colors shadow-sm">← All cigar festivals</a>
        <a href="${esc(ev.url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#14817A] border border-[#CFE0DC] rounded-2xl bg-white hover:border-[#CEA661] hover:bg-[#F8FBFA] transition-colors">Official site ↗</a>
        <a href="/" class="inline-flex items-center gap-2 px-3 py-2.5 text-sm text-[#3D5A55] hover:text-[#14817A] transition-colors">Explore the map →</a>
        <span class="ev-verified">Verified ${esc(data.VERIFIED)}</span>
      </div>
    </article>
  </main>

  ${footerFor(chrome, ev.name, mailto)}

  <script src="/node-page.js"></script>
  <script src="/jump-bar.js" defer><\/script>\n  <script src="/icons-atelier.js" defer><\/script>\n</body>
</html>
`;
}

/**
 * Writes events/index.html and events/<slug>/index.html.
 * opts: { nodes, ogCards, nodeTemplate }
 * returns { paths } (site-relative URLs for the sitemap)
 */
function generateEventPages({ nodes, ogCards, nodeTemplate }) {
  const data = loadEventsData();
  const nodesById = new Map(nodes.map(n => [n.id, n]));
  validate(data, nodesById);
  const chrome = chromeFromNodeTemplate(nodeTemplate);

  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'index.html'), buildIndex(data, nodesById, ogCards, chrome), 'utf8');
  for (const [slug, g] of Object.entries(data.GUIDES)) {
    const ev = data.EVENTS.find(e => e.slug === slug);
    const dir = path.join(OUT_DIR, slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), buildDetail(ev, g, data, nodesById, ogCards, chrome), 'utf8');
  }
  const paths = eventSitemapPaths(data);
  console.log(`Generated events pages: ${paths.length} (index + ${paths.length - 1} guides).`);
  return { paths };
}

module.exports = {
  chromeFromNodeTemplate,
  footerFor,
  mailtoFor,
  loadEventsData,
  festivalsByNode,
  buildNodeFestivalsHtml,
  eventOgCards,
  eventSitemapPaths,
  generateEventPages,
};
