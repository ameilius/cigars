/**
 * Post-deploy IndexNow ping (Bing, DuckDuckGo, ChatGPT Search and other IndexNow engines).
 * Reads the LIVE sitemap.xml, picks URLs whose <lastmod> is within the last
 * DAYS days (default 7) plus the core hubs, and submits them to api.indexnow.org.
 *
 * Non-fatal by design: every failure path logs a warning and exits 0, so an
 * IndexNow hiccup can never fail a deploy. Zero dependencies (Node 18+ fetch).
 *
 *   node scripts/ping-indexnow.mjs            # submit
 *   DRY_RUN=1 node scripts/ping-indexnow.mjs  # print what would be sent
 */
const HOST = 'cigarnexus.app';
const SITE = 'https://' + HOST;
const KEY = 'c85e0f16f3f04d6ab2b939276b3f0d97';
const KEY_LOCATION = SITE + '/' + KEY + '.txt';
const ENDPOINT = 'https://api.indexnow.org/IndexNow';
const DAYS = Number(process.env.INDEXNOW_DAYS || 7);
const HUBS = [SITE + '/', SITE + '/directory.html', SITE + '/guides/'];
const MAX_URLS = 10000;

async function main() {
  const bust = Date.now();
  const smRes = await fetch(SITE + '/sitemap.xml?cb=' + bust, { signal: AbortSignal.timeout(20000) });
  if (!smRes.ok) throw new Error('sitemap fetch HTTP ' + smRes.status);
  const xml = await smRes.text();

  const cutoff = new Date();
  cutoff.setUTCHours(0, 0, 0, 0);
  cutoff.setUTCDate(cutoff.getUTCDate() - DAYS);

  const recent = [];
  for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = (m[1].match(/<loc>\s*([^<\s]+)\s*<\/loc>/) || [])[1];
    const lastmod = (m[1].match(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/) || [])[1];
    if (!loc || !lastmod) continue;
    const t = Date.parse(lastmod);
    if (!Number.isNaN(t) && t >= cutoff.getTime() && loc.startsWith(SITE + '/')) recent.push(loc);
  }
  const urlList = [...new Set([...recent, ...HUBS])].slice(0, MAX_URLS);
  console.log('IndexNow: ' + recent.length + ' URLs with lastmod in the last ' + DAYS + ' days, ' + urlList.length + ' to submit (with hubs).');

  if (process.env.DRY_RUN) {
    console.log(urlList.join('\n'));
    return;
  }
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList }),
    signal: AbortSignal.timeout(30000),
  });
  const ok = res.status === 200 || res.status === 202;
  console.log('IndexNow: submitted ' + urlList.length + ' URLs, HTTP ' + res.status + (ok ? ' (accepted)' : ' (not accepted)'));
  if (!ok) console.warn('::warning::IndexNow returned HTTP ' + res.status + ': ' + (await res.text()).slice(0, 200));
}

main().catch((err) => {
  console.warn('::warning::IndexNow ping skipped: ' + (err && err.message ? err.message : err));
}).finally(() => process.exit(0));
