/**
 * Single source of truth for the site footer.
 *
 * footerHtml() returns the multi-column footer. syncFooters() rewrites the <footer class="site-footer">
 * block in the static root pages and in the two page templates so they never drift. It runs at the top of
 * scripts/generate-node-pages.js, before the templates are read, and is idempotent.
 *
 * The node template keeps the {{REPORT_MAILTO}} / {{NAME}} placeholders ("Report a correction" link);
 * generate-event-pages.js footerFor() fills them for node, event and guide pages. Static pages omit that link.
 *
 * The footer is excluded from the sitemap lastmod content hash (scripts/sitemap-lastmod.js strips <footer>),
 * so editing it never bumps <lastmod> on any page.
 *
 * Standalone: node scripts/sync-footer.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const FOOTER_RE = /<footer class="site-footer">[\s\S]*?<\/footer>/;

const X_ICON = '<svg class="site-footer__icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>';
const IG_ICON = '<svg class="site-footer__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" stroke-width="1"/></svg>';

const EXPLORE = [
  ['Interactive Map', '/'],
  ['Industry Directory', '/directory.html'],
  ['Guides', '/guides/'],
  ['Events', '/events/'],
];
const GUIDES = [
  ['Parent Companies', '/guides/who-owns-cigar-brands/'],
  ['Factories by Country', '/guides/where-premium-cigars-are-made/'],
  ['Shared Factories', '/guides/cigar-brands-made-in-the-same-factory/'],
  ['Families &amp; Blenders', '/guides/cigar-families-and-master-blenders/'],
  ['Factory Names', '/guides/cigar-factory-names-explained/'],
];
const SITE_LINKS = [
  ['About', '/about.html'],
  ['Changelog', '/changelog.html'],
  ['Contact', '/contact.html'],
];

function column(area, label, items) {
  const lis = items.map(([text, href]) => '          <li><a href="' + href + '">' + text + '</a></li>').join('\n');
  return '      <nav class="site-footer__col site-footer__col--' + area + '" aria-label="' + label + '">\n' +
    '        <p class="site-footer__heading">' + label + '</p>\n' +
    '        <ul class="site-footer__list">\n' + lis + '\n        </ul>\n' +
    '      </nav>';
}

/** withReport: add the per-page "Report a correction" link (node template placeholders). */
function footerHtml({ withReport = false } = {}) {
  const report = withReport
    ? '\n        <a href="{{REPORT_MAILTO}}" class="site-footer__report" aria-label="Report a correction for {{NAME}}">Report a correction</a>'
    : '';
  return '<footer class="site-footer">\n' +
    '    <div class="site-footer__inner">\n' +
    '      <div class="site-footer__grid">\n' +
    '      <div class="site-footer__brand">\n' +
    '        <a class="site-footer__logo" href="/" aria-label="Cigar Nexus home">\n' +
    '          <img src="/logos/cigarnexus-svg-crop.svg" alt="" width="379" height="260" class="site-footer__logo-mark">\n' +
    '          <span class="site-footer__logo-text">Cigar Nexus</span>\n' +
    '        </a>\n' +
    '        <p class="site-footer__tagline">Interactive map of the premium cigar industry: brands, factories, parent companies, and the people behind them.</p>\n' +
    '        <p class="site-footer__contact"><a href="mailto:contact@cigarnexus.app">contact@cigarnexus.app</a></p>\n' +
    '        <ul class="site-footer__social">\n' +
    '          <li><a href="https://x.com/cigarnexus" target="_blank" rel="me noopener noreferrer" aria-label="Cigar Nexus on X">' + X_ICON + '<span>@cigarnexus</span></a></li>\n' +
    '          <li><a href="https://www.instagram.com/cigarnexus/" target="_blank" rel="me noopener noreferrer" aria-label="Cigar Nexus on Instagram">' + IG_ICON + '<span>@cigarnexus</span></a></li>\n' +
    '        </ul>\n' +
    '      </div>\n' +
    column('explore', 'Explore', EXPLORE) + '\n' +
    column('guides', 'Guides', GUIDES) + '\n' +
    column('site', 'Site', SITE_LINKS) + '\n' +
    '      </div>\n' +
    '      <div class="site-footer__bottom">\n' +
    '        <p class="site-footer__legal">\n' +
    '        <span>&copy; 2026 Cigar Nexus</span>\n' +
    '        <a href="/privacy.html">Privacy</a>\n' +
    '        <a href="/disclosures.html">Disclosures</a>' + report + '</p>\n' +
    '        <p class="site-footer__note">Curated from public industry sources. Brand names and trademarks belong to their respective owners.</p>\n' +
    '      </div>\n' +
    '    </div>\n' +
    '  </footer>';
}

// file (relative to repo root) -> footer options
const TARGETS = {
  'index.html': {},
  'about.html': {},
  'contact.html': {},
  'privacy.html': {},
  'disclosures.html': {},
  '404.html': {},
  'scripts/node-template.html': { withReport: true },
  'scripts/directory-template.html': {},
};

function syncFooters({ root = ROOT, quiet = false } = {}) {
  let changed = 0;
  for (const [rel, opts] of Object.entries(TARGETS)) {
    const file = path.join(root, rel);
    if (!fs.existsSync(file)) throw new Error('sync-footer: missing ' + rel);
    const src = fs.readFileSync(file, 'utf8');
    if (!FOOTER_RE.test(src)) throw new Error('sync-footer: no <footer class="site-footer"> in ' + rel);
    const next = src.replace(FOOTER_RE, () => footerHtml(opts));
    if (next !== src) { fs.writeFileSync(file, next, 'utf8'); changed++; }
  }
  if (!quiet) console.log('Footer synced (' + changed + ' of ' + Object.keys(TARGETS).length + ' files updated).');
  return changed;
}

module.exports = { footerHtml, syncFooters };

if (require.main === module) syncFooters();
