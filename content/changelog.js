/**
 * Entries for /changelog.html (built by scripts/generate-changelog-page.js). Newest first.
 *
 * Public-facing only: list what cigar readers can see and use (guides, profiles, factory
 * connections, events, filters, share cards). Leave out SEO, crawling, sitemap, deploy and
 * other behind-the-scenes work. Dates are the real ship dates from git log.
 * Links use [text](/path) and are checked at build time. Rebuild with
 * node scripts/generate-node-pages.js. The generator rejects em and en dashes.
 */
module.exports = [
  {
    date: '2026-12-28',
    title: 'Visual refresh, quick search and new Dominican profiles',
    items: [
      'Refreshed the site with a new dark Humidor Atelier look across the [interactive map](/), [directory](/directory.html), [guides](/guides/), [events](/events/), profile pages and share preview cards.',
      'Added a compact Filters menu on the map and a keyboard quick-jump bar (Cmd-K or /) to jump straight to any brand, factory, person or guide from anywhere on the site.',
      'Added [DAVTIAN Premium Cigars](/node/davtian/), [Prima Tabac (Villa González)](/node/primatabac/) and founder [David Davtian](/node/daviddavtian/) to the map with verified connections and official imagery.',
      'Improved mobile reading on [Guides](/guides/) tables so wider comparison tables stack cleanly on phones without horizontal scrolling.',
    ],
  },
  {
    date: '2026-12-21',
    title: 'Guides, deeper profiles and a new footer',
    items: [
      'Launched [Guides](/guides/) with five long-form reference guides: [who owns each cigar brand](/guides/who-owns-cigar-brands/), [where premium cigars are made](/guides/where-premium-cigars-are-made/), [brands made at the same factory](/guides/cigar-brands-made-in-the-same-factory/), [cigar families and master blenders](/guides/cigar-families-and-master-blenders/) and [how to read a cigar factory name](/guides/cigar-factory-names-explained/).',
      'Profile pages now show a "Featured in guides" section, so you can jump from any brand, factory or person to the guides that cover them.',
      'Expanded the [TABADEX](/node/tabadex/) and [General Cigar Dominicana](/node/generalcigardominicana/) profiles and added [Quesada Cigars](/node/quesada/) with verified connections.',
      'New multi-column footer with quick links to every section, and this changelog.',
    ],
  },
  {
    date: '2026-12-16',
    title: 'Clearer factory facts',
    items: [
      'Added [General Cigar Dominicana](/node/generalcigardominicana/) and [TABADEX](/node/tabadex/) to the map, along with 11 previously missing, verified brand-to-factory connections.',
      'Profile headers now say which product line is made at which factory, instead of implying a whole brand is made there.',
    ],
  },
  {
    date: '2026-12-11',
    title: 'Instagram',
    items: [
      'Cigar Nexus is now on Instagram at @cigarnexus, linked next to X in the header, the footer and the About page.',
    ],
  },
  {
    date: '2026-12-08',
    title: 'Quick answers and clearer ownership',
    items: [
      'Added a one-sentence answer under the headline on selected profiles, and separated "Sold by" from "Owned by" in profile headers.',
      'Recorded that General Cigar Co. owns Macanudo, CAO and Partagas (non-Cuban).',
    ],
  },
  {
    date: '2026-12-07',
    title: 'Easier to read',
    items: [
      'Higher-contrast text, more consistent type sizes and clearer keyboard focus across the site, plus a skip-to-content link on every page.',
    ],
  },
  {
    date: '2026-12-01',
    title: 'Events calendar and contact form',
    items: [
      'Launched the [events calendar](/events/) with 20 cigar festivals and 6 festival guide pages.',
      'Added a [contact form](/contact.html), and "Report a correction" links now open it with the page already filled in.',
    ],
  },
  {
    date: '2026-11-11',
    title: 'Mexico on the map',
    items: [
      'Added Tabacalera Turrent, Casa Turrent and Te-Amo Mexico, plus Mexico and Costa Rica country filters on the homepage map.',
    ],
  },
  {
    date: '2026-10-14',
    title: 'Share cards and a big accuracy pass',
    items: [
      'Every profile now has its own branded share card, so links look sharp on Discord, X, Facebook and similar apps.',
      'Rewrote and expanded dozens of profiles, answer first and checked against sources, and corrected several factory mappings and claims along the way.',
      'Audited and corrected product lines on 60 brand profiles against official line names.',
    ],
  },
  {
    date: '2026-10-09',
    title: 'Cigar Nexus on X',
    items: [
      'Added the @cigarnexus X account to the site.',
    ],
  },
  {
    date: '2026-08-27',
    title: 'Industry directory, privacy and disclosures',
    items: [
      'Added a plain-HTML [industry directory](/directory.html) listing all 174 profiles at the time, grouped by type.',
      'Added the [Privacy](/privacy.html) and [Disclosures](/disclosures.html) pages.',
    ],
  },
  {
    date: '2026-08-12',
    title: 'Themed 404 page',
    items: [
      'Lost pages now land on a themed 404 that points you to useful places on the map.',
    ],
  },
  {
    date: '2026-07-28',
    title: 'Share and report buttons',
    items: [
      'Added a Share button to profile pages and a Report a correction link to the map drawer and profiles.',
    ],
  },
  {
    date: '2026-06-07',
    title: 'Researched write-ups for every profile',
    items: [
      'Wrote researched profile copy in four waves (brands, factories, people and companies) until every profile on the map had its own.',
      'Added a mobile search overlay with tappable results.',
    ],
  },
  {
    date: '2026-06-06',
    title: 'A page for every profile',
    items: [
      'Every node on the map now has its own dedicated profile page, with deep links from the map drawer.',
    ],
  },
  {
    date: '2026-05-28',
    title: 'Custom domain',
    items: [
      'Moved the site to cigarnexus.app.',
    ],
  },
  {
    date: '2026-05-27',
    title: 'Launch',
    items: [
      'Published the first version of the interactive map of the premium cigar industry, with researched descriptions for every node, filters and search.',
      'Added the [About](/about.html) page.',
    ],
  },
];
