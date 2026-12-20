// Conti in chiaro (/company/it/open): ogni numero dell’organizzazione. Riscritto da content/company-open.ts; regola
// della verità lì (una cifra solo quando l’ha data il proprietario), neutralità come in ./company.ts. Gli importi
// restano come sono.
import type { OpenContent } from '@/content/company-open';
import { pageLinks } from '../links';

const L = pageLinks('it');

export const OPEN: OpenContent = {
  page: {
    meta: {
      title: 'Conti in chiaro · f-ck.co',
      description: 'Ogni numero che f-ck.co ha: entrate, stipendi, investitori, costi. Sono quasi tutti zero, e sono tutti pubblici.',
    },
    label: 'Conti in chiaro',
    title: 'I nostri conti sono in chiaro. E pure vuoti.',
    sub: 'Quasi tutte le aziende pubblicano i loro numeri quando fanno bella figura. I nostri sono tutti a zero, quindi è il momento perfetto per cominciare. Tutto quello che incassiamo, spendiamo o ci paghiamo finisce su questa pagina.',
    next: { title: 'Gli zeri non ti convincono? Fai le domande scomode.', link: { href: L.straightTalk, label: 'Leggi senza giri di parole' } },
  },

  ledger: {
    label: 'Il registro',
    title: 'Ogni numero che abbiamo.',
    intro: 'Aggiornato a dicembre 2026. Si legge in fretta.',
    columns: ['Cosa', 'Quanto', 'La storia'],
    rows: [
      { item: 'Entrate', amount: 'CHF 0', note: 'Non c’è ancora niente in vendita, quindi non si è venduto niente.' },
      { item: 'La nostra quota sui guadagni di chiunque', amount: 'CHF 0', note: 'Questo non è uno stato di avanzamento. È una regola, e resta a zero.' },
      { item: 'Investitori', amount: '0', note: 'Nessuno possiede una quota, quindi nessuno aspetta un’exit.' },
      // TODO(owner): confermare che per ora nessuno riceve un compenso per questo lavoro.
      { item: 'Stipendi pagati', amount: 'CHF 0', note: 'Per ora nessuno riceve un compenso per lavorarci. Quando succederà, la cifra comparirà prima qui.' },
      { item: 'Persone che lo usano davvero', amount: '0', note: 'Solo dati di prova. I dettagli sono nella pagina «A che punto siamo».' },
      // TODO(owner): i veri costi mensili (hosting, domini, strumenti) e chi li paga.
      { item: 'Spese di gestione', status: 'coming', note: 'Hosting, domini e strumenti, pagati privatamente per ora. La cifra mensile arriverà qui.' },
      { item: 'Soldi in banca', amount: 'Nessuna banca', note: 'Non esiste ancora un ente giuridico, quindi non c’è un conto dove tenere dei soldi.' },
    ],
    credit: 'Idea rubata, con rispetto, a Buffer e Cal.com, che hanno aperto i loro conti per primi.',
  },

  later: {
    label: 'Quando ci saranno soldi',
    title: 'Cosa arriva qui il giorno in cui esiste.',
    intro: 'Niente di tutto questo è ancora attivo, perché non c’è niente da contare. Sono promesse: chiedicene conto.',
    items: [
      {
        title: 'Ogni franco che entra.',
        body: 'Quote associative, contributi, donazioni: quanto, e da che tipo di fonte. Totali per tipo, mai la lista di chi ha pagato.',
        status: 'coming',
      },
      {
        title: 'Ogni franco che esce.',
        body: 'Hosting, consulenza legale, stipendi, tutto, mese per mese. Se compriamo un tavolo da ping-pong, vedrai il tavolo da ping-pong.',
        status: 'coming',
      },
      {
        // TODO(owner): la formula dei compensi. Non è deciso niente.
        title: 'Paga secondo una formula.',
        body: 'Una formula pubblica decide quanto paga ogni ruolo, e i risultati vengono pubblicati. Niente accordi sottobanco. I nomi compaiono solo se la persona vuole che il suo ci sia: costruire software per il lavoro sessuale non dovrebbe costare a nessuno la propria privacy.',
        status: 'coming',
        note: 'Formula non ancora decisa',
      },
      {
        title: 'Lo statuto e i voti.',
        body: 'Chi ha diritto di voto, cosa è stato messo ai voti e com’è andata. Parola per parola, non un comunicato stampa.',
        status: 'coming',
        note: 'Aspetta il non profit',
      },
    ],
  },

  line: {
    label: 'Il confine',
    title: 'Trasparenza su di noi. Silenzio su di te.',
    body: 'La trasparenza vale per l’organizzazione, non per chi la usa. Niente su chi lavora o sui locali finisce mai su questa pagina: niente nomi, niente guadagni, niente numeri così piccoli da poter indicare qualcuno. I panni sporchi li laviamo in piazza. I nostri, non i tuoi.',
  },
};
