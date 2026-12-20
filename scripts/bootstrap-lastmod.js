/**
 * One-off / repair tool: rebuild content/lastmod-manifest.json from git history.
 * For each commit (oldest first) it exports the tree to a temp dir, runs that
 * commit's own generator, hashes every URL listed in the resulting sitemap.xml and
 * records the commit date (YYYY-MM-DD) the current hash first appeared.
 * The final entry set is taken from the current working tree (run the generator first).
 *
 *   node scripts/bootstrap-lastmod.js            # writes content/lastmod-manifest.json
 *   node scripts/bootstrap-lastmod.js --dry      # prints a summary only
 * Needs a full (non-shallow) clone. Takes a few minutes.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const lm = require('./sitemap-lastmod');

const ROOT = path.join(__dirname, '..');
const dry = process.argv.includes('--dry');
const git = (args, opts = {}) => execFileSync('git', args, { cwd: ROOT, maxBuffer: 1 << 28, ...opts });

if (git(['rev-parse', '--is-shallow-repository']).toString().trim() === 'true') {
  console.error('Shallow clone: run git fetch --unshallow first.');
  process.exit(1);
}

const commits = git(['log', '--reverse', '--format=%H %cs']).toString().trim().split('\n').map((l) => l.split(' '));
const state = {}; // urlPath -> { hash, lastmod }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lm-boot-'));
let ok = 0, failed = 0;

for (const [sha, date] of commits) {
  const dir = path.join(tmp, 'tree');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const tar = git(['archive', sha]);
  spawnSync('tar', ['-x', '-C', dir], { input: tar });
  if (!fs.existsSync(path.join(dir, 'scripts', 'generate-node-pages.js'))) continue;
  // Old commits may fail late (asset versioning, optional deps); pages and sitemap are written before that.
  spawnSync(process.execPath, ['scripts/generate-node-pages.js'], { cwd: dir, stdio: 'ignore', timeout: 120000 });
  const smFile = path.join(dir, 'sitemap.xml');
  if (!fs.existsSync(smFile)) { failed++; continue; }
  ok++;
  const locs = [...fs.readFileSync(smFile, 'utf8').matchAll(/<loc>https:\/\/cigarnexus\.app([^<]*)<\/loc>/g)].map((m) => m[1]);
  for (const p of locs) {
    const hash = lm.hashPath(p, dir);
    if (hash == null) continue;
    if (!state[p] || state[p].hash !== hash) state[p] = { hash, lastmod: date };
  }
}
fs.rmSync(tmp, { recursive: true, force: true });

// Final set = current tree (hash must match HEAD's rendering; date from history).
const current = [...fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8').matchAll(/<loc>https:\/\/cigarnexus\.app([^<]*)<\/loc>/g)].map((m) => m[1]);
const out = {};
let stale = 0;
for (const p of current) {
  const hash = lm.hashPath(p);
  if (state[p] && state[p].hash === hash) out[p] = state[p];
  else { out[p] = { hash, lastmod: state[p] ? state[p].lastmod : lm.todayLocal() }; stale++; }
}
console.log(commits.length + ' commits, ' + ok + ' generated, ' + failed + ' without sitemap, ' + current.length + ' urls, ' + stale + ' hash mismatches vs working tree');
const dist = {};
Object.values(out).forEach((e) => { dist[e.lastmod] = (dist[e.lastmod] || 0) + 1; });
console.log(Object.entries(dist).sort().map(([d, n]) => d + ': ' + n).join('\n'));
if (!dry) fs.writeFileSync(lm.MANIFEST_PATH, lm.serializeManifest(out), 'utf8');
