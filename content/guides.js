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
    ogChipKeys: ['owners', 'owned', 'nodes'],
    related: ['where-premium-cigars-are-made', 'cigar-brands-made-in-the-same-factory', 'cigar-families-and-master-blenders'],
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
  'where-premium-cigars-are-made': {
    slug: 'where-premium-cigars-are-made',
    title: 'Where Premium Cigars Are Made: A Factory Guide by Country',
    metaTitle: 'Where Premium Cigars Are Made: Factories by Country | Cigar Nexus',
    metaDescription: 'Premium cigar factories in Nicaragua, the Dominican Republic, Honduras, the U.S., Costa Rica and Mexico, with the brands made at each, mapped by Cigar Nexus.',
    summary: 'Which countries and factories make premium cigars, who runs each factory, and which brands are made there, country by country.',
    datePublished: '2026-12-21',
    dateModified: '2026-12-21',
    dateLabel: 'Dec 21, 2026',
    ogChipKeys: ['factories', 'factoryCountries', 'brandsTraced'],
    ogChipLabels: ['Factories mapped', 'Countries', 'Brands traced'],
    about: ['lagranfabrica', 'tabafuente', 'tabdegarcia', 'stgdanli', 'tabolisa'],
    related: ['cigar-brands-made-in-the-same-factory', 'cigar-factory-names-explained', 'who-owns-cigar-brands'],
    intro: [
      'A cigar band names a brand. The country and the factory behind it usually sit in the fine print, if they appear at all. This guide covers that second fact, where the cigars are made, for the six countries where the factories on the Cigar Nexus map operate: Nicaragua, the Dominican Republic, Honduras, the United States, Costa Rica and Mexico.',
      'Every factory below links to its profile, and each row lists the brands the map records as made there today. Factory and brand are different things. One factory often rolls for many brands, and one brand can be rolled in several places, which the [[/guides/cigar-brands-made-in-the-same-factory/|guide to shared factories]] explains. For who owns each brand, see the [[/guides/who-owns-cigar-brands/|ownership guide]].',
    ],
    sections: [
      {
        id: 'nicaragua',
        heading: 'Nicaragua: most of the factories on the map',
        paras: [
          'Most of the factories on the map are in Nicaragua, and most of those are in Estelí. They range from industrial campuses to rooms with a dozen people. [[lagranfabrica|La Gran Fábrica]] is Drew Estate\'s main factory and made roughly 160,000 cigars a day by 2020. [[tabolisa|Tabolisa]] is Oliva\'s complex, where capacity rose from 55,000 to 90,000 cigars a day when the main plant reopened in December 2019. [[perdomofactory|Tabacalera Perdomo]] reports about 15 million cigars a year, and [[tavicusa|TaviCusa]] is Rocky Patel\'s plant in Estelí.',
          'Some of the busiest rooms roll for other companies. [[ajfesteli|Tabacalera A.J. Fernández]] and its second plant, [[sanlotano|San Lotano]] in Ocotal, make cigars for many companies besides Fernández\'s own. [[nacsa|NACSA]] and [[joyafactory|Joya de Nicaragua]] together make everything [[dunbarton|Dunbarton]] sells. [[tabsa|TABSA]] is the factory of [[aganorsa|Aganorsa Leaf]], and [[caoamerican|American Caribbean Cigars]] was making about 5 million Gurkhas a year by 2016.',
          'Big groups and old families are here too. [[stgesteli|STG Estelí]] makes CAO\'s Nicaraguan lines, and [[plasenciaesteli|Plasencia Estelí]], nicknamed the Cathedral for its church-like design, belongs to the Plasencia family. Every Padrón is made at [[tabacoscubanica|Tabacos Cubanica]]. At the small end, [[lazona|La Zona]] works from a former colonial-style inn in downtown Estelí, and [[garmendia|Garmendia]] is the factory behind [[westtampa|West Tampa Tobacco Co.]]',
          'The table lists every Nicaraguan factory on the map, who runs it and the brands made there now.',
        ],
        table: 'factories:nicaragua',
      },
      {
        id: 'dominican-republic',
        heading: 'Dominican Republic: Santiago and the free zones',
        paras: [
          'Most Dominican factories on the map sit in or near Santiago de los Caballeros, many in free-trade zones. [[tabafuente|Tabacalera A. Fuente]] began in Zona Franca No. 1 in 1980 and by 2018 had four facilities there, rolling about 30 million cigars a year by hand. [[tabdegarcia|Tabacalera de García]] in La Romana opened in 1969 and, according to its owner, is the world\'s largest premium cigar factory. [[generalcigardominicana|General Cigar Dominicana]] makes Macanudo, and [[tabadom|Tabadom]] in Villa González makes Davidoff, AVO and The Griffin\'s.',
          'Family houses run deep. [[laaurorafactory|La Aurora]] opened its first factory in 1903 and is the country\'s oldest cigar company. [[lapalma|Tabacalera Palma]] was founded in 1925, [[lfdfactory|Tabacalera La Flor]] is the home of [[lfd|La Flor Dominicana]], and [[tabadex|TABADEX]] in Licey is the Quesada family\'s factory.',
          'A newer group of contract factories rolls for outside brands. [[lacarrillo|Casa Carrillo]] opened in April 2009, [[williamventura|Tabacalera William Ventura]] counts Caldwell as its first major client, [[pdr|PDR Cigars]] moved into its own factory in 2011, and [[laisla|Tabacalera La iSLA]] opened in December 2020. [[voneicken|Tabacalera Von Eicken]] belongs to a German family tobacco company that founded it in 2001.',
          'The table covers every Dominican factory on the map.',
        ],
        table: 'factories:dominican',
      },
      {
        id: 'honduras',
        heading: 'Honduras: Danlí, El Paraíso and Copán',
        paras: [
          'Honduras has fewer factories on the map, but they carry long histories. [[stgdanli|STG Danlí]], listed as HATSA, was started around 1964 by Frank Llaneza of Villazon & Co. after the Cuban embargo cut off Cuban leaf. It makes Hoyo de Monterrey and Punch for General Cigar. [[raicescubanas|Raíces Cubanas]], founded in Danlí in May 2003, is best known for cigars made for other brands, including many Alec Bradley lines, Illusione and Viaje.',
          'Family operations fill out the rest. The [[eiroadanli|Aladino factory]] opened in 2013 on the site of a former movie theater and makes the cigars of Christian Eiroa\'s [[cle|CLE]]. [[plasenciahonduras|El Paraíso]] is the Plasencia family\'s Honduran counterpart to its Nicaraguan plant and makes cigars for Rocky Patel. In the west, [[laflordecopan|La Flor de Copán]] in Santa Rosa de Copán is the only factory in its area that has operated continuously since the 1970s.',
          'These are the Honduran factories on the map.',
        ],
        table: 'factories:honduras',
      },
      {
        id: 'united-states',
        heading: 'United States: Calle Ocho in Miami',
        paras: [
          'The two U.S. factories on the map are both on Calle Ocho in Miami\'s Little Havana. [[eltitandebronze|El Titan de Bronze]] was started by Sandy Cobas in 1995 and describes itself as family-owned and women-operated. [[elreyhabanos|El Rey de los Habanos]] is the factory José "Pepín" García opened after leaving Cuba, and it is one of the smallest in the industry. Both roll for outside brands. [[lapalina|La Palina]] had its Goldie rolled at El Titan, and [[tatuaje|Tatuaje]] was El Rey\'s first private-label client.',
        ],
        table: 'factories:usa',
      },
      {
        id: 'costa-rica',
        heading: 'Costa Rica: one factory, several labels',
        paras: [
          '[[costaricatabacos|Tabacos de Costa Rica]] in Puriscal, in the mountains west of San José, is the only Costa Rican factory on the map. It was founded in 1997, and German trade reports call it the country\'s largest cigar manufacturer. For most of its history it worked in the background. Its best-known client is [[selectedtobacco|Selected Tobacco]], whose long-aged [[atabey|Atabey]] and [[byron|Byron]] are made here under blender [[nelsonalfonso|Nelson Alfonso]]. [[lampert|Lampert]], [[casdagli|Casdagli]] and [[vegassantiago|Vegas de Santiago]] are made here too.',
        ],
        table: 'factories:costa rica',
      },
      {
        id: 'mexico',
        heading: 'Mexico: the Turrent family in the San Andrés Valley',
        paras: [
          '[[tabacaleraturrent|Tabacalera Turrent]] is the Turrent family\'s tobacco and cigar operation in the San Andrés Valley of Veracruz. The family grows tobacco there and rolls cigars at Nueva Matacapan Tabacos in the San Andrés Tuxtla area. The company dates the family\'s tobacco growing in the valley to 1880, and its house brands are [[teamo|Te-Amo]] and [[casaturrent|Casa Turrent]]. The valley matters beyond Mexico, because Mexican San Andrés wrappers turn up in cigars rolled elsewhere. [[murcielago|Murciélago]], made in Nicaragua, pairs one with a Nicaraguan binder and filler.',
        ],
        table: 'factories:mexico',
      },
      {
        id: 'how-to-use',
        heading: 'How to use the factory tables',
        paras: [
          'Use the tables to find the factory and the profile to check the details, because each profile cites its sources and dates. Rows show current production. Links the map marks as historical, former, partial or planned are left out of the tables and appear with their dates on the factory pages. A factory\'s country is not the leaf\'s country either: [[perdomo|Perdomo]] grows tobacco in Estelí, Condega and Jalapa, while many cigars use leaf from more than one country.',
          'A missing brand is a gap in a human-researched map, not proof, and every page has a Report a correction link. Next, learn [[/guides/cigar-factory-names-explained/|how to read a factory name]] and see [[/guides/cigar-families-and-master-blenders/|who is behind the brands]].',
        ],
      },
    ],
  },
  'cigar-brands-made-in-the-same-factory': {
    slug: 'cigar-brands-made-in-the-same-factory',
    title: 'Cigar Brands Made at the Same Factory (and How Contract Manufacturing Works)',
    metaTitle: 'Cigar Brands Made at the Same Factory | Cigar Nexus',
    metaDescription: 'Which cigar brands share a factory? See how contract manufacturing and the negociant model work, with tables of shared factories and multi-factory brands.',
    summary: 'How factory sharing, contract manufacturing and the negociant model work, and which brands share factories or are made at more than one.',
    datePublished: '2026-12-21',
    dateModified: '2026-12-21',
    dateLabel: 'Dec 21, 2026',
    ogChipKeys: ['sharedFactories', 'multiFactoryBrands', 'brandsTraced'],
    ogChipLabels: ['Shared factories', 'Multi-factory brands', 'Brands traced'],
    about: ['nacsa', 'lacarrillo', 'tabafuente', 'ajfesteli'],
    related: ['where-premium-cigars-are-made', 'who-owns-cigar-brands', 'cigar-factory-names-explained'],
    intro: [
      'Two cigars with different bands can come off the same rolling table. In the premium business, owning a brand and rolling it are separate jobs, and many well-known names do not own a factory at all. This guide explains how factory sharing and contract manufacturing work, using the factory and brand links on the Cigar Nexus map.',
      'It does not cover where factories are, which the [[/guides/where-premium-cigars-are-made/|country guide]] does, or who owns the brands, which the [[/guides/who-owns-cigar-brands/|ownership guide]] does. Here the question is which names share a factory, and why.',
    ],
    sections: [
      {
        id: 'three-models',
        heading: 'Three ways a cigar gets made',
        paras: [
          'A brand owner can roll its own cigars, hire someone else to roll them, or do both. [[padron|Padrón]] is the clearest case of the first: every Padrón is made at the family\'s [[tabacoscubanica|Tabacos Cubanica]] factory in Estelí. [[perdomo|Perdomo]] calls itself vertically integrated, from farms to rolling rooms to a box factory.',
          'The second model is contract manufacturing. The brand owner supplies the blend or the specification, and a factory rolls the cigars. A brand owner who works this way is often called a negociant, a term borrowed from wine, and the profiles for [[gurkha|Gurkha]] and [[caldwell|Caldwell Cigars]] both use it. Gurkha does not own a factory and matches lines to partner factories in the Dominican Republic, Nicaragua and Honduras.',
          'The third model is a hybrid, and it is common. [[tabafuente|Tabacalera A. Fuente]] makes Arturo Fuente and OpusX, plus [[ashton|Ashton]], [[diamondcrown|Diamond Crown]] and [[cuestarey|Cuesta-Rey]]. [[ajfesteli|Tabacalera A.J. Fernández]] and [[tabolisa|Tabolisa]] also roll for outside companies.',
        ],
      },
      {
        id: 'no-factory',
        heading: 'Brands that own no factory',
        paras: [
          'Plenty of respected names are brand and blend companies with no plant. The profiles for [[warped|Warped Cigars]], [[illusione|Illusione]], [[viaje|Viaje]] and [[dunbarton|Dunbarton Tobacco & Trust]] each say the company owns no factory. [[foundation|Foundation Cigar Company]] works the same way: Nick Melillo blends the cigars and buys them finished from the factories that roll them.',
          'Because the factory is a supplier, a brand can change it. Illusione\'s original portfolio was rolled entirely at [[raicescubanas|Raíces Cubanas]] until 2014, when Dion Giolito moved the core line and Maduro to [[tabsa|TABSA]]. Viaje\'s first cigars came from [[joyafactory|Joya de Nicaragua]] in 2007, and the brand has since worked with factories in at least four countries.',
        ],
      },
      {
        id: 'contract-factories',
        heading: 'Factories that make cigars for many brands',
        paras: [
          'Some factories are built around outside work. [[nacsa|NACSA]] is a contract factory with multiple owners that rolls for [[warped|Warped]], [[crownedheads|Crowned Heads]] and others. [[lacarrillo|Casa Carrillo]] in Santiago makes Ernesto Perez-Carrillo\'s own cigars and contract cigars, including lines for Crowned Heads, [[westtampa|West Tampa]] and [[ozgener|Ozgener Family Cigars]]. [[laisla|Tabacalera La iSLA]] opened in December 2020 as a contract factory in the Gurabo free zone. [[williamventura|Tabacalera William Ventura]] counts Caldwell as its first major client, about 15 years ago.',
          '[[ajfesteli|Tabacalera A.J. Fernández]] is one of the busiest factories in Estelí, and it rolls for companies of every size. Its clients include Altadis U.S.A., for Trinidad Espiritu and the Montecristo Nicaragua Series, as well as General Cigar, Caldwell, Foundation and La Palina. [[caoamerican|American Caribbean Cigars]] is not part of STG, CAO\'s owner, yet it makes CAO Arcana Firewalker and, above all, Gurkha lines: about 150,000 cigars in the first year of that partnership around 2012, and about 5 million a year by 2016.',
          'Clients move. Ozgener\'s Bosphorus was first rolled at [[lucianopichardo|Tabacalera Pichardo]] and moved to Casa Carrillo in late 2022, and the map keeps dated records of moves like that on each profile.',
        ],
      },
      {
        id: 'multi-factory-brands',
        heading: 'One brand, several factories',
        paras: [
          'A brand name can span plants. Gurkha has been made at William Ventura, Casa Carrillo, [[pdr|PDR]], American Caribbean and [[lapalma|Tabacalera Palma]]. [[caldwell|Caldwell]] has been made at [[lagranfabrica|La Gran Fábrica]], PDR, William Ventura and [[nicasueno|Nica Sueño]].',
          'The lesson is to look at the line, not just the brand. [[montecristonc|Montecristo]] makes it plain: the Nicaragua Series is made at A.J. Fernández, the 1935 Anniversary Nicaragua No. 2 at [[sanlotano|San Lotano]], and the core Dominican lines at [[tabdegarcia|Tabacalera de García]]. [[macanudo|Macanudo]]\'s Dominican cigars come from [[generalcigardominicana|General Cigar Dominicana]], while the map lists newer Macanudo lines at [[stgesteli|STG Estelí]] in Nicaragua.',
        ],
      },
      {
        id: 'why-outside-factories',
        heading: 'Why brands go to outside factories',
        paras: [
          'The profiles point to cost and capacity. Warped\'s Kyle Gellis found Miami-made cigars expensive, and [[eltitandebronze|El Titan de Bronze]] introduced him to TABSA in Estelí. A.J. Fernández bought San Lotano because his Estelí factory was at full capacity, and by early 2017 it was making the entire Man O\' War and Ave Maria lines for Cigars International.',
          'Contract work also lets a small brand test an idea without building a plant. [[diesel|Diesel]] and [[manowar|Man O\' War]] began as catalog cigars Fernández blended while he was still a contract blender.',
        ],
      },
      {
        id: 'shared-factories',
        heading: 'Factories that make three or more brands',
        paras: [
          'This table is generated from the map. It includes each factory\'s own brands, so a family house such as Fuente appears beside pure contract shops.',
        ],
        table: 'sharedFactories:3',
      },
      {
        id: 'multi-factory-table',
        heading: 'Brands made at more than one factory',
        paras: [
          'These brands appear at two or more factories in current production records. Historical and former links are not counted.',
        ],
        table: 'multiFactoryBrands:2',
      },
      {
        id: 'what-it-means',
        heading: 'What shared factories mean for smokers',
        paras: [
          'Sharing a factory does not make two cigars the same. The blend belongs to the brand, and a factory such as A.J. Fernández rolls lines for many clients. The factory name is a poor shortcut for style, and the band is a poor shortcut for the factory.',
          'When a profile lists a factory, read it as where that line was made, check the date, and follow the sources on the page. To decode the names themselves, see [[/guides/cigar-factory-names-explained/|how to read a cigar factory name]].',
        ],
      },
    ],
  },
  'cigar-families-and-master-blenders': {
    slug: 'cigar-families-and-master-blenders',
    title: 'Cigar Families and Master Blenders: Who Is Behind the Brands',
    metaTitle: 'Cigar Families and Master Blenders | Cigar Nexus',
    metaDescription: 'Who is behind the cigar brands? Founders, family leaders and master blenders on the Cigar Nexus map, with the brands and factories each person is tied to.',
    summary: 'The founders, family leaders and blenders behind premium cigar brands, with the brands and factories each person is tied to on the map.',
    datePublished: '2026-12-21',
    dateModified: '2026-12-21',
    dateLabel: 'Dec 21, 2026',
    ogChipKeys: ['people', 'peopleLinks', 'founders'],
    ogChipLabels: ['People profiled', 'Linked profiles', 'Founders'],
    about: ['ajfernandez', 'carlitofuente', 'nestorplasencia', 'pepin'],
    related: ['who-owns-cigar-brands', 'cigar-brands-made-in-the-same-factory', 'where-premium-cigars-are-made'],
    intro: [
      'Behind most premium brands is a person or a family who started it, and often a blender who decides what goes into the cigar. This guide covers who they are, strictly as recorded on the Cigar Nexus profiles, and links each person to the brands and factories they are tied to.',
      'People matter on this map because a name is not always an owner. A founder may have sold a brand, a blender may work for a factory rather than a brand, and a family may lead a company it also founded. The tables at the end show each person\'s ties as the map records them. The guides on [[/guides/who-owns-cigar-brands/|ownership]] and [[/guides/where-premium-cigars-are-made/|factories by country]] cover the companies and plants.',
    ],
    sections: [
      {
        id: 'families',
        heading: 'Families that built the big houses',
        paras: [
          '[[padron|Padrón]] began in Miami in 1964, when [[joseopadron|José Orlando Padrón]] founded it. His son [[jorgepadron|Jorge Padrón]] is president, and his oldest son, [[orlandopadron|Orlando Padrón]], came from Cuba at age nine and has worked for the company ever since.',
          'The Fuente house began in Tampa in 1912 under Arturo Fuente. After the family\'s Nicaraguan factory burned in 1979, [[carlitofuente|Carlos "Carlito" Fuente Jr.]] and his father rebuilt in the Dominican Republic in 1980. Carlito is president of [[arturo|Arturo Fuente]] and created [[opusx|OpusX]].',
          '[[nestorplasencia|Nestor Plasencia Sr.]] leads the Plasencia family\'s tobacco and cigar business. His son [[nestorandres|Nestor Andrés Plasencia]] is a fifth-generation grower, and the family traces its tobacco back to Don Eduardo Plasencia, who began growing it in Cuba in 1865.',
          '[[pepin|Pepín García]], born in 1950, rolled his first cigar at 11 in Cuba and opened [[elreyhabanos|El Rey de los Habanos]] in Miami in 2003. His son [[jaimegarcia|Jaime García]] runs the Nicaraguan factory of [[myfather|My Father Cigars]], a brand that began as Jaime\'s blend for his father. [[rakeshpatel|Rocky Patel]] founded [[rockypatel|Rocky Patel Premium Cigars]], and his younger brother [[nishpatel|Nish Patel]] joined as executive vice president in 2004.',
        ],
      },
      {
        id: 'other-founders',
        heading: 'Founders who started small',
        paras: [
          '[[nickperdomo|Nick Perdomo Jr.]] founded Nick\'s Cigar Co. in August 1992, rolling cigars in his Hialeah garage while working as an air-traffic controller at Miami International Airport. [[erikespinosa|Erik Espinosa]] and [[eddieortega|Eddie Ortega]] started EO Brands in 2003, and Espinosa opened [[lazona|La Zona]] in 2012 after the two split. [[noelrojas|Noel Rojas]] has run three factories in Nicaragua, the latest opened in 2021.',
          'Some leaders came from outside the trade. [[christianeiroa|Christian Eiroa]] was president of [[camacho|Camacho]] when Davidoff bought it in 2008 and announced [[cle|CLE]] in May 2012. [[alejandromartinez|Alejandro Martínez Cuenca]], a Nicaraguan economist and politician, bought [[joya|Joya de Nicaragua]] in 1994, and [[fredvandermarliere|Fred Vandermarliere]] is CEO of the Belgian family company that has owned [[oliva|Oliva]] since 2016.',
        ],
      },
      {
        id: 'blenders',
        heading: 'Blenders and master blenders',
        paras: [
          'The blender chooses the leaf and builds the recipe, and the profiles show how varied that job is. [[ajfernandez|A.J. Fernández]], born in Pinar del Río in 1979, moved to Nicaragua in 2003 and started as a contract blender before building one of Estelí\'s largest independent operations. [[estebandisla|Esteban Disla]] began working in tobacco at age 11 in the Dominican Republic and created blends for CAO, Alec Bradley and about 30 other companies at the factory now called [[stgesteli|STG Estelí]]. He later spent just over ten years at [[nicasueno|Nica Sueño]] and in 2024 announced [[familiadisla|Tabacalera Familia Disla]] with [[daniellance|Daniel Lance]].',
          '[[rickrodriguez|Rick Rodriguez]] was a longtime blender at [[cao|CAO]] and [[generalcigar|General Cigar]] before he left and announced [[westtampa|West Tampa Tobacco Co.]] in May 2022. [[nelsonalfonso|Nelson Alfonso]] blends the long-aged [[atabey|Atabey]] and [[byron|Byron]] for [[selectedtobacco|Selected Tobacco]], made at [[costaricatabacos|Tabacos de Costa Rica]]. [[rafaelnodal|Rafael Nodal]] owns [[boutiqueblends|Boutique Blends]], the company behind [[agingroom|Aging Room]], and heads product capability at Tabacalera USA, so he blends both his own brands and Altadis releases.',
        ],
      },
      {
        id: 'no-factory-founders',
        heading: 'Founders who rely on other factories',
        paras: [
          'Not every person on the map owns a factory. [[kylegellis|Kyle Gellis]] founded [[warped|Warped Cigars]], [[diongiolito|Dion Giolito]] founded [[illusione|Illusione]], [[andrefarkas|Andre Farkas]] founded [[viaje|Viaje]] and [[stevesaka|Steve Saka]] founded [[dunbarton|Dunbarton]], and each of those profiles says the company owns no factory. [[nickmelillo|Nick Melillo]] spent 2003 to 2014 at Drew Estate before founding [[foundation|Foundation Cigar Company]] in 2015. Saka was Drew Estate\'s president and later CEO from 2005 through 2013, the years his own blend, [[ligaprivada|Liga Privada]], became its prestige line.',
          'Others do own plants. [[jonathandrew|Jonathan Drew]] founded [[drewestate|Drew Estate]] in 1996 and moved to Estelí in 1998 after Hurricane Mitch destroyed production. [[ernestoperezcarrillo|Ernesto Perez-Carrillo]] opened [[casacarrillo|Casa Carrillo]] in April 2009. [[littogomez|Litto Gomez]] founded [[lfd|La Flor Dominicana]] and runs its factory, and [[jochyblanco|Jochy Blanco]] is CEO of [[lapalma|Tabacalera Palma]], which his father founded in 1925.',
        ],
      },
      {
        id: 'people-table',
        heading: 'People on the map and what they are tied to',
        paras: [
          'This table lists every person profile on the map. Each tie comes from a labeled link in the graph, so a person can appear in more than one column. Earlier ties are kept apart so that a former role is not read as a current one.',
        ],
        table: 'people',
      },
      {
        id: 'people-factories',
        heading: 'People tied to factories',
        paras: [
          'Where a person is linked to a factory, the label on the link says how.',
        ],
        table: 'peopleFactories',
      },
      {
        id: 'reading-profiles',
        heading: 'How to read a person\'s profile',
        paras: [
          'A profile names the roles a person has held and dates them where public sources do. Check the date before assuming a role is current, because blenders change factories and founders sell companies. Where facts are unclear, the profile says so, and every page has a Report a correction link. Next, see which [[/guides/cigar-brands-made-in-the-same-factory/|brands share a factory]].',
        ],
      },
    ],
  },
  'cigar-factory-names-explained': {
    slug: 'cigar-factory-names-explained',
    title: 'Tabacalera, Tabacos and TABADEX: How to Read a Cigar Factory Name',
    metaTitle: 'How to Read a Cigar Factory Name | Cigar Nexus',
    metaDescription: 'Decode cigar factory names: Tabacalera, Tabacos, Fábrica, S.A. and acronyms such as TABADEX, NACSA and TABSA, with a table of every factory name on the map.',
    summary: 'What Tabacalera, Tabacos, Fábrica, S.A. and acronyms such as TABADEX, NACSA and TABSA mean in cigar factory names, with every factory name on the map decoded.',
    datePublished: '2026-12-21',
    dateModified: '2026-12-21',
    dateLabel: 'Dec 21, 2026',
    ogChipKeys: ['factories', 'namePatterns', 'acronymNames'],
    ogChipLabels: ['Names decoded', 'Name patterns', 'Acronym names'],
    about: ['tabadex', 'nacsa', 'tabsa', 'tabadom'],
    related: ['where-premium-cigars-are-made', 'cigar-brands-made-in-the-same-factory', 'cigar-families-and-master-blenders'],
    intro: [
      'Cigar factory names look like a code. Tabacalera this, Tabacos that, an acronym in capitals, and a few letters such as S.A. at the end. Most of it is plain Spanish, and once you know the pattern the name tells you a good deal about the company behind a factory.',
      'This guide decodes the names of the factories on the Cigar Nexus map, using the names on each profile. The tables sort them by pattern, and each name links to its factory page. Where a profile records what a short form stands for, the table says so. For where the factories are, see the [[/guides/where-premium-cigars-are-made/|country guide]].',
    ],
    sections: [
      {
        id: 'how-to-read',
        heading: 'A quick way to read any name',
        paras: [
          'Read a name from left to right. First comes a type word such as Tabacalera, Tabacos or Fábrica. Next comes the owner, the family or the place. A corporate form such as S.A. often closes it. Anything in capitals is usually a shortened version of that whole string.',
        ],
      },
      {
        id: 'tabacalera',
        heading: 'Tabacalera: the tobacco company',
        paras: [
          'Tabacalera is the most common word in the list. It is Spanish for a tobacco company, and it usually comes first, followed by an owner, a family or a place. [[tabafuente|Tabacalera A. Fuente]] names the Fuente family, whose full name is Tabacalera A. Fuente y Cía., where y Cía. means and company. [[tabacaleraaragon|Tabacalera Aragón]] names the Aragón brothers who founded it, and [[tabacaleraturrent|Tabacalera Turrent]] names the Turrent family.',
          'A shortened name can hide the full one. [[tavicusa|TaviCusa]] is short for Tabacalera Villa Cuba S.A., and [[tabolisa|Tabolisa]]\'s main plant was originally named Tabacalera Oliva de Nicaragua S.A.',
        ],
        table: 'decoder:tabacalera',
      },
      {
        id: 'tabacos-fabrica',
        heading: 'Tabacos and Fábrica: tobaccos and factory',
        paras: [
          'Tabacos means tobaccos, and it often starts an acronym. [[tabadex|TABADEX]] is short for Tabacos de Exportación, [[tabadom|Tabadom]] is Tabacos Dominicanos, and [[tabsa|TABSA]] is Tabacos Valle de Jalapa S.A. [[tabacoscubanica|Tabacos Cubanica]] and [[costaricatabacos|Tabacos de Costa Rica]] spell it out.',
          'Fábrica simply means factory. The legal name of [[nicasueno|Nica Sueño]] is Fábrica de Tabacos Nica Sueño S.A. [[ovejanegra|Fábrica Oveja Negra]] means black sheep, which its founders meant as a promise to do things differently.',
          '[[raicescubanas|Raíces Cubanas]] follows the same pattern as Fábrica de Tabacos Raíces Cubanas, and the factory of [[hvcfactory|HVC]] is formally Fábrica de Tabacos HVC S.A. de Reinier Lorenzo, which adds the founder\'s name at the end. Fábrica can also appear without a tobacco word: La Gran Fábrica is [[lagranfabrica|Drew Estate\'s main factory]].',
        ],
        table: ['decoder:tabacos', 'decoder:fabrica'],
      },
      {
        id: 'acronyms',
        heading: 'Acronyms: initials, places and company forms',
        paras: [
          'Capital letters usually compress a longer name. [[nacsa|NACSA]] is Nicaraguan American Cigars S.A. [[stgdanli|STG Danlí]] is listed as HATSA, Honduras American Tabaco S.A. [[hvcfactory|HVC]] stands for Havana City, a nod to the city where founder Reinier Lorenzo grew up. [[eiroadanli|CLE]] is named after Christian Luis Eiroa\'s initials. [[pdr|PDR]] began as Pinar del Río, and Abe Flores kept the initials after a cease-and-desist from Habanos S.A., since everyone already called it PDR.',
          'The letters at the end of a name are a corporate form. S.A. means a corporation, and [[laflordecopan|La Flor de Copán]] is La Flor de Copán S.A. de C.V., a corporation with variable capital. [[voneicken|Tabacalera Von Eicken]] is an S.R.L., a limited liability company. A corporate form tells you the legal entity, not the quality of the cigars.',
        ],
        table: 'decoder:acronym',
      },
      {
        id: 'other-names',
        heading: 'Names with no industry code',
        paras: [
          'Many factories carry a brand, family or place name instead. [[elreyhabanos|El Rey de los Habanos]] means King of the Habanos, and [[lazona|La Zona]] is named for itself in the plainest way. The table shows the rest.',
          'Watch for Estelí, which is a city, not a company. [[tabacaleraesteli|Tabacalera Estelí]] is the factory Enrique "Don Kiki" Berger founded in 1996. [[stgesteli|STG Estelí]] belongs to Scandinavian Tobacco Group and was Latin Cigars S.A. before STG bought it. [[plasenciaesteli|Plasencia Estelí]] is the Cathedral. Three names share a city, and they are three different companies.',
        ],
        table: 'decoder:other',
      },
      {
        id: 'legal-trade-nickname',
        heading: 'Legal names, trade names and nicknames',
        paras: [
          'A factory can have three names at once. The legal name is the company on paper, such as Nueva Matacapan Tabacos, S.A. de C.V., the factory behind [[tabacaleraturrent|Tabacalera Turrent]]\'s cigars. The trade name is what the industry says, such as TaviCusa. The nickname is what visitors repeat: [[plasenciaesteli|Plasencia Estelí]] is the Cathedral for its church-like design, and the main factory of [[perdomofactory|Tabacalera Perdomo]] is nicknamed El Monstro.',
        ],
      },
      {
        id: 'brand-vs-factory',
        heading: 'A factory name is not a brand name',
        paras: [
          'Brand names often echo a factory name, which causes confusion. [[joya|Joya de Nicaragua]] is both a brand and the name of its factory, [[joyafactory|Joya de Nicaragua Factory]]. [[padron|Padrón]] is made at Tabacos Cubanica, so the brand and the factory use different names. [[lfd|La Flor Dominicana]] is made at [[lfdfactory|Tabacalera La Flor]]. Trust the factory name for where a cigar was made, and the brand name for who stands behind it.',
        ],
      },
      {
        id: 'many-names',
        heading: 'One factory, several names',
        paras: [
          'Names also change. [[lacarrillo|Casa Carrillo]] was Tabacalera La Alianza until February 2024. CLE\'s [[eiroadanli|Aladino factory]] is named for the movie theater that stood on its site. Sources usually follow Luciano Meirelles from one company to the next, which can blur which entity is which at [[lucianopichardo|Tabacalera Pichardo]].',
          'Dates matter too. [[tabacalerapages|Tabacalera Pages de Nicaragua]] was the factory for Valacari and Lure until fall 2025, when both moved their production to [[latabacaria|La Tabacaria]].',
          'When two names seem to describe one factory, open the profile. It records the former names, the dates and the sources. To see which brands each factory makes, read the [[/guides/cigar-brands-made-in-the-same-factory/|shared-factory guide]].',
        ],
      },
    ],
  },
};

const FACTORY_NAME_NOTES = {
  nacsa: 'Short for Nicaraguan American Cigars S.A.',
  tabsa: 'Short for Tabacos Valle de Jalapa S.A.; it is the Estelí factory of Aganorsa Leaf.',
  tabadex: 'Short for Tabacos de Exportación.',
  tabadom: 'Short for Tabacos Dominicanos.',
  stgdanli: 'Listed as HATSA, Honduras American Tabaco S.A.',
  pdr: 'Began as Pinar del Río; the name was dropped after a cease-and-desist from Habanos S.A.',
  hvcfactory: 'The legal name is Fábrica de Tabacos HVC S.A. de Reinier Lorenzo, and HVC stands for Havana City.',
  eiroadanli: 'CLE is named after Christian Luis Eiroa. It is also called the Aladino factory, after the movie theater that stood on the site.',
  tabolisa: 'The main plant was originally named Tabacalera Oliva de Nicaragua S.A.',
  stgesteli: 'STG is Scandinavian Tobacco Group. Before STG bought it, the factory was Latin Cigars S.A.',
  tavicusa: 'Tabacalera Villa Cuba S.A., shortened to TaviCusa.',
  laflordecopan: 'The company is La Flor de Copán S.A. de C.V.',
  voneicken: 'The company is Tabacalera Von Eicken S.R.L.',
  nicasueno: 'The legal name is Fábrica de Tabacos Nica Sueño S.A.',
  ovejanegra: 'Oveja Negra means black sheep.',
  tabacaleraturrent: 'The factory itself is Nueva Matacapan Tabacos, S.A. de C.V.',
  lacarrillo: 'Formerly Tabacalera La Alianza; renamed Casa Carrillo in February 2024.',
  tabacaleraaragon: 'Named for the Aragón brothers who founded it.',
  elreyhabanos: 'El Rey de los Habanos means King of the Habanos.',
  tabafuente: 'The full name is Tabacalera A. Fuente y Cía.; y Cía. means and company.',
  tabacaleraesteli: 'Founded by Enrique "Don Kiki" Berger in 1996. Estelí is the city, not the company.',
  plasenciaesteli: 'Known as the Cathedral. Estelí is the city, not the company.',
  raicescubanas: 'The full name is Fábrica de Tabacos Raíces Cubanas.',
  lucianopichardo: 'Co-owned by Eradio Pichardo and Luciano Meirelles.',
  lagranfabrica: 'La Gran F\u00e1brica means the great factory.',
};

module.exports = { AUTHOR, HUB, GUIDES, FACTORY_NAME_NOTES };
