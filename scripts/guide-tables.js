/**
 * Auto-generated tables for guides 2 to 5 (factories by country, shared factories, people, factory names).
 * Everything is computed from data.js links at build time, so the tables cannot drift from the map.
 * Used by scripts/generate-guide-pages.js (see runTable there). Table specs look like "factories:nicaragua".
 */
const COUNTRY_NAMES = { nicaragua: 'Nicaragua', usa: 'United States', dominican: 'Dominican Republic', honduras: 'Honduras', 'costa rica': 'Costa Rica', mexico: 'Mexico' };
const idOf = (v) => (v && typeof v === 'object' ? v.id : v);

// A link counts as current production when its label says someone makes or produces the brand at the factory
// and does not mark it as historical, former, partial, planned or date-limited.
const MAKE_OUT = /^(manufactures|produces|core production|primary rolling|primary factory)/i;
const MAKE_IN = /manufactur|produc|made at|made by|handmade at|rolled/i;
const NOT_CURRENT = /histor|former|past|planned|predecessor|some |partly|sister|operat|owned|owns|owner|established|opened|oversight|close |long-term production|frequent|distribution|collaboration production|until|\bto 20\d\d|[\u2013-]\s*(\w+\s)?20\d\d|from 20\d\d/i;
const RUN_IN = /^(operates|owns|co-owns|established|opened|family ownership)/i;
const RUN_OUT = /^(operated by|owned by|co-owned|family factory of|established by|subsidiary of|family ownership)/i;

const cache = new WeakMap();

function factoryModel(nodes, links) {
  if (cache.has(links)) return cache.get(links);
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const isFactory = (id) => byId.has(id) && byId.get(id).type === 'factory';
  const isClient = (id) => byId.has(id) && ['brand', 'company'].includes(byId.get(id).type);
  const clients = new Map();
  const runBy = new Map();
  const addClient = (f, c, label) => {
    if (!isFactory(f) || !isClient(c)) return;
    if (!clients.has(f)) clients.set(f, new Map());
    clients.get(f).set(c, label);
  };
  const addRun = (f, o) => {
    if (!isFactory(f) || !byId.has(o) || isFactory(o)) return;
    if (!runBy.has(f)) runBy.set(f, []);
    if (!runBy.get(f).includes(o)) runBy.get(f).push(o);
  };
  for (const l of links) {
    const s = idOf(l.source), t = idOf(l.target), type = String(l.type || '').trim();
    if (isFactory(s) && MAKE_OUT.test(type) && !NOT_CURRENT.test(type)) addClient(s, t, type);
    if (isFactory(t) && MAKE_IN.test(type) && !NOT_CURRENT.test(type)) addClient(t, s, type);
    if (isFactory(t) && RUN_IN.test(type)) addRun(t, s);
    if (isFactory(s) && RUN_OUT.test(type)) addRun(s, t);
  }
  const byBrand = new Map();
  for (const [f, m] of clients) for (const c of m.keys()) {
    if (!byBrand.has(c)) byBrand.set(c, []);
    byBrand.get(c).push(f);
  }
  const model = { byId, clients, runBy, byBrand };
  cache.set(links, model);
  return model;
}

function peopleModel(nodes, links) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const people = nodes.filter((n) => n.type === 'person');
  const rows = people.map((p) => {
    const cats = { founded: new Map(), runs: new Map(), makes: new Map(), family: new Map(), earlier: new Map() };
    for (const l of links) {
      const s = idOf(l.source), t = idOf(l.target), label = String(l.type || '').trim();
      const other = s === p.id ? t : t === p.id ? s : null;
      if (!other || !byId.has(other)) continue;
      const o = byId.get(other);
      let cat;
      if (o.type === 'person') cat = 'family';
      else if (/histor|former|past|early blends/i.test(label)) cat = 'earlier';
      else if (/found|created|established|revived|released|opened|originated/i.test(label)) cat = 'founded';
      else if (/operat|own|leadership|president|manager|VP /i.test(label)) cat = 'runs';
      else if (/blend|manufactur|produc|made|oversight|consult|collaborat|co-brand|factory partnership/i.test(label)) cat = 'makes';
      else if (/partner/i.test(label)) cat = 'runs';
      else cat = 'earlier';
      cats[cat].set(other, label);
    }
    // A tie only shows once: founded beats runs beats makes.
    for (const [id] of cats.founded) { cats.runs.delete(id); cats.makes.delete(id); }
    for (const [id] of cats.runs) cats.makes.delete(id);
    return { p, cats };
  });
  return { byId, rows };
}

function makeHelpers({ esc, nodeLink, getNotes }) {
  // Columns that hold a short number get their own class so only they stay on one line.
  const NUM_HEADS = new Set(['Steps', 'All below it', 'Brands', 'Count']);
  const numClass = (h) => (NUM_HEADS.has(h) ? ' class="guide-table__num"' : '');
  // Every body cell carries its column header as data-label so phones can stack each row as a card.
  const table = (caption, head, body) => '<div class="guide-table-wrap' + (head.length >= 5 ? ' guide-table-wrap--cards' : '') + '"><table class="guide-table"><caption class="sr-only">' + esc(caption) + '</caption><thead><tr>' +
    head.map((h) => '<th scope="col"' + numClass(h) + '>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>\n' +
    body.map((r) => { let i = 0; return r.replace(/<td>/g, () => { const h = head[++i]; return '<td data-label="' + esc(h) + '"' + numClass(h) + '>'; }); }).join('\n') + '\n</tbody></table></div>';
  const row = (first, cells) => '<tr><th scope="row">' + first + '</th>' + cells.map((c) => '<td>' + c + '</td>').join('') + '</tr>';
  const list = (byId, ids, empty = 'Not listed') => (ids.length ? ids.map((id) => nodeLink(byId, id)).join(', ') : empty);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  // Edge labels can carry year ranges written with en dashes; the site style uses words instead.
  const plain = (s) => String(s).replace(/(\d{4})\s*[\u2013\u2014]\s*\)/g, '$1 onward)').replace(/(\d{4})\s*[\u2013\u2014]\s*(\w+)/g, '$1 to $2').replace(/\s*[\u2013\u2014]\s*/g, ' to ');
  const byName = (byId) => (a, b) => byId.get(a).name.localeCompare(byId.get(b).name);

  const clientCell = (m, f, limit = 10) => {
    const ids = [...(m.clients.get(f) || new Map()).keys()].sort(byName(m.byId));
    const shown = ids.slice(0, limit);
    const ownBrand = (m.runBy.get(f) || []).some((id) => ['brand', 'company'].includes(m.byId.get(id).type));
    const empty = ownBrand ? 'Its operator\'s own brands' : 'No current brands recorded';
    return { html: shown.length ? shown.map((id) => nodeLink(m.byId, id)).join(', ') + (ids.length > shown.length ? ' and ' + (ids.length - shown.length) + ' more' : '') : empty, ids: shown };
  };

  const nameKind = (name) => {
    if (/^Tabacalera\b/.test(name)) return 'tabacalera';
    if (/^Tabacos\b/.test(name)) return 'tabacos';
    if (/F[\u00e1a]brica/.test(name)) return 'fabrica';
    if (/^[A-Z]{3,}\b/.test(name) || /^(Tabadom|Tabolisa)\b/.test(name)) return 'acronym';
    return 'other';
  };
  const placeOf = (name) => { const m = name.match(/\(([^)]+)\)\s*$/); return m ? m[1] : ''; };
  const restOf = (name) => name.replace(/^(Tabacalera|Tabacos|F[\u00e1a]brica de Tabacos|F[\u00e1a]brica)\s+/i, '').replace(/\s*\([^)]*\)\s*$/, '');

  return {
    factories(model, nodes, links, arg) {
      const m = factoryModel(nodes, links);
      const fs = nodes.filter((n) => n.type === 'factory' && n.country === arg).sort((a, b) => a.name.localeCompare(b.name));
      if (!fs.length) throw new Error('guides: no factories for country "' + arg + '"');
      const ids = new Set();
      const body = fs.map((f) => {
        ids.add(f.id);
        const runIds = (m.runBy.get(f.id) || []).slice(0, 2);
        runIds.forEach((id) => ids.add(id));
        const c = clientCell(m, f.id);
        c.ids.forEach((id) => ids.add(id));
        return row(nodeLink(m.byId, f.id), [list(m.byId, runIds), c.html]);
      });
      return { html: table('Factories in ' + COUNTRY_NAMES[arg] + ' and the brands made there, from the Cigar Nexus graph', ['Factory', 'Run or founded by', 'Brands made here'], body), ids };
    },
    sharedFactories(model, nodes, links, arg) {
      const m = factoryModel(nodes, links);
      const min = Number(arg) || 3;
      const fs = [...m.clients.keys()].filter((f) => m.clients.get(f).size >= min)
        .sort((a, b) => m.clients.get(b).size - m.clients.get(a).size || m.byId.get(a).name.localeCompare(m.byId.get(b).name));
      const ids = new Set();
      const body = fs.map((f) => {
        ids.add(f);
        const runIds = (m.runBy.get(f) || []).slice(0, 2);
        runIds.forEach((id) => ids.add(id));
        const c = clientCell(m, f, 12);
        c.ids.forEach((id) => ids.add(id));
        return row(nodeLink(m.byId, f), [esc(COUNTRY_NAMES[m.byId.get(f).country] || ''), list(m.byId, runIds), c.html, String(m.clients.get(f).size)]);
      });
      return { html: table('Factories that make three or more brands, from the Cigar Nexus graph', ['Factory', 'Country', 'Run or founded by', 'Brands made here', 'Brands'], body), ids };
    },
    multiFactoryBrands(model, nodes, links, arg) {
      const m = factoryModel(nodes, links);
      const min = Number(arg) || 2;
      const bs = [...m.byBrand.keys()].filter((b) => m.byBrand.get(b).length >= min)
        .sort((a, b) => m.byBrand.get(b).length - m.byBrand.get(a).length || m.byId.get(a).name.localeCompare(m.byId.get(b).name));
      const ids = new Set();
      const body = bs.map((b) => {
        ids.add(b);
        const fs = m.byBrand.get(b).slice().sort(byName(m.byId));
        fs.forEach((id) => ids.add(id));
        return row(nodeLink(m.byId, b), [list(m.byId, fs), String(fs.length)]);
      });
      return { html: table('Brands made at two or more factories, from the Cigar Nexus graph', ['Brand', 'Factories', 'Count'], body), ids };
    },
    people(model, nodes, links) {
      const pm = peopleModel(nodes, links);
      const ids = new Set();
      const cell = (map) => { const arr = [...map.keys()].sort(byName(pm.byId)); arr.forEach((id) => ids.add(id)); return list(pm.byId, arr, 'None'); };
      const rows = pm.rows.slice().sort((a, b) => a.p.name.localeCompare(b.p.name));
      const body = rows.map(({ p, cats }) => {
        ids.add(p.id);
        return row(nodeLink(pm.byId, p.id), [cell(cats.founded), cell(cats.runs), cell(cats.makes), cell(cats.family), cell(cats.earlier)]);
      });
      return { html: table('People on the Cigar Nexus map and what they founded, run, make and are linked to', ['Person', 'Founded or created', 'Runs or owns', 'Makes, blends or collaborates with', 'Family and partners', 'Earlier or other ties'], body), ids };
    },
    peopleFactories(model, nodes, links) {
      const pm = peopleModel(nodes, links);
      const ids = new Set();
      const body = [];
      for (const { p, cats } of pm.rows.slice().sort((a, b) => a.p.name.localeCompare(b.p.name))) {
        for (const cat of ['founded', 'runs', 'makes']) {
          for (const [id, label] of cats[cat]) {
            if (pm.byId.get(id).type !== 'factory') continue;
            ids.add(p.id); ids.add(id);
            body.push(row(nodeLink(pm.byId, p.id), [nodeLink(pm.byId, id), esc(cap(plain(label)))]));
          }
        }
      }
      return { html: table('People tied to factories on the Cigar Nexus map', ['Person', 'Factory', 'Tie on the map'], body), ids };
    },
    decoder(model, nodes, links, arg) {
      const notes = getNotes();
      const fs = nodes.filter((n) => n.type === 'factory' && nameKind(n.name) === arg).sort((a, b) => a.name.localeCompare(b.name));
      if (!fs.length) throw new Error('guides: no factory names of kind "' + arg + '"');
      const ids = new Set();
      const byId = new Map(nodes.map((n) => [n.id, n]));
      const tail = (f) => restOf(f.name).replace(/\s+S\.(A|R\.L)\.?$/, '');
      const paren = (f) => (placeOf(f.name) ? ' In parentheses: ' + placeOf(f.name) + '.' : '');
      const auto = {
        tabacalera: (f) => 'Tabacalera means a tobacco company. Here it is followed by ' + tail(f) + '.' + paren(f),
        tabacos: (f) => 'Tabacos means tobaccos. Here it is followed by ' + tail(f) + '.' + paren(f),
        fabrica: () => 'F\u00e1brica means factory.',
        acronym: (f, hasNote) => (hasNote ? '' : 'An acronym or shortened company name.'),
        other: () => 'A brand, family or place name.',
      };
      const body = fs.map((f) => {
        ids.add(f.id);
        const note = notes[f.id] || '';
        const text = (auto[arg](f, !!note) + ' ' + note).trim();
        return row(nodeLink(byId, f.id), [esc(COUNTRY_NAMES[f.country] || ''), esc(text)]);
      });
      return { html: table('Factory names of one kind, decoded from the Cigar Nexus graph', ['Factory', 'Country', 'What the name tells you'], body), ids };
    },
  };
}

function extraStats(nodes, links) {
  const m = factoryModel(nodes, links);
  const pm = peopleModel(nodes, links);
  const factories = nodes.filter((n) => n.type === 'factory');
  const linked = new Set();
  let founders = 0;
  for (const { p, cats } of pm.rows) {
    if (cats.founded.size) founders += 1;
    for (const k of ['founded', 'runs', 'makes', 'earlier']) for (const id of cats[k].keys()) linked.add(id);
  }
  const kinds = new Set();
  let acronyms = 0;
  return {
    factories: factories.length,
    factoryCountries: new Set(factories.map((f) => f.country)).size,
    brandsTraced: m.byBrand.size,
    sharedFactories: [...m.clients.values()].filter((c) => c.size >= 3).length,
    multiFactoryBrands: [...m.byBrand.values()].filter((f) => f.length >= 2).length,
    people: pm.rows.length,
    peopleLinks: linked.size,
    founders,
    namePatterns: 5,
    acronymNames: factories.filter((f) => /^[A-Z]{3,}\b/.test(f.name) || /^(Tabadom|Tabolisa)\b/.test(f.name)).length,
  };
}

module.exports = { makeHelpers, extraStats, factoryModel, peopleModel, COUNTRY_NAMES };
