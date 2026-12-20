// f-ck.co în română: prima pagină și /why, /how, /build, /status. Rescris după content/company.ts, nu tradus cuvânt cu
// cuvânt; fapte, stări și etichete exact ca în engleză (regula adevărului e acolo).
// Neutru: cui lucrează i ne adresăm cu «tu», fără adjective sau participii acordate cu acel «tu»; în rest «cine
// lucrează», «oamenii care lucrează acolo», «clientela». Fără masculin generic pentru cine lucrează și fără forme
// doar la feminin; unde limba impune un gen, reformulăm. Diacritice cu virgulă (ș, ț). Glosar: ./glossary.ts.
import type { CompanyContent, NavLink, PageId } from '@/content/company';
import { appScreens, pageLinks } from '../links';

const L = pageLinks('ro');
const PAGE_HREF: Record<PageId, string> = { why: L.why, how: L.how, build: L.build, status: L.status };
const PAGES: NavLink[] = [
  { href: L.why, label: 'De ce' },
  { href: L.how, label: 'Cum funcționează' },
  { href: L.build, label: 'Ce construim' },
  { href: L.status, label: 'Unde suntem' },
];
const STRAIGHT_TALK: NavLink = { href: L.straightTalk, label: 'Pe șleau' };
const APP_PAGE: NavLink = { href: L.app, label: 'Aplicația' };
// documentația există doar în engleză
const DOCS_PAGE: NavLink = { href: L.docs, label: 'Docs (în engleză)' };
const GUIDE_PAGE: NavLink = { href: L.guide, label: 'Ghidul' };
const OPEN_BOOKS: NavLink = { href: L.open, label: 'Cărțile pe masă' };

export const SCREENS = appScreens({
  today: 'Ecranul Azi din macheta aplicației (interfață în engleză): tura de diseară la Test Club, de la 21:00 la 02:00, confirmată, cu butoanele «Message club» și «I can’t come», apoi cererile care așteaptă un răspuns.',
  profile: 'Ecranul Profil: profilul așa cum îl vede clientela, afișat în 2 locuri, 2 modificări nepublicate cu un buton «Sign and publish», apoi fotografii, descriere și servicii.',
  whereShown: 'Panoul «Where I’m shown»: Test Club și The Directory pornite, cu dată de final, Velvet Room pe pauză, Club Nord care cere să afișeze profilul, iar jos de tot «Slide to hide me everywhere».',
  messages: 'Ecranul Mesaje: conversații cu Test Club, Velvet Room, The Directory și Blue Bar, cu o notă că pot scrie doar locurile unde se lucrează și că mesajele nu sunt criptate end-to-end.',
  chat: 'Conversație cu Test Club: o oră nouă de tură propusă ca un card cu butoanele «Confirm» și «Keep 20:00», răspunsuri rapide și un mesaj în germană afișat cu traducerea lui.',
  schedule: 'Ecranul Program: o bandă cu săptămâna, un comutator «Available now» care se oprește singur după 2 ore, turele din săptămâna asta cu starea lor și orele obișnuite.',
});

export const COMPANY: CompanyContent = {
  meta: {
    title: 'f-ck.co · Infrastructură pentru munca sexuală, în mâinile oamenilor care o fac',
    description:
      'f-ck.co construiește software-ul pe care merg munca sexuală, cluburile și bordelurile. Nu e de vânzare, nu ia comision și e pus la punct ca să aparțină oamenilor care îl folosesc.',
  },
  wordmark: 'f-ck.co',
  skipLink: 'Sari la conținut',
  scheme: { label: 'Temă', change: 'Treci la', options: { system: 'Ca acest dispozitiv', light: 'Luminoasă', dark: 'Întunecată' } },
  nav: {
    label: 'f-ck.co',
    links: PAGES,
    more: { label: 'Mai mult', links: [OPEN_BOOKS, APP_PAGE, GUIDE_PAGE, STRAIGHT_TALK, DOCS_PAGE] },
    directory: { href: L.directory, label: 'Catalog' },
    menu: 'Meniu',
  },

  hero: {
    // «în curs de înființare»: asociația nu există încă.
    eyebrow: 'Un non-profit tech pentru munca sexuală · în curs de înființare',
    title: 'Cea mai veche meserie din lume merită, în sfârșit, un software ca lumea.',
    sub: 'Cea mai veche meserie merge pe cel mai prost software. Așa că facem unul mai bun: unelte pentru munca sexuală, cluburi și bordeluri, care nu iau comision, nu pot fi vândute și sunt puse la punct ca să aparțină oamenilor care le folosesc. Da, numele e o glumă. Software-ul nu.',
    primary: { href: PAGE_HREF.why, label: 'De ce ne batem capul' },
    secondary: { href: L.directory, label: 'Vezi catalogul' },
    tertiary: { href: STRAIGHT_TALK.href, label: 'Pe șleau: întrebările incomode, cu răspunsuri' },
  },

  manifesto: {
    label: 'Pe scurt',
    title: 'Opt rânduri. Apoi poți pleca.',
    lines: [
      { text: 'Munca sexuală e muncă. Și software-ul ei ar trebui să muncească.' },
      { text: 'Profilul tău e al tău. Noi păstrăm doar copia pe care ai semnat-o.' },
      { text: 'Fără comision. Nu 20 %. Nu 2 %. Nu «o mică taxă de serviciu».' },
      { text: 'Îți retragi acordul și dispari. Acum, nu «în 14 zile lucrătoare».' },
      { text: 'Fără stele pentru oameni. Nimeni de aici nu e hotel.' },
      { text: 'Nimeni căruia să-i vindem firma, deci nimeni căruia să te vindem.' },
      // licența e aleasă (AGPL-3.0-or-later, LICENSING.md); depozitul e încă privat, publicarea urmează
      { text: 'Nu ne crede pe cuvânt. Citește codul. AGPL, din ziua în care devine public.', status: 'coming' },
      { text: 'Noi nu roșim. Se ocupă de asta firmele de plăți, pentru toată lumea.' },
    ],
  },

  chapters: {
    label: 'Varianta lungă',
    title: 'Patru pagini scurte. Sărim peste preludiu.',
    items: [
      {
        title: 'De ce',
        body: 'Pentru că să-ți închiriezi propria față de la o platformă e o afacere de rahat. Ce e greșit la toate site-urile de până acum și ale cui ar trebui să fie următorul.',
        link: { href: PAGE_HREF.why, label: 'De ce existăm' },
      },
      {
        title: 'Cum funcționează',
        body: 'Patru reguli, o fișă semnată, zero litere mici. Mecanismul, cu dovezi.',
        link: { href: PAGE_HREF.how, label: 'Cum funcționează' },
      },
      {
        title: 'Ce construim',
        body: 'Profiluri, un gateway, un catalog, site-urile cluburilor și o aplicație. Instalații, mai ales. Nesexy, intenționat.',
        link: { href: PAGE_HREF.build, label: 'Ce construim' },
      },
      {
        title: 'Unde suntem',
        body: 'Ce e real și ce e încă un slide. Spoiler: încă nu le folosește nimeni pe bune, și o spunem înainte să întrebi.',
        link: { href: PAGE_HREF.status, label: 'Lista cinstită' },
      },
    ],
  },

  pages: {
    why: {
      meta: {
        title: 'De ce · f-ck.co',
        description: 'Fiecare platformă din munca sexuală e afacerea altcuiva. De ce f-ck.co o construiește pe cea care aparține oamenilor care lucrează în ea.',
      },
      label: 'De ce',
      title: 'Cea mai veche meserie. Cele mai vechi țepe.',
      sub: 'Toate platformele din branșa asta joacă același joc: tu faci munca, a lor e prăvălia. Iată înțelegerea așa cum e azi, și cea pe care o construim în locul ei.',
      next: { title: 'Frumos discurs. Și concret, cum merge?', link: { href: PAGE_HREF.how, label: 'Cum funcționează' } },
    },
    how: {
      meta: {
        title: 'Cum funcționează · f-ck.co',
        description: 'Patru reguli, un profil semnat cu propria cheie și cod pe care îl poate citi oricine. Cum funcționează f-ck.co.',
      },
      label: 'Cum funcționează',
      title: 'Încrederea e bună. Semnătura e mai bună.',
      sub: 'Patru reguli, o fișă semnată și cod pe care îl poate citi oricine. Nimic de aici nu-ți cere să ne crezi pe cuvânt. Exact asta e ideea.',
      next: { title: 'Bine. Și ce ați construit de fapt?', link: { href: PAGE_HREF.build, label: 'Ce construim' } },
    },
    build: {
      meta: {
        title: 'Ce construim · f-ck.co',
        description: 'Fișa de profil, gateway-ul, catalogul, site-urile cluburilor și aplicația: ce construiește f-ck.co și cât de departe a ajuns fiecare piesă.',
      },
      label: 'Ce construim',
      title: 'Instalații. Nesexy, intenționat.',
      sub: 'De glamour se ocupă alt departament. Al nostru e fișe, semnături și lucruri care nu cad la două noaptea. Încă nu folosește nimeni pe bune nimic de mai jos; etichetele spun exact cât de departe a ajuns fiecare piesă.',
      next: { title: 'Și cât din toate astea e real?', link: { href: PAGE_HREF.status, label: 'Vezi unde suntem' } },
    },
    status: {
      meta: {
        title: 'Unde suntem · f-ck.co',
        description: 'Ce e construit, ce e în test și ce e doar un plan la f-ck.co. Nimic nu merge încă cu oameni reali.',
      },
      label: 'Unde suntem',
      title: 'Ce e real și ce e încă un slide.',
      sub: 'Cele mai multe firme ascund pagina asta. A noastră e în meniu. Nimic de aici nu merge încă cu oameni reali: ori rulează pe date de test, ori nu e construit.',
      next: { title: 'Mai ai întrebări? Bine. Le-au avut toți.', link: { href: STRAIGHT_TALK.href, label: 'Citește pe șleau' } },
    },
  },

  mission: {
    label: 'Problema',
    title: 'Îți închiriezi propria față.',
    body: 'Până acum, fiecare platformă din munca sexuală a fost afacerea altcuiva. A ei e profilul tău, pozele tale, recenziile tale și clientela ta. Urcă prețurile când are chef și te închide în ziua în care unei firme de plăți îi vine rău. Cine îți ia o parte din câștig și hotărăște unde ai voie să lucrezi are un nume de secole. Acum are și termeni și condiții. Noi construim opusul: infrastructură comună, la preț de cost, în care fișa ta e a ta și pleacă odată cu tine.',
  },

  principles: {
    label: 'Regulile',
    title: 'Patru reguli. Fără litere mici.',
    items: [
      {
        title: 'Al oamenilor din interior.',
        body: 'Oamenii care lucrează, localurile și oricine construiește uneltele îl țin în picioare împreună. Fără investitori din afară, fără exit, nimeni căruia să te vindem. Capitalul de risc are un cuvânt pentru un plan ca ăsta. Cuvântul e «nu».',
        // TODO(owner): forma juridică, membrii, voturile. Nu există încă nimic.
        status: 'coming',
        note: 'Structura juridică e în lucru',
      },
      {
        title: 'Totul la vedere.',
        body: 'Codul, formatul profilului și regulile după care mergem se publică, ca oricine să le poată verifica, rula sau să construiască ceva mai bun. Branșa asta e faimoasă pentru discreție. Codul nostru nu primește deloc.',
        status: 'coming',
        note: 'Licențe alese; prima publicare urmează',
      },
      {
        title: 'Profilul tău e al tău. Tehnic, nu sentimental.',
        body: 'Un profil e o fișă pe care o semnezi cu propria cheie. Tu hotărăști ce cluburi și ce site-uri au voie să-l arate și cât timp. Îți retragi acordul și dispare de pe pagina lor. Fără tichet, fără ofertă ca să rămâi, fără «ne pare rău că pleci».',
        status: 'testing',
        note: 'Construit, rulează pe date de test',
      },
      {
        title: 'Fără comision.',
        body: 'Nu luăm nicio parte din câștigul nimănui, nu vindem vizibilitate și nu vindem date. Membrii acoperă costurile de funcționare, la preț de cost. Suntem aici să-i tragem una modelului de business, nu ție. Profitul e fetișul altora.',
        // TODO(owner): modelul de membru, cine ce plătește (nimic decis, nimic construit).
        status: 'coming',
        note: 'Modelul de membru nu e decis',
      },
    ],
  },

  build: {
    label: 'Piesele',
    title: 'Șapte piese. Niciuna nu e marketplace.',
    intro: 'Fără rezervări, fără plăți, fără feed. Doar piesele pe care fiecare platformă le-a ținut pentru ea, date înapoi.',
    items: [
      {
        title: 'Fișa de profil',
        body: 'Un singur profil care merge cu tine peste tot, semnat cu propria cheie: European Independent Worker Profile, Master Record v2.5. Un nume pe care numai o comisie de standardizare îl poate iubi. Fiecare câmp e public, doar pentru catalog sau privat, iar cele mai personale pornesc ca private.',
        status: 'testing',
        note: 'Schemă versionată în uz; documentația publicată prima',
        link: { href: L.docs, label: 'Citește documentația schemei (în engleză)' },
      },
      {
        title: 'Gateway-ul',
        body: 'Aici îți faci profilul și spui da sau nu, local cu local. Fără parolă, fără adresă de e-mail: o cheie pe propriul dispozitiv. Nu semnează niciodată nimic în locul tău, altfel tot consimțământul s-ar duce dracului.',
        status: 'testing',
        note: 'Testat cap-coadă pe date de test',
      },
      {
        title: 'Catalogul',
        body: 'Un catalog public care arată doar ce au acceptat să arate oamenii care lucrează. Fără rezervări, fără plăți, fără recenzii. E online, plin de profiluri de test inventate, și roagă politicos motoarele de căutare să se uite în altă parte.',
        status: 'testing',
        note: 'Online, doar cu profiluri de test',
      },
      {
        title: 'Site-urile cluburilor',
        body: 'Site-ul unui club sau al unui bordel, făcut din profilurile pe care oamenii care lucrează acolo au ales să i le dea. Îți retragi acordul și dispari și de pe site. Măcar o dată, casa nu câștigă mereu.',
        status: 'testing',
        note: 'Un site de prezentare, în spatele unei parole',
      },
      {
        title: 'Aplicația',
        body: 'O aplicație de iPhone face deja un profil pe dispozitiv, dar încă nu poate publica. Nu trece prin App Store, unde sexul sperie mai tare decât păcănelele: întâi webul, iPhone-ul mai târziu printr-un magazin alternativ din UE. Aplicația de lucru de zi cu zi e deocamdată o machetă. Android încă nu.',
        status: 'testing',
        note: 'Versiune iPhone pe dispozitive de test; aplicația de lucru e o machetă',
        link: { href: APP_PAGE.href, label: 'Vezi aplicația' },
      },
      {
        title: 'Mesaje',
        body: 'Mesaje între un club și oamenii care lucrează acolo: doar text, numerele de telefon și linkurile sunt refuzate, șterse după 30 de zile. Chatul cu clientela așteaptă până când blocarea, raportarea și limitele sunt solide, pentru că știm cum e internetul. Nici chatul tradus nu există încă.',
        status: 'testing',
        note: 'Doar între club și cine lucrează acolo; clientela: urmează',
      },
      {
        title: 'Un ajutor de scris pe telefon',
        body: 'Ronald e un mic ajutor de scris care rulează direct pe telefon. În aplicația de iPhone, Ronald îți scrie și îți șlefuiește deja profilul. Traducerea în germană sau franceză pleacă în cloud doar după ce ai văzut exact ce se trimite. Urmează sugestii de răspuns în stilul tău. Ronald sugerează. Ronald nu trimite niciodată.',
        status: 'testing',
        note: 'În aplicația de iPhone, pe dispozitive de test',
      },
    ],
  },

  app: {
    label: 'Aplicația',
    title: 'Aplicația pe care chiar o deschizi între două programări.',
    body: 'Trei întrebări, o privire: unde apar, ce mă așteaptă, când lucrez. Patru taburi și o floare care ascunde tot. Fără feed, fără algoritm, fără nenorocitul de «engagement».',
    status: 'preview',
    note: 'O machetă. Încă nimic de descărcat.',
    screens: [SCREENS.whereShown, SCREENS.today, SCREENS.chat],
    link: { href: APP_PAGE.href, label: 'Vezi aplicația' },
  },

  code: {
    label: 'Fișa',
    title: 'Consimțământ pe care îl poți verifica, nu doar crede.',
    body: 'Fiecare salvare e semnată cu cheia persoanei care lucrează. Fiecare «da» dat unui club sau unui site e o declarație semnată separat, cu dată de final. Un catalog care nu poate verifica semnătura nu are voie să arate profilul. «Las’ că merge» nu e un format de date.',
    file: 'test-worker.example.jsonc',
    caption: 'Structură luată din schema v2.5 și din codul de semnare al gateway-ului. Toate valorile sunt inventate; persoana asta nu există.',
    // codul rămâne cum e (în engleză, ca schema)
    lines: [
      '// your record, as directories get it',
      '// signed: wsp/public-projection/v1',
      '{',
      '  "schema_version": "2.5",',
      '  "profile_id": "3f1c2a9e-7b4d-4e8a-9c21-0d5e6f7a8b90",',
      '  "identity": { "public": { "working_name": "Test Worker" } },',
      '  "visibility": {',
      '    "/identity/public/attributes/measurements": "private",',
      '    "/location/districts": "private"',
      '  }',
      '}',
      '',
      '// consent: one signed grant per directory',
      '{',
      '  "statement": {',
      '    "profile_id": "3f1c2a9e-7b4d-4e8a-9c21-0d5e6f7a8b90",',
      '    "directory_id": "test-club",',
      '    "allowed": true,',
      '    "until": "2027-03-01"',
      '  },',
      '  "signature_meta": {',
      '    "algorithm": "Ed25519",',
      '    "canonicalization": "RFC-8785-JCS",',
      '    "purpose": "wsp/grant/v1",',
      '    "signedAt": "2026-12-01T21:04:00Z",',
      '    "signature": "kZ3x…fake…Q9w"',
      '  }',
      '}',
    ],
  },

  ownership: {
    label: 'Proprietate',
    title: 'Nimeni căruia să te vindem.',
    body: 'O firmă se poate cumpăra, iar următorilor proprietari le poate păsa de tine cât de-un rahat, de munca sexuală la fel, și de nimic în afară de exit. Așa că nu construim una. Un non-profit care aparține membrilor lui nu poate fi vândut pe la spatele lor: oamenii care depind de el hotărăsc ce se întâmplă cu el. Ăsta e tot trucul, și nu e niciun truc.',
    // TODO(owner): entitatea și statutul. Publicate aici când există.
    note: {
      title: 'Entitatea juridică e în curs de înființare.',
      body: 'Încă nu există. Când va exista statutul, va fi aici, cuvânt cu cuvânt.',
      status: 'coming',
    },
  },

  openSource: {
    label: 'Open source',
    title: 'Citește-l. Rulează-l. Fă-ți fork și treci la treabă.',
    body: 'În branșa asta, încrederea se câștigă arătând ce faci, nu cu o poză de stoc cu o strângere de mână. Software-ul e sub AGPL-3.0: rulează-l, modifică-l, cere bani pe el dacă vrei, dar dacă rulezi o versiune modificată, publici modificările. Nimeni nu construiește o platformă închisă pe spinarea oamenilor care muncesc. Schema profilului e sub Apache-2.0, ca orice site s-o poată adopta fără să ceară voie. Documentația e sub CC BY 4.0. Numele nu e sub licență: fă fork cât vrei, doar pune-i alt nume.',
    // TODO(owner): un acord pentru contribuții, marca, transferul drepturilor de autor către non-profit.
    note: {
      title: 'Licențe alese. Prima publicare: urmează.',
      body: 'Depozitul e încă privat, deci nimic nu e public. Documentația schemei iese prima. Până atunci, paragraful ăsta e o promisiune, și așa ar trebui să-l tratezi.',
      status: 'coming',
    },
  },

  status: {
    label: 'Lista',
    title: 'Fiecare piesă, fără retuș.',
    intro: '«Activ» ar însemna că o folosesc oameni reali. O să observi că pe coloană nu scrie asta niciodată. Oricum ai fi aflat, așa că poftim.',
    columns: ['Ce', 'Stare', 'Unde a ajuns'],
    rows: [
      { item: 'Fișa de profil (Master Record v2.5)', status: 'testing', detail: 'Versiunile schemei de la 2.2 la 2.5, cu migrări; folosită de gateway și de catalog.' },
      { item: 'Profiluri semnate și consimțământ semnat', status: 'testing', detail: 'Ed25519 peste JSON canonic; cataloagele reverifică fiecare semnătură.' },
      { item: 'Retragerea acordului, anunțuri care expiră', status: 'testing', detail: 'Retragerea scoate profilul imediat; un anunț de club se încheie după cel mult 90 de zile, dacă nu se semnează din nou.' },
      { item: 'Cod de urgență pentru suspendare', status: 'testing', detail: 'Tastat de pe orice dispozitiv, scoate profilul offline peste tot.' },
      { item: 'Raportări fără cont', status: 'testing', detail: 'Nu se salvează nici adresa IP, nici browserul; raportările se șterg după 90 de zile.' },
      { item: 'Catalog public', status: 'testing', detail: 'Online cu 18 profiluri de test inventate. Doar în engleză. Fără recenzii, fără rezervări.' },
      { item: 'Site-urile cluburilor', status: 'testing', detail: 'Construite dintr-o singură bază de cod; există un site de prezentare, cu parolă.' },
      { item: 'Mesaje între club și cine lucrează acolo', status: 'testing', detail: 'Doar text, datele de contact refuzate, șterse după 30 de zile. Nu sunt criptate end-to-end.' },
      { item: 'Aplicația de iPhone', status: 'testing', detail: 'Face un profil pe dispozitiv. Încă nu poate publica. Nu merge în App Store: în schimb, un magazin din UE și webul.' },
      { item: 'Aplicația de Android', status: 'coming', detail: 'Neînceput.' },
      { item: 'Chat cu clientela, tradus sau nu', status: 'coming', detail: 'Neconstruit. Așteaptă blocarea, raportarea și limitele.' },
      { item: 'Ajutor de scris pe dispozitiv (Ronald)', status: 'testing', detail: 'În aplicația de iPhone: textul profilului pe telefon, traducere în cloud doar după acord. Sugestii de răspuns: urmează.' },
      { item: 'Aplicația de lucru de zi cu zi', status: 'preview', detail: 'Desenată, neconstruită: Azi, Mesaje, Program, Profil și un buton de ascundere. Întâi webul, apoi iPhone.' },
      { item: 'Verificarea identității și a vârstei de către platformă', status: 'coming', detail: 'Neconstruită. De aceea nu punem nimănui eticheta «verificat».' },
      { item: 'Publicarea open source', status: 'coming', detail: 'Licențe alese: cod AGPL-3.0, schemă Apache-2.0, documentație CC BY 4.0. Depozitul e încă privat; documentația schemei iese prima.' },
      { item: 'Entitatea non-profit și statutul', status: 'coming', detail: 'În curs de înființare.' },
      { item: 'Calitatea de membru: cine plătește costurile de funcționare', status: 'coming', detail: 'Nedecis.' },
    ],
  },

  closing: {
    title: 'Făcut pentru munca sexuală, de oameni care pot spune asta cu voce tare.',
    sub: 'Lucrezi în domeniu? Ai un club sau un bordel? Scrii cod și vrei ca măcar o dată să conteze? Dă-ne un semn.',
    // TODO(owner): adresă de contact. Încă nu există, așa că butonul nu duce nicăieri.
    contact: { label: 'Contact: urmează', href: null },
    straightTalk: { href: STRAIGHT_TALK.href, label: 'Citește pe șleau' },
  },

  footer: {
    line: 'Un non-profit tech în curs de înființare.',
    columns: [
      { title: 'Despre noi', links: [...PAGES, OPEN_BOOKS] },
      { title: 'Mai mult', links: [APP_PAGE, DOCS_PAGE, STRAIGHT_TALK, GUIDE_PAGE, { href: L.directory, label: 'Catalog' }] },
    ],
    fine: 'Fără investitori. Fără comision. Fără căcaturi despre niciuna.',
    legal: '© 2026 Matthew Herren, provizoriu, până când există non-profitul. Cod AGPL-3.0 · Schemă Apache-2.0 · Docs CC BY 4.0',
  },
};
