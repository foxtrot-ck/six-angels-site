// f-ck.co in italiano (convenzioni svizzere dove contano: CHF, «virgolette basse»): la home e /why, /how, /build,
// /status. Riscritto da content/company.ts, non tradotto parola per parola; fatti, stati e tag esattamente come in
// inglese (regola della verità lì).
// Neutro: a chi lavora si dà del tu, senza mai accordare aggettivi o participi a quel «tu»; altrove «chi lavora»,
// «le persone che ci lavorano», «la clientela». Niente asterischi né schwa, niente maschile generico per chi lavora;
// dove la lingua impone un genere, si riformula. Glossario: ./glossary.ts.
import type { CompanyContent, NavLink, PageId } from '@/content/company';
import { appScreens, pageLinks } from '../links';

const L = pageLinks('it');
const PAGE_HREF: Record<PageId, string> = { why: L.why, how: L.how, build: L.build, status: L.status };
const PAGES: NavLink[] = [
  { href: L.why, label: 'Perché' },
  { href: L.how, label: 'Come funziona' },
  { href: L.build, label: 'Cosa costruiamo' },
  { href: L.status, label: 'A che punto siamo' },
];
const STRAIGHT_TALK: NavLink = { href: L.straightTalk, label: 'Senza giri di parole' };
const APP_PAGE: NavLink = { href: L.app, label: 'L’app' };
// la documentazione esiste solo in inglese
const DOCS_PAGE: NavLink = { href: L.docs, label: 'Docs (in inglese)' };
const GUIDE_PAGE: NavLink = { href: L.guide, label: 'La guida' };
const OPEN_BOOKS: NavLink = { href: L.open, label: 'Conti in chiaro' };

export const SCREENS = appScreens({
  today: 'Schermata Oggi della bozza dell’app (interfaccia in inglese): il turno di stasera al Test Club, dalle 21:00 alle 02:00, confermato, con i pulsanti «Message club» e «I can’t come», poi le richieste che aspettano una risposta.',
  profile: 'Schermata Profilo: il profilo come lo vede la clientela, visibile in 2 posti, 2 modifiche non pubblicate con un pulsante «Sign and publish», poi foto, presentazione e servizi.',
  whereShown: 'Pannello «Where I’m shown»: Test Club e The Directory attivi con data di scadenza, Velvet Room in pausa, Club Nord che chiede di mostrare il profilo, e in fondo «Slide to hide me everywhere».',
  messages: 'Schermata Messaggi: conversazioni con Test Club, Velvet Room, The Directory e Blue Bar, con una nota che dice che possono scrivere solo i posti dove si lavora e che i messaggi non sono cifrati end-to-end.',
  chat: 'Chat con il Test Club: un nuovo orario proposto come scheda con i pulsanti «Confirm» e «Keep 20:00», risposte rapide e un messaggio in tedesco mostrato con la traduzione.',
  schedule: 'Schermata Agenda: una striscia della settimana, un interruttore «Available now» che si spegne da solo dopo 2 ore, i turni di questa settimana con il loro stato e gli orari abituali.',
});

export const COMPANY: CompanyContent = {
  meta: {
    title: 'f-ck.co · Infrastruttura per il lavoro sessuale, in mano a chi lo fa',
    description:
      'f-ck.co costruisce il software su cui girano il lavoro sessuale, i club e i bordelli. Non è in vendita, non prende percentuali, e sta per appartenere a chi lo usa.',
  },
  wordmark: 'f-ck.co',
  skipLink: 'Vai al contenuto',
  scheme: { label: 'Tema', change: 'Passa a', options: { system: 'Come questo dispositivo', light: 'Chiaro', dark: 'Scuro' } },
  nav: {
    label: 'f-ck.co',
    links: PAGES,
    more: { label: 'Altro', links: [OPEN_BOOKS, APP_PAGE, GUIDE_PAGE, STRAIGHT_TALK, DOCS_PAGE] },
    directory: { href: L.directory, label: 'Elenco' },
    menu: 'Menu',
  },

  hero: {
    // «in costituzione»: l’associazione non esiste ancora.
    eyebrow: 'Una non profit tecnologica per il lavoro sessuale · in costituzione',
    title: 'Il mestiere più antico del mondo merita un software più giovane del fax.',
    sub: 'Il mestiere più antico gira sul software peggiore. Così ne costruiamo uno migliore: strumenti per il lavoro sessuale, i club e i bordelli che non prendono percentuali, non si possono vendere e sono pensati per appartenere a chi li usa. Sì, il nome è uno scherzo. Il software no.',
    primary: { href: PAGE_HREF.why, label: 'Perché ci sbattiamo tanto' },
    secondary: { href: L.directory, label: 'Vai all’elenco' },
    tertiary: { href: STRAIGHT_TALK.href, label: 'Senza giri di parole: le domande scomode, con le risposte' },
  },

  manifesto: {
    label: 'La versione corta',
    title: 'Otto righe. Poi puoi andare.',
    lines: [
      { text: 'Il lavoro sessuale è lavoro. Il suo software dovrebbe lavorare pure lui.' },
      { text: 'Il tuo profilo è tuo. Noi teniamo solo la copia che hai firmato.' },
      { text: 'Nessuna percentuale. Non il 20 %. Non il 2 %. Non «una piccola commissione di servizio».' },
      { text: 'Ritiri il consenso e sparisci. Subito, non «entro 14 giorni lavorativi».' },
      { text: 'Niente stelline alle persone. Qui nessuno è un albergo.' },
      { text: 'Nessuno a cui vendere l’azienda, quindi nessuno a cui vendere te.' },
      // licenza scelta (AGPL-3.0-or-later, LICENSING.md); il repository è ancora privato, la pubblicazione arriverà
      { text: 'Non fidarti di noi. Leggi il codice. In AGPL, il giorno che diventa pubblico.', status: 'coming' },
      { text: 'Noi non arrossiamo. Ci pensano già le società di pagamento, per tutti.' },
    ],
  },

  chapters: {
    label: 'La versione lunga',
    title: 'Quattro pagine brevi. Saltiamo i preliminari.',
    items: [
      {
        title: 'Perché',
        body: 'Perché affittare la propria faccia da una piattaforma è un affare di merda. Cosa non va in tutti i siti finora, e a chi dovrebbe appartenere il prossimo.',
        link: { href: PAGE_HREF.why, label: 'Perché esistiamo' },
      },
      {
        title: 'Come funziona',
        body: 'Quattro regole, una scheda firmata, zero clausole in piccolo. Il meccanismo, con le prove.',
        link: { href: PAGE_HREF.how, label: 'Come funziona' },
      },
      {
        title: 'Cosa costruiamo',
        body: 'Profili, un gateway, un elenco, siti dei club e un’app. Idraulica, soprattutto. Poco sexy, e apposta.',
        link: { href: PAGE_HREF.build, label: 'Cosa costruiamo' },
      },
      {
        title: 'A che punto siamo',
        body: 'Cosa esiste e cosa è ancora una slide. Spoiler: ancora nessuno lo usa davvero, e lo diciamo prima che tu lo chieda.',
        link: { href: PAGE_HREF.status, label: 'La lista onesta' },
      },
    ],
  },

  pages: {
    why: {
      meta: {
        title: 'Perché · f-ck.co',
        description: 'Ogni piattaforma del lavoro sessuale è l’affare di qualcun altro. Perché f-ck.co costruisce quella che appartiene a chi ci lavora.',
      },
      label: 'Perché',
      title: 'Il mestiere più antico. I trucchi più vecchi.',
      sub: 'Tutte le piattaforme di questo settore giocano la stessa partita: tu fai il lavoro, loro si tengono il negozio. Ecco l’accordo com’è oggi, e quello che costruiamo al suo posto.',
      next: { title: 'Bel discorso. Ma in pratica come funziona?', link: { href: PAGE_HREF.how, label: 'Come funziona' } },
    },
    how: {
      meta: {
        title: 'Come funziona · f-ck.co',
        description: 'Quattro regole, un profilo firmato con la propria chiave e codice che chiunque può leggere. Come funziona f-ck.co.',
      },
      label: 'Come funziona',
      title: 'Fidarsi è bene. Firmare è meglio.',
      sub: 'Quattro regole, una scheda firmata e codice che chiunque può leggere. Niente di tutto questo ti chiede di crederci sulla parola. È proprio questo il punto.',
      next: { title: 'Va bene. E cosa avete costruito davvero?', link: { href: PAGE_HREF.build, label: 'Cosa costruiamo' } },
    },
    build: {
      meta: {
        title: 'Cosa costruiamo · f-ck.co',
        description: 'La scheda profilo, il gateway, l’elenco, i siti dei club e l’app: cosa costruisce f-ck.co, e a che punto è ogni pezzo.',
      },
      label: 'Cosa costruiamo',
      title: 'Idraulica. Poco sexy, apposta.',
      sub: 'Il glamour è il reparto di qualcun altro. Il nostro sono schede, firme e cose che non crollano alle due di notte. Ancora nessuno usa davvero niente di quello che c’è qui sotto; i tag dicono esattamente a che punto è ogni pezzo.',
      next: { title: 'E quanto di tutto questo è reale?', link: { href: PAGE_HREF.status, label: 'Vedi a che punto siamo' } },
    },
    status: {
      meta: {
        title: 'A che punto siamo · f-ck.co',
        description: 'Cosa è costruito, cosa è in test e cosa è solo un piano da f-ck.co. Niente è ancora attivo con persone vere.',
      },
      label: 'A che punto siamo',
      title: 'Cosa è reale, e cosa è ancora una slide.',
      sub: 'Quasi tutte le aziende nascondono questa pagina. La nostra sta nel menu. Niente qui è attivo con persone vere: o gira su dati di test, o non è costruito.',
      next: { title: 'Altre domande? Bene. Le hanno tutti.', link: { href: STRAIGHT_TALK.href, label: 'Leggi senza giri di parole' } },
    },
  },

  mission: {
    label: 'Il problema',
    title: 'Stai affittando la tua faccia.',
    body: 'Finora ogni piattaforma del lavoro sessuale è stata l’affare di qualcun altro. Possiede il tuo profilo, le tue foto, le tue recensioni e la tua clientela. Alza i prezzi quando le pare e ti spegne il giorno in cui una società di pagamento si fa venire i nervi. Chi si prende una fetta di quello che guadagni e decide dove puoi lavorare ha un nome da secoli. Adesso ha anche i termini di servizio. Noi costruiamo il contrario: un’infrastruttura comune, a prezzo di costo, dove la tua scheda è tua e viene via con te quando te ne vai.',
  },

  principles: {
    label: 'Le regole',
    title: 'Quattro regole. Niente clausole in piccolo.',
    items: [
      {
        title: 'Di chi ci sta dentro.',
        body: 'Chi lavora, i locali e le persone che costruiscono gli strumenti la tengono in piedi insieme. Niente investitori esterni, niente exit, nessuno a cui venderti. Il venture capital ha una parola per un piano così. La parola è «no».',
        // TODO(owner): forma giuridica, membri, voto. Non esiste ancora niente.
        status: 'coming',
        note: 'Struttura giuridica in costituzione',
      },
      {
        title: 'Tutto alla luce del sole.',
        body: 'Il codice, il formato dei profili e le regole che seguiamo vengono pubblicati, così chiunque può controllarli, farli girare o costruire qualcosa di meglio. Questo settore è famoso per la discrezione. Il nostro codice non ne ha.',
        status: 'coming',
        note: 'Licenze scelte; prima pubblicazione in arrivo',
      },
      {
        title: 'Il tuo profilo è tuo. Tecnicamente, non sentimentalmente.',
        body: 'Un profilo è una scheda che firmi con la tua chiave. Decidi tu quali club e quali siti possono mostrarla, e per quanto. Ritiri il consenso, e sparisce dalla loro pagina. Nessun ticket, nessuna offerta per trattenerti, nessun «ci dispiace vederti andare».',
        status: 'testing',
        note: 'Costruito, gira su dati di test',
      },
      {
        title: 'Nessuna percentuale.',
        body: 'Non prendiamo una quota dei guadagni di nessuno, non vendiamo visibilità e non vendiamo dati. Le spese di gestione le coprono i membri, a prezzo di costo. Siamo qui per fottere il modello di business, non te. Il profitto è il feticcio di qualcun altro.',
        // TODO(owner): il modello di adesione, chi paga cosa (niente deciso, niente costruito).
        status: 'coming',
        note: 'Modello di adesione non deciso',
      },
    ],
  },

  build: {
    label: 'I pezzi',
    title: 'Sette pezzi. Nemmeno un marketplace.',
    intro: 'Niente prenotazioni, niente pagamenti, niente feed. Solo i pezzi che ogni piattaforma teneva per sé, restituiti.',
    items: [
      {
        title: 'La scheda profilo',
        body: 'Un solo profilo che ti segue ovunque, firmato con la tua chiave: lo European Independent Worker Profile, Master Record v2.5. Un nome che solo un comitato di normazione può amare. Ogni campo è pubblico, solo per l’elenco o privato, e quelli più personali partono privati.',
        status: 'testing',
        note: 'Schema versionato in uso; documentazione pubblicata per prima',
        link: { href: L.docs, label: 'Leggi la documentazione dello schema (in inglese)' },
      },
      {
        title: 'Il gateway',
        body: 'Qui costruisci il tuo profilo e dici sì o no, locale per locale. Niente password, niente indirizzo e-mail: una chiave sul tuo dispositivo. Non firma mai niente al posto tuo, sennò tanti saluti al consenso.',
        status: 'testing',
        note: 'Testato da cima a fondo su dati di test',
      },
      {
        title: 'L’elenco',
        body: 'Un elenco pubblico che mostra solo quello che chi lavora ha accettato di mostrare. Niente prenotazioni, niente pagamenti, niente recensioni. È online, pieno di profili di prova inventati, e chiede gentilmente ai motori di ricerca di guardare altrove.',
        status: 'testing',
        note: 'Online, solo profili di prova',
      },
      {
        title: 'Siti dei club',
        body: 'Il sito di un club o di un bordello, costruito con i profili che le persone che ci lavorano hanno scelto di condividere. Ritiri il consenso, e sparisci anche dal sito. Per una volta il banco non vince sempre.',
        status: 'testing',
        note: 'Un sito dimostrativo, dietro una password',
      },
      {
        title: 'L’app',
        body: 'Un’app per iPhone costruisce già un profilo sul dispositivo, ma non può ancora pubblicarlo. Non passerà dall’App Store, dove il sesso fa più paura delle slot machine: prima il web, l’iPhone più avanti tramite un marketplace alternativo dell’UE. L’app di lavoro di tutti i giorni per ora è una bozza. Android non c’è ancora.',
        status: 'testing',
        note: 'Versione iPhone su dispositivi di test; l’app di lavoro è una bozza',
        link: { href: APP_PAGE.href, label: 'Vedi l’app' },
      },
      {
        title: 'Messaggi',
        body: 'Messaggi tra un club e le persone che ci lavorano: solo testo, numeri di telefono e link rifiutati, cancellati dopo 30 giorni. La chat con la clientela aspetta che blocchi, segnalazioni e limiti siano solidi, perché internet lo conosciamo. Nemmeno la chat tradotta esiste ancora.',
        status: 'testing',
        note: 'Solo tra club e chi ci lavora; clientela: in arrivo',
      },
      {
        title: 'Un aiuto per scrivere, sul telefono',
        body: 'Ronald è un piccolo aiuto per scrivere che gira direttamente sul telefono. Nell’app per iPhone, Ronald scrive e rifinisce già il tuo profilo. La traduzione in tedesco o in francese va nel cloud solo dopo che hai visto esattamente cosa parte. I suggerimenti di risposta nel tuo stile sono i prossimi. Ronald suggerisce. Ronald non invia mai.',
        status: 'testing',
        note: 'Nell’app per iPhone, su dispositivi di test',
      },
    ],
  },

  app: {
    label: 'L’app',
    title: 'L’app che apri davvero tra un appuntamento e l’altro.',
    body: 'Tre domande, un’occhiata: dove mi si vede, cosa mi aspetta, quando lavoro. Quattro schede e un fiore che nasconde tutto. Niente feed, niente algoritmo, niente cazzo di «engagement».',
    status: 'preview',
    note: 'Una bozza. Ancora niente da scaricare.',
    screens: [SCREENS.whereShown, SCREENS.today, SCREENS.chat],
    link: { href: APP_PAGE.href, label: 'Vedi l’app' },
  },

  code: {
    label: 'La scheda',
    title: 'Un consenso da verificare, non da credere.',
    body: 'Ogni salvataggio è firmato con la chiave di chi lavora. Ogni sì a un club o a un sito è una dichiarazione firmata a parte, con una data di scadenza. Un elenco che non sa verificare la firma non può mostrare il profilo. «Fidati, è tutto a posto» non è un formato di dati.',
    file: 'test-worker.example.jsonc',
    caption: 'Struttura presa dallo schema v2.5 e dal codice di firma del gateway. Tutti i valori sono inventati; questa persona non esiste.',
    // il codice resta com’è (in inglese, come lo schema)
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
    label: 'Proprietà',
    title: 'Nessuno a cui venderti.',
    body: 'Un’azienda si può comprare, e alla prossima proprietà può non fregare un cazzo di te, del lavoro sessuale o di qualsiasi cosa che non sia l’exit. Quindi non ne costruiamo una. Un’associazione non profit che appartiene ai suoi membri non si può svendere alle loro spalle: chi ne dipende decide cosa succede. È tutto qui il trucco, e non c’è trucco.',
    // TODO(owner): l’ente e lo statuto. Pubblicarli qui quando esistono.
    note: {
      title: 'L’ente giuridico è in costituzione.',
      body: 'Non esiste ancora. Quando ci sarà lo statuto, finirà qui, parola per parola.',
      status: 'coming',
    },
  },

  openSource: {
    label: 'Open source',
    title: 'Leggilo. Fallo girare. Vai a forkarti.',
    body: 'In questo settore la fiducia si guadagna mostrando il lavoro, non con una foto di repertorio di una stretta di mano. Il software è sotto AGPL-3.0: fallo girare, modificalo, fattelo pagare se vuoi, ma se fai girare una versione modificata, pubblichi le modifiche. Nessuno costruisce una piattaforma chiusa sulla pelle di chi lavora. Lo schema del profilo è sotto Apache-2.0, così qualsiasi sito può adottarlo senza chiedere. La documentazione è sotto CC BY 4.0. Il nome non è in licenza: forka quanto vuoi, ma chiama il tuo in un altro modo.',
    // TODO(owner): un accordo per chi contribuisce, il marchio, la cessione del diritto d’autore alla non profit.
    note: {
      title: 'Licenze scelte. Prima pubblicazione: in arrivo.',
      body: 'Il repository è ancora privato, quindi niente è pubblico. La documentazione dello schema esce per prima. Fino ad allora questo paragrafo è una promessa, e dovresti trattarlo come tale.',
      status: 'coming',
    },
  },

  status: {
    label: 'La lista',
    title: 'Ogni pezzo, senza ritocchi.',
    intro: '«Attivo» vorrebbe dire che lo usano persone vere. Noterai che la colonna non lo dice mai. Tanto l’avresti scoperto, quindi eccola.',
    columns: ['Cosa', 'Stato', 'A che punto è'],
    rows: [
      { item: 'Scheda profilo (Master Record v2.5)', status: 'testing', detail: 'Versioni dello schema dalla 2.2 alla 2.5 con migrazioni; usata dal gateway e dall’elenco.' },
      { item: 'Profili firmati e consenso firmato', status: 'testing', detail: 'Ed25519 su JSON canonico; gli elenchi ricontrollano ogni firma.' },
      { item: 'Ritiro del consenso, annunci che scadono', status: 'testing', detail: 'Il ritiro toglie subito il profilo; un annuncio di un club finisce dopo al massimo 90 giorni, a meno di una nuova firma.' },
      { item: 'Codice d’emergenza per sospendere tutto', status: 'testing', detail: 'Digitato da qualsiasi dispositivo, mette il profilo offline ovunque.' },
      { item: 'Segnalazioni senza account', status: 'testing', detail: 'Nessun indirizzo IP né browser salvato; segnalazioni cancellate dopo 90 giorni.' },
      { item: 'Elenco pubblico', status: 'testing', detail: 'Online con 18 profili di prova inventati. Solo in inglese. Niente recensioni, niente prenotazioni.' },
      { item: 'Siti dei club', status: 'testing', detail: 'Costruiti da un’unica base di codice; esiste un sito dimostrativo, protetto da password.' },
      { item: 'Messaggi tra club e chi ci lavora', status: 'testing', detail: 'Solo testo, contatti rifiutati, cancellati dopo 30 giorni. Non cifrati end-to-end.' },
      { item: 'App per iPhone', status: 'testing', detail: 'Costruisce un profilo sul dispositivo. Non può ancora pubblicare. Non va sull’App Store: al suo posto un marketplace dell’UE e il web.' },
      { item: 'App per Android', status: 'coming', detail: 'Non iniziata.' },
      { item: 'Chat con la clientela, tradotta o no', status: 'coming', detail: 'Non costruita. Aspetta blocchi, segnalazioni e limiti.' },
      { item: 'Aiuto per scrivere sul dispositivo (Ronald)', status: 'testing', detail: 'Nell’app per iPhone: testo del profilo sul telefono, traduzione nel cloud solo dopo il consenso. Suggerimenti di risposta: in arrivo.' },
      { item: 'L’app di lavoro di tutti i giorni', status: 'preview', detail: 'Disegnata, non costruita: Oggi, Messaggi, Agenda, Profilo e un pulsante per nascondere tutto. Prima il web, poi l’iPhone.' },
      { item: 'Controlli d’identità e d’età da parte della piattaforma', status: 'coming', detail: 'Non costruiti. Per questo non diamo a nessuno l’etichetta «verificato».' },
      { item: 'Pubblicazione open source', status: 'coming', detail: 'Licenze scelte: codice AGPL-3.0, schema Apache-2.0, documentazione CC BY 4.0. Il repository è ancora privato; la documentazione dello schema esce per prima.' },
      { item: 'Ente non profit e statuto', status: 'coming', detail: 'In costituzione.' },
      { item: 'Adesione: chi paga le spese di gestione', status: 'coming', detail: 'Non deciso.' },
    ],
  },

  closing: {
    title: 'Fatto per il lavoro sessuale, da gente che riesce a dirlo ad alta voce.',
    sub: 'Ci lavori? Gestisci un club o un bordello? Scrivi codice e vorresti che per una volta servisse a qualcosa? Facci un fischio.',
    // TODO(owner): indirizzo di contatto. Non ce n’è ancora, quindi il pulsante non porta da nessuna parte.
    contact: { label: 'Contatto: in arrivo', href: null },
    straightTalk: { href: STRAIGHT_TALK.href, label: 'Leggi senza giri di parole' },
  },

  footer: {
    line: 'Una non profit tecnologica in costituzione.',
    columns: [
      { title: 'Chi siamo', links: [...PAGES, OPEN_BOOKS] },
      { title: 'Altro', links: [APP_PAGE, DOCS_PAGE, STRAIGHT_TALK, GUIDE_PAGE, { href: L.directory, label: 'Elenco' }] },
    ],
    fine: 'Niente investitori. Niente percentuali. Niente stronzate su nessuna delle due.',
    legal: '© 2026 Matthew Herren, in via provvisoria, finché la non profit non esiste. Codice AGPL-3.0 · Schema Apache-2.0 · Docs CC BY 4.0',
  },
};
