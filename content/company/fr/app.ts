// L’appli de travail (/company/fr/app) : une maquette, rien à télécharger. Réécrit à partir de
// content/company-app.ts ; règle de vérité et neutralité comme dans ./company.ts.
import type { CompanyAppContent } from '@/content/company-app';
import { pageLinks } from '../links';
import { SCREENS } from './company';

const L = pageLinks('fr');

export const APP: CompanyAppContent = {
  meta: {
    title: 'L’appli · f-ck.co',
    description: 'L’appli de travail que dessine f-ck.co : où on te voit, ce qui attend ta réponse, quand tu bosses, et un bouton qui cache tout. Une maquette, pas un téléchargement.',
  },

  hero: {
    label: 'L’appli de travail',
    status: 'preview',
    title: 'Tout ton boulot, dans une seule main.',
    sub: 'Une appli pour les trois choses qu’il faut savoir entre deux rendez-vous : où on te voit, ce qui attend ta réponse, et quand tu bosses. Pas de fil d’actu. Pas d’algorithme. Pas d’intermédiaire qui décide de ce que tu vois.',
    notice: 'Ceci est une maquette, pas une appli qu’on peut avoir. Rien à télécharger, pas de fiche dans un store, pas de bêta. Si quelqu’un t’en propose une, c’est des conneries.',
    screens: [SCREENS.whereShown, SCREENS.today, SCREENS.schedule],
    primary: { href: '#tabs', label: 'Faire le tour' },
    secondary: { href: '#phasing', label: 'Ce qui arrive, et quand' },
  },

  tabs: {
    label: 'Quatre onglets et une fleur panique',
    title: 'Quatre onglets et une fleur panique.',
    intro: 'Les réglages et la sécurité sont derrière une roue dentée, pas dans un onglet. Un onglet « Sécurité » dirait à quiconque regarde par-dessus ton épaule exactement ce qu’est cette appli.',
    items: [
      {
        id: 'today',
        name: 'Aujourd’hui',
        title: 'Chaque notification ouvre ici.',
        body: 'D’abord le service de ce soir. Ensuite tout ce qui t’attend : un club qui demande à t’afficher, un service à confirmer, une annonce qui arrive à échéance. Un tap pour accepter, un tap pour « Je ne peux pas venir ».',
        screen: SCREENS.today,
        phase: 'v1 · web',
      },
      {
        id: 'messages',
        name: 'Messages',
        title: 'Seuls les gens avec qui tu bosses peuvent écrire.',
        body: 'Les conversations avec tes clubs et l’annuaire. La clientèle ne peut pas t’écrire, pas en v1. Et le bas de l’écran dit ce que la plupart des applis enterrent : les messages sont gardés 30 jours et ne sont pas chiffrés de bout en bout.',
        screen: SCREENS.messages,
        phase: 'v1 · web',
      },
      {
        id: 'chat',
        name: 'Conversation',
        title: 'Les horaires se fixent avec des boutons, pas dans le texte.',
        body: 'Un nouvel horaire arrive sous forme de carte avec « Confirmer » et « Garder l’ancien horaire », pour que personne ne puisse prétendre que tu as « dit neuf heures » quelque part dans le fil. Les réponses rapides s’occupent du barbant. La traduction de l’allemand d’un club viendra plus tard, dans l’appli native, avec ton accord conversation par conversation.',
        screen: SCREENS.chat,
        phase: 'v1 · web, traduction v2',
      },
      {
        id: 'schedule',
        name: 'Planning',
        title: 'Tous les établissements, une semaine.',
        body: 'Les services de tous les clubs dans une seule liste, les congés qui bloquent les nouvelles propositions, et tes horaires habituels. « Dispo maintenant » se coupe tout seul après deux heures, parce que personne ne devrait rester en vitrine pour l’éternité. Cet interrupteur attend une décision des responsables.',
        screen: SCREENS.schedule,
        phase: 'v1 · web, « Dispo maintenant » v2',
      },
      {
        id: 'profile',
        name: 'Profil',
        title: 'Ton profil, tel que la clientèle le voit.',
        body: 'Un interrupteur « voir comme » : public, visite vérifiée, moi seulement. Les modifications s’accumulent et partent ensemble sous une seule signature : Signer et publier. Personne d’autre ne peut te publier.',
        screen: SCREENS.profile,
        phase: 'v1 · web',
      },
      {
        id: 'where-shown',
        name: 'Où on me voit',
        title: 'Chaque interrupteur, c’est ta signature.',
        body: 'Chaque endroit qui t’affiche, chacun avec la date de fin que tu as signée. Tu bascules un interrupteur, et ce site doit te retirer sur-le-champ. Tout en bas : glisser pour disparaître de partout.',
        screen: SCREENS.whereShown,
        phase: 'v1 · web',
      },
    ],
  },

  hide: {
    label: 'La fleur',
    title: 'Un tap, et c’est un fleuriste.',
    body: 'La fleur à côté de la barre d’onglets cache toute l’appli derrière un écran neutre, instantanément. Les sites de clubs l’ont déjà : un tap, et la page devient un fleuriste inventé. La faire entrer dans l’appli fait partie de la v1. Parce que certains jours, le problème, c’est la personne plantée derrière toi.',
    status: 'coming',
    note: 'Construite sur les sites de clubs ; à porter dans l’appli',
  },

  never: {
    label: 'Ce qu’elle ne fera jamais',
    title: 'Quatre choses que cette appli ne fera pas. Jamais.',
    items: [
      { title: 'Pas de réservation.', body: 'Tu fixes tes services avec les établissements. La clientèle ne te réserve pas via une appli qui se prend pour ton manager.' },
      { title: 'Pas de paiement.', body: 'Pas d’acompte, pas de caisse, pas de portefeuille. Les sociétés de paiement détestent ce milieu de toute façon ; on ne va pas leur filer les clés.' },
      { title: 'Pas de commission.', body: 'Ni sur tes services, ni sur tes tarifs, ni sur rien. Les tarifs viennent uniquement de ce que tu as tapé.' },
      { title: 'Pas de notes.', body: 'Personne ne te met trois étoiles. Tu n’es pas un Uber.' },
    ],
  },

  phasing: {
    label: 'Calendrier',
    title: 'Ce qui se construit, et dans quel ordre.',
    intro: 'D’abord le web, parce que ça sort sans demander la permission à Apple. Ensuite une appli iPhone native. Puis les trucs qui demandent un avis juridique ou une décision des responsables avant que quiconque écrive une ligne.',
    columns: ['Quand', 'Quoi', 'Ce qu’il y a derrière'],
    rows: [
      { phase: 'v1 · web', feature: 'Aujourd’hui et « Ça t’attend »', backend: 'Backend construit, en test', status: 'testing' },
      { phase: 'v1 · web', feature: 'Messages avec les établissements : sourdine, signalement, lecture seule après le départ', backend: 'Backend construit, en test', status: 'testing' },
      { phase: 'v1 · web', feature: 'Planning : services dans tous les établissements, confirmer, déplacer, annuler, répéter chaque semaine', backend: 'Backend construit, en test', status: 'testing' },
      { phase: 'v1 · web', feature: 'Où on me voit : autoriser, prolonger, partir, dates de fin, demandes des clubs', backend: 'Backend construit, en test', status: 'testing' },
      { phase: 'v1 · web', feature: 'Profil : voir comme, modifier, signer et publier, horaires habituels', backend: 'Backend construit, en test', status: 'testing' },
      { phase: 'v1 · web', feature: 'Sécurité : notifications sans contenu, heures calmes, code d’urgence, déconnexion partout, export, suppression', backend: 'Backend construit, en test', status: 'testing' },
      { phase: 'v1 · web', feature: 'Le bouton fleur dans l’appli', backend: 'Construit sur les sites de clubs ; à porter', status: 'coming' },
      { phase: 'v1 · web', feature: 'Disparaître de partout d’un seul glissement', backend: 'Nouveau', status: 'coming' },
      { phase: 'v1 · web', feature: 'Congés qui bloquent les propositions ; réponses rapides', backend: 'Nouveau', status: 'coming' },
      { phase: 'v2 · iPhone', feature: 'Verrouillage Face ID, flou dans le sélecteur d’applis, widgets sans noms', backend: 'Nouveau, natif', status: 'coming' },
      { phase: 'v2 · iPhone', feature: 'Traduction des messages, avec accord conversation par conversation', backend: 'Nouveau ; la traduction du profil existe déjà', status: 'coming' },
      { phase: 'v2 · iPhone', feature: '« Dispo maintenant » qui se coupe tout seul après deux heures', backend: 'Nouveau ; décision des responsables', status: 'coming' },
      { phase: 'Plus tard', feature: 'Suggestions de réponse dans ton style, une aide pour l’agenda ; suggère, n’envoie jamais', backend: 'En partie dans l’appli iPhone (Ronald)', status: 'coming' },
      { phase: 'Plus tard', feature: 'Tournées, un minuteur de check-in de sécurité, un carnet de recettes sur le téléphone, messages de la clientèle, Android', backend: 'Décisions des responsables et questions juridiques', status: 'coming' },
    ],
    footnote: 'L’appli iPhone qui existe aujourd’hui monte un profil sur l’appareil, avec Ronald, mais ne peut pas encore publier. Il lui faut un enregistrement signé avant tous ces onglets.',
  },

  openSource: {
    label: 'Open source',
    title: 'Publiée comme tout le reste.',
    body: 'L’appli est sous AGPL-3.0 comme le reste du logiciel, donc n’importe qui peut vérifier ce qu’elle envoie, ce qu’elle stocke et ce que fait vraiment cette fleur. « Fais-nous confiance » n’est pas un modèle de sécurité. Et elle ne sera pas dans l’App Store non plus : d’abord le web, l’iPhone plus tard via une boutique alternative de l’UE, où personne à Cupertino n’a de droit de veto ni de commission.',
    status: 'coming',
    note: 'AGPL-3.0 ; code pas encore public',
  },

  closing: {
    title: 'Envie de la façonner avant qu’elle sorte ?',
    sub: 'Tu bosses dans le milieu et tu as un avis sur ce que ton téléphone devrait faire pour toi ? On le veut. Adresse de contact : à venir.',
    links: [
      { href: L.home, label: 'Retour à f-ck.co' },
      { href: L.straightTalk, label: 'Lire le franc-parler' },
    ],
  },
};
