/**
 * One-line plain answer under the H1 of /node/<id>/ pages.
 *
 * Everything here is derived from the relationship graph in data.js. Nothing is
 * guessed: a row exists only when a link with a known, current meaning backs it.
 * Link types are free text, so each row uses an explicit whitelist of phrases.
 * Anything historical, planned, or date-ranged is skipped.
 *
 * Only nodes in QUICK_FACTS_ALLOWLIST get an answer line. Expand the list after the
 * facts for each page have been checked by a human.
 * NOT_CURRENT is also used by the header summary in generate-node-pages.js.
 */

const QUICK_FACTS_ALLOWLIST = new Set([
  // Brand and company pages with who owns / who makes / where made demand (Search Console)
  'rockypatel', 'rakeshpatel', 'diesel', 'gurkha', 'macanudo', 'davidoff',
  'ashton', 'camacho', 'cao', 'partagas_nc', 'mayflower', 'myfather', 'agingroom', 'drewestate',
  // People pages
  'petejohnson', 'pepin', 'erikespinosa', 'nestorplasencia', 'carlitofuente'
]);

const COUNTRY_LABEL = {
  usa: 'United States', dominican: 'Dominican Republic', 'costa rica': 'Costa Rica',
  nicaragua: 'Nicaragua', honduras: 'Honduras', mexico: 'Mexico', cuba: 'Cuba',
  switzerland: 'Switzerland', denmark: 'Denmark', belgium: 'Belgium'
};

// Past, planned, or date-bounded relationships never become a fact.
const NOT_CURRENT = /historic|planned|originally|early|formerly|former\b|before|\bto \d{4}\b|\(\s*to \d{4}|\d{4}\s*[\u2013\u2014-]\s*\d{2,4}/i;

// Generic "X is made at place" phrases. Direction is explicit per phrase.
//   placeOnTarget: link is brand -> place.  placeOnSource: link is place -> brand.
const MADE_AT_TARGET = /^(manufactured at|manufactures at|handmade at|production at|produced at|manufactured by|produced by)$/i;
const MADE_AT_SOURCE = /^manufactures$/i;
// Line-specific production: "Gurkha 125th produced at" (brand -> place), "manufactures (Heritage)" (place -> brand)
const MADE_AT_TARGET_LINES = /^(.+?) produced at$/i;
const MADE_AT_SOURCE_LINES = /^manufactures \((.+)\)$/i;

const OWNED_BY_OUT = /^(owned by|subsidiary of|brand of)\b/i;   // source is owned, target is owner
const OWNS_OUT = /^owns\b/i;                                     // source is owner, target is owned
const SOLD_BY_OUT = /^sold by$/i;                                // source is sold by target
const FOUNDED_BY_OUT = /^(founded by|co-founded by|founded by \/ family leadership|founded and led by)$/i;
const FOUNDED_OUT = /^(founded|co-founded)$/i;                   // source founded target
const BLENDED_BY_OUT = /^blended by$/i;
const BLENDS_OUT = /^blends$/i;
const OPERATES_OUT = /^operates$/i;
const PRESIDENT_OUT = /^president\b/i;
const CREATED_OUT = /^created$/i;
const MAKES_FOR_OUT = /^manufactures for$/i;                    // source makes cigars for target

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function countryLabel(c) {
  if (!c) return '';
  const k = String(c).toLowerCase();
  return COUNTRY_LABEL[k] || '';
}

function makeIndex(nodes, links) {
  const byId = new Map(nodes.map(n => [n.id, n]));
  const L = links.map(l => ({
    source: l.source && l.source.id ? l.source.id : l.source,
    target: l.target && l.target.id ? l.target.id : l.target,
    type: String(l.type || '').trim()
  })).filter(l => l.type && !NOT_CURRENT.test(l.type));
  return { byId, L };
}

// Collect nodes related to `id`. outRe matches link.type when id is the source (other = target).
// inRe matches when id is the target (other = source). Order follows data.js. Duplicates dropped.
function related(ix, id, outRe, inRe, okNode, okType) {
  const seen = new Set();
  const out = [];
  ix.L.forEach(l => {
    let other = null;
    if (l.source === id && outRe && outRe.test(l.type)) other = l.target;
    else if (l.target === id && inRe && inRe.test(l.type)) other = l.source;
    if (!other || other === id || seen.has(other)) return;
    if (okType && !okType(l.type)) return;
    const n = ix.byId.get(other);
    if (!n || (okNode && !okNode(n))) return;
    seen.add(other);
    out.push(n);
  });
  return out;
}

// Types such as "owned by (Levin family / Ashton)" name two possible owners in parentheses. Skip them.
const ambiguousFree = t => !/\([^)]*\/[^)]*\)/.test(t);
const isOrg = n => n.type === 'company' || n.type === 'brand';
const isPlace = n => n.type === 'factory' || n.type === 'brand';

// Places where `id` (a brand, company, or person) is made. Generic phrases first;
// line-specific phrases add a qualifier (e.g. "Sunday Gravy") unless the place is already generic.
function madeAt(ix, id) {
  const places = new Map(); // placeId -> { node, lines: Set, generic: bool }
  const add = (n, line) => {
    if (!n || !isPlace(n) || n.id === id) return;
    if (!places.has(n.id)) places.set(n.id, { node: n, lines: new Set(), generic: false });
    const p = places.get(n.id);
    if (line) p.lines.add(line); else p.generic = true;
  };
  ix.L.forEach(l => {
    if (l.source === id) {
      if (MADE_AT_TARGET.test(l.type)) add(ix.byId.get(l.target), null);
      else {
        const m = l.type.match(MADE_AT_TARGET_LINES);
        if (m) add(ix.byId.get(l.target), m[1]);
      }
    } else if (l.target === id) {
      if (MADE_AT_SOURCE.test(l.type)) add(ix.byId.get(l.source), null);
      else {
        const m = l.type.match(MADE_AT_SOURCE_LINES);
        if (m) add(ix.byId.get(l.source), m[1]);
      }
    }
  });
  const arr = [...places.values()];
  // generic places first, then line-specific, each in data order
  return arr.filter(p => p.generic).concat(arr.filter(p => !p.generic));
}

function placeItem(p) {
  const c = countryLabel(p.node.country);
  const nameHasCountry = c && p.node.name.toLowerCase().endsWith(`(${c.toLowerCase()})`);
  const note = !p.generic && p.lines.size ? [...p.lines].join(', ') : '';
  return { node: p.node, suffix: c && !nameHasCountry ? `, ${c}` : '', note };
}

function nodeItems(nodes) { return nodes.map(n => ({ node: n, suffix: '', note: '' })); }

// Rows for the facts box. Returns [{ label, items:[{node,suffix,note}] }]
function collectFacts(node, nodes, links) {
  const ix = makeIndex(nodes, links);
  const id = node.id;
  const rows = [];
  const add = (label, items) => { if (items && items.length) rows.push({ label, items }); };

  if (node.type === 'person') {
    const founded = related(ix, id, FOUNDED_OUT, FOUNDED_BY_OUT, isOrg);
    const foundedCo = ix.L.filter(l => (l.source === id && /^co-founded$/i.test(l.type)) || (l.target === id && /^co-founded by$/i.test(l.type)))
      .map(l => ix.byId.get(l.source === id ? l.target : l.source));
    const coIds = new Set(foundedCo.filter(Boolean).map(n => n.id));
    add('Founded', nodeItems(founded.filter(n => !coIds.has(n.id))));
    add('Co-founded', nodeItems(founded.filter(n => coIds.has(n.id))));
    add('President of', nodeItems(related(ix, id, PRESIDENT_OUT, null, isOrg)));
    add('Operates', related(ix, id, OPERATES_OUT, null, n => n.type === 'factory')
      .map(n => placeItem({ node: n, lines: new Set(), generic: true })));
    add('Created', nodeItems(related(ix, id, CREATED_OUT, null, isOrg)));
    add('Blends', nodeItems(related(ix, id, null, BLENDED_BY_OUT, isOrg).concat(related(ix, id, BLENDS_OUT, null, isOrg))));
    add('Makes cigars for', nodeItems(related(ix, id, MAKES_FOR_OUT, null, isOrg)));
    return rows;
  }

  if (node.type === 'factory') {
    add('Owned by', nodeItems(related(ix, id, OWNED_BY_OUT, OWNS_OUT, n => n.type !== 'factory')));
    add('Founded by', nodeItems(related(ix, id, FOUNDED_BY_OUT, FOUNDED_OUT, n => n.type === 'person' || n.type === 'company')));
    const makes = [];
    ix.L.forEach(l => {
      let brandId = null;
      if (l.target === id && MADE_AT_TARGET.test(l.type)) brandId = l.source;
      else if (l.source === id && MADE_AT_SOURCE.test(l.type)) brandId = l.target;
      if (!brandId) return;
      const b = ix.byId.get(brandId);
      if (b && isOrg(b) && !makes.includes(b)) makes.push(b);
    });
    add('Makes', nodeItems(makes));
    return rows;
  }

  // brand or company
  const owners = related(ix, id, OWNED_BY_OUT, OWNS_OUT, n => n.type !== 'factory');
  add('Owned by', nodeItems(owners));
  if (!owners.length) add('Sold by', nodeItems(related(ix, id, SOLD_BY_OUT, null, isOrg)));
  add('Owns', related(ix, id, OWNS_OUT, OWNED_BY_OUT, n => n.type !== 'person', ambiguousFree)
    .map(n => (n.type === 'factory' ? placeItem({ node: n, lines: new Set(), generic: true }) : { node: n, suffix: '', note: '' })));
  add('Founded by', nodeItems(related(ix, id, FOUNDED_BY_OUT, FOUNDED_OUT, n => n.type === 'person' || n.type === 'company')));
  add('Made at', madeAt(ix, id).map(placeItem));
  add('Blended by', nodeItems(related(ix, id, BLENDED_BY_OUT, BLENDS_OUT, n => n.type === 'person')));
  return rows;
}

function joinList(names) {
  if (names.length <= 1) return names.join('');
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

const COUNTRY_PHRASE = { usa: 'the United States', dominican: 'the Dominican Republic' };
function countryPhrase(node) {
  const k = String(node.country || '').toLowerCase();
  return COUNTRY_PHRASE[k] || countryLabel(node.country);
}
function cleanPlaceName(node) {
  const c = countryLabel(node.country);
  return c ? node.name.replace(new RegExp(`\\s*\\(${c}\\)$`, 'i'), '') : node.name;
}
// "A and B in Nicaragua", or "A (Nicaragua) and B (Honduras)" when countries differ.
function placesPhrase(nodes) {
  const names = nodes.map(cleanPlaceName);
  const countries = [...new Set(nodes.map(countryPhrase))];
  if (countries.length === 1 && countries[0]) return `${joinList(names)} in ${countries[0]}`;
  return joinList(nodes.map((n, i) => (countryPhrase(n) ? `${names[i]} (${countryPhrase(n)})` : names[i])));
}

// People pages where the page prose and the graph edge wording differ. The prose is the
// source of truth here. Each builder still reads names from the graph.
const PERSON_OVERRIDES = {
  // Prose: "owner of Tatuaje (2003) and co-founder of L'Atelier (2012)". The graph says "founded by" for both.
  petejohnson: (n, nm, ix) => {
    const tat = nm('tatuaje'), lat = nm('latelier');
    if (!tat || !lat) return null;
    const place = madeAt(ix, 'latelier').filter(p => p.generic);
    const made = place.length === 1 ? `; ${lat.name} is made at ${placesPhrase([place[0].node])}` : '';
    return `${n.name} is the owner of ${tat.name} and a co-founder of ${lat.name}${made}`;
  },
  // Prose: "leads the Plasencia family's tobacco and cigar business". The graph says "founded by / family leadership".
  nestorplasencia: (n, nm) => {
    const co = nm('plasencia');
    return co ? `${n.name} leads ${co.name}, the Plasencia family's tobacco and cigar business` : null;
  }
};

function personSentence(node, nodes, links) {
  const ix = makeIndex(nodes, links);
  const nm = id => ix.byId.get(id);
  const override = PERSON_OVERRIDES[node.id];
  if (override) {
    const t = override(node, nm, ix);
    return t ? `${t}.` : '';
  }
  const rows = collectFacts(node, nodes, links);
  const by = label => (rows.find(r => r.label === label) || { items: [] }).items.map(i => i.node);
  const name = n => n.name;
  const parts = [];
  const founded = by('Founded');
  const co = by('Co-founded');
  const pres = by('President of');
  const ops = by('Operates');
  const created = by('Created');
  const blends = by('Blends');
  const makesFor = by('Makes cigars for');
  if (founded.length) parts.push(`founded ${joinList(founded.map(name))}`);
  if (co.length) parts.push(`co-founded ${joinList(co.map(name))}`);
  if (pres.length) parts.push(`is president of ${joinList(pres.map(name))}`);
  if (ops.length) parts.push(`operates ${joinList(ops.map(name))}`);
  if (created.length) parts.push(`created ${joinList(created.map(name))}`);
  if (blends.length) parts.push(`blends ${joinList(blends.map(name))}`);
  if (makesFor.length) parts.push(`makes cigars for ${joinList(makesFor.map(name))}`);
  if (!parts.length) return '';
  const verbs = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')}${parts.length > 2 ? ',' : ''} and ${parts[parts.length - 1]}`;
  let sentence = `${node.name} ${verbs}`;

  // Made-at clause: only for founded brands with exactly one generic place.
  const foundedAll = founded.concat(co);
  const clauses = [];
  foundedAll.forEach(b => {
    const generic = madeAt(ix, b.id).filter(p => p.generic);
    if (generic.length === 1) clauses.push({ b, place: generic[0].node });
  });
  if (clauses.length === 1 && foundedAll.length === 1) {
    sentence += `; its cigars are made at ${placesPhrase([clauses[0].place])}`;
  } else if (clauses.length) {
    sentence += clauses.slice(0, 2).map(c => `; ${c.b.name} is made at ${placesPhrase([c.place])}`).join('');
  }
  return sentence.endsWith('.') ? sentence : `${sentence}.`;
}

// Brand and company pages: owner or seller, maker, founder, owned brands. Current edges only.
function brandSentence(node, nodes, links) {
  const rows = collectFacts(node, nodes, links);
  const get = label => (rows.find(r => r.label === label) || { items: [] }).items;
  const owners = get('Owned by').map(i => i.node).filter(n => n.type !== 'person').slice(0, 2);
  const sold = get('Sold by').map(i => i.node).slice(0, 2);
  const founders = get('Founded by').map(i => i.node).slice(0, 2);
  const owns = get('Owns').map(i => i.node).slice(0, 3);
  const made = get('Made at');
  const generic = made.filter(i => !i.note).map(i => i.node).slice(0, 2);
  const lined = made.filter(i => i.note);

  const preds = {};
  if (owners.length) preds.own = { verb: 'is', text: `is owned by ${joinList(owners.map(n => n.name))}` };
  else if (sold.length) preds.own = { verb: 'is', text: `is sold by ${joinList(sold.map(n => n.name))}` };
  if (generic.length) {
    preds.made = { verb: 'is', text: `is made at ${placesPhrase(generic)}${lined.length ? ', among other factories' : ''}` };
  }
  if (founders.length) preds.founded = { verb: 'was', text: `was founded by ${joinList(founders.map(n => n.name))}` };
  if (owns.length) {
    const factories = owns.filter(n => n.type === 'factory');
    const others = owns.filter(n => n.type !== 'factory');
    const bits = [];
    if (others.length) bits.push(joinList(others.map(n => n.name)));
    if (factories.length) bits.push(placesPhrase(factories));
    preds.owns = { verb: 'owns', text: `owns ${bits.join(' and ')}` };
  }
  // Need a real who-owns / who-makes / who-founded answer, not only a list of owned brands.
  if (!preds.own && !preds.made && !preds.founded && !lined.length) return '';
  const chosen = ['own', 'made', 'founded', 'owns'].filter(k => preds[k]).slice(0, 3);
  const order = ['own', 'founded', 'owns', 'made'].filter(k => chosen.includes(k));
  let text = '';
  order.forEach((k, i) => {
    let t = preds[k].text;
    const prev = i > 0 ? preds[order[i - 1]] : null;
    if (prev && prev.verb === 'is' && preds[k].verb === 'is') t = t.replace(/^is /, '');
    const sep = i === 0 ? ' ' : (i === order.length - 1 ? (order.length > 2 ? ', and ' : ' and ') : ', ');
    text += sep + t;
  });
  let sentence = `${node.name}${text}`;
  if (!generic.length && lined.length) {
    const clauses = lined.slice(0, 2).map(i => {
      const lines = i.note.split(', ');
      const place = placesPhrase([i.node]);
      return lines.length === 1
        ? `its ${lines[0]} line is made at ${place}`
        : `${joinList(lines)} are made at ${place}`;
    });
    sentence += (order.length ? '; ' : ' ') + clauses.join('; ');
    if (!order.length) sentence = `${node.name}'s ${clauses[0].replace(/^its /, '')}`;
  }
  return sentence.endsWith('.') ? sentence : `${sentence}.`;
}

// One plain sentence under the H1, built only from current graph edges (see collectFacts).
function buildAnswerLine(node, nodes, links) {
  if (!QUICK_FACTS_ALLOWLIST.has(node.id)) return '';
  const sentence = node.type === 'person' ? personSentence(node, nodes, links) : brandSentence(node, nodes, links);
  return sentence ? `<p class="answer-line">${esc(sentence)}</p>` : '';
}

module.exports = { QUICK_FACTS_ALLOWLIST, NOT_CURRENT, buildAnswerLine, collectFacts };
