// Franc-parler (/company/fr/straight-talk) : les questions qui fâchent sur f-ck.co, avec les réponses. Réécrit à
// partir de content/company-straight-talk.ts ; règle de vérité et neutralité comme dans ./company.ts.
import type { StraightTalkContent } from '@/content/company-straight-talk';
import { pageLinks } from '../links';

const L = pageLinks('fr');

export const STRAIGHT_TALK: StraightTalkContent = {
  meta: {
    title: 'Franc-parler · f-ck.co',
    description: 'À qui appartient f-ck.co, qui paie, ce qu’il fait de tes données, ce qu’il ne peut pas voir, et ce qui n’est pas encore construit.',
  },
  hero: {
    label: 'Franc-parler',
    title: 'Les questions qui fâchent. Répondues avant que tu les poses.',
    intro: 'Tout ce qui touche au travail du sexe te doit des réponses franches : à qui ça appartient, qui paie, ce que ça sait de toi, et ce qui se passe quand ça fait faillite. Voici les nôtres. Là où la réponse honnête est « pas encore décidé », c’est écrit tel quel. C’est déjà plus que ce que te diront la plupart des plateformes.',
    back: { href: L.home, label: 'Retour à f-ck.co' },
  },
  indexLabel: 'Sur cette page',
  sections: [
    {
      id: 'who-owns-this',
      title: 'À qui ça appartient ?',
      short: 'Pas encore aux bonnes personnes.',
      // TODO(owner): l’entité (forme, siège, date de fondation), qui est membre, comment on vote, et à partir de quand.
      paragraphs: [
        'Aujourd’hui, le droit d’auteur est au nom de Matthew Herren, qui le garde pour l’association en attendant qu’elle existe, puis le lui cède. Cette association, avec comme membres les personnes qui travaillent, les clubs et les gens qui construisent les outils, n’est pas encore fondée.',
        'Qui est membre, comment on vote et à partir de quand : pas décidé. On préfère le dire que te dessiner un joli organigramme de quelque chose qui n’existe pas.',
        'Le plan, c’est pas d’investisseurs extérieurs et pas de revente. Quand les statuts existeront, ils seront publiés en entier avant qu’on demande à qui que ce soit de leur faire confiance.',
      ],
    },
    {
      id: 'who-pays',
      title: 'Qui paie ?',
      short: 'Personne pour l’instant. Voici ce qui est déjà décidé.',
      // TODO(owner): le modèle d’adhésion et les éventuels frais (rien de décidé, rien de construit).
      paragraphs: [
        'Pour l’instant, personne ne paie rien, parce que personne ne peut encore s’en servir pour de vrai. Comment couvrir les frais de fonctionnement n’est pas décidé. L’idée, c’est que les membres les couvrent, à prix coûtant.',
        'Ce qui est décidé, c’est ce qu’on ne fera jamais payer. Si ça te paraît être un business model de merde, tant mieux. Ce n’en est pas un, et c’est fait exprès.',
      ],
      list: {
        items: [
          { text: 'Aucune commission sur ce que gagne qui que ce soit. Pas de pourcentage, pas de « frais de service ».' },
          { text: 'Pas de mise en avant payante. Personne n’achète sa place en haut de la liste.' },
          { text: 'Pas de vente ni de location de données. À personne. Pour rien.' },
          { text: 'Un modèle d’adhésion qui couvre les frais de fonctionnement.', status: 'coming' },
        ],
      },
    },
    {
      id: 'your-data',
      title: 'Vous faites quoi de mes données ?',
      short: 'Le strict nécessaire pour le boulot.',
      paragraphs: [
        'Ton profil est une fiche que tu signes avec ta propre clé. La passerelle garde la fiche complète et ne donne à un annuaire que la version publique, et seulement aux annuaires à qui tu as dit oui. Tu redis non, et on leur demande de t’effacer, tout de suite.',
      ],
      list: {
        items: [
          { text: 'Chaque champ a un réglage : public, réservé à l’annuaire ou privé. Les plus personnels commencent en privé.' },
          { text: 'Les photos sont réencodées sans leurs métadonnées et enregistrées sous des noms aléatoires. Jamais sous le tien.' },
          { text: 'Tu peux tout télécharger en un seul fichier, quand tu veux.' },
          { text: 'Supprimer veut dire supprimer. Les annuaires doivent tout purger, les photos et les messages partent, et on ne garde qu’une note disant qu’un profil a existé.' },
          { text: 'Signaler ne demande pas de compte. On n’enregistre ni l’adresse IP ni le navigateur de la personne qui signale, et les signalements sont effacés après 90 jours.' },
          { text: 'Pas d’avis sur les gens. Exprès. Ce que la clientèle pense de ton corps, c’est son problème, pas ton profil.' },
        ],
      },
      after: ['Tout ça est construit et testé sur des données de test. Aucun vrai profil n’y est encore passé.'],
    },
    {
      id: 'what-we-cannot-see',
      title: 'Qu’est-ce que vous ne voyez pas ?',
      short: 'Moins que tu ne crois. Et ce qu’on voit.',
      paragraphs: [
        'Ta clé vit sur ton appareil. La passerelle ne signe jamais rien à ta place, donc elle ne peut pas falsifier ton consentement, même si quelqu’un nous met la pression. Les fichiers de récupération et les passkeys sont scellés pour que la passerelle ne puisse pas les ouvrir. Et quand quelqu’un fait un signalement, on ne sait pas qui.',
        'Maintenant, la partie que la plupart des plateformes sautent. On voit tout ce que tu tapes dans la passerelle, parce qu’elle doit le stocker pour le servir. Les messages ne sont pas chiffrés de bout en bout : ils sont lisibles sur le serveur et effacés après 30 jours. N’y écris rien que tu ne dirais pas avec la direction du club dans ton dos.',
      ],
    },
    {
      id: 'if-we-disappear',
      title: 'Et si vous disparaissez ?',
      short: 'La version honnête, qui n’est pas encore terrible.',
      // TODO(owner): ce que disent les statuts en cas de dissolution : serveurs, données, code, qui hérite du schéma.
      paragraphs: [
        'Les start-up crèvent tout le temps, putain, en général avec tes données oubliées au fond d’un tiroir. Voilà où on en est : tu gardes ta clé et un export de ta fiche en un seul fichier, et la fiche suit un format documenté et versionné.',
        'Les licences sont déjà choisies : le code est sous AGPL-3.0, le schéma sous Apache-2.0, donc n’importe qui peut le reprendre et le faire tourner. Mais tant que le format et le code ne sont pas vraiment publiés, personne d’autre ne pourrait facilement faire tourner ce qu’on fait tourner. C’est justement pour ça que la publication passe en premier, et pas « un jour ». Ce que deviennent les serveurs et les données si l’association est dissoute ira dans les statuts, et les statuts n’existent pas encore.',
      ],
    },
    {
      id: 'not-built-yet',
      title: 'Qu’est-ce qui n’est pas encore construit ?',
      short: 'Pas mal de choses. Voici la liste.',
      paragraphs: ['Mieux vaut le lire ici que le découvrir en cours de route. Tout ce qui suit est un plan, pas un produit.'],
      list: {
        items: [
          { text: 'La publication en open source. Les licences sont choisies (code AGPL-3.0, schéma Apache-2.0, doc CC BY 4.0) ; le code n’est juste pas encore sorti.', status: 'coming' },
          // TODO(owner): l’entité et ses statuts.
          { text: 'L’association elle-même, et ses statuts.', status: 'coming' },
          { text: 'Le modèle d’adhésion, et qui paie les frais de fonctionnement.', status: 'coming' },
          { text: 'L’appli iPhone pour de vrai, et Android. L’appli iPhone tourne sur des appareils de test et ne peut pas encore publier. Pas dans l’App Store : d’abord le web, l’iPhone plus tard via une boutique alternative de l’UE.', status: 'coming' },
          { text: 'Le chat avec la clientèle, traduit ou pas.', status: 'coming' },
          { text: 'Les suggestions de réponse de l’aide à l’écriture. La rédaction du profil tourne déjà sur le téléphone, sur des appareils de test.', status: 'coming' },
          { text: 'L’appli de travail du quotidien. Pour l’instant, c’est une maquette ; la version web passe en premier.', status: 'coming' },
          { text: 'La vérification d’identité et d’âge par la plateforme. Tant qu’elle n’existe pas, personne ici n’a l’étiquette « vérifié ».', status: 'coming' },
          { text: 'Un lancement avec de vrais profils. Aujourd’hui, l’annuaire tourne avec des profils de test inventés.', status: 'coming' },
          // TODO(owner): une adresse de contact.
          { text: 'Une adresse de contact. Oui, on a remarqué l’ironie.', status: 'coming' },
        ],
      },
    },
    {
      id: 'never',
      title: 'Qu’est-ce que vous ne ferez jamais ?',
      short: 'Ce qu’on mettrait noir sur blanc.',
      // TODO(owner): confirmer chaque ligne comme engagement et l’écrire dans les statuts.
      paragraphs: ['Le logiciel rend déjà certaines de ces choses impossibles. Le reste ira dans les statuts, dès qu’il y aura des statuts.'],
      list: {
        items: [
          { text: 'Prendre une part de ce que gagne qui que ce soit.' },
          { text: 'Vendre de la mise en avant, des données, ou toi.' },
          { text: 'Signer quoi que ce soit en ton nom. Le logiciel ne nous laisse pas faire.' },
          { text: 'Afficher un profil sur un site auquel la personne n’a pas dit oui.' },
          { text: 'Mettre des étoiles aux gens.' },
          { text: 'Coller l’étiquette « vérifié » sans avoir vérifié.' },
          { text: 'Faire comme si quelque chose était fini alors que non. Voir la liste au-dessus.' },
          { text: 'S’excuser de ce que c’est. C’est du travail du sexe. Ça paie le loyer. Ça mérite un logiciel correct.' },
        ],
      },
    },
  ],
  end: {
    title: 'Une question qui manque ?',
    body: 'Pose-la-nous. Dès qu’il y aura une adresse où la poser.',
    links: [
      { href: L.home, label: 'Retour à f-ck.co' },
      { href: L.directory, label: 'Voir l’annuaire' },
    ],
  },
};
