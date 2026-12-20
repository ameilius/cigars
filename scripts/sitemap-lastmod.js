/**
 * Real per-page <lastmod> for sitemap.xml.
 *
 * content/lastmod-manifest.json maps each sitemap path to { hash, lastmod }.
 *   hash    = first 12 hex of SHA-256 of the rendered page (or llms.txt) with the
 *             cache-busting "?v=<hash>" suffixes and the site-wide <header>, <nav>,
 *             <footer> and <style> blocks and og:image/twitter image meta tags and /og/ card URLs removed, so asset rebuilds and chrome
 *             tweaks alone never count as a content change.
 *   lastmod = the date that hash first appeared.
 *
 * On every generator run: same hash -> keep the stored date. New or changed hash
 * -> today's date, and the manifest is rewritten (commit it with the change that
 * caused it). Pure file reads, no git calls, so CI and the VPS (shallow or full
 * clone) produce identical output. Deterministic: same content, same dates.
 *
 * First-time / rebuild-from-history: node scripts/bootstrap-lastmod.js
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const MANIFEST_PATH = path.join(ROOT, 'content', 'lastmod-manifest.json');
const ASSET_VERSION_RE = /\?v=[0-9A-Za-z]+(?=["'])/g;
// Site-wide chrome and inline CSS are not page content: a nav/footer/style tweak
// should not claim that all 200+ pages were updated.
const CHROME_RE = /<(header|footer|style|nav)\b[\s\S]*?<\/\1>/gi;
// Share-card image tags depend on whether the OG renderer (sharp/opentype) is installed
// on the machine that built the page, so they are not part of the content hash.
const SOCIAL_IMAGE_URL_RE = /https:\/\/cigarnexus\.app\/(?:og\/[^"'\s<]*|social-preview\.jpg)/g;
const SOCIAL_IMAGE_META_RE = /<meta\b[^>]*(?:og:image|twitter:image|twitter:card)[^>]*>/gi;

/** Site-relative URL path -> file on disk. */
function fileForPath(urlPath) {
  if (urlPath === '/') return 'index.html';
  if (urlPath.endsWith('/')) return urlPath.slice(1) + 'index.html';
  return urlPath.slice(1);
}

function hashContent(text) {
  return crypto.createHash('sha256').update(text.replace(ASSET_VERSION_RE, '').replace(CHROME_RE, '').replace(SOCIAL_IMAGE_META_RE, '').replace(SOCIAL_IMAGE_URL_RE, 'SOCIAL_IMAGE')).digest('hex').slice(0, 12);
}

function hashPath(urlPath, root = ROOT) {
  const file = path.join(root, fileForPath(urlPath));
  if (!fs.existsSync(file)) return null;
  return hashContent(fs.readFileSync(file, 'utf8'));
}

function todayLocal() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}

function loadManifest(file = MANIFEST_PATH) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return {}; }
}

function serializeManifest(m) {
  const keys = Object.keys(m).sort();
  const lines = keys.map((k) => '  ' + JSON.stringify(k) + ': ' + JSON.stringify({ hash: m[k].hash, lastmod: m[k].lastmod }));
  return '{\n' + lines.join(',\n') + '\n}\n';
}

/**
 * Returns { dates: Map(urlPath -> YYYY-MM-DD), changed: string[] }.
 * Writes the manifest when anything changed (unless write:false).
 */
function resolveLastmods(urlPaths, { write = true, today = todayLocal() } = {}) {
  const manifest = loadManifest();
  const next = {};
  const dates = new Map();
  const changed = [];
  for (const p of urlPaths) {
    const hash = hashPath(p);
    const prev = manifest[p];
    if (hash == null) { // file missing: keep any stored date, else today
      dates.set(p, prev ? prev.lastmod : today);
      if (prev) next[p] = prev;
      continue;
    }
    if (prev && prev.hash === hash) {
      next[p] = prev;
      dates.set(p, prev.lastmod);
    } else {
      next[p] = { hash, lastmod: today };
      dates.set(p, today);
      changed.push(p);
    }
  }
  const removed = Object.keys(manifest).filter((k) => !(k in next));
  if (write && (changed.length || removed.length)) {
    fs.writeFileSync(MANIFEST_PATH, serializeManifest(next), 'utf8');
  }
  return { dates, changed, removed };
}

module.exports = { MANIFEST_PATH, fileForPath, hashContent, hashPath, loadManifest, serializeManifest, resolveLastmods, todayLocal };
