/**
 * Builds /guides/ (hub) and /guides/<slug>/ (long-form guides) from content/guides.js.
 * Called by scripts/generate-node-pages.js right after generateEventPages. It also supplies
 * the OG card specs, the sitemap paths and the node-to-guide backlinks ("Featured in guides").
 *
 * Tables are computed from data.js at build time, so they cannot drift from the map.
 * Static output only: nothing runs on the server after the build.
 */
const fs = require('fs');
const path = require('path');
const eventPages = require('./generate-event-pages');
const guideTables = require('./guide-tables');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://cigarnexus.app';
const OUT_DIR = path.join(ROOT, 'guides');
const GUIDES_CSS_VERSION = '2';
const COUNTRY = { nicaragua: 'Nicaragua', usa: 'United States', dominican: 'Dominican Republic', switzerland: 'Switzerland', denmark: 'Denmark', honduras: 'Honduras', belgium: 'Belgium', 'costa rica': 'Costa Rica', mexico: 'Mexico' };

function loadGuides() {
  const file = path.join(ROOT, 'content', 'guides.js');
  delete require.cache[require.resolve(file)];
  return require(file);
}

function esc(str) {
  return String(str == null ? '' : str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const guideUrl = (slug) => '/guides/' + slug + '/';
const idOf = (v) => (v && typeof v === 'object' ? v.id : v);

/* ---------- ownership model (from data.js links) ---------- */

// child id -> Map(parent id -> label). Historical ownership (a year range ending in the past) is skipped.
function ownershipParents(nodes, links) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const parents = new Map();
  const add = (child, parent, label) => {
    if (!byId.has(child) || !byId.has(parent) || child === parent) return;
    if (!parents.has(child)) parents.set(child, new Map());
    parents.get(child).set(parent, label);
  };
  for (const l of links) {
    const s = idOf(l.source), t = idOf(l.target), rel = String(l.type || '').trim();
    if (/\d{4}\s*[\u2013\u2014-]\s*\d{4}/.test(rel)) continue;
    if (/^owned by/i.test(rel)) add(s, t, rel);
    else if (/^owns\b/i.test(rel) && !/distribut/i.test(rel)) add(t, s, rel);
    else if (/^brand of/i.test(rel)) add(s, t, rel);
  }
  return parents;
}

function ownershipModel(nodes, links) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const parents = ownershipParents(nodes, links);
  const children = new Map();
  for (const [c, ps] of parents) for (const [p, label] of ps) {
    if (!children.has(p)) children.set(p, new Map());
    children.get(p).set(c, label);
  }
  const descendants = (id, seen = new Set()) => {
    for (const c of (children.get(id) || new Map()).keys()) if (!seen.has(c)) { seen.add(c); descendants(c, seen); }
    return seen;
  };
  // Maximal chains child -> parent -> ... of at least 3 nodes, never repeating a node.
  const chains = [];
  const walk = (pathIds) => {
    const last = pathIds[pathIds.length - 1];
    const ps = [...(parents.get(last) || new Map()).keys()].filter((p) => !pathIds.includes(p));
    if (!ps.length) { if (pathIds.length >= 3) chains.push(pathIds); return; }
    ps.forEach((p) => walk(pathIds.concat(p)));
  };
  for (const id of parents.keys()) walk([id]);
  // Drop a chain that is just a shorter route through the same endpoints as a longer one.
  const uniq = chains.filter((c, i) => !chains.some((o, j) => j !== i && o.length > c.length && o[0] === c[0] && o[o.length - 1] === c[c.length - 1]));
  return { byId, parents, children, descendants, chains: uniq };
}

function nodeLink(byId, id) {
  const n = byId.get(id);
  return '<a href="/node/' + esc(id) + '/">' + esc(n.name) + '</a>';
}

function yearNote(label) {
  const m = String(label).match(/acquired (\d{4})/i);
  return m ? ' (acquired ' + m[1] + ')' : '';
}

const TABLES = {
  parents(model) {
    const rows = [...model.children.keys()]
      .map((p) => ({ id: p, kids: [...model.children.get(p).entries()], total: model.descendants(p).size }))
      .filter((r) => model.byId.get(r.id).type !== 'brand' || r.kids.length >= 2)
      .sort((a, b) => b.total - a.total || model.byId.get(a.id).name.localeCompare(model.byId.get(b.id).name));
    const head = '<tr><th scope="col">Parent</th><th scope="col">Country</th><th scope="col">Owns directly</th><th scope="col" class="guide-table__num">All below it</th></tr>';
    const body = rows.map((r) => {
      const n = model.byId.get(r.id);
      const kids = r.kids.sort((a, b) => model.byId.get(a[0]).name.localeCompare(model.byId.get(b[0]).name))
        .map(([c, label]) => nodeLink(model.byId, c) + yearNote(label)).join(', ');
      return '<tr><th scope="row">' + nodeLink(model.byId, r.id) + '</th><td data-label="Country">' + esc(COUNTRY[n.country] || n.country || '') + '</td><td data-label="Owns directly">' + kids + '</td><td data-label="All below it" class="guide-table__num">' + r.total + '</td></tr>';
    }).join('\n');
    return { html: '<div class="guide-table-wrap"><table class="guide-table"><caption class="sr-only">Parent companies and what they own, from the Cigar Nexus graph</caption><thead>' + head + '</thead><tbody>\n' + body + '\n</tbody></table></div>', ids: new Set(rows.flatMap((r) => [r.id, ...r.kids.map((k) => k[0])])) };
  },
  chains(model) {
    const rows = model.chains
      .map((c) => ({ c, top: c[c.length - 1] }))
      .sort((a, b) => model.byId.get(a.top).name.localeCompare(model.byId.get(b.top).name) || model.byId.get(a.c[0]).name.localeCompare(model.byId.get(b.c[0]).name));
    const head = '<tr><th scope="col">Brand or company</th><th scope="col">Owned by</th><th scope="col">Top owner</th><th scope="col" class="guide-table__num">Steps</th></tr>';
    const body = rows.map(({ c }) => '<tr><th scope="row">' + nodeLink(model.byId, c[0]) + '</th><td data-label="Owned by">' + c.slice(1, -1).map((id) => nodeLink(model.byId, id)).join(' then ') + '</td><td data-label="Top owner">' + nodeLink(model.byId, c[c.length - 1]) + '</td><td data-label="Steps" class="guide-table__num">' + (c.length - 1) + '</td></tr>').join('\n');
    return { html: '<div class="guide-table-wrap"><table class="guide-table"><caption class="sr-only">Ownership chains with two or more steps, from the Cigar Nexus graph</caption><thead>' + head + '</thead><tbody>\n' + body + '\n</tbody></table></div>', ids: new Set(rows.flatMap((r) => r.c)) };
  },
  sellers(model, nodes, links) {
    const soldBy = new Map();
    for (const l of links) {
      if (/^sold by/i.test(String(l.type || '').trim())) {
        const b = idOf(l.source), s = idOf(l.target);
        if (!soldBy.has(b)) soldBy.set(b, []);
        soldBy.get(b).push(s);
      }
    }
    const rows = [];
    for (const [b, sellers] of soldBy) {
      const owners = [...(model.parents.get(b) || new Map()).keys()];
      if (!owners.length || !model.byId.has(b)) continue;
      const topOwner = owners.find((o) => !model.parents.has(o)) || owners[0];
      rows.push({ b, owner: topOwner, sellers });
    }
    rows.sort((a, b) => model.byId.get(a.b).name.localeCompare(model.byId.get(b.b).name));
    const head = '<tr><th scope="col">Brand</th><th scope="col">Owner</th><th scope="col">Sold by</th></tr>';
    const body = rows.map((r) => '<tr><th scope="row">' + nodeLink(model.byId, r.b) + '</th><td data-label="Owner">' + nodeLink(model.byId, r.owner) + '</td><td data-label="Sold by">' + [...new Set(r.sellers)].map((s) => nodeLink(model.byId, s)).join(', ') + '</td></tr>').join('\n');
    return { html: '<div class="guide-table-wrap"><table class="guide-table"><caption class="sr-only">Brands whose owner and seller differ, from the Cigar Nexus graph</caption><thead>' + head + '</thead><tbody>\n' + body + '\n</tbody></table></div>', ids: new Set(rows.flatMap((r) => [r.b, r.owner, ...r.sellers])) };
  },
};

Object.assign(TABLES, guideTables.makeHelpers({ esc, nodeLink, getNotes: () => loadGuides().FACTORY_NAME_NOTES || {} }));

/** Run a table spec such as "parents" or "factories:nicaragua" (name, then an optional argument). */
function runTable(spec, model, nodes, links) {
  const i = spec.indexOf(':');
  const name = i < 0 ? spec : spec.slice(0, i);
  const arg = i < 0 ? '' : spec.slice(i + 1);
  if (!TABLES[name]) throw new Error('guides: unknown table "' + name + '"');
  return TABLES[name](model, nodes, links, arg);
}
const tableSpecs = (s) => [].concat(s.table || []);

/* ---------- prose helpers ---------- */

const LINK_RE = /\[\[([^|\]]+)\|([^\]]+)\]\]/g;

function renderPara(text, byId, used) {
  let out = '', last = 0, m;
  LINK_RE.lastIndex = 0;
  while ((m = LINK_RE.exec(text))) {
    out += esc(text.slice(last, m.index));
    const target = m[1];
    if (target.startsWith('/')) {
      out += '<a href="' + esc(target) + '">' + esc(m[2]) + '</a>';
    } else {
      if (!byId.has(target)) throw new Error('guides: unknown node id "' + target + '" in prose');
      used.add(target);
      out += '<a href="/node/' + esc(target) + '/">' + esc(m[2]) + '</a>';
    }
    last = m.index + m[0].length;
  }
  return out + esc(text.slice(last));
}

const plainText = (s) => String(s).replace(LINK_RE, '$2');
const countWords = (s) => plainText(s).replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;

/** Resolve every node id a guide links to (prose + generated tables). */
function guideNodeIds(guide, nodes, links) {
  const model = ownershipModel(nodes, links);
  const ids = new Set();
  const grab = (t) => { String(t).replace(LINK_RE, (m, id) => { if (!id.startsWith('/')) ids.add(id); return m; }); };
  (guide.intro || []).forEach(grab);
  for (const s of guide.sections) {
    (s.paras || []).forEach(grab);
    for (const spec of tableSpecs(s)) runTable(spec, model, nodes, links).ids.forEach((id) => ids.add(id));
  }
  return ids;
}

/* ---------- OG cards, sitemap and backlinks ---------- */

function graphStats(nodes, links) {
  const model = ownershipModel(nodes, links);
  const owned = new Set(model.parents.keys());
  const parents = new Set(model.children.keys());
  return Object.assign({ nodes: nodes.length, owners: parents.size, owned: owned.size, factories: nodes.filter((n) => n.type === 'factory').length, people: nodes.filter((n) => n.type === 'person').length }, guideTables.extraStats(nodes, links));
}

function guideOgCards(nodes, links) {
  const { GUIDES, HUB } = loadGuides();
  const st = graphStats(nodes, links);
  const cards = [{
    id: 'guides', variant: 'guide', name: HUB.ogName, typeLabel: 'Guides',
    chips: [{ value: String(st.nodes), label: 'Profiles mapped' }, { value: String(st.factories), label: 'Factories' }, { value: String(st.people), label: 'People' }],
  }];
  for (const g of Object.values(GUIDES)) {
    const keys = g.ogChipKeys || ['owners', 'owned', 'nodes'];
    keys.forEach((k) => { if (st[k] == null) throw new Error('guides: unknown OG stat "' + k + '" in ' + g.slug); });
    cards.push({
      id: 'guide-' + g.slug, variant: 'guide', name: g.title, typeLabel: 'Guide',
      chips: g.ogChipLabels.map((label, i) => ({ value: String(st[keys[i]]), label })),
    });
  }
  return cards;
}

function guideSitemapPaths() {
  const { GUIDES } = loadGuides();
  return ['/guides/', ...Object.keys(GUIDES).map(guideUrl)];
}

/** Map nodeId -> [{ slug, title, href }] for every node a guide links to. */
function guidesByNode(nodes, links) {
  const { GUIDES } = loadGuides();
  const map = new Map();
  for (const g of Object.values(GUIDES)) {
    for (const id of guideNodeIds(g, nodes, links)) {
      if (!map.has(id)) map.set(id, []);
      map.get(id).push({ slug: g.slug, title: g.title, href: guideUrl(g.slug) });
    }
  }
  return map;
}

function buildNodeGuidesHtml(nodeId, map) {
  const list = map && map.get(nodeId);
  if (!list || !list.length) return '';
  const items = list.map((g) => '<li><a href="' + esc(g.href) + '">' + esc(g.title) + '</a></li>').join('');
  return '<section class="mt-8 node-guides" aria-labelledby="node-guides-heading"><h2 id="node-guides-heading" class="node-section-heading">Featured in guides</h2><ul class="node-guides__list">' + items + '</ul><p class="node-guides__all"><a href="/guides/">All Cigar Nexus guides →</a></p></section>';
}

/* ---------- pages ---------- */

function ogFor(ogCards, id) {
  const c = ogCards && ogCards[id];
  return c ? SITE + c.path + '?v=' + c.version : SITE + '/social-preview.jpg';
}

function headHtml({ title, description, canonical, ogImage, ogAlt, ogType, jsonld, chrome, published, modified }) {
  const articleMeta = ogType === 'article'
    ? '\n    <meta property="article:published_time" content="' + published + '">\n    <meta property="article:modified_time" content="' + modified + '">\n    <meta property="article:author" content="Cigar Nexus Editorial">'
    : '';
  return '<!DOCTYPE html>\n<html lang="en">\n<head>\n' +
    '    <!-- Google tag (gtag.js) -->\n    <script async src="https://www.googletagmanager.com/gtag/js?id=G-L18XE906QZ"><\/script>\n    <script src="/gtag-init.js"><\/script>\n\n' +
    '    <meta charset="UTF-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1.0">\n    <meta name="robots" content="index, follow, max-image-preview:large">\n' +
    '    <link rel="canonical" href="' + canonical + '">\n\n' +
    '    <title>' + esc(title) + '</title>\n    <meta name="title" content="' + esc(title) + '">\n    <meta name="description" content="' + esc(description) + '">\n' +
    '    <meta name="theme-color" content="#CEA661">\n    <meta name="author" content="Cigar Nexus Editorial">\n    <meta name="google-adsense-account" content="ca-pub-6907935392505946">\n\n' +
    '    <meta property="og:type" content="' + ogType + '">\n    <meta property="og:url" content="' + canonical + '">\n    <meta property="og:title" content="' + esc(title) + '">\n    <meta property="og:description" content="' + esc(description) + '">\n' +
    '    <meta property="og:image" content="' + esc(ogImage) + '">\n    <meta property="og:image:width" content="1200">\n    <meta property="og:image:height" content="630">\n    <meta property="og:image:alt" content="' + esc(ogAlt) + '">\n    <meta property="og:site_name" content="Cigar Nexus">' + articleMeta + '\n\n' +
    '    <meta name="twitter:card" content="summary_large_image">\n    <meta name="twitter:site" content="@cigarnexus">\n    <meta name="twitter:title" content="' + esc(title) + '">\n    <meta name="twitter:description" content="' + esc(description) + '">\n    <meta name="twitter:image" content="' + esc(ogImage) + '">\n    <meta name="twitter:image:alt" content="' + esc(ogAlt) + '">\n\n' +
    '    <link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <link rel="shortcut icon" href="/favicon.ico" />\n    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />\n    <link rel="manifest" href="/site.webmanifest" />\n\n' +
    '    <link rel="preload" href="/fonts/AlloVariableFriendly.woff2" as="font" type="font/woff2" crossorigin>\n    <link rel="preconnect" href="https://fonts.googleapis.com">\n    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
    '    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">\n' +
    '    <link rel="stylesheet" href="/tailwind.css">\n    <link rel="stylesheet" href="/styles.css?v=11">\n    <link rel="stylesheet" href="/guides.css?v=' + GUIDES_CSS_VERSION + '">\n\n' +
    '    <script type="application/ld+json">\n' + JSON.stringify(jsonld, null, 2).replace(/</g, '\\u003c') + '\n    <\/script>\n    ' + chrome.style + '\n</head>\n';
}

function breadcrumb(items) {
  const lis = items.map((it, i) => {
    const last = i === items.length - 1;
    const sep = i ? '\n        <li aria-hidden="true" class="text-[#CEA661] text-xs select-none">›</li>' : '';
    return sep + '\n        <li' + (last ? ' class="text-[#1A3330] font-medium" aria-current="page">' + esc(it.name) : '><a href="' + it.href + '" class="hover:text-[#14817A] transition-colors">' + esc(it.name) + '</a>') + '</li>';
  }).join('');
  return '<nav aria-label="Breadcrumb" class="text-sm text-[#3D5A55] mb-6">\n      <ol class="flex flex-wrap items-center gap-1.5">' + lis + '\n      </ol>\n    </nav>';
}

function schemaType(n) {
  if (n.type === 'person') return 'Person';
  if (n.type === 'brand') return 'Brand';
  return 'Organization';
}

function relatedHtml(g, all) {
  const slugs = g.related || [];
  if (!slugs.length) return '';
  const items = slugs.map((slug) => {
    const r = all[slug];
    if (!r) throw new Error('guides: ' + g.slug + ' relates to unknown guide ' + slug);
    return '<li class="guide-related__item"><a class="guide-related__title" href="' + guideUrl(slug) + '">' + esc(r.title) + '</a><span class="guide-related__summary">' + esc(r.summary) + '</span></li>';
  }).join('');
  return '      <aside class="guide-related" aria-labelledby="related-guides">\n        <h2 id="related-guides" class="node-section-heading">Related guides</h2>\n        <ul class="guide-related__list">' + items + '</ul>\n      </aside>\n\n';
}

function buildGuide(g, ctx) {
  const { nodes, links, byId, model, ogCards, chrome, AUTHOR } = ctx;
  const canonical = SITE + guideUrl(g.slug);
  const ogImage = ogFor(ogCards, 'guide-' + g.slug);
  const used = new Set();
  const tableIds = new Set();
  const mailto = eventPages.mailtoFor ? eventPages.mailtoFor(g.title, canonical) : '/contact.html?topic=correction&page=' + encodeURIComponent(guideUrl(g.slug));

  const intro = g.intro.map((p) => '<p>' + renderPara(p, byId, used) + '</p>').join('\n        ');
  const toc = g.sections.map((s) => '<li><a href="#' + s.id + '">' + esc(s.heading) + '</a></li>').join('');
  const sections = g.sections.map((s) => {
    const paras = (s.paras || []).map((p) => '<p>' + renderPara(p, byId, used) + '</p>').join('\n        ');
    let table = '';
    for (const spec of tableSpecs(s)) {
      const t = runTable(spec, model, nodes, links);
      t.ids.forEach((id) => tableIds.add(id));
      table += '\n        ' + t.html;
    }
    return '<section class="guide-section" aria-labelledby="' + s.id + '">\n        <h2 id="' + s.id + '" class="node-section-heading">' + esc(s.heading) + '</h2>\n        ' + paras + table + '\n      </section>';
  }).join('\n\n      ');

  const allIds = new Set([...used, ...tableIds]);
  const words = [g.intro.join(' '), ...g.sections.flatMap((s) => [s.heading, ...(s.paras || [])])].map(countWords).reduce((a, b) => a + b, 0);
  const mentions = [...allIds].filter((id) => byId.has(id)).sort().map((id) => ({ '@type': schemaType(byId.get(id)), name: byId.get(id).name, url: SITE + '/node/' + id + '/' }));
  const about = (g.about || []).map((id) => ({ '@type': schemaType(byId.get(id)), name: byId.get(id).name, url: SITE + '/node/' + id + '/' }));
  const author = { '@type': 'Organization', name: AUTHOR, url: SITE + '/about.html' };
  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': canonical + '#article',
        headline: g.title,
        description: g.metaDescription,
        image: [ogImage],
        datePublished: g.datePublished,
        dateModified: g.dateModified,
        author,
        publisher: { '@type': 'Organization', name: 'Cigar Nexus', url: SITE + '/', logo: { '@type': 'ImageObject', url: SITE + '/web-app-manifest-512x512.png', width: 512, height: 512 } },
        mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
        isPartOf: { '@type': 'WebSite', '@id': SITE + '/#website', name: 'Cigar Nexus', url: SITE + '/' },
        inLanguage: 'en-US',
        wordCount: words,
        about,
        mentions,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Map', item: SITE + '/' },
          { '@type': 'ListItem', position: 2, name: 'Guides', item: SITE + '/guides/' },
          { '@type': 'ListItem', position: 3, name: g.title, item: canonical },
        ],
      },
    ],
  };
  const ogAlt = g.title + ': ' + g.ogChipLabels.join(', ') + ' on Cigar Nexus';
  const html = headHtml({ title: g.metaTitle, description: g.metaDescription, canonical, ogImage, ogAlt, ogType: 'article', jsonld, chrome, published: g.datePublished, modified: g.dateModified })
    + '<body class="text-[#1A3330]" data-node-id="guide-' + g.slug + '" data-node-type="guide">\n  <a href="#main" class="skip-link">Skip to content</a>\n  ' + chrome.header + '\n\n' +
    '  <main id="main" tabindex="-1" class="node-page guide-page">\n    ' + breadcrumb([{ name: 'Map', href: '/' }, { name: 'Guides', href: '/guides/' }, { name: g.title }]) + '\n\n' +
    '    <article>\n      <header class="guide-header">\n        <p class="profile-directory__kicker">Cigar Nexus guide</p>\n        <h1 class="guide-title">' + esc(g.title) + '</h1>\n' +
    '        <p class="guide-byline">By <a href="/about.html">' + esc(AUTHOR) + '</a> · <time datetime="' + g.dateModified + '">Updated ' + esc(g.dateLabel) + '</time> · <a href="' + esc(mailto) + '">Report a correction</a></p>\n' +
    '        <p class="guide-summary">' + esc(g.summary) + '</p>\n      </header>\n\n' +
    '      <div class="node-body prose max-w-none text-[#3D5A55] guide-body">\n        ' + intro + '\n      </div>\n\n' +
    '      <nav class="guide-toc" aria-label="In this guide"><p class="guide-toc__label">In this guide</p><ol>' + toc + '</ol></nav>\n\n' +
    '      <div class="node-body prose max-w-none text-[#3D5A55] guide-body">\n      ' + sections + '\n      </div>\n\n' +
    relatedHtml(g, ctx.data.GUIDES) +
    '      <div class="node-cta-row">\n        <a href="/guides/" class="node-cta-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#ECF4F2] bg-[#14817A] rounded-2xl hover:bg-[#0D5A55] transition-colors shadow-sm">← All guides</a>\n' +
    '        <a href="/" class="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#14817A] border border-[#CFE0DC] rounded-2xl bg-white hover:border-[#CEA661] hover:bg-[#F8FBFA] transition-colors">Explore the map</a>\n' +
    '        <a href="/directory.html" class="inline-flex items-center gap-2 px-3 py-2.5 text-sm text-[#3D5A55] hover:text-[#14817A] transition-colors">Industry directory →</a>\n' +
    '        <a href="' + esc(mailto) + '" class="drawer-report-link" aria-label="Report a correction for this guide"><span class="drawer-report-link__label">Report a correction</span></a>\n      </div>\n    </article>\n  </main>\n\n  ' +
    eventPages.footerFor(chrome, g.title, mailto) + '\n\n  <script src="/node-page.js"><\/script>\n  <script src="/jump-bar.js" defer><\/script>\n  <script src="/icons-atelier.js" defer><\/script>\n</body>\n</html>\n';
  return { html, words, linkedIds: allIds };
}

function buildHub(ctx) {
  const { GUIDES, HUB, AUTHOR } = ctx.data;
  const { byId, ogCards, chrome } = ctx;
  const canonical = SITE + '/guides/';
  const ogImage = ogFor(ogCards, 'guides');
  const list = Object.values(GUIDES);
  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': canonical + '#page',
        url: canonical,
        name: HUB.h1,
        description: HUB.metaDescription,
        image: ogImage,
        inLanguage: 'en-US',
        dateModified: list.map((g) => g.dateModified).sort().pop(),
        isPartOf: { '@type': 'WebSite', '@id': SITE + '/#website', name: 'Cigar Nexus', url: SITE + '/' },
        publisher: { '@type': 'Organization', name: 'Cigar Nexus', url: SITE + '/' },
        mainEntity: {
          '@type': 'ItemList',
          name: 'Cigar Nexus guides',
          numberOfItems: list.length,
          itemListElement: list.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.title, url: SITE + guideUrl(g.slug) })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Map', item: SITE + '/' },
          { '@type': 'ListItem', position: 2, name: 'Guides', item: canonical },
        ],
      },
    ],
  };
  const cards = list.map((g) => '<li class="guide-card"><h2 class="guide-card__title"><a href="' + guideUrl(g.slug) + '">' + esc(g.title) + '</a></h2><p class="guide-card__summary">' + esc(g.summary) + '</p><p class="guide-card__meta">By ' + esc(AUTHOR) + ' · Updated ' + esc(g.dateLabel) + ' · <a href="' + guideUrl(g.slug) + '">Read the guide →</a></p></li>').join('\n');
  const mailto = eventPages.mailtoFor ? eventPages.mailtoFor('Guides', canonical) : '/contact.html?topic=correction&page=%2Fguides%2F';
  return headHtml({ title: HUB.title, description: HUB.metaDescription, canonical, ogImage, ogAlt: HUB.ogName + ': reference guides to the premium cigar industry on Cigar Nexus', ogType: 'website', jsonld, chrome })
    + '<body class="text-[#1A3330]" data-node-id="guides" data-node-type="guides">\n  <a href="#main" class="skip-link">Skip to content</a>\n  ' + chrome.header + '\n\n' +
    '  <main id="main" tabindex="-1" class="guide-page max-w-screen-xl mx-auto px-6 py-10 sm:py-12">\n' +
    '    <header class="directory-page__hero mb-8">\n      <p class="profile-directory__kicker">Cigar Nexus</p>\n      <h1 class="directory-page__title">' + esc(HUB.h1) + '</h1>\n      <p class="directory-page__lede">' + esc(HUB.lede) + '</p>\n' +
    '      <p class="directory-page__actions"><a href="/">Explore the map</a> · <a href="/directory.html">Industry directory</a> · <a href="/events/">Events</a> · <a href="' + esc(mailto) + '">Report a correction</a></p>\n    </header>\n' +
    '    <ul class="guide-cards">\n' + cards + '\n    </ul>\n  </main>\n\n  ' + eventPages.footerFor(chrome, 'Cigar Nexus guides', mailto) + '\n\n  <script src="/node-page.js"><\/script>\n  <script src="/jump-bar.js" defer><\/script>\n  <script src="/icons-atelier.js" defer><\/script>\n</body>\n</html>\n';
}

/**
 * opts: { nodes, links, ogCards, nodeTemplate }
 * returns { paths, report } (site-relative URLs for the sitemap; per-guide stats for the build log)
 */
function generateGuidePages({ nodes, links, ogCards, nodeTemplate }) {
  const data = loadGuides();
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const model = ownershipModel(nodes, links);
  const chrome = eventPages.chromeFromNodeTemplate(nodeTemplate, 'Guides');
  const ctx = { nodes, links, byId, model, ogCards, chrome, AUTHOR: data.AUTHOR, data };

  for (const g of Object.values(data.GUIDES)) {
    if (!/^[a-z0-9-]+$/.test(g.slug)) throw new Error('guides: bad slug ' + g.slug);
    if (/[\u2014\u2013]/.test(JSON.stringify(g))) throw new Error('guides: ' + g.slug + ' contains an em or en dash');
  }
  if (/[\u2014\u2013]/.test(JSON.stringify(data.HUB))) throw new Error('guides: hub copy contains an em or en dash');

  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'index.html'), buildHub(ctx), 'utf8');
  const report = [];
  for (const g of Object.values(data.GUIDES)) {
    const out = buildGuide(g, ctx);
    const dir = path.join(OUT_DIR, g.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), out.html, 'utf8');
    report.push({ slug: g.slug, words: out.words, nodeLinks: out.linkedIds.size });
  }
  const paths = guideSitemapPaths();
  console.log('Generated guide pages: ' + paths.length + ' (hub + ' + report.length + ' guide' + (report.length === 1 ? '' : 's') + '). ' + report.map((r) => r.slug + ': ' + r.words + ' words, ' + r.nodeLinks + ' node links').join('; ') + '.');
  return { paths, report };
}

module.exports = { loadGuides, guideOgCards, guideSitemapPaths, guidesByNode, buildNodeGuidesHtml, generateGuidePages, guideNodeIds, ownershipModel };
