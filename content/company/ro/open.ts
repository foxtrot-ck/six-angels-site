// Cărțile pe masă (/company/ro/open): fiecare cifră a organizației. Rescris după content/company-open.ts; regula
// adevărului acolo (o cifră doar când a dat-o proprietarul), neutralitatea ca în ./company.ts. Sumele rămân ca atare.
import type { OpenContent } from '@/content/company-open';
import { pageLinks } from '../links';

const L = pageLinks('ro');

export const OPEN: OpenContent = {
  page: {
    meta: {
      title: 'Cărțile pe masă · f-ck.co',
      description: 'Fiecare cifră pe care o are f-ck.co: venituri, salarii, investitori, costuri. Aproape toate sunt zero și toate sunt publice.',
    },
    label: 'Cărțile pe masă',
    title: 'Ne-am pus cărțile pe masă. Și masa e goală.',
    sub: 'Cele mai multe firme își publică cifrele când arată bine. Ale noastre sunt toate zero, deci e momentul perfect să începem. Tot ce încasăm, cheltuim sau ne plătim ajunge pe pagina asta.',
    next: { title: 'Zerourile nu te conving? Pune întrebările incomode.', link: { href: L.straightTalk, label: 'Citește pe șleau' } },
  },

  ledger: {
    label: 'Registrul',
    title: 'Fiecare cifră pe care o avem.',
    intro: 'La zi în decembrie 2026. Se citește repede.',
    columns: ['Ce', 'Cât', 'Povestea'],
    rows: [
      { item: 'Venituri', amount: 'CHF 0', note: 'Încă nu e nimic de vânzare, deci nu s-a vândut nimic.' },
      { item: 'Partea noastră din câștigul oricui', amount: 'CHF 0', note: 'Asta nu e un stadiu. E o regulă și rămâne la zero.' },
      { item: 'Investitori', amount: '0', note: 'Nimeni nu deține o bucată, deci nimeni nu așteaptă un exit.' },
      // TODO(owner): de confirmat că deocamdată nimeni nu primește bani pentru munca asta.
      { item: 'Salarii plătite', amount: 'CHF 0', note: 'Deocamdată nimeni nu primește bani pentru munca la asta. Când se schimbă, cifra apare întâi aici.' },
      { item: 'Oameni care îl folosesc pe bune', amount: '0', note: 'Doar date de test. Detaliile sunt pe pagina «Unde suntem».' },
      // TODO(owner): costurile lunare reale (hosting, domenii, unelte) și cine le plătește.
      { item: 'Costuri de funcționare', status: 'coming', note: 'Hosting, domenii și unelte, plătite deocamdată din buzunar propriu. Suma lunară vine aici.' },
      { item: 'Bani în bancă', amount: 'Nicio bancă', note: 'Nu există încă o entitate juridică, deci nici un cont în care să stea bani.' },
    ],
    credit: 'Idee furată, cu respect, de la Buffer și Cal.com, care și-au deschis registrele primii.',
  },

  later: {
    label: 'Când vor exista bani',
    title: 'Ce ajunge aici din ziua în care există.',
    intro: 'Nimic din toate astea nu merge încă, pentru că nu e nimic de numărat. Astea sunt promisiunile; ține-ne de cuvânt.',
    items: [
      {
        title: 'Fiecare franc care intră.',
        body: 'Cotizații, granturi, donații: cât și din ce fel de sursă. Totaluri pe tipuri, niciodată o listă cu cine a plătit.',
        status: 'coming',
      },
      {
        title: 'Fiecare franc care iese.',
        body: 'Hosting, consultanță juridică, salarii, tot, lună de lună. Dacă luăm o masă de ping-pong, o să vezi masa de ping-pong.',
        status: 'coming',
      },
      {
        // TODO(owner): formula de plată în sine. Nimic nu e hotărât.
        title: 'Plată după formulă.',
        body: 'O formulă publică hotărăște cât plătește fiecare rol, iar rezultatele se publică. Fără înțelegeri pe sub masă. Numele apar doar dacă persoana vrea: să construiești software pentru munca sexuală n-ar trebui să coste pe nimeni intimitatea.',
        status: 'coming',
        note: 'Formula nu e încă hotărâtă',
      },
      {
        title: 'Statutul și voturile.',
        body: 'Cine are drept de vot, ce s-a supus la vot și cum a ieșit. Cuvânt cu cuvânt, nu un comunicat de presă.',
        status: 'coming',
        note: 'Așteaptă non-profitul',
      },
    ],
  },

  line: {
    label: 'Limita',
    title: 'Transparență despre noi. Tăcere despre tine.',
    body: 'Transparența e pentru organizație, nu pentru oamenii care o folosesc. Nimic despre oamenii care lucrează sau despre localuri nu ajunge vreodată pe pagina asta: fără nume, fără câștiguri, fără cifre atât de mici încât să arate spre cineva. Rufele murdare le spălăm în public. Pe ale noastre, nu pe ale tale.',
  },
};
