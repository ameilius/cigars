/**
 * Cache-busting for local CSS/JS: rewrites every local <link href> / <script src>
 * that points at a .css or .js file to "?v=<content hash>" (first 10 hex of SHA-256).
 * Runs at the end of generate-node-pages.js, after build:css, so every page
 * (static and generated) references the exact bytes being served. Deterministic:
 * same file content, same URL. Assets are served with a 10-year cache, so a
 * changed file always gets a new URL.
 *
 * Standalone: node scripts/version-assets.js
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const GENERATED_DIRS = ['node', 'events', 'guides', 'ig'];
const TAG_RE = /(<(?:link|script)\b[^>]*?\s(?:href|src)=")([^"]+?\.(?:css|js))(?:\?[^"#]*)?(")/gi;

const hashCache = new Map();
function hashOf(absPath) {
  if (!hashCache.has(absPath)) {
    const buf = fs.readFileSync(absPath);
    hashCache.set(absPath, crypto.createHash('sha256').update(buf).digest('hex').slice(0, 10));
  }
  return hashCache.get(absPath);
}

function listHtml() {
  const files = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')).map((f) => path.join(ROOT, f));
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(p);
      else if (ent.name.endsWith('.html')) files.push(p);
    }
  };
  GENERATED_DIRS.forEach((d) => walk(path.join(ROOT, d)));
  return files;
}

function versionAssets({ quiet = false } = {}) {
  const missing = new Set();
  let changedFiles = 0;
  let refs = 0;
  for (const file of listHtml()) {
    const html = fs.readFileSync(file, 'utf8');
    const out = html.replace(TAG_RE, (whole, pre, url, post) => {
      if (/^(?:[a-z]+:)?\/\//i.test(url) || url.startsWith('data:')) return whole;
      const abs = url.startsWith('/') ? path.join(ROOT, url) : path.resolve(path.dirname(file), url);
      if (!abs.startsWith(ROOT + path.sep) || !fs.existsSync(abs)) {
        missing.add(url);
        return whole;
      }
      refs++;
      return `${pre}${url}?v=${hashOf(abs)}${post}`;
    });
    if (out !== html) {
      fs.writeFileSync(file, out, 'utf8');
      changedFiles++;
    }
  }
  if (missing.size) throw new Error(`version-assets: local asset not found: ${[...missing].join(', ')}`);
  if (!quiet) console.log(`Versioned ${refs} local CSS/JS references (${hashCache.size} files) in ${changedFiles} HTML files changed.`);
}

module.exports = { versionAssets };

if (require.main === module) {
  try { versionAssets(); } catch (err) { console.error(err); process.exit(1); }
}
