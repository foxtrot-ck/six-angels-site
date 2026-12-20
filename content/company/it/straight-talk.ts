// Senza giri di parole (/company/it/straight-talk): le domande scomode su f-ck.co, con le risposte. Riscritto da
// content/company-straight-talk.ts; regola della verità e neutralità come in ./company.ts.
import type { StraightTalkContent } from '@/content/company-straight-talk';
import { pageLinks } from '../links';

const L = pageLinks('it');

export const STRAIGHT_TALK: StraightTalkContent = {
  meta: {
    title: 'Senza giri di parole · f-ck.co',
    description: 'Di chi è f-ck.co, chi lo paga, cosa fa con i tuoi dati, cosa non può vedere e cosa non è ancora costruito.',
  },
  hero: {
    label: 'Senza giri di parole',
    title: 'Le domande scomode. Con le risposte, prima che tu le faccia.',
    intro: 'Tutto ciò che tocca il lavoro sessuale ti deve risposte chiare: di chi è, chi paga, cosa sa di te e cosa succede quando fallisce. Ecco le nostre. Dove la risposta onesta è «non l’abbiamo ancora deciso», c’è scritto proprio così. Già più di quanto ti dica la maggior parte delle piattaforme.',
    back: { href: L.home, label: 'Torna a f-ck.co' },
  },
  indexLabel: 'In questa pagina',
  sections: [
    {
      id: 'who-owns-this',
      title: 'Di chi è?',
      short: 'Non ancora di chi dovrebbe.',
      // TODO(owner): l’ente (forma, sede, data di fondazione), chi è membro, come si vota e da quando.
      paragraphs: [
        'Oggi il diritto d’autore è intestato a Matthew Herren, che lo tiene per la non profit finché non esiste e poi glielo cede. Quella non profit, con come membri chi lavora, i club e le persone che costruiscono gli strumenti, non è ancora fondata.',
        'Chi è membro, come si vota e da quando: non deciso. Preferiamo dirlo che disegnarti un bell’organigramma di qualcosa che non esiste.',
        'Il piano non prevede investitori esterni né exit. Quando ci sarà lo statuto, verrà pubblicato per intero prima di chiedere a chiunque di fidarsene.',
      ],
    },
    {
      id: 'who-pays',
      title: 'Chi paga?',
      short: 'Ancora nessuno. Ecco cosa è già deciso.',
      // TODO(owner): il modello di adesione ed eventuali quote (niente deciso, niente costruito).
      paragraphs: [
        'Per ora nessuno paga niente, perché nessuno può ancora usarlo davvero. Come coprire le spese di gestione non è deciso. L’idea è che le coprano i membri, a prezzo di costo.',
        'Quello che è deciso è per cosa non chiederemo mai soldi. Se ti sembra un modello di business di merda, bene. Non vuole esserlo.',
      ],
      list: {
        items: [
          { text: 'Nessuna percentuale sui guadagni di nessuno. Niente percentuali, niente «commissioni di servizio».' },
          { text: 'Niente visibilità a pagamento. Nessuno si compra la cima della lista.' },
          { text: 'Niente vendita né affitto di dati. A nessuno. Per nessun motivo.' },
          { text: 'Un modello di adesione che copra le spese di gestione.', status: 'coming' },
        ],
      },
    },
    {
      id: 'your-data',
      title: 'Cosa fate con i miei dati?',
      short: 'Il minimo che serve al lavoro.',
      paragraphs: [
        'Il tuo profilo è una scheda che firmi con la tua chiave. Il gateway tiene la scheda completa e a un elenco dà solo la versione pubblica, e solo agli elenchi a cui hai detto sì. Dici di nuovo no, e ricevono l’ordine di cancellarti, subito.',
      ],
      list: {
        items: [
          { text: 'Ogni campo ha un’impostazione: pubblico, solo per l’elenco o privato. I più personali partono privati.' },
          { text: 'Le foto vengono ricodificate senza metadati e salvate con nomi casuali. Mai con il tuo.' },
          { text: 'Puoi scaricare tutto in un solo file, quando vuoi.' },
          { text: 'Cancellare vuol dire cancellare. Gli elenchi devono eliminare tutto, foto e messaggi spariscono, e noi teniamo solo una nota che un profilo è esistito.' },
          { text: 'Per segnalare non serve un account. Non salviamo l’indirizzo IP né il browser di chi segnala, e le segnalazioni vengono cancellate dopo 90 giorni.' },
          { text: 'Niente recensioni sulle persone. Apposta. Cosa pensa la clientela del tuo corpo è un problema suo, non il tuo profilo.' },
        ],
      },
      after: ['Tutto questo è costruito e testato su dati di test. Non ha ancora mai portato un profilo vero.'],
    },
    {
      id: 'what-we-cannot-see',
      title: 'Cosa non potete vedere?',
      short: 'Meno di quanto pensi. E cosa vediamo.',
      paragraphs: [
        'La tua chiave vive sul tuo dispositivo. Il gateway non firma mai niente al posto tuo, quindi non può falsificare il tuo consenso, nemmeno se qualcuno ci mette sotto pressione. I file di recupero e le passkey sono sigillati in modo che il gateway non possa aprirli. E quando qualcuno fa una segnalazione, non sappiamo chi è.',
        'Ora la parte che quasi tutte le piattaforme saltano. Vediamo tutto quello che scrivi nel gateway, perché deve salvarlo per poterlo servire. I messaggi non sono cifrati end-to-end: stanno leggibili sul server e vengono cancellati dopo 30 giorni. Non scriverci niente che non diresti con la direzione del club alle spalle.',
      ],
    },
    {
      id: 'if-we-disappear',
      title: 'E se sparite?',
      short: 'La versione onesta, che per ora non è un granché.',
      // TODO(owner): cosa dice lo statuto sullo scioglimento: server, dati, codice, chi eredita lo schema.
      paragraphs: [
        'Le startup muoiono in continuazione, cazzo, di solito lasciando i tuoi dati in qualche cassetto. Ecco dove siamo: tu tieni la tua chiave e un export della tua scheda in un solo file, e la scheda segue un formato documentato e versionato.',
        'Le licenze sono già scelte: il codice è sotto AGPL-3.0, lo schema sotto Apache-2.0, quindi chiunque può riprenderlo e farlo girare. Ma finché il formato e il codice non sono davvero pubblicati, nessun altro potrebbe far girare facilmente quello che facciamo girare noi. È proprio per questo che la pubblicazione viene prima, e non «un giorno». Cosa succede a server e dati se la non profit si scioglie andrà nello statuto, e lo statuto non esiste ancora.',
      ],
    },
    {
      id: 'not-built-yet',
      title: 'Cosa non è ancora costruito?',
      short: 'Parecchio. Ecco la lista.',
      paragraphs: ['Meglio leggerlo qui che scoprirlo a metà strada. Tutto quello che segue è un piano, non un prodotto.'],
      list: {
        items: [
          { text: 'La pubblicazione open source. Le licenze sono scelte (codice AGPL-3.0, schema Apache-2.0, documentazione CC BY 4.0); il codice semplicemente non è ancora uscito.', status: 'coming' },
          // TODO(owner): l’ente e lo statuto.
          { text: 'La non profit stessa, e il suo statuto.', status: 'coming' },
          { text: 'Il modello di adesione, e chi paga le spese di gestione.', status: 'coming' },
          { text: 'L’app per iPhone sul serio, e Android. L’app per iPhone gira su dispositivi di test e non può ancora pubblicare. Non sull’App Store: prima il web, l’iPhone più avanti tramite un marketplace alternativo dell’UE.', status: 'coming' },
          { text: 'La chat con la clientela, tradotta o no.', status: 'coming' },
          { text: 'I suggerimenti di risposta dell’aiuto per scrivere. Il testo del profilo si scrive già sul telefono, su dispositivi di test.', status: 'coming' },
          { text: 'L’app di lavoro di tutti i giorni. Per ora è una bozza; la versione web arriva per prima.', status: 'coming' },
          { text: 'Controlli d’identità e d’età da parte della piattaforma. Finché non esistono, qui nessuno ha l’etichetta «verificato».', status: 'coming' },
          { text: 'Un lancio con profili veri. Oggi l’elenco gira con profili di prova inventati.', status: 'coming' },
          // TODO(owner): un indirizzo di contatto.
          { text: 'Un indirizzo di contatto. Sì, l’ironia l’abbiamo notata.', status: 'coming' },
        ],
      },
    },
    {
      id: 'never',
      title: 'Cosa non farete mai?',
      short: 'Le cose che metteremmo nero su bianco.',
      // TODO(owner): confermare ogni riga come impegno e scriverla nello statuto.
      paragraphs: ['Alcune di queste il software le rende già impossibili. Il resto finisce nello statuto, appena c’è uno statuto.'],
      list: {
        items: [
          { text: 'Prendere una fetta di quello che guadagna qualcuno.' },
          { text: 'Vendere visibilità, dati, o te.' },
          { text: 'Firmare qualcosa a nome tuo. Il software non ce lo permette.' },
          { text: 'Mostrare un profilo su un sito a cui la persona non ha detto sì.' },
          { text: 'Dare stelline alle persone.' },
          { text: 'Dare l’etichetta «verificato» senza aver verificato.' },
          { text: 'Fingere che qualcosa sia finito quando non lo è. Vedi la lista qui sopra.' },
          { text: 'Chiedere scusa per quello che è. È lavoro sessuale. Paga l’affitto. Si merita un software decente.' },
        ],
      },
    },
  ],
  end: {
    title: 'Manca una domanda?',
    body: 'Chiedicela. Appena c’è un indirizzo a cui chiederla.',
    links: [
      { href: L.home, label: 'Torna a f-ck.co' },
      { href: L.directory, label: 'Vai all’elenco' },
    ],
  },
};
