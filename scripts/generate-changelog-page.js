/**
 * Builds /changelog.html from content/changelog.js.
 * Called by scripts/generate-node-pages.js (after the guides) so CI, build:site and the VPS deploy all build it.
 * The page is linked from the footer only (no header nav link). Static output, no runtime cost.
 */
const fs = require('fs');
const path = require('path');
const eventPages = require('./generate-event-pages');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://cigarnexus.app';
const CHANGELOG_PATH = '/changelog.html';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const TITLE = 'Cigar Nexus Changelog: What Changed and When';
const DESCRIPTION = 'See what is new on Cigar Nexus: new cigar industry guides, expanded brand, factory and people profiles, the events calendar and more, newest first.';
const OG_IMAGE = SITE + '/og-default.jpg';
const OG_ALT = 'Cigar Nexus: the interactive map of the premium cigar industry';

function esc(str) {
  return String(str == null ? '' : str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function loadEntries() {
  const file = path.join(ROOT, 'content', 'changelog.js');
  delete require.cache[require.resolve(file)];
  return require(file);
}

function dateLabel(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) throw new Error('changelog: bad date ' + iso);
  return MONTHS[Number(m[2]) - 1] + ' ' + Number(m[3]) + ', ' + m[1];
}

/** [text](/path) -> link; everything else is escaped. */
function renderItem(text) {
  let out = '';
  let last = 0;
  const re = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;
  let m;
  while ((m = re.exec(text))) {
    out += esc(text.slice(last, m.index)) + '<a href="' + esc(m[2]) + '">' + esc(m[1]) + '</a>';
    last = m.index + m[0].length;
  }
  return out + esc(text.slice(last));
}

function internalPaths(entries) {
  const paths = [];
  for (const e of entries) for (const it of e.items) for (const m of it.matchAll(/\]\((\/[^)\s]*)\)/g)) paths.push(m[1]);
  return paths;
}

function validate(entries) {
  if (!Array.isArray(entries) || !entries.length) throw new Error('changelog: no entries');
  let prev = '9999-99-99';
  for (const e of entries) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(e.date)) throw new Error('changelog: bad date ' + e.date);
    if (e.date > prev) throw new Error('changelog: entries must be newest first (' + e.date + ' after ' + prev + ')');
    prev = e.date;
    if (!e.title || !Array.isArray(e.items) || !e.items.length) throw new Error('changelog: ' + e.date + ' needs a title and items');
  }
  if (/[\u2014\u2013]/.test(JSON.stringify(entries))) throw new Error('changelog: contains an em or en dash');
  for (const p of internalPaths(entries)) {
    const file = p.endsWith('/') ? path.join(ROOT, p, 'index.html') : path.join(ROOT, p);
    if (!fs.existsSync(file)) throw new Error('changelog: broken link ' + p);
  }
}

function buildPage(entries, chrome) {
  const canonical = SITE + CHANGELOG_PATH;
  const newest = entries[0].date;
  const jsonld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': canonical + '#page',
        url: canonical,
        name: TITLE,
        description: DESCRIPTION,
        image: OG_IMAGE,
        inLanguage: 'en-US',
        dateModified: newest,
        isPartOf: { '@type': 'WebSite', '@id': SITE + '/#website', name: 'Cigar Nexus', url: SITE + '/' },
        publisher: { '@type': 'Organization', name: 'Cigar Nexus', url: SITE + '/' },
        breadcrumb: { '@id': canonical + '#breadcrumb' },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': canonical + '#breadcrumb',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Map', item: SITE + '/' },
          { '@type': 'ListItem', position: 2, name: 'Changelog', item: canonical },
        ],
      },
    ],
  };

  const list = entries.map((e) => {
    const items = e.items.map((it) => '            <li>' + renderItem(it) + '</li>').join('\n');
    return '        <li class="changelog-entry" id="' + e.date + '">\n' +
      '          <time class="changelog-entry__date" datetime="' + e.date + '">' + dateLabel(e.date) + '</time>\n' +
      '          <div class="changelog-entry__body">\n' +
      '            <h2 class="changelog-entry__title">' + esc(e.title) + '</h2>\n' +
      '          <ul class="changelog-entry__list">\n' + items + '\n          </ul>\n' +
      '          </div>\n' +
      '        </li>';
  }).join('\n');

  const head = '<!DOCTYPE html>\n<html lang="en">\n<head>\n' +
    '    <!-- Google tag (gtag.js) -->\n    <script async src="https://www.googletagmanager.com/gtag/js?id=G-L18XE906QZ"><\/script>\n    <script src="/gtag-init.js"><\/script>\n\n' +
    '    <meta charset="UTF-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1.0">\n    <meta name="robots" content="index, follow, max-image-preview:large">\n' +
    '    <link rel="canonical" href="' + canonical + '">\n\n' +
    '    <title>' + esc(TITLE) + '</title>\n    <meta name="title" content="' + esc(TITLE) + '">\n    <meta name="description" content="' + esc(DESCRIPTION) + '">\n' +
    '    <meta name="theme-color" content="#CEA661">\n    <meta name="author" content="Cigar Nexus">\n    <meta name="google-adsense-account" content="ca-pub-6907935392505946">\n\n' +
    '    <meta property="og:type" content="website">\n    <meta property="og:url" content="' + canonical + '">\n    <meta property="og:title" content="' + esc(TITLE) + '">\n    <meta property="og:description" content="' + esc(DESCRIPTION) + '">\n' +
    '    <meta property="og:image" content="' + OG_IMAGE + '">\n    <meta property="og:image:width" content="1200">\n    <meta property="og:image:height" content="630">\n    <meta property="og:image:alt" content="' + esc(OG_ALT) + '">\n    <meta property="og:site_name" content="Cigar Nexus">\n\n' +
    '    <meta name="twitter:card" content="summary_large_image">\n    <meta name="twitter:site" content="@cigarnexus">\n    <meta name="twitter:url" content="' + canonical + '">\n    <meta name="twitter:title" content="' + esc(TITLE) + '">\n    <meta name="twitter:description" content="' + esc(DESCRIPTION) + '">\n    <meta name="twitter:image" content="' + OG_IMAGE + '">\n    <meta name="twitter:image:alt" content="' + esc(OG_ALT) + '">\n\n' +
    '    <link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <link rel="shortcut icon" href="/favicon.ico" />\n    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />\n    <link rel="manifest" href="/site.webmanifest" />\n\n' +
    '    <link rel="preload" href="/fonts/AlloVariableFriendly.woff2" as="font" type="font/woff2" crossorigin>\n    <link rel="preconnect" href="https://fonts.googleapis.com">\n    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
    '    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">\n' +
    '    <link rel="stylesheet" href="/tailwind.css">\n    <link rel="stylesheet" href="/styles.css">\n\n' +
    '    <script type="application/ld+json">\n' + JSON.stringify(jsonld, null, 2).replace(/</g, '\\u003c') + '\n    <\/script>\n    ' + chrome.style + '\n</head>\n';

  return head +
    '<body class="text-[#1A3330]">\n  <a href="#main" class="skip-link">Skip to content</a>\n  ' + chrome.header + '\n\n' +
    '  <main id="main" tabindex="-1" class="max-w-3xl mx-auto px-6 py-12">\n' +
    '    <div class="mb-10">\n' +
    '      <h1 class="text-4xl font-semibold tracking-tight text-[#1A3330]">Changelog</h1>\n' +
    '      <p class="mt-3 text-lg text-[#3D5A55]">Here is what is new on Cigar Nexus: fresh guides, deeper profiles, new events and little improvements that make the map easier to explore. Newest first.</p>\n' +
    '    </div>\n\n' +
    '    <div class="about-card changelog-card">\n' +
    '      <ol class="changelog">\n' + list + '\n      </ol>\n' +
    '    </div>\n' +
    '  </main>\n\n  ' + chrome.footer + '\n\n  <script src="/node-page.js"><\/script>\n  <script src="/jump-bar.js" defer><\/script>\n  <script src="/icons-atelier.js" defer><\/script>\n</body>\n</html>\n';
}

function generateChangelogPage({ nodeTemplate }) {
  const entries = loadEntries();
  validate(entries);
  const chrome = eventPages.chromeFromNodeTemplate(nodeTemplate, null);
  // The footer's "Report a correction" placeholders point at the contact form for this page.
  chrome.footer = eventPages.footerFor(chrome, 'Cigar Nexus changelog', eventPages.mailtoFor('Changelog', SITE + CHANGELOG_PATH));
  fs.writeFileSync(path.join(ROOT, 'changelog.html'), buildPage(entries, chrome), 'utf8');
  console.log('Generated changelog.html (' + entries.length + ' entries, newest ' + entries[0].date + ').');
  return { path: CHANGELOG_PATH, entries: entries.length };
}

module.exports = { CHANGELOG_PATH, generateChangelogPage };
