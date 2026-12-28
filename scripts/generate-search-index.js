/**
 * Build-time search-index.json generator for the Cmd-K / Slash Universal Entity Jump Bar.
 * Indexes all nodes from data.js plus all generated guides and events.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

function generateSearchIndex(nodes) {
  const searchIndex = [];

  for (const n of nodes || []) {
    const isFactory = n.type === 'factory';
    const isPerson = n.type === 'person';
    const isParent = n.group === 'corporate' && n.type === 'company';
    const icon = isFactory ? 'factory' : isPerson ? 'person' : isParent ? 'parent' : 'brand';
    const kind = isFactory ? 'Factory' : isPerson ? 'Person' : isParent ? 'Parent Co' : 'Brand';
    const metaParts = [];
    if (n.country) metaParts.push(n.country);
    if (n.group === 'family' && !isFactory && !isPerson) metaParts.push('Family / Independent');
    if (n.group === 'corporate' && !isFactory && !isPerson) metaParts.push('Corporate Group');
    searchIndex.push({
      name: n.name,
      url: '/node/' + n.id + '/',
      kind,
      icon,
      meta: metaParts.join(', '),
    });
  }

  for (const [folder, kind, icon, meta] of [
    ['guides', 'Guide', 'guide', 'Editorial reference guide'],
    ['events', 'Event', 'event', 'Cigar festival or trade event'],
  ]) {
    const dir = path.join(ROOT, folder);
    if (!fs.existsSync(dir)) continue;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!ent.isDirectory()) continue;
      const htmlPath = path.join(dir, ent.name, 'index.html');
      if (!fs.existsSync(htmlPath)) continue;
      const html = fs.readFileSync(htmlPath, 'utf8');
      const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, '').trim();
      if (h1) {
        searchIndex.push({
          name: h1,
          url: '/' + folder + '/' + ent.name + '/',
          kind,
          icon,
          meta,
        });
      }
    }
  }

  searchIndex.sort((a, b) => a.name.localeCompare(b.name));
  fs.writeFileSync(path.join(ROOT, 'search-index.json'), JSON.stringify(searchIndex), 'utf8');
  console.log(`Updated search-index.json (${searchIndex.length} entries).`);
}

module.exports = { generateSearchIndex };
