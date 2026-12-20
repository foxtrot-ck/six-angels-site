// Comptes ouverts (/company/fr/open) : chaque chiffre de l’organisation. Réécrit à partir de content/company-open.ts ;
// règle de vérité là-bas (un chiffre seulement quand le propriétaire l’a donné), neutralité comme dans ./company.ts.
// Les montants restent tels quels.
import type { OpenContent } from '@/content/company-open';
import { pageLinks } from '../links';

const L = pageLinks('fr');

export const OPEN: OpenContent = {
  page: {
    meta: {
      title: 'Comptes ouverts · f-ck.co',
      description: 'Tous les chiffres de f-ck.co : recettes, salaires, investisseurs, coûts. Presque tous à zéro, et tous publics.',
    },
    label: 'Comptes ouverts',
    title: 'Nos comptes sont ouverts. Et à sec.',
    sub: 'La plupart des boîtes publient leurs chiffres quand ils sont beaux. Les nôtres sont tous à zéro : le moment idéal pour commencer. Tout ce qu’on encaisse, dépense ou se verse finit sur cette page.',
    next: { title: 'Les zéros ne te suffisent pas ? Pose les questions qui fâchent.', link: { href: L.straightTalk, label: 'Lire le franc-parler' } },
  },

  ledger: {
    label: 'Le registre',
    title: 'Tous nos chiffres.',
    intro: 'Arrêtés à décembre 2026. Ça se lit vite.',
    columns: ['Quoi', 'Combien', 'L’histoire'],
    rows: [
      { item: 'Recettes', amount: 'CHF 0', note: 'Rien n’est encore à vendre, donc rien n’a été vendu.' },
      { item: 'Notre part de ce que gagne qui que ce soit', amount: 'CHF 0', note: 'Ça, ce n’est pas un état des lieux. C’est une règle, et elle reste à zéro.' },
      { item: 'Investisseurs', amount: '0', note: 'Personne ne possède de part, donc personne n’attend de revente.' },
      // TODO(owner): confirmer que personne n’est encore payé pour ce travail.
      { item: 'Salaires versés', amount: 'CHF 0', note: 'Personne ne touche encore un salaire pour travailler là-dessus. Le jour où ça change, le chiffre arrive ici en premier.' },
      { item: 'Personnes qui l’utilisent pour de vrai', amount: '0', note: 'Données de test uniquement. Les détails sont sur la page « Où on en est ».' },
      // TODO(owner): les vrais coûts mensuels (hébergement, domaines, outils) et qui les paie.
      { item: 'Frais de fonctionnement', status: 'coming', note: 'Hébergement, domaines et outils, payés à titre privé pour l’instant. Le montant mensuel arrivera ici.' },
      { item: 'Argent à la banque', amount: 'Pas de banque', note: 'Il n’y a pas encore d’entité juridique, donc pas de compte où mettre de l’argent.' },
    ],
    credit: 'Idée volée, avec respect, à Buffer et Cal.com, qui ont ouvert leurs comptes les premiers.',
  },

  later: {
    label: 'Quand il y aura de l’argent',
    title: 'Ce qui arrive ici le jour où ça existe.',
    intro: 'Rien de tout ça ne tourne encore, parce qu’il n’y a rien à compter. Ce sont des promesses ; tiens-nous-y.',
    items: [
      {
        title: 'Chaque franc qui entre.',
        body: 'Cotisations, subventions, dons : combien, et de quel type de source. Des totaux par type, jamais la liste de qui a payé.',
        status: 'coming',
      },
      {
        title: 'Chaque franc qui sort.',
        body: 'Hébergement, conseils juridiques, salaires, tout, mois par mois. Si on achète une table de ping-pong, tu verras la table de ping-pong.',
        status: 'coming',
      },
      {
        // TODO(owner): la formule de rémunération elle-même. Rien n’est décidé.
        title: 'Un salaire selon une formule.',
        body: 'Une formule publique fixe ce que rapporte chaque rôle, et les résultats sont publiés. Pas d’arrangements en douce. Les noms n’apparaissent que si la personne le veut : construire des logiciels pour le travail du sexe ne devrait coûter sa vie privée à personne.',
        status: 'coming',
        note: 'Formule pas encore décidée',
      },
      {
        title: 'Les statuts et les votes.',
        body: 'Qui a une voix, ce qui a été mis au vote, et le résultat. Mot pour mot, pas un communiqué de presse.',
        status: 'coming',
        note: 'Attend l’association',
      },
    ],
  },

  line: {
    label: 'La limite',
    title: 'Transparence sur nous. Silence sur toi.',
    body: 'La transparence, c’est pour l’organisation, pas pour les gens qui l’utilisent. Rien sur les personnes qui travaillent ou sur les établissements n’arrive jamais sur cette page : pas de noms, pas de revenus, pas de chiffres assez petits pour désigner quelqu’un. Notre linge sale, on le lave en public. Le tien, jamais.',
  },
};
