// What make.mjs takes out of the site and puts in its place. The invented club's venues are towns around Lake Thun, in
// the Emmental and in Bern; none of it is a real club's.

/** files that do not travel (a folder ends in /) */
export const LEFT_OUT = [
  'secrets',
  'READ.md',
  'scripts/unbranded/',
  'tests/unbranded.test.ts',
  // one woman's own pictures, and the tool that made another's clips
  'public/club-art/six-angels/raluca/',
  'public/club-art/six-angels/moving/raluca.webp',
  'public/club-art/six-angels/moving/raluca-still.webp',
  'scripts/animate-looks/',
  // drawn anew by make.mjs
  'public/icons/app-club-six-angels-180.png',
  'public/icons/app-club-six-angels-192.png',
  'public/icons/app-club-six-angels-512.png',
];

/** in every file, in this order: longer names first */
export const WORDS = [
  // who runs it and how to reach it
  [/VUK Solutions GmbH/g, 'Example Operator GmbH'],
  [/Seestrasse 179, 8712 Stäfa/g, 'Musterstrasse 1, 3600 Thun'],
  [/info@6angels\.ch/g, 'hello@example.com'],
  [/41765428733/g, '41790000000'],
  // the terms, as the club's site words them
  [/Die Bedingungen, wie sie auf 6angels\.ch stehen:/g, 'Die Bedingungen:'],
  [/The terms, as 6angels\.ch states them:/g, 'The terms:'],
  [/Les conditions, telles que 6angels\.ch les indique :/g, 'Les conditions :'],
  [/Le condizioni, come le indica 6angels\.ch:/g, 'Le condizioni:'],
  [/6angels\.ch/g, 'the club’s own site'],
  // a pitch no more
  [/Privates Pitch-Konzept — keine Live-Profile\./g, 'Demonstration — keine echten Profile.'],
  [/ Pitch-Material kommt nie ins operative Verzeichnis\./g, ''],
  [/Private pitch concept — not live profiles\./g, 'Demonstration — not real profiles.'],
  [/ Pitch material never enters the operational directory\./g, ''],
  [/Concept pitch privé — pas de profils en ligne\./g, 'Démonstration — pas de vrais profils.'],
  [/ Le matériel pitch n’entre jamais dans l’annuaire opérationnel\./g, ''],
  [/Concept pitch privato — nessun profilo online\./g, 'Dimostrazione — nessun profilo reale.'],
  [/ Il materiale pitch non entra mai nell’annuario operativo\./g, ''],
  [/In diesem Pitch-Konzept/g, 'In dieser Demonstration'],
  [/In this pitch concept/g, 'In this demonstration'],
  [/Dans ce concept pitch/g, 'Dans cette démonstration'],
  [/In questo concept pitch/g, 'In questa dimostrazione'],
  // the venues
  [/Wilen bei Wollerau/g, 'Erlenbach im Simmental'],
  [/wilen-bei-wollerau/g, 'erlenbach-im-simmental'],
  [/Schindellegi/g, 'Langnau'],
  [/schindellegi/g, 'langnau'],
  [/W[äa]denswil/g, 'Spiez'],
  [/w(?:ä|ae|a)denswil/g, 'spiez'],
  [/Wohlen/g, 'Muri'],
  [/wohlen-ag/g, 'muri-be'],
  [/wohlen/g, 'muri'],
  [/Muri AG/g, 'Muri BE'],
  [/Muri \(AG\)/g, 'Muri (BE)'],
  [/Schlieren/g, 'Münsingen'],
  [/schlieren/g, 'muensingen'],
  [/Z[üu]rich-Seebach/g, 'Bern-Bümpliz'],
  [/Zurigo-Seebach/g, 'Berna-Bümpliz'],
  [/zuerich-seebach/g, 'bern-buempliz'],
  [/z[üu]rich-seebach/g, 'bern-bumpliz'],
  [/Seebach/g, 'Bümpliz'],
  [/seebach/g, 'bumpliz'],
  [/Stäfa/g, 'Thun'],
  [/st(?:ä|ae|a)fa/g, 'thun'],
  [/\bWilen\b/g, 'Erlenbach'],
  [/\bwilen\b/g, 'erlenbach'],
  // the town, not the train ("Mit Zug und Bus")
  [/\bZug\b(?! und Bus)/g, 'Interlaken'],
  [/\bzug\b/g, 'interlaken'],
  [/\bZoug\b/g, 'Interlaken'],
  [/\bZugo\b/g, 'Interlaken'],
  [/Girlshouse/g, 'Townhouse'],
  [/GIRLSHOUSE/g, 'TOWNHOUSE'],
  [/girlshouse/g, 'townhouse'],
  // their region
  [/Zürichsee/g, 'Thunersee'],
  [/Lake Zurich/g, 'Lake Thun'],
  [/lac de Zurich/g, 'lac de Thoune'],
  [/lago di Zurigo/g, 'lago di Thun'],
  [/im Aargau/g, 'im Emmental'],
  [/in Aargau/g, 'in the Emmental'],
  [/en Argovie/g, 'dans l’Emmental'],
  [/in Argovia/g, 'nell’Emmental'],
  // who asked for what, and the sites the design was drawn after
  [/ ?\((?:the )?(?:owner|Matthew)(?:'s eye)?,? \d{4}-\d\d-\d\d\)/g, ''],
  [/\bMatthew's\b/g, "the owner's"],
  [/\bMatthew\b/g, 'the owner'],
  [/\(~\/Documents\/GitHub\/rekki-rebuild[^)\n]*\)?/g, ''],
  [/~\/Documents\/GitHub\/rekki-rebuild/g, 'the rebuild'],
  [/\brekki(?:\.com)?\b/gi, 'the reference site'],
  [/garcy\.studio(?:\/approach)?/g, 'the reference'],
  [/drinkesther\.com\/products\/esther-rum/g, 'the reference'],
  [/becaneparis\.com/g, 'the panel design'],
  [/\bEsther\b/g, 'the reference'],
  [/\bBecane\b/g, 'the panel design'],
  [/\bbecane\b/gi, 'panel'],
  [/\bvreni\b/gi, 'an earlier site'],
  [/Le Privé's and Joy House's sites/g, 'other club sites'],
  [/Le Privé|Joy House/g, 'another club'],
  [/\b(?:Club )?Maxim\b/g, 'Club North'],
  [/(?<![a-z])maxim(?![a-z])/g, 'club-north'],
  [/\bErosworld\b/g, 'Club South'],
  [/(?<![a-z])erosworld(?![a-z])/g, 'club-south'],
];

const CLUB = 'clubs/six-angels';

/** in one file, before WORDS; each must still match, or the script stops */
export const EDITS = {
  [`${CLUB}/config.ts`]: [
    // no switches and no drawer over the page: a club turns them on for itself
    ['phoneLayoutSwitch: true', 'phoneLayoutSwitch: false'],
    ['installPrompt: true', 'installPrompt: false'],
    // the gateway fills the pitch's days; here the invented women have invented ones
    ['exampleProfiles: true,', 'exampleProfiles: true,\n  exampleRoster: true,'],
    [/\/\/ 6 Angels: private flats[\s\S]*?(?=import )/, '// 6 Angels, an INVENTED club: the start of a real one. Everything below is made up; README.md says what to change.\n'],
    [/ {2}\/\/ the main number on 6angels\.ch.*\n/, ''],
    [/ {2}\/\/ the imprint on 6angels\.ch.*\n/, ''],
    [/ {2}\/\/ the first club to try it.*\n/, ''],
    [/ {2}\/\/ for the pitch, until the club has chosen: /, '  // '],
  ],
  [`${CLUB}/words.ts`]: [
    [/The facts are from 6angels\.ch[\s\S]*?(?=\nimport )/, 'Every fact in them is\n// invented; the loyalty card\'s terms are an example. The address of a flat is never on the site: it comes with the\n// confirmation.\n'],
    [/Zürich · Orientierung/, 'Bern · Orientierung'],
    [/Zurich · reference/, 'Bern · reference'],
    [/Zurich · repère/, 'Berne · repère'],
    [/Zurigo · riferimento/, 'Berna · riferimento'],
    [/(?<=(?:und|Aargau und) in )Zürich\b(?!-)/g, 'Bern'],
    [/(?<=and in )Zurich\b(?!-)/g, 'Bern'],
    [/à Zurich\b(?!-)/g, 'à Berne'],
    [/a Zurigo\b(?!-)/g, 'a Berna'],
  ],
  [`${CLUB}/houses.ts`]: [
    [/\/\/ 6 Angels' eight houses[\s\S]*?(?=import )/, "// 6 Angels' eight houses, all invented. The page's facts per house (hours, transport, rooms) show as \"coming soon\" until\n// they are given, and are never made up on the page. The address is never on the site.\n// TODO(owner): the club's own towns, and per house: hours, transport and parking, the door in words, rooms.\n"],
    // the map's frame, and its drawn ground (files/public/club-art/six-angels/houses-ground.svg)
    ['west: 8.2, east: 8.98, north: 47.46, south: 47.1', 'west: 7.3, east: 8.08, north: 46.99, south: 46.63'],
    ['lon 8.20–8.98 → x 0–360, lat 47.46–47.10 → y 0–260', 'lon 7.30–8.08 → x 0–360, lat 46.99–46.63 → y 0–260'],
    ['(lon - 8.2) * Math.cos((47.28 * Math.PI) / 180) * 1000, y: (47.46 - lat)', '(lon - 7.3) * Math.cos((46.81 * Math.PI) / 180) * 1000, y: (46.99 - lat)'],
    ["map: { x: 247, y: 150, label: 'right', raised: true }", "map: { x: 152, y: 167, label: 'right', raised: true }"],
    ["map: { x: 212, y: 170, label: 'left' }", "map: { x: 175, y: 220, label: 'right' }"],
    ["map: { x: 146, y: 212, label: 'left' }", "map: { x: 260, y: 220, label: 'right' }"],
    ["map: { x: 252, y: 190, label: 'right' }", "map: { x: 117, y: 238, label: 'left' }"],
    ["map: { x: 236, y: 212, label: 'below' }", "map: { x: 225, y: 36, label: 'right' }"],
    ["map: { x: 40, y: 79, label: 'below' }", "map: { x: 86, y: 43, label: 'right' }"],
    ["map: { x: 114, y: 46, label: 'left', raised: true }", "map: { x: 120, y: 84, label: 'right' }"],
    ["map: { x: 159, y: 27, label: 'right' }", "map: { x: 42, y: 36, label: 'below' }"],
    ["zurich: 'zuerich-seebach'", "bern: 'zuerich-seebach'"],
    [' (the club has one house in the city of Zürich)', ' (the club has one house in the city of Bern)'],
    [/\/\*\* the Girlshouse's own hours.*\*\//, "/** one house with hours of its own */"],
    ["{ mia: 'waedenswil', pamela: 'staefa', kassy: 'zug' }", '{}'],
  ],
  [`${CLUB}/look-lists.ts`]: [
    [/ {2}\/\/ Raluca, coming soon[\s\S]*?raluca: \[[^\]]*\],\n/, ''],
    [", 'raluca'", ''],
  ],
  // the twin travels along (twin/README.md); the patterns of the club's own facts in it have nothing left to find
  'twin/as-written.ts': [[/VUK\|6 \?angels\|76 542 87 33\|765428733/, 'six-angels'], [/ {2}\/\/ whose site it is[\s\S]*?(?= {2}\/\/ whole lines)/, "  [/6 Angels/g, '6 Shapes'],\n"], [/ {2}\/\/ who runs it\n.*\n/, '']],
  [`${CLUB}/looks.ts`]: [
    // three women to stand in for the others, not one three times over
    ['EXAMPLE_LOOKS[STAND_IN]!.map(look => lookSrc(STAND_IN, look))', "[lookSrc('tilda', 'dress'), lookSrc('zuzana', 'coat'), lookSrc('vera', 'robe'), lookSrc('tilda', 'everyday'), lookSrc('tilda', 'ski')]"],
  ],
  'package.json': [[/,\n {4}"unbranded": "[^"]*"/, '']],
  'scripts/prepare-looks.mjs': [['{ raluca: 5 }', '{}']],
  'scripts/make-houses-ground.mjs': [
    ['(lon - 8.2) * COS', '(lon - 7.3) * COS'],
    ['(47.46 - lat)', '(46.99 - lat)'],
    ['(47.28 * Math.PI)', '(46.81 * Math.PI)'],
    ['x > 7.75 && x < 9.45 && y > 46.88 && y < 47.72', 'x > 6.85 && x < 8.55 && y > 46.41 && y < 47.25'],
    ['degrees east of 8.2 × cos(47.28°) × 1000, y = degrees south of 47.46', 'degrees east of 7.3 × cos(46.81°) × 1000, y = degrees south of 46.99'],
  ],
  // the club's own pictures, by hash
  'lib/club-site/profile-adapter.ts': [
    [/ 6 Angels: the base sheets[\s\S]*?explicit shot\)\./, ''],
    [/ {2}'six-angels': \[[\s\S]*?\n {2}\],\n/, ''],
  ],
  'tests/club-site.test.ts': [
    [/, '\/club-art\/six-angels\/raluca\/clip-1\.mp4'/, ''],
    [/, '\/club-art\/six-angels\/raluca\/look-1\.png'/, ''],
  ],
  'lib/club-site/routes.ts': [["['maxim', 'six-angels']", "['six-angels']"]],
  // the same checks on the invented towns
  'tests/club-map.test.ts': [
    [/Zug 8\.516 E 47\.166 N, Stäfa 8\.724 E 47\.242 N, Wohlen AG 8\.279 E 47\.352 N/, 'Zug 7.863 E 46.686 N, Stäfa 7.629 E 46.759 N, Wohlen AG 7.487 E 46.931 N'],
    ["near('zug', 8.516, 47.166)", "near('zug', 7.863, 46.686)"],
    ["near('staefa', 8.724, 47.242)", "near('staefa', 7.629, 46.759)"],
    ["near('wohlen-ag', 8.279, 47.352)", "near('wohlen-ag', 7.487, 46.931)"],
  ],
  'tests/gateway-houses.test.ts': [
    ["g('h4', 'Zürich', 'Seebach'), g('h5', 'Bern')", "g('h4', 'Bern', 'Seebach'), g('h5', 'Genf')"],
  ],
  'tests/review-fixes.test.ts': [["houseOfTown('Zürich')", "houseOfTown('Bern')"]],
  'tests/install.test.ts': [['expect(sixAngels.installPrompt).toBe(true);', 'expect(sixAngels.installPrompt).toBe(false);']],
};

/** what must be nowhere in the result, in names of files and in their text */
export const REAL = new RegExp(
  [
    '(?:6|six|sechs)[ _-]?angels', 'VUK', 'Seestrasse 179', '0?765 ?42 ?8 ?7 ?33', '76 542 87 33',
    'St(?:ä|ae|a)fa', 'W(?:ä|ae|a)denswil', 'Wilen\\b', 'Wollerau', 'Schindellegi', 'Wohlen', 'Schlieren', 'Seebach', '\\bZug\\b', 'Zoug', 'Zugo\\b', 'Aargau', 'Argovi',
    'Zürichsee', 'Lake Zurich', 'lac de Zurich', 'lago di Zurigo', 'Girlshouse',
    'Matthew', 'Raluca', 'Pamela', 'Kassy',
    'Maxim\\b', 'Becane', 'Vreni', 'Joy House', 'Le Privé', 'Mersi\\b', 'Naked ?City', 'Erosworld', 'rekki', 'garcy', 'Esther',
  ].join('|'),
  'i',
);

/** the same words where they are not the club's */
export const REAL_ALLOWED = [
  // the kit's list of Swiss cantons
  { file: /^packages\/lubekit\/src\/market\.ts$/, text: /\{ code: '(?:ZG|AG)'.*/ },
  // checksums
  { file: /^package-lock\.json$/, text: /"integrity": ".*"/ },
  // "by train and bus"
  { file: /\/words\.ts$/, text: /Mit Zug und Bus/ },
];
