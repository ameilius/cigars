/**
 * Short drawer descriptions for the interactive map.
 * Also used as fallback copy for SEO node pages when no expanded override exists.
 */
var drawerDescriptions = {
  // === Core / Early brands & people ===
  "myfather": "My Father Cigars is the García family's factory in Estelí (2009): The Judge, Le Bijou, Flor de las Antillas, plus Tatuaje, L'Atelier, Crowned Heads and Ashton's Nicaraguan brands.",
  "jaimegarcia": "Jaime García, Pepín García's son, runs the My Father factory in Estelí. He blended My Father (2008) and The Judge (2024 Cigar of the Year).",
  "pepin": "Pepín García is the Cuban-born cigar maker behind My Father Cigars in Estelí (2009). He opened El Rey de los Habanos in Miami in 2003; first client Tatuaje.",
  "tatuaje": "Tatuaje is Pete Johnson's 2003 boutique brand. The García family rolls it: first at El Rey de los Habanos in Miami, then at My Father in Estelí. Brown Label, Black Label, Havana VI, Fausto, Cojonú, Reserva. L'Atelier is his later sister marca, also García-made.",
  "espinosa": "Espinosa Premium Cigars (Erik Espinosa, 2012) makes Laranja, Crema and Espinosa Habano at its La Zona factory in Estelí; 601, Murciélago and Knuckle Sandwich are made by A.J. Fernández.",
  "erikespinosa": "Erik Espinosa runs Espinosa Premium Cigars and its La Zona factory in Estelí (2012), after co-founding EO Brands in 2003. 601, Murciélago and Knuckle Sandwich are made by A.J. Fernández.",
  "guyfieri": "Guy Fieri co-owns Knuckle Sandwich (2022), blended by Erik Espinosa and rolled at A.J. Fernández's San Lotano factory in Ocotal, Nicaragua. Partner in Espinosa's new Santiago factory.",
  "knucklesandwich": "Knuckle Sandwich (Guy Fieri and Erik Espinosa, 2022) is made by A.J. Fernández at San Lotano in Ocotal, Nicaragua, not at La Zona. Habano, Maduro, Connecticut, Puro Nicaragua.",
  "padron": "Padrón is the family-owned Nicaraguan icon founded in 1964 by José Orlando Padrón, produced at Tabacos Cubanica in Estelí. Famous for consistency, multi-year aging, and the regular line plus 1964 Anniversary and Serie 1926; led today with Jorge Padrón as president.",
  "joseopadron": "José Orlando Padrón (1926–2017) founded Padrón Cigars in Miami in 1964 and opened his Estelí factory, Tabacos Cubanica, in 1970.",
  "jorgepadron": "Jorge Padrón is president of Padrón Cigars, made at Tabacos Cubanica in Estelí. He led the brand's national push in 1993 and the 1964 Anniversary Series in 1994.",
  "orlandopadron": "Orlando \"Orly\" Padrón, eldest son of José Orlando Padrón, has worked at Padrón Cigars since boyhood. The cigars are made at Tabacos Cubanica in Estelí.",

  "davidoff": "Davidoff (Oettinger Davidoff, Basel) has been made in the DR at Tabadom, Villa González, since 1991, after leaving Cuba. Grand Cru, Winston Churchill, Nicaragua, Escurio.",
  "avo": "AVO is the Dominican brand created by jazz pianist Avo Uvezian with Henke Kelner in the late 1980s, later acquired by Oettinger Davidoff. Rolled at Tabadom in Villa González, the portfolio spans Classic, Classic Maduro, XO, Heritage, and Syncro Nicaragua, music-named lines built for smooth, approachable premium smoking.",
  "griffins": "The Griffin's (1984) is Oettinger Davidoff's Dominican brand, made by Henke Kelner for a Geneva club and now rolled at Tabadom.",
  "oettinger": "Oettinger Davidoff AG (Basel, 1875) owns Davidoff, AVO, The Griffin's, Zino and Camacho. Its Dominican cigars are made at Tabadom in Villa González.",
  "tabadom": "Tabadom, in Villa González, DR, makes Davidoff, AVO and The Griffin's for Oettinger Davidoff. Henke Kelner founded it in 1984.",

  "carlitofuente": "Carlos \"Carlito\" Fuente Jr. is president of Arturo Fuente. Tampa-born; rebuilt the company in the Dominican Republic with his father after 1980. Created Hemingway, Don Carlos, and OpusX (1995) from Château de la Fuente wrapper. Factory is Tabacalera A. Fuente in Santiago.",
  "arturo": "Arturo Fuente is a multigenerational Dominican family house (from 1912 roots) famous for Hemingway, Don Carlos, Añejo, and OpusX. Led by Carlos \"Carlito\" Fuente Jr. Production at Tabacalera A. Fuente in Santiago; partners include J.C. Newman and Ashton.",
  "tabafuente": "Tabacalera A. Fuente in Santiago, DR, is the Fuente family factory (1980) behind Arturo Fuente and OpusX, and maker of Ashton and Diamond Crown.",
  "opusx": "Fuente Fuente OpusX is Arturo Fuente's ultra-premium flagship: the first major commercial success with Cuban-seed wrapper grown in the Dominican Republic at Château de la Fuente, rolled via Tabacalera A. Fuente. Limited, full-flavored, and a collector benchmark since the mid-1990s.",

  "stg": "Scandinavian Tobacco Group (STG) is the Danish corporate parent of General Cigar and Forged, owning U.S. Cohiba, Partagas, Punch, Macanudo, CAO, La Gloria Cubana, Room101, Alec Bradley, and more. It runs STG Estelí and Danlí capacity and is separate from Altadis Montecristo/RyJ ownership.",
  "generalcigar": "General Cigar Co. is STG's historic U.S. premium company behind Macanudo, CAO, Hoyo de Monterrey (NC), Partagas (NC), La Gloria Cubana, and related brands, with deep Dominican and Central American factory ties. Sister Forged handles other STG names such as Cohiba (NC) and Punch (NC) in recent portfolio splits.",
  "forged": "Forged Cigar Co. is an STG sales division (2021) selling Bolívar, Cohiba, Punch, Alec Bradley, Diesel and more. It does not make cigars.",
  "macanudo": "Macanudo is one of the best-selling U.S. premium brands under General Cigar/STG, launched in its modern form in 1971 from Jamaica and later concentrated in the Dominican Republic. Famous for mild-to-medium Connecticut Café profiles, with fuller lines like Inspirado, Cru Royale, and Estate Reserve.",
  "cao": "CAO is the bold General Cigar/STG brand known for colorful packaging and full-flavored multi-origin lines (Brazilia, Flathead, MX2, Ecuador, and more). Long associated with blender Rick Rodriguez before he founded West Tampa; a creative counterweight to mild Macanudo in the STG portfolio.",
  "cohiba_nc": "Cohiba (Non-Cuban) is the U.S. STG/Forged Cohiba, legally separate from Cuban Habanos Cohiba after decades of trademark litigation. Dominican and Nicaraguan blends (including STG Estelí capacity) range from milder classics to fuller Blue Dot, Black, and Nicaragua lines for American retail.",
  "partagas_nc": "Partagas (Non-Cuban) is a General Cigar/STG heritage brand, not Cuban Partagás. Licensed after the Revolution and first sold in 1977 (Jamaica, then Dominican), it remains a full-flavored U.S. staple with classic Cameroon-era roots and newer multi-origin lines under STG distribution.",
  "bolivar_nc": "Non-Cuban Bolivar is made at STG Danlí (HATSA) in Honduras and sold by STG's Forged. Main lines: Cofradia, Cofradia Oscuro and Gran Republica.",
  "punch_nc": "Non-Cuban Punch is made at STG Danlí (HATSA) in Honduras for General Cigar and sold by Forged. Villazon bought the U.S. rights from Fernando Palicio around 1965; General bought Villazon in 1997. Rare Corojo went regular in 2025.",

  "jcnewman": "J.C. Newman (Cleveland, 1895; Tampa's El Reloj since 1954) makes Brick House at its PENSA factory in Estelí; Diamond Crown and La Unica are made by the Fuentes.",
  "diamondcrown": "Diamond Crown is J.C. Newman's ultra-premium flagship, created for the company's 1995 centennial with Carlos Fuente Jr. and handmade at Tabacalera A. Fuente. Aged Dominican blends, ornate packaging, and later projects like Diamond Crown Tampa define the Newman-Fuente peak.",



  // === Espinosa family & La Zona ===
  "lazona": "La Zona is Erik Espinosa's Estelí factory (2012) in a former inn, making Laranja Reserva, Espinosa Habano and Crema. 601 and Murciélago moved to A.J. Fernández in 2016–17.",
  "laranja": "Laranja Reserva (2014) is made at Espinosa's La Zona factory in Estelí, named for its orange-hued Brazilian wrapper.",
  "espinosahabano": "Espinosa Habano is a core Espinosa Premium Cigars line, among the first made at the company's own La Zona factory in Estelí.",
  "crema": "Espinosa Crema (2016) is Espinosa's first Connecticut-wrapped cigar, made at the company's own La Zona factory in Estelí.",

  "eobrands": "EO Brands (2003–2012) was Erik Espinosa and Eddie Ortega's company behind 601 and Murciélago, rolled at My Father. It owned no factory; the partners split the brands in 2012.",
  "eddieortega": "Eddie Ortega co-founded EO Brands with Erik Espinosa in 2003 (601, Murciélago, rolled at My Father). The partners split in 2012; he runs Ortega Cigar Co. and named Jim Robinson \"Island Jim.\"",

  "sixzeroone": "601 began at EO Brands (made at My Father). After 2012 it moved to La Zona and TAVICUSA, then to A.J. Fernández's San Lotano in 2016.",
  "murcielago": "Murciélago is an Espinosa line (2009, San Andrés wrapper) first rolled at My Father. Since 2017 it has been made at A.J. Fernández's San Lotano factory.",

  "ajfernandez": "A.J. Fernández is a Cuban-born blender who started in 2004 with six rollers in Estelí. His San Lotano brand came in 2010. He runs Tabacalera A.J. Fernández in Estelí and San Lotano in Ocotal.",
  "ajfesteli": "Tabacalera A.J. Fernández is A.J. Fernández's main factory in Estelí, consolidated there around 2013. It makes Trinidad Espiritu, Southern Draw and many other contract brands.",
  "sanlotano": "San Lotano is A.J. Fernández's second factory, in Ocotal (opened 2017). It makes Man O' War, 601, Murciélago and Knuckle Sandwich.",

  // === Padrón family factories & lines ===
  "tabacoscubanica": "Tabacos Cubanica is the Padrón family's factory in Estelí (1970): the regular line, 1964 Anniversary and Serie 1926.",
  "padron1964": "Padrón 1964 Anniversary honors the company's founding year: multi-year aged Nicaraguan puros (Natural and Maduro), usually box-pressed, made at Tabacos Cubanica. The step-up tier between the regular line and Serie 1926.",
  "padron1926": "Padrón Serie 1926 (2001) is made at Tabacos Cubanica in Estelí and named for José Orlando Padrón's birth year.",

  // === Plasencia family ===
  "plasencia": "Plasencia is a five-generation grower-manufacturer that has farmed tobacco since 1865. The family rolls Alma, Cosecha, and 1865 in Nicaragua and Honduras, and still makes cigars for many other brands. STG holds a minority stake; Plasencia is not an STG house brand.",
  "nestorplasencia": "Nestor Plasencia Sr. leads the Plasencia family's tobacco and cigar business, with factories in Estelí and Honduras. He began rolling cigars in 1985.",
  "nestorandres": "Nestor Andrés Plasencia, a fifth-generation grower, launched the Plasencia Cigars brand with his brothers, made at the family's factories in Nicaragua and Honduras.",
  "plasenciaesteli": "Plasencia Estelí, \"the Cathedral,\" is the Plasencia family's Nicaraguan factory, built in 1996 with Dannemann and later bought out by the family.",

  // === Rocky Patel ===
  "rakeshpatel": "Rakesh \"Rocky\" Patel founded Rocky Patel Premium Cigars. Former Los Angeles lawyer; Indian Tabac in 1995; his name on the company in 2003. Cigars made at his TaviCusa factory in Estelí and by the Plasencias in Honduras.",
  "rockypatel": "Rocky Patel Premium Cigars (Rocky Patel, mid-1990s) makes cigars at its own TaviCusa in Estelí and at Plasencia's Honduran factory (The Edge, Decade).",
  "nishpatel": "Nish Patel is Rocky Patel's younger brother and executive vice president of Rocky Patel Premium Cigars. His lines are Xen and Bold.",
  "tavicusa": "TaviCusa (Tabacalera Villa Cuba) is Rocky Patel's own Estelí factory, opened in 2009 with Amilcar Perez-Castro. Makes the Fifteenth Anniversary, Royale and other Nicaraguan lines.",

  // === Drew Estate / Swisher ===
  "acid": "Acid is Drew Estate's infused cigar line (1999), made at La Gran Fábrica in Estelí. Created with artist Scott \"Acid\" Chester; Kuba Kuba and Blondie are staples. Swisher-owned since 2014.",
  "diesel": "Diesel is made by A.J. Fernández in Nicaragua for STG. It began in 2009 as a Cigars International brand (Unholy Cocktail) and is sold by STG's Forged.",
  "brickhouse": "Brick House is a J.C. Newman brand from 1937, revived in 2009 as a Nicaraguan cigar and now made at the Newmans' PENSA factory in Estelí.",
  "undercrown": "Undercrown is Drew Estate's maduro, made at La Gran Fábrica in Estelí. It began as the rollers' own smoke and launched in 2011; Shade and Sun Grown followed.",
  "manowar": "Man O' War is A.J. Fernández's 2009 brand for Cigars International (Ruination, Virtue), made at his San Lotano factory in Ocotal since 2017.",
  "seriev": "Oliva Serie V is made at Oliva's Tabolisa factory in Estelí. Melanio (2012) uses an Ecuador Sumatra wrapper; the Melanio Figurado was 2014 Cigar of the Year.",
  "drewestate": "Drew Estate makes Acid, Liga Privada, Undercrown, Herrera Estelí and Deadwood at La Gran Fábrica in Estelí. Founded in New York in 1996 by Jonathan Drew and Marvin Samel; Swisher-owned since 2014.",
  "jonathandrew": "Jonathan Drew founded Drew Estate in New York in 1996 and moved to Estelí in 1998. Its La Gran Fábrica makes Acid and Liga Privada; Swisher has owned it since 2014.",
  "swisher": "Swisher, the Jacksonville maker of Swisher Sweets, has owned Drew Estate since 2014.",
  "lagranfabrica": "La Gran Fábrica Drew Estate (Estelí, 2007) is Drew Estate's main factory: Liga Privada, Undercrown, Acid and Deadwood.",

  // === CLE / Eiroa family (Honduras) ===
  "cle": "C.L.E. Cigar Company (Christian Eiroa, 2012) makes CLE Corojo and Cuarenta at its own Aladino factory in Danlí, Honduras, after early production at Rancho Jamastran.",
  "christianeiroa": "Christian Eiroa founded CLE in 2012 and makes it at his own Aladino factory in Danlí, Honduras (2013), on the site of his grandfather's movie theater. He earlier ran Camacho.",
  "eiroafamily": "The Eiroa family (Julio R. Eiroa) are Honduran growers in the Jamastran Valley. They owned Camacho until 2008; Christian Eiroa now runs CLE in Danlí.",
  "eiroadanli": "The Aladino (CLE) factory in Danlí, Honduras, is Christian Eiroa's own factory, opened in 2013 on the site of his grandfather's movie theater. It makes CLE cigars and its own boxes.",

  // === Aganorsa / TABSA ===
  "aganorsa": "Aganorsa Leaf is the Fernández family's Nicaraguan grower (1997) and cigar maker, rolling at TABSA in Estelí for its own brands and for Illusione, Viaje, Warped and Foundation.",
  "maxfernandez": "Max Fernández, son of owner Eduardo Fernández, runs the TABSA factory and much of the blending at Aganorsa Leaf in Estelí.",
  "tabsa": "TABSA (Tabacos Valle de Jalapa) is Aganorsa Leaf's Estelí factory, run by Max Fernández. It has made Illusione, Viaje, Warped, early Foundation and early HVC.",

  // === Foundation ===
  "foundation": "Foundation is Nick Melillo's Connecticut company, started in 2015 after Drew Estate. El Güegüense debuted at TABSA and was retired in 2024. Tabernacle and Olmec are made at A.J. Fernández's Estelí factory; The Wise Man at My Father.",
  "nickmelillo": "Nick Melillo worked at Drew Estate in Estelí from 2003 to 2014, then founded Foundation Cigar Co. in 2015.",

  // === Warped / Kyle Gellis ===
  "warped": "Warped Cigars (Kyle Gellis, 2009) owns no factory: El Titan de Bronze in Miami, TABSA and NACSA in Estelí, and La iSLA in the DR.",
  "kylegellis": "Kyle Gellis founded Warped Cigars in 2009 (El Titan de Bronze, TABSA, NACSA, and La iSLA). In 2024 he also launched Gellis Family Cigars; Saunter, made at La iSLA, was CA 2025 #16.",
  "nacsa": "NACSA (Nicaraguan American Cigars S.A.) is a multi-owner Estelí factory. It makes all Dunbarton cigars with Joya, plus Warped, Crowned Heads and West Tampa lines.",

  // === Oliva ===
  "oliva": "Oliva Cigar Co. is a Nicaraguan premium house owned by Belgium's Vandermarliere family since 2016. Serie V, Melanio (2014 Cigar of the Year), NUB, and Cain are rolled at Tabolisa in Estelí. Mayflower is a contract brand on the same floor.",
  "fredvandermarliere": "Fred Vandermarliere is CEO of J. Cortès, which bought Oliva in 2016 and rebuilt Tabolisa in Estelí, home of Serie V, NUB and Cain.",
  "tabolisa": "Tabolisa is Oliva's Estelí factory (since 2005): Serie V, Melanio, Serie G, NUB and Cain, plus outside lines such as Mayflower.",

  // === Perdomo ===
  "perdomo": "Perdomo Cigars (Nick Perdomo Jr., 1992) are all made at Tabacalera Perdomo (\"El Monstro\"), its 14-acre Estelí campus: Lot 23, Anniversary lines.",
  "nickperdomo": "Nick Perdomo Jr. founded Nick's Cigar Co. in his Hialeah garage in 1992. It is now Perdomo Cigars, made at Tabacalera Perdomo in Estelí.",
  "perdomofactory": "Tabacalera Perdomo (\"El Monstro\") is Perdomo's Estelí campus, with farms, barns, rolling and a box factory. About 15 million cigars a year.",

  // === Joya de Nicaragua ===
  "joya": "Joya de Nicaragua (1968) is Nicaragua's oldest cigar brand, made at its own factory in Estelí: Antaño, Clásico, Cinco Décadas. Owned by the Martínez Cuenca family.",
  "joyafactory": "The Joya de Nicaragua factory in Estelí makes Joya's own lines plus contract cigars for Dunbarton (Sobremesa), Fratello and Viaje.",
  "alejandromartinez": "Alejandro Martínez Cuenca, a former Nicaraguan trade minister, bought Joya de Nicaragua and its Estelí factory in 1994 and rebuilt Nicaragua's oldest cigar brand.",

  // === Dunbarton / Steve Saka ===
  "dunbarton": "Dunbarton Tobacco & Trust is Steve Saka's company (2015): Sobremesa, Mi Querida, Sin Compromiso. All its cigars are made at Joya de Nicaragua and NACSA in Estelí.",
  "stevesaka": "Steve Saka was Drew Estate's president and CEO (2005–2013), then founded Dunbarton Tobacco & Trust in 2015. Its cigars are made at Joya de Nicaragua and NACSA.",
  "sobremesa": "Sobremesa (2015) is Steve Saka's Dunbarton flagship, made at Joya de Nicaragua in Estelí. Brûlée followed in 2019.",

  // === Illusione ===
  "illusione": "Illusione (Dion Giolito) is made mainly at Aganorsa's TABSA in Estelí since 2011, with Epernay at Raíces Cubanas and Original Documents Habano at San Lotano.",
  "diongiolito": "Dion Giolito founded Illusione Cigars, made mainly at Aganorsa's TABSA in Estelí, with Epernay at Raíces Cubanas. A Reno retailer before he made cigars.",

  // === Viaje ===
  "viaje": "Viaje (Andre Farkas) is a limited-release boutique: Exclusivo, Zombie, Summerfest. It owns no factory; most releases come from Aganorsa's TABSA, others from Joya, PDR and La iSLA.",
  "andrefarkas": "Andre Farkas founded Viaje Cigars around 2007–2008. He owns no factory: most Viaje releases come from TABSA, others from Joya, Raíces Cubanas, PDR and La iSLA.",

  // === HVC ===
  "hvc": "HVC Cigars (Reinier Lorenzo) were made at Aganorsa's TABSA until 2022, when HVC opened its own Estelí factory. Lines: Hot Cake, Black Friday, Selección No. 1.",
  "reinierlorenzo": "Reinier Lorenzo founded HVC Cigars in 2011. Early cigars were made at TABSA; in 2022 he opened his own Estelí factory.",
  "hvcfactory": "Fábrica de Tabacos HVC (Estelí, 2022) is Reinier Lorenzo's own factory. Selección No. 1 came first, then Hot Cake and Black Friday.",

  // === Additional corporate / other ===
  "alecbradley": "Alec Bradley (Alan Rubin, 1996) is made mainly at Raíces Cubanas in Danlí, Honduras. Owned by STG since 2023; Prensado was 2011 Cigar of the Year.",
  "room101": "Room101 is Matt Booth's cigar brand, owned by STG since 2022 and sold by General Cigar. Davidoff made it in Honduras 2009–2017; today's cigars come from William Ventura (DR) and STG Danlí (HATSA).",

  // Camacho
  "camacho": "Camacho is Oettinger Davidoff's Honduran brand. Simon Camacho opened a Miami factory in 1961, the Eiroa family built the Corojo reputation at Rancho Jamastran in Danlí, and Oettinger bought the company and that factory in 2008 without the farms. Corojo, Connecticut, Triple Maduro, and the annual Liberty release are the core lines. Current rolling is at Davidoff's Diadema factory outside Danlí, not at Christian Eiroa's CLE floor.",

  // Zino
  "zino": "Zino is Oettinger Davidoff's brand named for Zino Davidoff (1978). Zino Nicaragua (2021) and Zino Honduras (2026, made at Diadema in Danlí) are its current lines.",

  // West Tampa Tobacco Co.
  "westtampa": "West Tampa Tobacco Co. (Rick Rodriguez and Gus Martinez, 2022) makes White, Black, and Barbershop at Garmendia in Estelí; later releases at NACSA.",
  "rickrodriguez": "Rick Rodriguez joined General Cigar in 2000, became CAO's blender and ambassador in 2010, and left in 2022 to co-found West Tampa Tobacco Co. with his daughter Sara and Gus Martinez. Grandparents were Cuban rollers in West Tampa. West Tampa cigars are made at Garmendia in Estelí.",
  "garmendia": "Garmendia Cigars is José Arquímides Pérez Palacios's small factory in Estelí. It makes West Tampa White and Black and private blends for shops.",

  // Bella Dama Cigars (Chantel Leavitt - independent)
  "belladamacigars": "Bella Dama is Chantel Leavitt's poker-themed boutique brand from St. Petersburg, Florida (The King, The Queen, Full House), made at Tabacalera Aragón in Estelí since 2024.",
  "chantelleavitt": "Chantel Leavitt founded Bella Dama Cigars, a poker-themed boutique in St. Petersburg, Florida. Its cigars are made at Tabacalera Aragón in Estelí; she owns the brand, not the factory.",
  "tabacaleraaragon": "Tabacalera Aragón (Roniel and Roidel Aragón) is a small Estelí factory. It made Jas Sum Kral from 2018 to 2024 and has made Bella Dama since 2024.",

  // New brands added
  "laaromadecuba": "La Aroma de Cuba is made by the García family at My Father in Estelí for Ashton: Edición Especial (2008), Mi Amor, Pasión.",
  "sancristobal": "San Cristóbal (2007) is Ashton's first Nicaraguan cigar, made by the García family at My Father in Estelí.",
  "ashton": "Ashton is made by the Fuente family at Tabacalera A. Fuente in the DR for Philadelphia's Levin family (Holt's). Launched 1985; VSG 1999. La Aroma de Cuba and San Cristóbal come from My Father.",
  "lure": "Lure Cigars (Lou Cross III, 2023) is a fishing-themed brand made at La Tabacaria in Estelí since fall 2025, after starting at Tabacalera Pages.",
  "definition": "Definition Cigars is Jamond Hackley's Dallas boutique brand (2019), known for rope bands. GEN413 was made with Luciano Meirelles at Luciano Tabacos in Estelí; newer lines come from an undisclosed Nicaraguan factory.",
  "lagloriacubana": "La Gloria Cubana (non-Cuban) is a General Cigar/STG brand born in Miami with Ernesto Perez-Carrillo, sold to General in 1999. Famous for full-flavored classics and Serie R large-ring cigars; Ernesto later left to found Casa Carrillo. Its Nicaraguan lines, such as Serie R Estelí, are made at STG Estelí.",
  "domain": "Domain Cigars (Esteban Disla and Daniel Lance, 2024) is made at their own Tabacalera Familia Disla in Estelí.",
  "estebandisla": "Esteban Disla co-founded Domain Cigars and Tabacalera Familia Disla (2024). Before that he blended at Latin Cigars (now STG Estelí) and co-built the Nica Sueño factory.",
  "daniellance": "Daniel Lance co-founded Domain Cigars and Tabacalera Familia Disla in Estelí with Esteban Disla (2024). Before that: 17 years in cigar retail and Lujo Concepts (BTX cutter).",
  "familiadisla": "Tabacalera Familia Disla S.A. (Esteban Disla and Daniel Lance, 2024) is an Estelí factory and leaf business that makes Domain Cigars.",
  "elseptimo": "El Septimo is a luxury brand made in Costa Rica, founded in 2005 by Gilles Botquin and owned since 2019 by Zaya Younan. Lines: Gilgamesh, Sacred Arts, Emperor Collection.",
  "zayayounan": "Zaya Younan, a Dallas real estate investor, owns El Septimo, the Costa Rican-made luxury brand his Younan Collection bought in 2019.",
  "laaurora": "La Aurora (1903, Eduardo León Jimenes) is the Dominican Republic's oldest cigar company, made at its own Santiago-area factory: Preferidos, 1495, ADN Dominicano.",
  "mayflower": "Mayflower Cigars is Michael Knowles's premium brand, launched in 2023 with The Daily Wire and handmade at Oliva's Tabolisa factory in Estelí. Named for Knowles's Mayflower ancestors, the portfolio spans Dawn (mild-medium Ecuador Connecticut), Dusk (medium-full Habano), and Dream (Pennsylvania Broadleaf double maduro), with limited Dawn of America for the U.S. 250th.",

  // Karen Berger Cigars
  "karenberger": "Karen Berger Cigars, led by Karen Berger, is made at Tabacalera Estelí, the Estelí factory Don Kiki Berger founded. It continues the Don Kiki labels.",
  "karenbergerperson": "Karen Berger owns Karen Berger Cigars and the Tabacalera Estelí factory, where she started as a roller and met Don Kiki Berger.",
  "tabacaleraesteli": "Tabacalera Estelí is the factory Don Kiki Berger founded in Estelí in 1996, now run by Karen Berger for Karen Berger Cigars and Don Kiki.",

  // La Palina
  "lapalina": "La Palina dates to 1896, when Samuel Paley founded Congress Cigar Factory in Chicago and named the marca after his wife, Goldie Drell Paley. Revived in 2010 by grandson Bill Paley, the company is a negociant: it owns its tobacco, brands, and finished cigars, but not a factory. Goldie is rolled at El Titan de Bronze in Miami, with other lines made in Honduras, Nicaragua, the Dominican Republic, and Miami.",
  "billpaley": "Bill Paley revived La Palina in 2010, his grandfather Samuel Paley's 1896 brand. It owns no factory: Goldie is rolled at El Titan de Bronze in Miami, other lines in Honduras, Nicaragua and the DR.",
  "eltitandebronze": "El Titan de Bronze (Sandy Cobas, 1995) is a family-owned, women-run factory on Calle Ocho in Little Havana. It has made La Palina Goldie, Padilla, Warped and Southern Draw's Decennium.",
  "pdr": "PDR Cigars is Abe Flores's factory in Tamboril, DR (2011). It makes its own brands and contract cigars for La Palina, Gurkha, Kristoff, Viaje and Caldwell.",

  // Rojas Cigars (Noel Rojas)
  "noelrojas": "Noel Rojas is a Cuban-American cigar maker and founder of Rojas Cigars, the self-styled King of Small Gauge. He runs the Rojas Cigar Factory in Estelí, which also makes Stolen Throne.",
  "rojas": "Rojas Cigars is Noel Rojas's boutique brand (Guayacan, KSG, Street Tacos, Unfinished Business), made at his Rojas Cigar Factory in Estelí with tobacco from his Condega and Jalapa farms.",
  "guayacan": "Guayacan is Noel Rojas's breakthrough brand (2013 IPCPR), born at his first factory, Tabacalera Aromas de Jalapa. Now made at the Rojas Cigar Factory in Estelí.",
  "neworder": "New Order of the Ages was Noel Rojas and Brandon Hayes's Estelí factory (2016–18), maker of Guayacan, Rojas and early Jas Sum Kral.",

  // P0-P3 factory nodes
  "williamventura": "Tabacalera William Ventura is a family contract factory in Tamboril, DR, rolling for Caldwell, Room101, J. London, Partagás and Gurkha, plus its own brands. Rebuilt after a 2022 fire.",
  "lucianopichardo": "Tabacalera Pichardo in Estelí (Eradio Pichardo and Luciano Meirelles) made cigars for outside brands, including Crowned Heads' Mil Dias and the first Ozgener Bosphorus.",
  "nicasueno": "Fábrica de Tabacos Nica Sueño in Estelí is the factory Skip Martin built with Esteban Disla in 2011. It makes RoMa Craft Tobac's cigars and outside work; halfwheel's Factory of the Year 2020, 2022 and 2024.",
  "plasenciahonduras": "El Paraíso is the Plasencia family's Honduran operation. It makes Rocky Patel's The Edge, Decade and Sun Grown and three La Palina lines.",
  "stgesteli": "STG Estelí, formerly Latin Cigars S.A., was bought by STG in 2009. It makes CAO's Nicaraguan lines and La Gloria Cubana's Serie R Estelí for General Cigar.",
  "stgdanli": "STG Danlí (HATSA), founded by Villazon's Frank Llaneza around 1964, makes General Cigar's Honduran Hoyo de Monterrey and Punch, plus Bolivar Cofradia.",
  "rojasfactory": "The Rojas Cigar Factory is Noel Rojas's Estelí factory (2021), a converted theater making Rojas, Guayacan and Stolen Throne.",
  "raicescubanas": "Raíces Cubanas (Danlí, Honduras, 2003, Endemaño family) makes many Alec Bradley lines, Illusione and Viaje. Its own brand launched in late 2024.",
  "laaurorafactory": "The La Aurora Cigar Factory in Guazumal, Santiago, DR, makes La Aurora, founded there in 1903. The company moved back to Guazumal in 2007.",
  "elreyhabanos": "El Rey de los Habanos is Pepín García's small factory on Calle Ocho in Miami's Little Havana (2003). Its first client was Tatuaje, before the family opened My Father in Estelí.",
  "casacarrillo": "Casa Carrillo is the Perez-Carrillo family company (EPC Cigar Co., 2009; renamed 2025) behind E.P. Carrillo, Pérez-Carrillo and INCH, made at its own Santiago, DR factory.",
  "ernestoperezcarrillo": "Ernesto Perez-Carrillo Jr. built non-Cuban La Gloria Cubana in Miami, sold it to Swedish Match/General in 1999, left in 2009, and founded E.P. Carrillo / Casa Carrillo. Pledge and Encore won Cigar of the Year. Factory is Casa Carrillo (La Alianza) in Santiago.",
  "lacarrillo": "Casa Carrillo (Tabacalera La Alianza until 2024) is Ernesto Perez-Carrillo's Santiago, DR factory (2009): E.P. Carrillo and INCH, plus Crowned Heads, Gurkha, Caldwell and Ozgener.",
  "laisla": "TABACALERA LA iSLA (Hostos Fernández Quesada, 2020) is a contract factory in Santiago, DR's Gurabo free zone, making cigars for Warped, Viaje, Fratello and others.",
  "caoamerican": "American Caribbean Cigars is an independent Estelí factory (Damian Tapanes and Alex Mendez). It rolls CAO Arcana Firewalker, Gurkha lines and other outside brands. Not STG-owned.",
  "costaricatabacos": "Tabacos de Costa Rica (Puriscal, 1997, Olman family) makes Atabey and Byron for Selected Tobacco, plus Lampert, Vegas de Santiago, Casdagli and its own Olman lines.",
  "ovejanegra": "Fábrica Oveja Negra (Estelí, 2015) is Black Label Trading Co.'s own factory, run by James and Angela Brown: BLTC, BLK WKS and small-batch outside work.",
  "lanuzafactory": "Lanuza Cigars is Raúl Lanuza's small, family-run factory in Estelí, making cigars mainly for private brands.",
  "laflordecopan": "La Flor de Copán (Santa Rosa de Copán, Honduras, 1976) grew from the Tabacos Hondureños grower group. It once made Zino and now rolls Henry Clay and San Luis Rey.",

  // P2 brand nodes
  "gurkha": "Gurkha (Kaizad Hansotia) owns no factory: its many lines come from partners such as William Ventura, Casa Carrillo, PDR, American Caribbean and Tabacalera Palma.",
  "caldwell": "Caldwell Cigar Co. was founded in 2013 by Robert Caldwell and friends to do everything differently: distinctive packaging, proprietary tobaccos, and blends such as Blind Man's Bluff, Long Live the King, Lost & Found, and Eastern Standard. Production spans partner factories including PDR, Nica Sueño, William Ventura, and La Alianza.",
  "lfd": "La Flor Dominicana (Litto Gomez, 1994) is made at its own Tamboril, DR factory from La Canela farm leaf. Known for Double Ligero, the Chisel and the Andalusian Bull.",
  "littogomez": "Litto Gomez, a former Miami jeweler, co-founded La Flor Dominicana with Inés Lorenzo-Gomez in 1994. Its Tamboril, DR factory uses leaf from the La Canela farm.",
  "lfdfactory": "Tabacalera La Flor S.A. in Tamboril, DR, makes La Flor Dominicana: Double Ligero, the Chisel (2003) and the Andalusian Bull (2016 Cigar of the Year).",
  "ligaprivada": "Liga Privada is Drew Estate's top traditional line, made at La Gran Fábrica in Estelí. Steve Saka's No. 9 began in 2005; T52 followed in 2009.",
  "crownedheads": "Crowned Heads is a Nashville boutique founded in 2011 by ex-CAO staff Jon Huber and Mike Conder. No factory of its own: Four Kicks and Headley Grange come from Casa Carrillo (DR), Jericho Hill from My Father (Estelí), Mil Dias from Tabacalera Pichardo.",
  "southerndraw": "Southern Draw (Robert and Sharon Holt, 2014) is made by A.J. Fernández in Estelí: Kudzu, Rose of Sharon, Jacob's Ladder. Decennium (2024) came from El Titan de Bronze.",
  "kristoff": "Kristoff (Glen Case, 2004) has always been made at the Charles Fairmorn factory, now Tabacalera Von Eicken, in Santiago, DR.",
  "trinidadespiritu": "Trinidad Espiritu is made by A.J. Fernández in Estelí for Altadis U.S.A., blended with Rafael Nodal. Series No. 1 shipped in July 2019.",
  "cain": "Cain is Oliva Cigar Co.'s high-ligero brand, made at Tabolisa in Estelí. Launched in 2009 with Sam Leccia, it blends triple-fermented Estelí, Condega and Jalapa ligero; Cain F is the strongest.",
  "nub": "NUB is Oliva's short, fat cigar (2008), made at Tabolisa in Estelí. Sam Leccia's idea: no more than four inches long.",
  "altadis": "Altadis U.S.A. (Tabacalera USA / Imperial Brands) holds U.S. rights to non-Cuban Montecristo, Romeo y Julieta, H. Upmann, Trinidad, and related marques. The counterpart to STG's General/Forged tree, it pairs heritage names with Nicaraguan partners like A.J. Fernandez and Plasencia, and distributes Rafael Nodal's independently owned Aging Room.",
  "montecristonc": "Montecristo (Non-Cuban) is owned by Altadis U.S.A. (Imperial Brands), not STG. Dominican core lines plus Nicaraguan projects with A.J. Fernández: the Nicaragua Series in Estelí and 1935 Anniversary Nicaragua No. 2 at San Lotano.",
  "ryjnc": "Romeo y Julieta (Non-Cuban) is an Altadis U.S.A. (Imperial) brand, separate from Cuban RyJ and not STG. Everyday U.S. lines like 1875 and Reserva Real sit beside Nicaraguan projects with Plasencia and A.J. Fernandez (Romeo San Andrés).",
  "fratello": "Fratello (Omar de Frias, 2013) owns no factory: Classico, Navetta, Bianco and Arlequín are made at Joya de Nicaragua; other lines at La Aurora and La iSLA.",
  "padilla": "Padilla Cigars (Ernesto Padilla, 2003) has always used other factories: Pepín García, its own Calle Ocho shop, Tabacalera Aguilar, Raíces Cubanas, El Titan de Bronze, Tabolisa.",
  "ozgener": "Ozgener Family Cigars (Tim Ozgener, 2022) makes Bosphorus and Aramas at Casa Carrillo in the DR. Tim's family founded CAO.",
  "jassumkral": "Jas Sum Kral (Riste Ristevski, 2015; \"I Am King\" in Macedonian) was made at NOA, then Tabacalera Aragon until October 2024. Now an unnamed Estelí factory.",
  "stolenthrone": "Stolen Throne (Lee Marsh, c. 2019) is made with Noel Rojas at the Rojas Cigar Factory in Estelí. Flagship: Crook of the Crown.",
  "deadwood": "Deadwood Tobacco Co. is a Drew Estate brand made at La Gran Fábrica in Estelí: Sweet Jane, Fat Bottom Betty and Crazy Alice, maduros blended for natural sweetness.",
  "leafbyoscar": "Leaf by Oscar, created with Pittsburgh retailer Jim Robinson, is made by Oscar Valladares at his factory in Danlí, Honduras.",
  "oscarvalladares": "Oscar Valladares Tobacco & Co. makes 2012, The Oscar and Super Fly at its own factory in Danlí, Honduras, plus Leaf by Oscar and Island Jim.",
  "islandjim": "Island Jim cigars are made by Oscar Valladares in Danlí, Honduras, for Leaf & Bean retailer Jim Robinson. Lines: No. 2, Connecticut #Two, Barber Pole.",
  "jimrobinson": "\"Island Jim\" Robinson is the Pittsburgh retailer behind Leaf & Bean. He created Leaf by Oscar and Island Jim with Oscar Valladares in Danlí, and Nick & Jim with Nicholas Syris.",
  "nicholassyris": "Nicholas Syris is the Greek-American founder of LH Premium Cigars (Lavida Habana), made at Tabacos de Costa Rica. He made Nick & Jim with Jim Robinson.",
  "lhpremium": "LH Premium is Nicholas Syris's brand, named for his Lavida Habana lounges and made at Tabacos de Costa Rica: Claro, Colorado and Maduro. Home of the Nick & Jim collaboration.",
  "nickandjim": "Nick & Jim is Nicholas Syris and Jim Robinson's collaboration (2017), made at Tabacos de Costa Rica. Announced as Lavida Isla, it shipped as P.B.E.",
  "lampert": "Lampert Cigars (Stefan Lampert, 2017) makes its Oro and Ocean Breeze lines at Tabacos de Costa Rica, plus a 1675 line in Nicaragua and Dominican cigars.",
  "casdagli": "Casdagli Cigars (Jeremy Casdagli, 1997): early cigars rolled in Havana, then Kelner Boutique Factory in the DR (2013), IGM in Costa Rica and Tabacos de Costa Rica (Villa Casdagli).",
  "vegassantiago": "Vegas de Santiago is a Puriscal, Costa Rica brand rolled at Tabacos de Costa Rica. It began as a growers' cooperative taught by ex-H. Upmann manager Luis Santana Lamas.",
  "selectedtobacco": "Selected Tobacco S.A. is Nelson Alfonso's Costa Rican company (2012): Atabey, Byron and Bandolero, made at Tabacos de Costa Rica.",
  "nelsonalfonso": "Nelson Alfonso founded Selected Tobacco (Atabey, Byron, Bandolero), made at Tabacos de Costa Rica. He designed the Cohiba Behike branding.",
  "atabey": "Atabey is Selected Tobacco's flagship luxury brand (Nelson Alfonso), made at Tabacos de Costa Rica in Santiago de Puriscal.",
  "byron": "Byron is Selected Tobacco's revived 1850 brand, launched in 2012 by Nelson Alfonso with Atabey and Bandolero and made at Tabacos de Costa Rica in Puriscal.",
  "agingroom": "Aging Room is Rafael Nodal's boutique marca (Boutique Blends), launched in 2011. Dominican production at Tabacalera Palma with Jochy Blanco; Quattro Nicaragua and La Boheme at Tabacalera A.J. Fernández in Estelí. Altadis distributes.",
  "rafaelnodal": "Rafael Nodal owns Boutique Blends (Aging Room) and has been Tabacalera USA's head of product capability since 2017, blending Altadis projects with A.J. Fernández.",
  "boutiqueblends": "Boutique Blends is Rafael Nodal's Miami company (Aging Room, La Bohème, Oliveros). Aging Room is made mainly at Jochy Blanco's Tabacalera Palma; Oliveros Gran Retorno is made by Plasencia. Altadis distributes it but does not own it.",
  "voneicken": "Tabacalera Von Eicken in Santiago, DR (formerly the Charles Fairmorn factory) belongs to Germany's Joh. Wilh. von Eicken. It makes Kristoff.",
  "lapalma": "Tabacalera Palma (Tamboril, DR, 1925) is the Blanco family's factory, run by Jochy Blanco. It makes La Galera and cigars for Aging Room and other brands.",
  "jochyblanco": "José \"Jochy\" Blanco, a fourth-generation grower, is CEO of Tabacalera Palma in Tamboril, DR, his family's factory, which makes La Galera and Aging Room.",
  "hupmannnc": "Non-Cuban H. Upmann (Altadis U.S.A.): Dominican lines at Tabacalera de García (The Banker, 1844 Reserve), Nicaraguan lines by A.J. Fernández in Estelí since 2017.",
  "tabdegarcia": "Tabacalera de García in La Romana, DR (1969), makes non-Cuban Montecristo, Romeo y Julieta and H. Upmann. U.S. shipments halted by 2025 sanctions resumed in May 2026.",
  "romacraft": "RoMa Craft Tobac, formed in 2012 by Skip Martin and Michael Rosales, makes CroMagnon and Intemperance at its own Nica Sueño factory in Estelí.",
  "skipmartin": "Skip Martin co-founded RoMa Craft Tobac and co-owns its Nica Sueño factory in Estelí with Esteban Disla. A former Galveston retailer.",
  "michaelrosales": "Michael Rosales co-founded RoMa Craft Tobac with Skip Martin in 2012; its cigars are made at Nica Sueño in Estelí. Before that he ran Costa Rican Imports (Adrians).",
  "latelier": "L'Atelier (Pete Johnson, 2012) is Tatuaje's sister company, rolled at My Father in Estelí. Lines include LAT, La Mission, Côte d'Or and Surrogates.",
  "petejohnson": "Pete Johnson owns Tatuaje (2003) and co-founded L'Atelier (2012). He owns no factory: Pepín García rolled the first Tatuajes in Miami, and the García family makes both brands, today mostly at My Father in Estelí.",
  "hoyonc": "Non-Cuban Hoyo de Monterrey is made at STG Danlí (HATSA) in Honduras for General Cigar. Villazon bought the U.S. rights around 1965; General bought Villazon in 1996–97.",

  // Fallback for anything added later
  "default": "A key player in the modern cigar industry with connections across brands, factories, and families.",
  "tabacalerapages": "Tabacalera Pages de Nicaragua in Estelí made Valacari and the first Lure cigars until both moved to La Tabacaria in fall 2025.",
  "latabacaria": "La Tabacaria Cigars in Estelí has made Valacari and Lure since fall 2025, when both moved from Tabacalera Pages.",
  "tabacaleraturrent": "Tabacalera Turrent is the Turrent family's tobacco and cigar operation in the San Andrés Valley of Veracruz, Mexico. It grows leaf and rolls Te-Amo and Casa Turrent at Nueva Matacapan Tabacos in the San Andrés Tuxtla area.",
  "casaturrent": "Casa Turrent is the Turrent family's ultra-premium brand, made at Tabacalera Turrent's Nueva Matacapan factory in San Andrés Tuxtla, Veracruz. Lines include Serie 1901, Serie 1942, Serie 1973 and 1880.",
  "teamo": "Te-Amo is a Mexican brand created by the Turrent family in 1966 and made at their Nueva Matacapan factory in San Andrés Tuxtla, Veracruz. Altadis U.S.A. distributes it in the United States.",

  "aladino": "Aladino is Julio Eiroa's Honduran brand (2015), made by JRE Tobacco at Fábrica de Puros Aladino (Las Lomas, Jamastran), not at the CLE factory in Danlí.",
  "cuestarey": "Cuesta-Rey is a J.C. Newman brand founded in 1884 and, since 1991, made at Tabacalera A. Fuente in Santiago. Centro Fino Sungrown Pyramid No. 9 was CA 2025 #4.",
  "blacklabel": "Black Label Trading Co. (James and Angela Brown, 2013) makes BLTC and Black Works Studio at Fábrica Oveja Negra in Estelí, which began production on February 9, 2015.",
  "herreraesteli": "Herrera Estelí is Willy Herrera's Drew Estate brand (2013), made at La Gran Fábrica in Estelí except for the Miami line, rolled at El Titan de Bronze. Norteño Lonsdale was CA 2024 #19.",
  "feriotego": "Ferio Tego (Michael Herklots and Brendon Scott, 2021) is made at Quesada's TABADEX factory in Licey and at Plasencia in Estelí. Timeless Supreme 650 was CA 2025 #10.",
  "generalcigardominicana": "General Cigar Dominicana is STG/General Cigar's factory in Santiago, Dominican Republic. halfwheel puts most Macanudos and Partagas Decadas 2021 there; Cigar Coop says a significant share of STG Cohiba is made there.",
  "tabadex": "TABADEX is the Quesada family's cigar factory in Licey, Dominican Republic, also called Tabacos de Exportación. It makes Quesada's cigars and Ferio Tego's Dominican lines, including Summa. Cigar Coop named it Small/Medium Factory of the Year for 2022.",
  "quesada": "Quesada Cigars is the Quesada family's Dominican cigar company, run by Raquel and Patricia Quesada. Its lines include Quesada, Casa Magna, Vega Magna and Oktoberfest. Quesada and Joya de Nicaragua share U.S. distribution through SAG Imports.",
  "primatabac": "Prima Tabac is David Davtian's independent cigar factory in Villa González, Santiago, DR. It rolls DAVTIAN Premium Cigars and private label and white label cigars for other brands, from 1,000 cigars.",
  "davtian": "DAVTIAN Premium Cigars is David Davtian's Dominican brand: Primus, Habana, Aristocrat, Trinidad, Dorado and Mestizo, rolled at his Prima Tabac factory in Villa González.",
  "daviddavtian": "David Davtian founded DAVTIAN Premium Cigars in the Dominican Republic in 2011 and owns Prima Tabac in Villa González, Santiago, which produces DAVTIAN cigars and private-label blends.",
};


if (typeof module !== 'undefined' && module.exports) {
  module.exports = drawerDescriptions;
}