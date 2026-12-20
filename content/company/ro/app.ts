// Aplicația de lucru (/company/ro/app): o machetă, nimic de descărcat. Rescris după content/company-app.ts; regula
// adevărului și neutralitatea ca în ./company.ts.
import type { CompanyAppContent } from '@/content/company-app';
import { pageLinks } from '../links';
import { SCREENS } from './company';

const L = pageLinks('ro');

export const APP: CompanyAppContent = {
  meta: {
    title: 'Aplicația · f-ck.co',
    description: 'Aplicația de lucru pe care o desenează f-ck.co: unde apari, ce așteaptă răspunsul tău, când lucrezi și un buton care ascunde tot. O machetă, nu ceva de descărcat.',
  },

  hero: {
    label: 'Aplicația de lucru',
    status: 'preview',
    title: 'Toată treaba ta, într-o singură mână.',
    sub: 'O aplicație pentru cele trei lucruri pe care trebuie să le știi între două programări: unde apari, ce așteaptă răspunsul tău și când lucrezi. Fără feed. Fără algoritm. Fără vreun intermediar care hotărăște ce vezi.',
    notice: 'Asta e o machetă, nu o aplicație pe care o poți avea. Nimic de descărcat, nicio pagină în vreun magazin, niciun beta. Cine îți oferă una îți vinde căcaturi.',
    screens: [SCREENS.whereShown, SCREENS.today, SCREENS.schedule],
    primary: { href: '#tabs', label: 'Fă un tur' },
    secondary: { href: '#phasing', label: 'Ce se face și când' },
  },

  tabs: {
    label: 'Patru taburi și o floare de panică',
    title: 'Patru taburi și o floare de panică.',
    intro: 'Setările și siguranța stau în spatele unei rotițe, nu într-un tab. Un tab numit «Siguranță» i-ar spune oricui se uită peste umărul tău exact ce aplicație e asta.',
    items: [
      {
        id: 'today',
        name: 'Azi',
        title: 'Orice notificare se deschide aici.',
        body: 'Întâi tura de diseară. Apoi tot ce te așteaptă: un club care cere să te arate, o tură de confirmat, un anunț pe cale să expire. O atingere ca să accepți, o atingere pentru «Nu pot veni».',
        screen: SCREENS.today,
        phase: 'v1 · web',
      },
      {
        id: 'messages',
        name: 'Mesaje',
        title: 'Pot scrie doar oamenii cu care lucrezi.',
        body: 'Conversații cu cluburile tale și cu catalogul. Clientela nu-ți poate scrie, nu în v1. Iar jos scrie ce îngroapă cele mai multe aplicații: mesajele se păstrează 30 de zile și nu sunt criptate end-to-end.',
        screen: SCREENS.messages,
        phase: 'v1 · web',
      },
      {
        id: 'chat',
        name: 'Conversație',
        title: 'Orele se stabilesc cu butoane, nu în text.',
        body: 'O oră nouă de tură vine ca un card cu «Confirmă» și «Păstrează ora veche», ca nimeni să nu poată pretinde că ai «zis la nouă» undeva prin conversație. Răspunsurile rapide se ocupă de partea plictisitoare. Traducerea germanei unui club vine mai târziu, în aplicația nativă, cu acordul tău pentru fiecare conversație.',
        screen: SCREENS.chat,
        phase: 'v1 · web, traducere v2',
      },
      {
        id: 'schedule',
        name: 'Program',
        title: 'Toate localurile, o săptămână.',
        body: 'Turele din toate cluburile într-o singură listă, zilele libere care blochează propuneri noi și orele tale obișnuite. «Disponibil acum» se oprește singur după două ore, pentru că nimeni n-ar trebui să stea în vitrină la nesfârșit. Comutatorul ăsta așteaptă o decizie a celor care conduc proiectul.',
        screen: SCREENS.schedule,
        phase: 'v1 · web, «Disponibil acum» v2',
      },
      {
        id: 'profile',
        name: 'Profil',
        title: 'Profilul tău, așa cum îl vede clientela.',
        body: 'Un comutator «vezi ca»: public, vizită verificată, doar eu. Modificările se adună și pleacă împreună sub o singură semnătură: Semnează și publică. Nimeni altcineva nu te poate publica.',
        screen: SCREENS.profile,
        phase: 'v1 · web',
      },
      {
        id: 'where-shown',
        name: 'Unde apar',
        title: 'Fiecare comutator e semnătura ta.',
        body: 'Fiecare loc care te arată, fiecare cu data de final pe care ai semnat-o. Muți un comutator și site-ul ăla trebuie să te scoată pe loc. Jos de tot: glisezi ca să dispari de peste tot.',
        screen: SCREENS.whereShown,
        phase: 'v1 · web',
      },
    ],
  },

  hide: {
    label: 'Floarea',
    title: 'O atingere și e o florărie.',
    body: 'Floarea de lângă bara de taburi ascunde toată aplicația în spatele unui ecran neutru, instantaneu. Site-urile cluburilor o au deja: o atingere și pagina devine o florărie inventată. Mutarea ei în aplicație face parte din v1. Pentru că în unele zile problema e cine stă în spatele tău.',
    status: 'coming',
    note: 'Construită pe site-urile cluburilor; de mutat în aplicație',
  },

  never: {
    label: 'Ce nu va face niciodată',
    title: 'Patru lucruri pe care aplicația asta nu le face. Niciodată.',
    items: [
      { title: 'Fără rezervări.', body: 'Turele le stabilești cu localurile. Clientela nu te rezervă printr-o aplicație care se dă drept managementul tău.' },
      { title: 'Fără plăți.', body: 'Fără avansuri, fără casă de marcat, fără portofel. Firmele de plăți urăsc oricum branșa asta; nu le dăm și cheile.' },
      { title: 'Fără comision.', body: 'Nici din ture, nici din tarife, din nimic. Tarifele vin doar din ce ai scris tu.' },
      { title: 'Fără note.', body: 'Nimeni nu-ți dă trei stele. Nu ești un Uber.' },
    ],
  },

  phasing: {
    label: 'Etape',
    title: 'Ce se construiește și în ce ordine.',
    intro: 'Întâi webul, pentru că iese fără să ceară voie de la Apple. Apoi o aplicație nativă de iPhone. Apoi lucrurile care au nevoie de un aviz juridic sau de o decizie a celor care conduc proiectul înainte să scrie cineva vreun rând.',
    columns: ['Când', 'Ce', 'Ce e în spate'],
    rows: [
      { phase: 'v1 · web', feature: 'Azi și «Te așteaptă»', backend: 'Backend construit, în test', status: 'testing' },
      { phase: 'v1 · web', feature: 'Mesaje cu localurile: silențios, raportare, doar citire după plecare', backend: 'Backend construit, în test', status: 'testing' },
      { phase: 'v1 · web', feature: 'Program: ture în toate localurile, confirmă, mută, anulează, repetă săptămânal', backend: 'Backend construit, în test', status: 'testing' },
      { phase: 'v1 · web', feature: 'Unde apar: permite, prelungește, pleacă, date de final, cereri de la cluburi', backend: 'Backend construit, în test', status: 'testing' },
      { phase: 'v1 · web', feature: 'Profil: vezi ca, editează, semnează și publică, ore obișnuite', backend: 'Backend construit, în test', status: 'testing' },
      { phase: 'v1 · web', feature: 'Siguranță: notificări fără conținut, ore de liniște, cod de urgență, deconectare peste tot, export, ștergere', backend: 'Backend construit, în test', status: 'testing' },
      { phase: 'v1 · web', feature: 'Butonul cu floarea în aplicație', backend: 'Construit pe site-urile cluburilor; de mutat', status: 'coming' },
      { phase: 'v1 · web', feature: 'Dispari de peste tot cu o singură glisare', backend: 'Nou', status: 'coming' },
      { phase: 'v1 · web', feature: 'Zile libere care blochează propunerile; răspunsuri rapide', backend: 'Nou', status: 'coming' },
      { phase: 'v2 · iPhone', feature: 'Blocare cu Face ID, estompare în comutatorul de aplicații, widgeturi fără nume', backend: 'Nou, nativ', status: 'coming' },
      { phase: 'v2 · iPhone', feature: 'Traducerea mesajelor, cu acord pentru fiecare conversație', backend: 'Nou; traducerea profilului există deja', status: 'coming' },
      { phase: 'v2 · iPhone', feature: '«Disponibil acum» care se oprește singur după două ore', backend: 'Nou; decizia celor care conduc proiectul', status: 'coming' },
      { phase: 'Mai târziu', feature: 'Sugestii de răspuns în stilul tău, un ajutor pentru calendar; sugerează, nu trimite niciodată', backend: 'Parțial în aplicația de iPhone (Ronald)', status: 'coming' },
      { phase: 'Mai târziu', feature: 'Turnee, un temporizator de check-in pentru siguranță, un jurnal al încasărilor pe telefon, mesaje de la clientelă, Android', backend: 'Decizii ale celor care conduc proiectul și întrebări juridice', status: 'coming' },
    ],
    footnote: 'Aplicația de iPhone care există azi face un profil pe dispozitiv, cu Ronald, dar încă nu poate publica. Înainte de toate taburile astea, are nevoie de o salvare semnată.',
  },

  openSource: {
    label: 'Open source',
    title: 'Publicată ca tot restul.',
    body: 'Aplicația e sub AGPL-3.0 ca restul software-ului, deci oricine poate verifica ce trimite, ce păstrează și ce face de fapt floarea aia. «Ai încredere în noi» nu e un model de securitate. Și nici în App Store n-o să fie: întâi webul, iPhone-ul mai târziu printr-un magazin alternativ din UE, unde nimeni din Cupertino n-are drept de veto și nu-și ia partea.',
    status: 'coming',
    note: 'AGPL-3.0; codul nu e încă public',
  },

  closing: {
    title: 'Vrei să pui mâna pe ea înainte să iasă?',
    sub: 'Lucrezi în domeniu și ai o părere despre ce ar trebui să facă telefonul pentru tine? O vrem. Adresă de contact: urmează.',
    links: [
      { href: L.home, label: 'Înapoi la f-ck.co' },
      { href: L.straightTalk, label: 'Citește pe șleau' },
    ],
  },
};
