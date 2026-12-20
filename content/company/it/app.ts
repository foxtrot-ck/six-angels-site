// L’app di lavoro (/company/it/app): una bozza, niente da scaricare. Riscritto da content/company-app.ts; regola della
// verità e neutralità come in ./company.ts.
import type { CompanyAppContent } from '@/content/company-app';
import { pageLinks } from '../links';
import { SCREENS } from './company';

const L = pageLinks('it');

export const APP: CompanyAppContent = {
  meta: {
    title: 'L’app · f-ck.co',
    description: 'L’app di lavoro che f-ck.co sta disegnando: dove ti si vede, cosa aspetta la tua risposta, quando lavori, e un pulsante che nasconde tutto. Una bozza, non un download.',
  },

  hero: {
    label: 'L’app di lavoro',
    status: 'preview',
    title: 'Tutto il tuo lavoro, in una mano.',
    sub: 'Un’app per le tre cose da sapere tra un appuntamento e l’altro: dove ti si vede, cosa aspetta la tua risposta e quando lavori. Niente feed. Niente algoritmo. Nessun intermediario che decide cosa vedi.',
    notice: 'Questa è una bozza, non un’app che si può avere. Niente da scaricare, nessuna scheda in uno store, nessuna beta. Chi te ne offre una ti sta raccontando stronzate.',
    screens: [SCREENS.whereShown, SCREENS.today, SCREENS.schedule],
    primary: { href: '#tabs', label: 'Fai un giro' },
    secondary: { href: '#phasing', label: 'Cosa arriva, e quando' },
  },

  tabs: {
    label: 'Quattro schede e un fiore antipanico',
    title: 'Quattro schede e un fiore antipanico.',
    intro: 'Impostazioni e sicurezza stanno dietro un ingranaggio, non in una scheda. Una scheda chiamata «Sicurezza» direbbe a chiunque ti guardi da sopra la spalla esattamente che app è.',
    items: [
      {
        id: 'today',
        name: 'Oggi',
        title: 'Ogni notifica si apre qui.',
        body: 'Prima il turno di stasera. Poi tutto quello che aspetta te: un club che chiede di mostrarti, un turno da confermare, un annuncio in scadenza. Un tocco per accettare, un tocco per «Non posso venire».',
        screen: SCREENS.today,
        phase: 'v1 · web',
      },
      {
        id: 'messages',
        name: 'Messaggi',
        title: 'Possono scrivere solo le persone con cui lavori.',
        body: 'Conversazioni con i tuoi club e con l’elenco. La clientela non può scriverti, non nella v1. E in fondo c’è scritto quello che quasi tutte le app nascondono: i messaggi restano 30 giorni e non sono cifrati end-to-end.',
        screen: SCREENS.messages,
        phase: 'v1 · web',
      },
      {
        id: 'chat',
        name: 'Chat',
        title: 'Gli orari si fissano con i pulsanti, non nel testo.',
        body: 'Un nuovo orario arriva come scheda con «Conferma» e «Tieni l’orario vecchio», così nessuno può sostenere che tu abbia «detto le nove» da qualche parte nella conversazione. Le risposte rapide si occupano della roba noiosa. La traduzione del tedesco di un club arriva più avanti, nell’app nativa, con il tuo consenso conversazione per conversazione.',
        screen: SCREENS.chat,
        phase: 'v1 · web, traduzione v2',
      },
      {
        id: 'schedule',
        name: 'Agenda',
        title: 'Tutti i locali, una settimana.',
        body: 'I turni di tutti i club in un’unica lista, i giorni liberi che bloccano nuove proposte e i tuoi orari abituali. «Disponibile ora» si spegne da solo dopo due ore, perché nessuno dovrebbe risultare disponibile per sempre. Quell’interruttore aspetta una decisione di chi gestisce il progetto.',
        screen: SCREENS.schedule,
        phase: 'v1 · web, «Disponibile ora» v2',
      },
      {
        id: 'profile',
        name: 'Profilo',
        title: 'Il tuo profilo, come lo vede la clientela.',
        body: 'Un interruttore «vedi come»: pubblico, visita verificata, solo io. Le modifiche si accumulano e partono insieme con una sola firma: Firma e pubblica. Nessun altro può pubblicarti.',
        screen: SCREENS.profile,
        phase: 'v1 · web',
      },
      {
        id: 'where-shown',
        name: 'Dove mi si vede',
        title: 'Ogni interruttore è la tua firma.',
        body: 'Ogni posto che ti mostra, ciascuno con la data di scadenza che hai firmato. Sposti un interruttore e quel sito deve toglierti subito. In fondo: scorri per sparire da ovunque.',
        screen: SCREENS.whereShown,
        phase: 'v1 · web',
      },
    ],
  },

  hide: {
    label: 'Il fiore',
    title: 'Un tocco ed è un fioraio.',
    body: 'Il fiore accanto alla barra delle schede nasconde tutta l’app dietro una schermata neutra, all’istante. I siti dei club ce l’hanno già: un tocco e la pagina diventa un fioraio inventato. Portarlo nell’app fa parte della v1. Perché certi giorni il problema è chi ti sta dietro.',
    status: 'coming',
    note: 'Costruito sui siti dei club; da portare nell’app',
  },

  never: {
    label: 'Cosa non farà mai',
    title: 'Quattro cose che questa app non farà. Mai.',
    items: [
      { title: 'Niente prenotazioni.', body: 'I turni li concordi con i locali. La clientela non ti prenota tramite un’app che si spaccia per il tuo management.' },
      { title: 'Niente pagamenti.', body: 'Niente acconti, niente cassa, niente portafoglio. Le società di pagamento odiano questo settore comunque; non gli diamo pure le chiavi.' },
      { title: 'Niente percentuali.', body: 'Non sui tuoi turni, non sulle tue tariffe, su niente. Le tariffe vengono solo da quello che hai scritto tu.' },
      { title: 'Niente voti.', body: 'Nessuno ti dà tre stelline. Non sei un Uber.' },
    ],
  },

  phasing: {
    label: 'Tabella di marcia',
    title: 'Cosa si costruisce, e in che ordine.',
    intro: 'Prima il web, perché esce senza chiedere il permesso ad Apple. Poi un’app nativa per iPhone. Poi le cose che hanno bisogno di un parere legale o di una decisione di chi gestisce il progetto prima che qualcuno scriva una riga.',
    columns: ['Quando', 'Cosa', 'Cosa c’è dietro'],
    rows: [
      { phase: 'v1 · web', feature: 'Oggi e «Ti aspetta»', backend: 'Backend costruito, in test', status: 'testing' },
      { phase: 'v1 · web', feature: 'Messaggi con i locali: silenzia, segnala, sola lettura dopo l’uscita', backend: 'Backend costruito, in test', status: 'testing' },
      { phase: 'v1 · web', feature: 'Agenda: turni in tutti i locali, conferma, sposta, annulla, ripeti ogni settimana', backend: 'Backend costruito, in test', status: 'testing' },
      { phase: 'v1 · web', feature: 'Dove mi si vede: autorizza, prolunga, esci, date di scadenza, richieste dei club', backend: 'Backend costruito, in test', status: 'testing' },
      { phase: 'v1 · web', feature: 'Profilo: vedi come, modifica, firma e pubblica, orari abituali', backend: 'Backend costruito, in test', status: 'testing' },
      { phase: 'v1 · web', feature: 'Sicurezza: notifiche senza contenuto, ore di silenzio, codice d’emergenza, esci da ovunque, export, cancellazione', backend: 'Backend costruito, in test', status: 'testing' },
      { phase: 'v1 · web', feature: 'Il pulsante del fiore dentro l’app', backend: 'Costruito sui siti dei club; da portare', status: 'coming' },
      { phase: 'v1 · web', feature: 'Sparire da ovunque con uno scorrimento', backend: 'Nuovo', status: 'coming' },
      { phase: 'v1 · web', feature: 'Giorni liberi che bloccano le proposte; risposte rapide', backend: 'Nuovo', status: 'coming' },
      { phase: 'v2 · iPhone', feature: 'Blocco con Face ID, sfocatura nel selettore delle app, widget senza nomi', backend: 'Nuovo, nativo', status: 'coming' },
      { phase: 'v2 · iPhone', feature: 'Traduzione dei messaggi, con consenso conversazione per conversazione', backend: 'Nuovo; la traduzione del profilo esiste già', status: 'coming' },
      { phase: 'v2 · iPhone', feature: '«Disponibile ora» che si spegne da solo dopo due ore', backend: 'Nuovo; decisione di chi gestisce il progetto', status: 'coming' },
      { phase: 'Più avanti', feature: 'Suggerimenti di risposta nel tuo stile, un aiuto per il calendario; suggerisce, non invia mai', backend: 'In parte nell’app per iPhone (Ronald)', status: 'coming' },
      { phase: 'Più avanti', feature: 'Tour, un timer di check-in per la sicurezza, un diario degli incassi sul telefono, messaggi dalla clientela, Android', backend: 'Decisioni di chi gestisce il progetto e questioni legali', status: 'coming' },
    ],
    footnote: 'L’app per iPhone che esiste oggi costruisce un profilo sul dispositivo, con Ronald, ma non può ancora pubblicare. Prima di tutte queste schede le serve un salvataggio firmato.',
  },

  openSource: {
    label: 'Open source',
    title: 'Pubblicata come tutto il resto.',
    body: 'L’app è sotto AGPL-3.0 come il resto del software, quindi chiunque può controllare cosa invia, cosa salva e cosa fa davvero quel fiore. «Fidati di noi» non è un modello di sicurezza. E non sarà nemmeno sull’App Store: prima il web, l’iPhone più avanti tramite un marketplace alternativo dell’UE, dove nessuno a Cupertino ha diritto di veto o si prende una fetta.',
    status: 'coming',
    note: 'AGPL-3.0; codice non ancora pubblico',
  },

  closing: {
    title: 'Vuoi dire la tua prima che esca?',
    sub: 'Ci lavori e hai un’opinione su cosa dovrebbe fare il tuo telefono per te? La vogliamo. Indirizzo di contatto: in arrivo.',
    links: [
      { href: L.home, label: 'Torna a f-ck.co' },
      { href: L.straightTalk, label: 'Leggi senza giri di parole' },
    ],
  },
};
