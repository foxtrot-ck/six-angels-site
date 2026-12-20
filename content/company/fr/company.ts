// f-ck.co en français (conventions suisses où elles diffèrent : CHF, « guillemets » avec espaces) : l’accueil et
// /why, /how, /build, /status. Réécrit à partir de content/company.ts, pas traduit mot à mot ; faits, statuts et
// tags exactement comme en anglais (règle de vérité là-bas).
// Neutre : on tutoie la personne qui travaille, sans jamais accorder d’adjectif ou de participe avec ce « tu » ;
// ailleurs « les personnes qui travaillent », « les gens qui y travaillent », « la clientèle ». Pas de point médian,
// pas de doublets « celles et ceux », pas de masculin générique pour qui travaille. Glossaire : ./glossary.ts.
import type { CompanyContent, NavLink, PageId } from '@/content/company';
import { appScreens, pageLinks } from '../links';

const L = pageLinks('fr');
const PAGE_HREF: Record<PageId, string> = { why: L.why, how: L.how, build: L.build, status: L.status };
const PAGES: NavLink[] = [
  { href: L.why, label: 'Pourquoi' },
  { href: L.how, label: 'Comment ça marche' },
  { href: L.build, label: 'Ce qu’on construit' },
  { href: L.status, label: 'Où on en est' },
];
const STRAIGHT_TALK: NavLink = { href: L.straightTalk, label: 'Franc-parler' };
const APP_PAGE: NavLink = { href: L.app, label: 'L’appli' };
// la doc n’existe qu’en anglais
const DOCS_PAGE: NavLink = { href: L.docs, label: 'Docs (en anglais)' };
const GUIDE_PAGE: NavLink = { href: L.guide, label: 'Le guide' };
const OPEN_BOOKS: NavLink = { href: L.open, label: 'Comptes ouverts' };

export const SCREENS = appScreens({
  today: 'Écran Aujourd’hui de la maquette (interface en anglais) : le service de ce soir au Test Club, de 21:00 à 02:00, confirmé, avec les boutons « Message club » et « I can’t come », puis les demandes qui attendent une réponse.',
  profile: 'Écran Profil : le profil tel que la clientèle le voit, affiché à 2 endroits, 2 modifications non publiées avec un bouton « Sign and publish », puis photos, présentation et prestations.',
  whereShown: 'Feuille « Where I’m shown » : Test Club et The Directory activés avec une date de fin, Velvet Room en pause, Club Nord qui demande à afficher le profil, et tout en bas « Slide to hide me everywhere ».',
  messages: 'Écran Messages : conversations avec Test Club, Velvet Room, The Directory et Blue Bar, avec une note qui précise que seuls les lieux où l’on travaille peuvent écrire et que les messages ne sont pas chiffrés de bout en bout.',
  chat: 'Conversation avec le Test Club : un nouvel horaire proposé sous forme de carte avec les boutons « Confirm » et « Keep 20:00 », des réponses rapides, et un message en allemand affiché avec sa traduction.',
  schedule: 'Écran Planning : une bande de la semaine, un interrupteur « Available now » qui se coupe tout seul après 2 heures, les services de la semaine avec leur état, et les horaires habituels.',
});

export const COMPANY: CompanyContent = {
  meta: {
    title: 'f-ck.co · L’infrastructure du travail du sexe, aux mains des gens qui le font',
    description:
      'f-ck.co construit les logiciels sur lesquels tournent le travail du sexe, les clubs et les maisons closes. Pas à vendre, aucune commission, et en train d’appartenir aux gens qui s’en servent.',
  },
  wordmark: 'f-ck.co',
  skipLink: 'Aller au contenu',
  scheme: { label: 'Thème', change: 'Passer en', options: { system: 'Comme cet appareil', light: 'Clair', dark: 'Sombre' } },
  nav: {
    label: 'f-ck.co',
    links: PAGES,
    more: { label: 'Plus', links: [OPEN_BOOKS, APP_PAGE, GUIDE_PAGE, STRAIGHT_TALK, DOCS_PAGE] },
    directory: { href: L.directory, label: 'Annuaire' },
    menu: 'Menu',
  },

  hero: {
    // « en création » : l’association n’existe pas encore.
    eyebrow: 'Une association tech pour le travail du sexe · en création',
    title: 'Plus vieux métier du monde, logiciels d’un autre âge. On s’en charge.',
    sub: 'Le plus vieux métier du monde tourne sur les pires logiciels. Alors on en construit de meilleurs : des outils pour le travail du sexe, les clubs et les maisons closes, qui ne prennent aucune commission, ne peuvent pas être revendus et vont appartenir aux gens qui s’en servent. Oui, le nom est une blague. Le logiciel, non.',
    primary: { href: PAGE_HREF.why, label: 'Pourquoi on se donne cette peine' },
    secondary: { href: L.directory, label: 'Voir l’annuaire' },
    tertiary: { href: STRAIGHT_TALK.href, label: 'Franc-parler : les questions qui fâchent, avec les réponses' },
  },

  manifesto: {
    label: 'La version courte',
    title: 'Huit lignes. Après, tu peux filer.',
    lines: [
      { text: 'Le travail du sexe est un travail. Son logiciel devrait bosser aussi.' },
      { text: 'Ton profil t’appartient. On ne garde que la copie que tu as signée.' },
      { text: 'Aucune commission. Pas 20 %. Pas 2 %. Pas « de petits frais de service ».' },
      { text: 'Tu retires ton accord, et tu disparais. Tout de suite, pas « sous 14 jours ouvrables ».' },
      { text: 'Pas d’étoiles pour les gens. Personne ici n’est un hôtel.' },
      { text: 'Personne à qui vendre la boîte, donc personne à qui te vendre.' },
      // licence choisie (AGPL-3.0-or-later, LICENSING.md) ; le dépôt est encore privé, la publication est à venir
      { text: 'Ne nous crois pas sur parole. Lis le code. En AGPL, le jour où il est public.', status: 'coming' },
      { text: 'On ne rougit pas. Les sociétés de paiement s’en chargent pour tout le monde.' },
    ],
  },

  chapters: {
    label: 'La version longue',
    title: 'Quatre pages courtes. On zappe les préliminaires.',
    items: [
      {
        title: 'Pourquoi',
        body: 'Parce que louer sa propre gueule à une plateforme, c’est un deal de merde. Ce qui cloche avec tous les sites jusqu’ici, et à qui devrait appartenir le prochain.',
        link: { href: PAGE_HREF.why, label: 'Pourquoi on existe' },
      },
      {
        title: 'Comment ça marche',
        body: 'Quatre règles, une fiche signée, zéro petites lignes. La mécanique, preuves à l’appui.',
        link: { href: PAGE_HREF.how, label: 'Comment ça marche' },
      },
      {
        title: 'Ce qu’on construit',
        body: 'Des profils, une passerelle, un annuaire, des sites de clubs et une appli. De la plomberie, surtout. Pas sexy, et c’est voulu.',
        link: { href: PAGE_HREF.build, label: 'Ce qu’on construit' },
      },
      {
        title: 'Où on en est',
        body: 'Ce qui existe et ce qui n’est encore qu’une diapo. Spoiler : personne ne s’en sert encore pour de vrai, et on le dit avant que tu demandes.',
        link: { href: PAGE_HREF.status, label: 'La liste honnête' },
      },
    ],
  },

  pages: {
    why: {
      meta: {
        title: 'Pourquoi · f-ck.co',
        description: 'Chaque plateforme du travail du sexe est le business de quelqu’un d’autre. Pourquoi f-ck.co construit celle qui appartient aux gens qui y travaillent.',
      },
      label: 'Pourquoi',
      title: 'Le plus vieux métier. Les plus vieilles arnaques.',
      sub: 'Toutes les plateformes de ce milieu jouent la même partition : tu fais le boulot, elles possèdent la boutique. Voici le deal tel qu’il est, et celui qu’on construit à la place.',
      next: { title: 'Joli discours. Et concrètement, ça marche comment ?', link: { href: PAGE_HREF.how, label: 'Comment ça marche' } },
    },
    how: {
      meta: {
        title: 'Comment ça marche · f-ck.co',
        description: 'Quatre règles, un profil signé avec sa propre clé, et du code que tout le monde peut lire. Comment marche f-ck.co.',
      },
      label: 'Comment ça marche',
      title: 'La confiance, c’est bien. La signature, c’est mieux.',
      sub: 'Quatre règles, une fiche signée et du code que tout le monde peut lire. Rien ici ne te demande de nous croire sur parole. C’est tout l’intérêt.',
      next: { title: 'D’accord. Et vous avez construit quoi, en vrai ?', link: { href: PAGE_HREF.build, label: 'Ce qu’on construit' } },
    },
    build: {
      meta: {
        title: 'Ce qu’on construit · f-ck.co',
        description: 'La fiche profil, la passerelle, l’annuaire, les sites de clubs et l’appli : ce que construit f-ck.co, et où en est chaque pièce.',
      },
      label: 'Ce qu’on construit',
      title: 'De la plomberie. Pas sexy, exprès.',
      sub: 'Le glamour, c’est le rayon d’à côté. Le nôtre, c’est des fiches, des signatures et des trucs qui ne se cassent pas la gueule à deux heures du matin. Personne ne se sert encore de rien de tout ça pour de vrai ; les tags disent exactement où en est chaque pièce.',
      next: { title: 'Et là-dedans, qu’est-ce qui est réel ?', link: { href: PAGE_HREF.status, label: 'Voir où on en est' } },
    },
    status: {
      meta: {
        title: 'Où on en est · f-ck.co',
        description: 'Ce qui est construit, ce qui est en test et ce qui n’est qu’un plan chez f-ck.co. Rien n’est encore en service avec de vraies personnes.',
      },
      label: 'Où on en est',
      title: 'Ce qui existe, et ce qui n’est encore qu’une diapo.',
      sub: 'La plupart des boîtes cachent cette page. La nôtre est dans le menu. Rien ici n’est en service avec de vraies personnes : soit ça tourne sur des données de test, soit ce n’est pas construit.',
      next: { title: 'Encore des questions ? Tant mieux. Tout le monde en a.', link: { href: STRAIGHT_TALK.href, label: 'Lire le franc-parler' } },
    },
  },

  mission: {
    label: 'Le problème',
    title: 'Tu loues ta propre gueule.',
    body: 'Jusqu’ici, chaque plateforme du travail du sexe a été le business de quelqu’un d’autre. Elle possède ton profil, tes photos, tes avis et ta clientèle. Elle monte les prix quand ça lui chante et te débranche le jour où une société de paiement a des vapeurs. Quelqu’un qui prend une part de ce que tu gagnes et décide où tu as le droit de bosser, ça porte un nom depuis des siècles. Aujourd’hui, ça a des conditions générales. Nous, on construit l’inverse : une infrastructure commune, à prix coûtant, où ta fiche t’appartient et part avec toi quand tu t’en vas.',
  },

  principles: {
    label: 'Les règles',
    title: 'Quatre règles. Pas de petites lignes.',
    items: [
      {
        title: 'Aux gens qui la font tourner.',
        body: 'Les personnes qui travaillent, les établissements et les gens qui construisent les outils la tiennent ensemble. Pas d’investisseurs extérieurs, pas de revente, personne à qui te vendre. Le capital-risque a un mot pour un plan pareil. Ce mot, c’est « non ».',
        // TODO(owner): forme juridique, membres, votes. Rien n’existe encore.
        status: 'coming',
        note: 'Structure juridique en cours',
      },
      {
        title: 'Tout à découvert.',
        body: 'Le code, le format des profils et nos règles sont publiés, pour que tout le monde puisse les vérifier, les faire tourner ou construire mieux. Ce milieu est réputé pour sa discrétion. Notre code n’y a pas droit.',
        status: 'coming',
        note: 'Licences choisies ; première publication à venir',
      },
      {
        title: 'Ton profil t’appartient. Techniquement, pas sentimentalement.',
        body: 'Un profil, c’est une fiche que tu signes avec ta propre clé. Tu décides quels clubs et quels sites peuvent l’afficher, et pour combien de temps. Tu retires ton accord, et il disparaît de leur page. Pas de ticket, pas d’offre pour te retenir, pas de « nous sommes tristes de te voir partir ».',
        status: 'testing',
        note: 'Construit, tourne sur des données de test',
      },
      {
        title: 'Aucune commission.',
        body: 'On ne prend aucune part de ce que gagne qui que ce soit, on ne vend pas de mise en avant et on ne vend pas de données. Les membres couvrent les frais de fonctionnement, à prix coûtant. On est là pour foutre le bordel dans le modèle économique, pas dans ta vie. Le profit, c’est le fétiche des autres.',
        // TODO(owner): le modèle d’adhésion, qui paie quoi (rien de décidé, rien de construit).
        status: 'coming',
        note: 'Modèle d’adhésion pas décidé',
      },
    ],
  },

  build: {
    label: 'Les pièces',
    title: 'Sept pièces. Pas une seule place de marché.',
    intro: 'Pas de réservations, pas de paiements, pas de fil d’actu. Juste les pièces que chaque plateforme gardait pour elle, rendues.',
    items: [
      {
        title: 'La fiche profil',
        body: 'Un seul profil, qui te suit partout, signé avec ta propre clé : le European Independent Worker Profile, Master Record v2.5. Un nom que seul un comité de normalisation peut aimer. Chaque champ est public, réservé à l’annuaire ou privé, et les plus personnels commencent en privé.',
        status: 'testing',
        note: 'Schéma versionné en service ; doc publiée d’abord',
        link: { href: L.docs, label: 'Lire la doc du schéma (en anglais)' },
      },
      {
        title: 'La passerelle',
        body: 'C’est là que tu montes ton profil et que tu dis oui ou non, établissement par établissement. Pas de mot de passe, pas d’adresse e-mail : une clé sur ton propre appareil. Elle ne signe jamais rien à ta place, sinon le consentement, autant le jeter aux chiottes.',
        status: 'testing',
        note: 'Testée de bout en bout sur des données de test',
      },
      {
        title: 'L’annuaire',
        body: 'Un annuaire public qui ne montre que ce que les personnes ont accepté de montrer. Pas de réservations, pas de paiements, pas d’avis. Il est en ligne, rempli de profils de test inventés, et prie poliment les moteurs de recherche de regarder ailleurs.',
        status: 'testing',
        note: 'En ligne, profils de test uniquement',
      },
      {
        title: 'Sites de clubs',
        body: 'Le site d’un club ou d’une maison close, construit à partir des profils que les gens qui y travaillent ont choisi de lui confier. Tu retires ton accord, et tu disparais aussi du site. Pour une fois, ce n’est pas la maison qui gagne à tous les coups.',
        status: 'testing',
        note: 'Un site de démo, derrière un mot de passe',
      },
      {
        title: 'L’appli',
        body: 'Une appli iPhone monte déjà un profil sur l’appareil, mais ne peut pas encore publier. Elle ne passera pas par l’App Store, où le sexe fait plus peur que les machines à sous : d’abord le web, l’iPhone plus tard via une boutique alternative de l’UE. L’appli de travail du quotidien n’est qu’une maquette pour l’instant. Pas encore d’Android.',
        status: 'testing',
        note: 'Version iPhone sur appareils de test ; l’appli de travail est une maquette',
        link: { href: APP_PAGE.href, label: 'Voir l’appli' },
      },
      {
        title: 'Messagerie',
        body: 'Des messages entre un club et les gens qui y travaillent : texte seulement, numéros de téléphone et liens refusés, effacés après 30 jours. Le chat avec la clientèle attend que le blocage, les signalements et les limites soient solides, parce qu’on connaît internet. Le chat traduit n’existe pas encore non plus.',
        status: 'testing',
        note: 'Club et personnes qui y travaillent seulement ; clientèle : à venir',
      },
      {
        title: 'Une aide à l’écriture sur le téléphone',
        body: 'Ronald est une petite aide à l’écriture qui tourne sur le téléphone lui-même. Dans l’appli iPhone, Ronald rédige et peaufine déjà ton profil. La traduction en allemand ou en français ne part dans le cloud qu’après que tu as vu exactement ce qui est envoyé. Les suggestions de réponse dans ton style, c’est pour la suite. Ronald suggère. Ronald n’envoie jamais.',
        status: 'testing',
        note: 'Dans l’appli iPhone, sur appareils de test',
      },
    ],
  },

  app: {
    label: 'L’appli',
    title: 'L’appli que tu ouvriras vraiment entre deux rendez-vous.',
    body: 'Trois questions, un coup d’œil : où on me voit, qu’est-ce qui m’attend, quand je bosse. Quatre onglets et une fleur qui cache tout le reste. Pas de fil d’actu, pas d’algorithme, pas de putain d’« engagement ».',
    status: 'preview',
    note: 'Une maquette. Rien à télécharger pour l’instant.',
    screens: [SCREENS.whereShown, SCREENS.today, SCREENS.chat],
    link: { href: APP_PAGE.href, label: 'Voir l’appli' },
  },

  code: {
    label: 'La fiche',
    title: 'Un consentement qu’on vérifie, au lieu d’y croire.',
    body: 'Chaque enregistrement est signé avec la clé de la personne qui travaille. Chaque oui à un club ou à un site est une déclaration signée à part, avec une date de fin. Un annuaire qui ne sait pas vérifier la signature n’a pas le droit d’afficher le profil. « T’inquiète, ça va » n’est pas un format de données.',
    file: 'test-worker.example.jsonc',
    caption: 'Structure tirée du schéma v2.5 et du code de signature de la passerelle. Toutes les valeurs sont inventées ; cette personne n’existe pas.',
    // le code reste tel quel (en anglais, comme le schéma)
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
    label: 'Propriété',
    title: 'Personne à qui te vendre.',
    body: 'Une boîte, ça se rachète, et la prochaine direction n’a rien à foutre de toi, du travail du sexe, ou de quoi que ce soit d’autre que la revente. Alors on n’en construit pas. Une association qui appartient à ses membres ne peut pas être bradée dans leur dos : les gens qui en dépendent décident de ce qu’elle devient. C’est tout le truc, et il n’y a pas de truc.',
    // TODO(owner): l’entité et ses statuts. Les publier ici dès qu’ils existent.
    note: {
      title: 'L’entité juridique est en cours de création.',
      body: 'Elle n’existe pas encore. Quand les statuts existeront, ils seront ici, mot pour mot.',
      status: 'coming',
    },
  },

  openSource: {
    label: 'Open source',
    title: 'Lis-le. Fais-le tourner. Va te forker.',
    body: 'Dans ce milieu, la confiance se gagne en montrant son travail, pas avec une photo de stock de poignée de main. Le logiciel est sous AGPL-3.0 : fais-le tourner, modifie-le, fais-le payer si ça te chante, mais si tu fais tourner une version modifiée, tu publies les modifications. Personne ne construit de plateforme fermée sur le dos des gens qui bossent. Le schéma de profil est sous Apache-2.0, pour que n’importe quel site puisse l’adopter sans demander. La doc est sous CC BY 4.0. Le nom n’est pas sous licence : forke tant que tu veux, mais appelle le tien autrement.',
    // TODO(owner): un accord de contribution, la marque, la cession du droit d’auteur à l’association.
    note: {
      title: 'Licences choisies. Première publication : à venir.',
      body: 'Le dépôt est encore privé, donc rien n’est public. La doc du schéma sort en premier. D’ici là, ce paragraphe est une promesse, et tu devrais le traiter comme tel.',
      status: 'coming',
    },
  },

  status: {
    label: 'La liste',
    title: 'Chaque pièce, sans retouche.',
    intro: '« En service » voudrait dire que de vraies personnes s’en servent. Tu remarqueras que la colonne ne le dit jamais. Tu l’aurais découvert de toute façon, alors voilà.',
    columns: ['Quoi', 'Statut', 'Où ça en est'],
    rows: [
      { item: 'Fiche profil (Master Record v2.5)', status: 'testing', detail: 'Versions 2.2 à 2.5 du schéma avec migrations ; utilisée par la passerelle et l’annuaire.' },
      { item: 'Profils signés et consentement signé', status: 'testing', detail: 'Ed25519 sur du JSON canonique ; les annuaires revérifient chaque signature.' },
      { item: 'Retrait du consentement, annonces qui expirent', status: 'testing', detail: 'Le retrait retire le profil aussitôt ; une annonce de club s’arrête après 90 jours au plus, sauf nouvelle signature.' },
      { item: 'Code d’urgence pour tout couper', status: 'testing', detail: 'Tapé depuis n’importe quel appareil, il met le profil hors ligne partout.' },
      { item: 'Signalements sans compte', status: 'testing', detail: 'Ni adresse IP ni navigateur enregistrés ; signalements effacés après 90 jours.' },
      { item: 'Annuaire public', status: 'testing', detail: 'En ligne avec 18 profils de test inventés. En anglais seulement. Pas d’avis, pas de réservations.' },
      { item: 'Sites de clubs', status: 'testing', detail: 'Construits à partir d’une seule base de code ; un site de démo existe, protégé par mot de passe.' },
      { item: 'Messages entre club et personnes qui y travaillent', status: 'testing', detail: 'Texte seulement, coordonnées refusées, effacés après 30 jours. Pas chiffrés de bout en bout.' },
      { item: 'Appli iPhone', status: 'testing', detail: 'Monte un profil sur l’appareil. Ne peut pas encore publier. Pas d’App Store : une boutique alternative de l’UE et le web à la place.' },
      { item: 'Appli Android', status: 'coming', detail: 'Pas commencée.' },
      { item: 'Chat avec la clientèle, traduit ou non', status: 'coming', detail: 'Pas construit. Attend le blocage, les signalements et les limites.' },
      { item: 'Aide à l’écriture sur l’appareil (Ronald)', status: 'testing', detail: 'Dans l’appli iPhone : rédaction du profil sur le téléphone, traduction dans le cloud seulement après accord. Suggestions de réponse : à venir.' },
      { item: 'L’appli de travail du quotidien', status: 'preview', detail: 'Dessinée, pas construite : Aujourd’hui, Messages, Planning, Profil et un bouton pour tout cacher. D’abord le web, puis l’iPhone.' },
      { item: 'Vérification d’identité et d’âge par la plateforme', status: 'coming', detail: 'Pas construite. Donc on ne colle l’étiquette « vérifié » sur personne.' },
      { item: 'Publication en open source', status: 'coming', detail: 'Licences choisies : code AGPL-3.0, schéma Apache-2.0, doc CC BY 4.0. Le dépôt est encore privé ; la doc du schéma sort en premier.' },
      { item: 'Association et statuts', status: 'coming', detail: 'En cours de création.' },
      { item: 'Adhésion : qui paie les frais de fonctionnement', status: 'coming', detail: 'Pas décidé.' },
    ],
  },

  closing: {
    title: 'Construit pour le travail du sexe, par des gens qui disent le mot à voix haute.',
    sub: 'Tu bosses dans le milieu ? Tu tiens un club ou une maison close ? Tu écris du code et tu voudrais, pour une fois, qu’il serve à quelque chose ? Fais-nous signe.',
    // TODO(owner): adresse de contact. Il n’y en a pas encore, donc le bouton ne mène nulle part.
    contact: { label: 'Contact : à venir', href: null },
    straightTalk: { href: STRAIGHT_TALK.href, label: 'Lire le franc-parler' },
  },

  footer: {
    line: 'Une association tech en création.',
    columns: [
      { title: 'L’association', links: [...PAGES, OPEN_BOOKS] },
      { title: 'Plus', links: [APP_PAGE, DOCS_PAGE, STRAIGHT_TALK, GUIDE_PAGE, { href: L.directory, label: 'Annuaire' }] },
    ],
    fine: 'Pas d’investisseurs. Pas de commission. Pas de bullshit là-dessus.',
    legal: '© 2026 Matthew Herren, à titre provisoire, jusqu’à ce que l’association existe. Code AGPL-3.0 · Schéma Apache-2.0 · Doc CC BY 4.0',
  },
};
