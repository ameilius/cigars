/**
 * Long-form guides for /guides/ (hub) and /guides/<slug>/.
 * Built by scripts/generate-guide-pages.js.
 *
 * Prose links to profiles with [[node-id|link text]]. Every id is checked against data.js at
 * build time, so a renamed or missing node fails the build instead of shipping a broken link.
 * Tables are generated from data.js (see TABLES in the generator), so they always match the map.
 * House rules: facts only, sourced on the linked profile pages, no em dashes.
 */
const AUTHOR = 'Cigar Nexus Editorial';

const HUB = {
  title: 'Cigar Industry Guides: Ownership, Factories and Brands | Cigar Nexus',
  metaDescription: 'Reference guides to the premium cigar industry, built on the Cigar Nexus map: who owns each brand, where cigars are made and who is behind them.',
  h1: 'Cigar industry guides',
  lede: 'Plain-language reference guides built on the Cigar Nexus map. Each one explains a single question about the premium cigar business and links every company, brand, factory and person it mentions to a full profile.',
  ogName: 'Cigar Industry Guides',
};

const GUIDES = {
  'who-owns-cigar-brands': {
    slug: 'who-owns-cigar-brands',
    title: 'Who Owns Your Cigar Brand? The Parent Companies Behind Premium Cigars',
    metaTitle: 'Who Owns Your Cigar Brand? Cigar Parent Companies | Cigar Nexus',
    metaDescription: 'See which parent companies own Macanudo, Davidoff, Montecristo, Drew Estate, Oliva and more, with ownership chains mapped from the Cigar Nexus graph.',
    summary: 'Which parent companies own which premium cigar brands, how the ownership chains work, and why owner, seller and maker are three different things.',
    datePublished: '2026-12-21',
    dateModified: '2026-12-21',
    dateLabel: 'Dec 21, 2026',
    ogChipLabels: ['Parent companies', 'Owned brands', 'Profiles mapped'],
    about: ['stg', 'oettinger', 'altadis', 'swisher', 'generalcigar', 'jcnewman'],
    intro: [
      'A cigar band names a brand. It rarely names the company that owns the brand, and it almost never names the factory that rolled the cigar. Those are three separate facts, and mixing them up is the most common mistake in cigar shopping. This guide covers the first one: who owns what. It follows the ownership links in the Cigar Nexus graph, and every company, brand and person below links to a profile with the details.',
      'The short answer is that a handful of groups own a large share of the famous non-Cuban names. [[stg|Scandinavian Tobacco Group]] owns Macanudo, CAO and non-Cuban Cohiba. [[oettinger|Oettinger Davidoff]] owns Davidoff, AVO, The Griffin\'s, Zino and Camacho. [[altadis|Altadis U.S.A.]] holds the U.S. rights to Montecristo and Romeo y Julieta. [[swisher|Swisher]] owns Drew Estate. Plenty of other respected names, from Padrón to Arturo Fuente, are still owned by the families that founded them.',
    ],
    sections: [
      {
        id: 'owner-seller-maker',
        heading: 'Owner, seller and maker are different jobs',
        paras: [
          'Start by separating the three roles. The owner holds the brand and makes the big decisions. The seller is the company whose reps put the cigar in shops. The maker is the factory. They can be three different companies. [[forged|Forged Cigar Co.]] is a sales and distribution division of STG, and it does not make cigars. [[ashton|Ashton]] belongs to the Levin family of Philadelphia, but its core cigars are rolled by the Fuente family at [[tabafuente|Tabacalera A. Fuente]], while [[laaromadecuba|La Aroma de Cuba]] and [[sancristobal|San Cristóbal]] are made by the García family at [[myfather|My Father]].',
          'Ownership tells you who to ask about the brand. The factory tells you what is in the box. This guide stays with ownership, and each profile links onward to the factory.',
        ],
      },
      {
        id: 'stg',
        heading: 'Scandinavian Tobacco Group: one parent, two sales arms',
        paras: [
          '[[stg|Scandinavian Tobacco Group]] (STG) is headquartered in Denmark and publicly listed. In the U.S. premium market it works through two divisions. [[generalcigar|General Cigar Co.]], whose roots run through Culbro and later Swedish Match, owns [[macanudo|Macanudo]], [[cao|CAO]], [[partagas_nc|Partagas]], [[lagloriacubana|La Gloria Cubana]] and the U.S. version of [[hoyonc|Hoyo de Monterrey]]. That makes it the clearest example of a multi-tier chain: Macanudo is owned by General Cigar Co., which is owned by STG.',
          'STG announced Forged in January 2021 as a second national sales network. In a reshuffle effective February 2, 2026, non-Cuban [[cohiba_nc|Cohiba]] and [[punch_nc|Punch]] moved to Forged, and Partagás and [[room101|Room101]] went to General. STG bought Room101 in 2022 and [[alecbradley|Alec Bradley]] in 2023, and it also owns [[diesel|Diesel]]. None of that moved ownership. Only the sales team changed, which is why a brand can change who sells it without changing who owns it.',
        ],
      },
      {
        id: 'oettinger-davidoff',
        heading: 'Oettinger Davidoff: a Swiss group with a nested brand',
        paras: [
          '[[oettinger|Oettinger Davidoff AG]] is based in Basel and traces its history to a cigar shop Max Oettinger opened there in 1875. It owns [[davidoff|Davidoff]], [[avo|AVO]], [[griffins|The Griffin\'s]], [[zino|Zino]] and [[camacho|Camacho]]. Cigar Nexus lists Zino and Camacho under both Davidoff and Oettinger Davidoff AG, which gives a second multi-tier chain: Camacho, then Davidoff, then Oettinger.',
          'Camacho also shows how a brand changes hands. The Eiroa family\'s company owned it until Oettinger bought the company and its Honduran factory in 2008. The Eiroas kept their farms, and the family today makes [[aladino|Aladino]].',
        ],
      },
      {
        id: 'altadis',
        heading: 'Altadis U.S.A.: the other Montecristo',
        paras: [
          '[[altadis|Altadis U.S.A.]] is the American premium arm associated with Tabacalera USA and Imperial Brands. It holds the U.S. trademark and sales rights to non-Cuban [[montecristonc|Montecristo]], [[ryjnc|Romeo y Julieta]], [[hupmannnc|H. Upmann]] and [[trinidadespiritu|Trinidad Espiritu]]. These are separate products from the Cuban cigars with the same names that Habanos S.A. sells, and the same is true of Hoyo de Monterrey above. When a famous Cuban name appears on a box made outside Cuba, check which company owns that version. STG, for example, does not own Montecristo or Romeo y Julieta in the U.S.',
        ],
      },
      {
        id: 'mid-size-groups',
        heading: 'Mid-size groups that bought brands',
        paras: [
          'Not every parent is a multinational. [[swisher|Swisher]], the Jacksonville maker of Swisher Sweets, agreed in October 2014 to buy [[drewestate|Drew Estate]], which stayed a subsidiary with its management intact. Drew Estate\'s lines include [[acid|Acid]], [[undercrown|Undercrown]], [[ligaprivada|Liga Privada]], [[herreraesteli|Herrera Estelí]] and [[deadwood|Deadwood]], and it rolls them at [[lagranfabrica|La Gran Fábrica]] in Estelí.',
          'The Belgian family company J. Cortès, led by [[fredvandermarliere|Fred Vandermarliere]], bought [[oliva|Oliva]] in a deal that closed on June 30, 2016. Oliva\'s portfolio includes [[seriev|Serie V]], [[cain|Cain]] and [[nub|NUB]]. Smaller deals follow the same pattern: [[zayayounan|Zaya Younan]] acquired [[elseptimo|El Septimo]] in 2019, and Nelson Alfonso\'s [[selectedtobacco|Selected Tobacco]] owns [[atabey|Atabey]] and [[byron|Byron]].',
        ],
      },
      {
        id: 'independents',
        heading: 'Independents still run by their founding families',
        paras: [
          'Many of the names smokers trust most have never been sold. [[padron|Padrón]] is a family-owned house that José Orlando Padrón founded in Miami in 1964. [[arturo|Arturo Fuente]] is led by Carlos Fuente Sr. and [[carlitofuente|Carlito Fuente]], with house production at Tabacalera A. Fuente. [[perdomo|Perdomo]] is run by [[nickperdomo|Nick Perdomo Jr.]] and rolled at its own factory in Estelí. [[plasencia|Plasencia]] has been a family grower and cigar maker since 1865. [[jcnewman|J.C. Newman]], founded in Cleveland in 1895, calls itself America\'s oldest family-owned premium cigar maker.',
          'Some independents own the brand and the blend but not the factory. [[foundation|Foundation Cigar Company]] is Nick Melillo\'s company. He blends the cigars and buys them finished from the factories that roll them.',
        ],
      },
      {
        id: 'ownership-tables',
        heading: 'Parent companies at a glance',
        paras: [
          'These tables are generated from the Cigar Nexus graph each time the site is built, so they always match the map. Each name links to its profile.',
        ],
        table: 'parents',
      },
      {
        id: 'ownership-chains',
        heading: 'Multi-tier ownership chains',
        paras: [
          'Some brands sit two or three steps below the company that ultimately controls them. Read each row from the brand on the left to the top owner on the right.',
        ],
        table: 'chains',
      },
      {
        id: 'owner-vs-seller',
        heading: 'Owner versus seller',
        paras: [
          'A brand\'s seller is not always its owner. These STG brands show the difference: STG owns them, and a sales division puts them in shops.',
        ],
        table: 'sellers',
      },
      {
        id: 'how-to-check',
        heading: 'How to check who owns any cigar brand',
        paras: [
          'Open the brand\'s profile and read the Owned by line in the header, then open the parent and repeat. Check the year. Ownership changes more often than factories do: Camacho in 2008, Drew Estate in 2014, Oliva in 2016, Room101 in 2022 and Alec Bradley in 2023. Treat any claim about who owns a brand with the date attached.',
          'Cigar Nexus is human-researched and says so where public facts are unclear. Every profile has a Report a correction link, and the whole picture is on the [[/|interactive map]] and in the [[/directory.html|industry directory]]. The brands and cigarmakers behind many of these companies also appear at the festivals on the [[/events/|events calendar]].',
        ],
      },
    ],
  },
};

module.exports = { AUTHOR, HUB, GUIDES };
