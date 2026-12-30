/**
 * Builds the Instagram link-in-bio page /ig/index.html from content/ig-posts.json.
 *
 * The page is static HTML (no client JS beyond GA4), noindex, and kept out of
 * sitemap.xml and the site nav/footer. ig/ is committed, unlike node/, guides/
 * and events/, because it is small and only changes when a post is added.
 *
 * To add a card for a new Instagram post, see the _comment in content/ig-posts.json,
 * then run: npm run build:site
 *
 * Standalone: node scripts/generate-ig-page.js
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const DATA = path.join(ROOT, 'content', 'ig-posts.json');
const OUT_DIR = path.join(ROOT, 'ig');
const OUT = path.join(OUT_DIR, 'index.html');
const SITE = 'https://cigarnexus.app';

const MAP_KINDS = ['family', 'corporate', 'boutique', 'factory'];
const MAP_COUNTRIES = ['nicaragua', 'dominican', 'honduras', 'mexico', 'costa rica'];

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function nodeIds() {
  const s = {};
  vm.createContext(s);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), s);
  return new Set(s.baseGraphData.nodes.map((n) => n.id));
}

/** Site path plus Instagram UTM tags. Keeps the Costa Rica space readable. */
function withUtm(href, slug) {
  const u = new URL(href, SITE);
  u.searchParams.set('utm_source', 'instagram');
  u.searchParams.set('utm_medium', 'social');
  u.searchParams.set('utm_campaign', slug);
  return (u.pathname + u.search).replace(/\+/g, '%20');
}

function checkHref(href, ids, slug) {
  if (typeof href !== 'string' || !href.startsWith('/')) throw new Error(`ig-posts: ${slug}: href must be a site path starting with /`);
  const u = new URL(href, SITE);
  if (u.searchParams.has('utm_source')) throw new Error(`ig-posts: ${slug}: leave UTM params out of href, the build adds them`);
  const node = u.searchParams.get('node');
  if (node && !ids.has(node)) throw new Error(`ig-posts: ${slug}: unknown node id "${node}"`);
  for (const k of (u.searchParams.get('kind') || '').split(',').filter(Boolean)) {
    if (!MAP_KINDS.includes(k)) throw new Error(`ig-posts: ${slug}: unknown kind "${k}"`);
  }
  for (const c of (u.searchParams.get('country') || '').split(',').filter(Boolean)) {
    if (!MAP_COUNTRIES.includes(c)) throw new Error(`ig-posts: ${slug}: unknown country "${c}"`);
  }
  if (u.pathname !== '/') {
    const p = u.pathname.endsWith('/') ? path.join(ROOT, u.pathname, 'index.html') : path.join(ROOT, u.pathname);
    // guides/ and events/ are generated later in the same build, so only check committed sources for them
    if (!u.pathname.startsWith('/guides/') && !u.pathname.startsWith('/events/') && !fs.existsSync(p)) {
      throw new Error(`ig-posts: ${slug}: ${u.pathname} does not exist`);
    }
  }
}

function defaultCta(href) {
  if (href.startsWith('/guides/')) return 'Read the guide';
  if (href === '/') return 'Open the map';
  return 'Open on the map';
}

function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[m - 1]} ${d}, ${y}`;
}

const ARROW = '<svg class="ig-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';
const MAP_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="8" r="2.5"/><circle cx="10" cy="18" r="2.5"/><path d="M8.3 7 15.6 7.6"/><path d="m7.2 8.2 2 7.4"/><path d="m12.2 16.6 4.6-6.6"/></svg>';
const IG_ICON = '<svg class="ig-mark" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" stroke-width="1"/></svg>';

function cardHtml(p, i) {
  const href = withUtm(p.href, p.slug);
  const cta = p.cta || defaultCta(p.href);
  const loading = i < 3 ? 'eager' : 'lazy';
  const priority = i === 0 ? ' fetchpriority="high"' : '';
  return `      <li class="ig-card">
        <a class="ig-card__link" href="${esc(href)}" aria-label="${esc(p.title)}: ${esc(cta)}">
          <span class="ig-card__media"><img src="${esc(p.image)}" alt="Instagram post: ${esc(p.title)}" width="560" height="700" loading="${loading}" decoding="async"${priority}></span>
          <span class="ig-card__body">
            <time class="ig-card__date" datetime="${esc(p.date)}">${esc(fmtDate(p.date))}</time>
            <span class="ig-card__title">${esc(p.title)}</span>
            <span class="ig-card__hook">${esc(p.hook)}</span>
            <span class="ig-card__cta">${esc(cta)} ${ARROW}</span>
          </span>
        </a>
      </li>`;
}

function pageHtml(posts) {
  const mapHref = withUtm('/', 'ig-link-page');
  const cards = posts.map(cardHtml).join('\n');
  const desc = 'Every Cigar Nexus Instagram post, newest first. Tap a post to open it on the interactive premium cigar industry map or read the guide.';
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <!-- Google tag (gtag.js) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-L18XE906QZ"></script>
    <script src="/gtag-init.js"></script>

    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <!-- Link-in-bio page for Instagram. Not for search: noindex, and not listed in sitemap.xml. -->
    <meta name="robots" content="noindex, follow">
    <link rel="canonical" href="${SITE}/ig/">

    <title>Cigar Nexus on Instagram</title>
    <meta name="description" content="${esc(desc)}">
    <meta name="theme-color" content="#0F0D0B">
    <meta name="author" content="Cigar Nexus">

    <link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="shortcut icon" href="/favicon.ico" />
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/site.webmanifest" />

    <!-- Open Graph / Facebook / Discord / LinkedIn -->
    <meta property="og:type" content="website">
    <meta property="og:url" content="${SITE}/ig/">
    <meta property="og:title" content="Cigar Nexus on Instagram">
    <meta property="og:description" content="${esc(desc)}">
    <meta property="og:image" content="${SITE}/assets/ig/og.jpg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="Cigar Nexus on Instagram: tap a post to explore it on the map">
    <meta property="og:site_name" content="Cigar Nexus">

    <!-- Twitter / X -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:site" content="@cigarnexus">
    <meta name="twitter:url" content="${SITE}/ig/">
    <meta name="twitter:title" content="Cigar Nexus on Instagram">
    <meta name="twitter:description" content="${esc(desc)}">
    <meta name="twitter:image" content="${SITE}/assets/ig/og.jpg">
    <meta name="twitter:image:alt" content="Cigar Nexus on Instagram: tap a post to explore it on the map">

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&family=Space+Grotesk:wght@500;600;700&display=swap">
    <link rel="stylesheet" href="/tokens.css">
    <link rel="stylesheet" href="/atelier.css">
    <link rel="stylesheet" href="/ig.css">
</head>
<body class="ig-body">
    <a href="#main" class="skip-link ig-skip">Skip to content</a>

    <header class="site-header ig-header">
        <div class="ig-header__inner">
            <a href="${esc(mapHref)}" class="ig-brand" aria-label="Cigar Nexus map">
                <img src="/logos/cigarnexus-svg-crop.svg" alt="Cigar Nexus" class="site-logo" width="379" height="260" />
            </a>
            <a class="ig-handle" href="https://www.instagram.com/cigarnexus/" target="_blank" rel="me noopener noreferrer">${IG_ICON}<span>@cigarnexus</span></a>
        </div>
    </header>

    <main id="main" tabindex="-1" class="ig-main">
        <section class="ig-intro" aria-labelledby="ig-title">
            <p class="ig-kicker">From our Instagram</p>
            <h1 id="ig-title" class="ig-title">Tap a post to explore it on the map.</h1>
            <p class="ig-lede">Every post opens the brand, factory or guide behind it on Cigar Nexus.</p>
            <a class="ig-map-btn" href="${esc(mapHref)}">${MAP_ICON}<span>Open the full interactive map</span>${ARROW}</a>
        </section>

        <h2 class="ig-section-title">Latest posts</h2>
        <ul class="ig-cards">
${cards}
        </ul>
    </main>

    <footer class="ig-footer">
        <p>Cigar Nexus: the interactive map of the premium cigar industry.</p>
        <p class="ig-footer__links"><a href="/about.html">About</a> <a href="/privacy.html">Privacy</a> <a href="/disclosures.html">Disclosures</a></p>
    </footer>
</body>
</html>
`;
}

function generateIgPage({ quiet = false } = {}) {
  const data = JSON.parse(fs.readFileSync(DATA, 'utf8'));
  const posts = Array.isArray(data.posts) ? data.posts.slice() : [];
  if (!posts.length) throw new Error('ig-posts: no posts');
  const ids = nodeIds();
  const seen = new Set();
  for (const p of posts) {
    for (const k of ['slug', 'date', 'title', 'hook', 'image', 'href']) {
      if (!p[k]) throw new Error(`ig-posts: missing "${k}" in ${JSON.stringify(p)}`);
    }
    if (!/^[a-z0-9-]+$/.test(p.slug)) throw new Error(`ig-posts: bad slug "${p.slug}"`);
    if (seen.has(p.slug)) throw new Error(`ig-posts: duplicate slug "${p.slug}"`);
    seen.add(p.slug);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date)) throw new Error(`ig-posts: ${p.slug}: date must be YYYY-MM-DD`);
    if (!fs.existsSync(path.join(ROOT, p.image))) throw new Error(`ig-posts: ${p.slug}: image not found ${p.image}`);
    for (const v of [p.title, p.hook, p.cta || '']) {
      if (/[\u2014\u2013]/.test(v)) throw new Error(`ig-posts: ${p.slug}: em or en dash in copy`);
    }
    checkHref(p.href, ids, p.slug);
  }
  // Newest first; ties keep file order
  const sorted = posts.map((p, i) => ({ p, i })).sort((a, b) => (a.p.date < b.p.date ? 1 : a.p.date > b.p.date ? -1 : a.i - b.i)).map((x) => x.p);
  const html = pageHtml(sorted);
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const prev = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (prev !== html) fs.writeFileSync(OUT, html, 'utf8');
  if (!quiet) console.log(`Instagram link page: ig/index.html (${sorted.length} cards).`);
}

module.exports = { generateIgPage };

if (require.main === module) {
  try { generateIgPage(); } catch (err) { console.error(err.message || err); process.exit(1); }
}
