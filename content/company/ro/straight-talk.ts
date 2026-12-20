// Pe șleau (/company/ro/straight-talk): întrebările incomode despre f-ck.co, cu răspunsuri. Rescris după
// content/company-straight-talk.ts; regula adevărului și neutralitatea ca în ./company.ts.
import type { StraightTalkContent } from '@/content/company-straight-talk';
import { pageLinks } from '../links';

const L = pageLinks('ro');

export const STRAIGHT_TALK: StraightTalkContent = {
  meta: {
    title: 'Pe șleau · f-ck.co',
    description: 'Al cui e f-ck.co, cine plătește, ce face cu datele tale, ce nu poate vedea și ce nu e încă construit.',
  },
  hero: {
    label: 'Pe șleau',
    title: 'Întrebările incomode. Cu răspuns, înainte să le pui.',
    intro: 'Orice are de-a face cu munca sexuală îți datorează răspunsuri clare: al cui e, cine plătește, ce știe despre tine și ce se întâmplă când dă faliment. Iată-le pe ale noastre. Unde răspunsul cinstit e «încă n-am hotărât», exact asta scrie. Tot mai mult decât îți spun cele mai multe platforme.',
    back: { href: L.home, label: 'Înapoi la f-ck.co' },
  },
  indexLabel: 'Pe pagina asta',
  sections: [
    {
      id: 'who-owns-this',
      title: 'Al cui e?',
      short: 'Încă nu al cui ar trebui.',
      // TODO(owner): entitatea (formă, sediu, dată de înființare), cine e membru, cum se votează și de când.
      paragraphs: [
        'Azi, drepturile de autor sunt pe numele lui Matthew Herren, care le ține pentru non-profit până când acesta există și apoi i le transferă. Non-profitul ăsta, cu oamenii care lucrează, cluburile și oamenii care construiesc uneltele ca membri, încă nu e înființat.',
        'Cine e membru, cum se votează și de când: nedecis. Preferăm să spunem asta decât să-ți desenăm o organigramă drăguță a ceva ce nu există.',
        'Planul nu are investitori din afară și nici exit. Când va exista statutul, va fi publicat integral înainte să cerem cuiva să aibă încredere în el.',
      ],
    },
    {
      id: 'who-pays',
      title: 'Cine plătește?',
      short: 'Încă nimeni. Uite ce e deja hotărât.',
      // TODO(owner): modelul de membru și eventualele taxe (nimic decis, nimic construit).
      paragraphs: [
        'Acum nu plătește nimeni nimic, pentru că încă nu-l poate folosi nimeni pe bune. Cum se acoperă costurile de funcționare nu e hotărât. Ideea e ca membrii să le acopere, la preț de cost.',
        'Ce e hotărât e pentru ce nu vom cere niciodată bani. Dacă ți se pare un model de business de rahat, bine. Nici nu vrea să fie unul.',
      ],
      list: {
        items: [
          { text: 'Niciun comision din câștigul nimănui. Niciun procent, nicio «taxă de serviciu».' },
          { text: 'Fără vizibilitate plătită. Nimeni nu-și cumpără locul în capul listei.' },
          { text: 'Fără vânzare sau închiriere de date. Nimănui. Pentru nimic.' },
          { text: 'Un model de membru care acoperă costurile de funcționare.', status: 'coming' },
        ],
      },
    },
    {
      id: 'your-data',
      title: 'Ce faceți cu datele mele?',
      short: 'Atât cât cere treaba, nimic în plus.',
      paragraphs: [
        'Profilul tău e o fișă pe care o semnezi cu propria cheie. Gateway-ul păstrează fișa completă și dă unui catalog doar versiunea publică, și doar cataloagelor cărora le-ai spus da. Spui iar nu, și primesc ordin să te șteargă, imediat.',
      ],
      list: {
        items: [
          { text: 'Fiecare câmp are o setare: public, doar pentru catalog sau privat. Cele mai personale pornesc ca private.' },
          { text: 'Pozele sunt recodate fără metadate și salvate sub nume aleatorii. Niciodată sub al tău.' },
          { text: 'Poți descărca totul într-un singur fișier, oricând vrei.' },
          { text: 'Șterge înseamnă șterge. Cataloagele trebuie să curețe tot, pozele și mesajele dispar, iar noi păstrăm doar o notă că a existat cândva un profil.' },
          { text: 'Raportarea nu cere cont. Nu salvăm adresa IP sau browserul persoanei care raportează, iar raportările se șterg după 90 de zile.' },
          { text: 'Fără recenzii despre oameni. Intenționat. Ce crede clientela despre corpul tău e problema ei, nu profilul tău.' },
        ],
      },
      after: ['Toate astea sunt construite și testate pe date de test. Încă n-au purtat niciun profil real.'],
    },
    {
      id: 'what-we-cannot-see',
      title: 'Ce nu puteți vedea?',
      short: 'Mai puțin decât crezi. Și ce vedem.',
      paragraphs: [
        'Cheia ta stă pe dispozitivul tău. Gateway-ul nu semnează niciodată nimic în locul tău, deci nu-ți poate falsifica acordul, nici dacă ne pune cineva presiune. Fișierele de recuperare și passkey-urile sunt sigilate ca gateway-ul să nu le poată deschide. Iar când cineva face o raportare, nu știm cine e.',
        'Acum partea pe care o sar cele mai multe platforme. Vedem tot ce scrii în gateway, pentru că trebuie să-l păstreze ca să-l poată servi. Mesajele nu sunt criptate end-to-end: stau lizibile pe server și se șterg după 30 de zile. Nu scrie în ele nimic ce n-ai spune cu conducerea clubului în spatele tău.',
      ],
    },
    {
      id: 'if-we-disappear',
      title: 'Ce se întâmplă dacă dispăreți?',
      short: 'Varianta cinstită, care încă nu e grozavă.',
      // TODO(owner): ce spune statutul despre dizolvare: servere, date, cod, cine moștenește schema.
      paragraphs: [
        'Startup-urile mor pe bandă rulantă, la naiba, de obicei cu datele tale uitate într-un sertar. Uite unde suntem: îți păstrezi cheia și un export al fișei într-un singur fișier, iar fișa urmează un format documentat și versionat.',
        'Licențele sunt deja alese: codul e sub AGPL-3.0, schema sub Apache-2.0, deci oricine îl poate prelua și rula. Dar cât timp formatul și codul nu sunt publicate cu adevărat, nimeni altcineva n-ar putea rula ușor ce rulăm noi. Tocmai de aceea publicarea vine prima, nu «într-o zi». Ce se întâmplă cu serverele și datele dacă non-profitul se dizolvă intră în statut, iar statutul încă nu există.',
      ],
    },
    {
      id: 'not-built-yet',
      title: 'Ce nu e încă construit?',
      short: 'Destul de multe. Uite lista.',
      paragraphs: ['Mai bine citești aici decât să afli la jumătatea drumului. Tot ce urmează e un plan, nu un produs.'],
      list: {
        items: [
          { text: 'Publicarea open source. Licențele sunt alese (cod AGPL-3.0, schemă Apache-2.0, documentație CC BY 4.0); codul doar n-a ieșit încă.', status: 'coming' },
          // TODO(owner): entitatea și statutul.
          { text: 'Non-profitul însuși, și statutul lui.', status: 'coming' },
          { text: 'Modelul de membru, și cine plătește costurile de funcționare.', status: 'coming' },
          { text: 'Aplicația de iPhone pe bune, și Android. Aplicația de iPhone rulează pe dispozitive de test și încă nu poate publica. Nu în App Store: întâi webul, iPhone-ul mai târziu printr-un magazin alternativ din UE.', status: 'coming' },
          { text: 'Chatul cu clientela, tradus sau nu.', status: 'coming' },
          { text: 'Sugestiile de răspuns ale ajutorului de scris. Textul profilului se scrie deja pe telefon, pe dispozitive de test.', status: 'coming' },
          { text: 'Aplicația de lucru de zi cu zi. Deocamdată e o machetă; versiunea web vine prima.', status: 'coming' },
          { text: 'Verificarea identității și a vârstei de către platformă. Până există, nimeni de aici nu primește eticheta «verificat».', status: 'coming' },
          { text: 'O lansare cu profiluri reale. Azi, catalogul merge cu profiluri de test inventate.', status: 'coming' },
          // TODO(owner): o adresă de contact.
          { text: 'O adresă de contact. Da, am observat ironia.', status: 'coming' },
        ],
      },
    },
    {
      id: 'never',
      title: 'Ce n-o să faceți niciodată?',
      short: 'Ce am pune negru pe alb.',
      // TODO(owner): confirmarea fiecărui rând ca angajament și scrierea lui în statut.
      paragraphs: ['Pe unele dintre ele software-ul le face deja imposibile. Restul intră în statut, de îndată ce există un statut.'],
      list: {
        items: [
          { text: 'Să luăm o parte din ce câștigă cineva.' },
          { text: 'Să vindem vizibilitate, date sau pe tine.' },
          { text: 'Să semnăm ceva în numele tău. Software-ul nu ne lasă.' },
          { text: 'Să arătăm un profil pe un site căruia persoana nu i-a spus da.' },
          { text: 'Să dăm stele oamenilor.' },
          { text: 'Să punem eticheta «verificat» fără să fi verificat.' },
          { text: 'Să ne prefacem că ceva e gata când nu e. Vezi lista de mai sus.' },
          { text: 'Să ne cerem scuze pentru ce e asta. E muncă sexuală. Plătește chiria. Merită un software ca lumea.' },
        ],
      },
    },
  ],
  end: {
    title: 'Ți-a scăpat o întrebare?',
    body: 'Întreabă-ne. Imediat ce există o adresă la care să întrebi.',
    links: [
      { href: L.home, label: 'Înapoi la f-ck.co' },
      { href: L.directory, label: 'Vezi catalogul' },
    ],
  },
};
