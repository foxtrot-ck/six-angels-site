// The words of 6 Angels' try-out page /glow (components/club-site/angels/glow.tsx), where a visitor says what they are
// looking for in place of reading lists (Matthew, 2026-12-24). fr and it are our translations, as in words.ts.
import { asWritten } from '@/lib/club-site/as-written';

export interface GlowWords {
  title: string;
  /** the button on the home: short */
  hi: string;
  /** one line of about 28 letters: the field is not wider on a phone */
  placeholder: string;
  send: string;
  whoIsIn: string;
  thinking: string;
  /** above the suggestions; `today`: only women who are in today were asked about */
  found: string;
  foundToday: string;
  /** under them: what a suggestion is not */
  terms: string;
  open: string;
  /** before the wishes her profile does not speak of */
  lacks: string;
  nobody: string;
  nobodyToday: string;
  /** asked to write to somebody or to book; her card comes under it when she was named */
  write: string;
  /** asked what it costs; the button under it leads to the prices */
  prices: string;
  toPrices: string;
  /** Glow has no key, or does not answer */
  off: string;
  failed: string;
  busy: string;
  /** somebody under age, force or danger came up */
  stop: string;
  notice: string;
  noticeMore: string;
}

const WORDS: Record<'de' | 'en' | 'fr' | 'it', GlowWords> = {
  de: {
    title: 'Sag mir, was du suchst',
    hi: 'Hi, ich bin Glow',
    placeholder: 'Französisch, heute da',
    send: 'Glow fragen',
    whoIsIn: 'Wer ist heute da',
    thinking: 'Glow liest die Profile',
    found: 'Das könnte passen',
    foundToday: 'Das könnte passen, und sie sind heute da',
    terms: 'Vorschläge aus dem, was in den Profilen steht, in keiner Rangfolge. Alles Weitere machst du mit ihr selbst aus, und sie entscheidet.',
    open: 'Profil ansehen',
    lacks: 'Nicht im Profil erwähnt',
    nobody: 'Dazu steht in keinem Profil etwas. Sag es anders, oder schau, wer heute da ist.',
    nobodyToday: 'Von denen, die heute da sind, passt nach den Profilen niemand. Sag es anders, oder schau selbst.',
    write: 'Schreiben oder buchen kann Glow nicht für dich. Das machst du selbst, auf ihrem Profil.',
    prices: 'Was es kostet, steht bei den Preisen.',
    toPrices: 'Zu den Preisen',
    off: 'Glow ist gerade nicht da. Schau einfach, wer heute da ist.',
    failed: 'Glow antwortet gerade nicht. Versuch es gleich noch einmal, oder schau, wer heute da ist.',
    busy: 'Glow hat gerade viele Fragen. Versuch es in ein paar Minuten noch einmal.',
    stop: 'Dabei hilft Glow nicht. Hier sind alle erwachsen und freiwillig, die Frauen und die Gäste. Ist jemand in Gefahr, ruf die Polizei an: 117. Zum Reden ist die Dargebotene Hand da: 143.',
    notice: 'Glow ist eine KI und kann sich irren. Bitte schreib nichts Persönliches: keine Namen, Nummern oder Gesundheit.',
    noticeMore: 'Was du schreibst, geht an Modal, eine KI-Firma. Alle Frauen hier sind erfunden.',
  },
  en: {
    title: 'Tell me what you are looking for',
    hi: 'Hi, I’m Glow',
    placeholder: 'Speaks French, in tonight',
    send: 'Ask Glow',
    whoIsIn: 'See who’s in',
    thinking: 'Glow is reading the profiles',
    found: 'These might suit you',
    foundToday: 'These might suit you, and they are in today',
    terms: 'Suggested from what the profiles say, in no order of rank. The rest you agree with her, and she decides.',
    open: 'See her profile',
    lacks: 'Not mentioned in her profile',
    nobody: 'No profile says anything about that. Put it another way, or see who’s in.',
    nobodyToday: 'Going by the profiles, nobody who is in today fits. Put it another way, or have a look yourself.',
    write: 'Glow can’t write or book for you. You do that yourself, on her profile.',
    prices: 'What it costs is on the prices page.',
    toPrices: 'See the prices',
    off: 'Glow isn’t available right now. Just see who’s in.',
    failed: 'Glow isn’t answering right now. Try again in a moment, or see who’s in.',
    busy: 'Glow has a lot of questions right now. Try again in a few minutes.',
    stop: 'Glow doesn’t help with that. Everyone here is an adult and here by choice, the women and the guests. If someone is in danger, call the police: 117. If you want to talk to somebody: 143.',
    notice: 'Glow is an AI and can be wrong. Please type nothing personal: no names, numbers or health.',
    noticeMore: 'What you write goes to Modal, an AI company. Every woman here is invented.',
  },
  fr: {
    title: 'Dis-moi ce que tu cherches',
    hi: 'Salut, moi c’est Glow',
    placeholder: 'Parle français, là ce soir',
    send: 'Demander à Glow',
    whoIsIn: 'Qui est là aujourd’hui',
    thinking: 'Glow lit les profils',
    found: 'Elles pourraient te plaire',
    foundToday: 'Elles pourraient te plaire, et elles sont là aujourd’hui',
    terms: 'Des suggestions tirées des profils, sans classement. Le reste, tu en conviens avec elle, et c’est elle qui décide.',
    open: 'Voir son profil',
    lacks: 'Pas mentionné dans son profil',
    nobody: 'Aucun profil n’en parle. Dis-le autrement, ou regarde qui est là.',
    nobodyToday: 'D’après les profils, personne parmi celles qui sont là aujourd’hui ne correspond. Dis-le autrement, ou regarde toi-même.',
    write: 'Glow ne peut ni écrire ni réserver à ta place. Tu le fais toi-même, sur son profil.',
    prices: 'Les prix sont sur leur propre page.',
    toPrices: 'Voir les prix',
    off: 'Glow n’est pas là pour le moment. Regarde simplement qui est là aujourd’hui.',
    failed: 'Glow ne répond pas pour le moment. Réessaie dans un instant, ou regarde qui est là.',
    busy: 'Glow reçoit beaucoup de questions. Réessaie dans quelques minutes.',
    stop: 'Glow n’aide pas pour cela. Ici, tout le monde est adulte et consentant, les femmes comme les clients. Si quelqu’un est en danger, appelle la police : 117. Pour parler à quelqu’un : 143.',
    notice: 'Glow est une IA et peut se tromper. N’écris rien de personnel : ni nom, ni numéro, ni santé.',
    noticeMore: 'Ce que tu écris est envoyé à Modal, une entreprise d’IA. Toutes les femmes ici sont inventées.',
  },
  it: {
    title: 'Dimmi che cosa cerchi',
    hi: 'Ciao, sono Glow',
    placeholder: 'Parla francese, c’è stasera',
    send: 'Chiedi a Glow',
    whoIsIn: 'Chi c’è oggi',
    thinking: 'Glow legge i profili',
    found: 'Potrebbero piacerti',
    foundToday: 'Potrebbero piacerti, e oggi ci sono',
    terms: 'Suggerimenti presi dai profili, senza classifica. Il resto lo concordi con lei, ed è lei a decidere.',
    open: 'Vedi il profilo',
    lacks: 'Non menzionato nel profilo',
    nobody: 'Nessun profilo ne parla. Dillo in un altro modo, o guarda chi c’è.',
    nobodyToday: 'Secondo i profili, nessuna di quelle che ci sono oggi corrisponde. Dillo in un altro modo, o guarda tu.',
    write: 'Glow non può scrivere né prenotare per te. Lo fai tu, sul suo profilo.',
    prices: 'Quanto costa è scritto nella pagina dei prezzi.',
    toPrices: 'Vedi i prezzi',
    off: 'Glow al momento non c’è. Guarda semplicemente chi c’è oggi.',
    failed: 'Glow al momento non risponde. Riprova tra poco, o guarda chi c’è.',
    busy: 'Glow ha molte domande in questo momento. Riprova tra qualche minuto.',
    stop: 'Glow non aiuta in questo. Qui sono tutti adulti e consenzienti, le donne e gli ospiti. Se qualcuno è in pericolo, chiama la polizia: 117. Per parlare con qualcuno: 143.',
    notice: 'Glow è un’IA e può sbagliare. Non scrivere nulla di personale: né nomi, né numeri, né salute.',
    noticeMore: 'Quello che scrivi va a Modal, un’azienda di IA. Tutte le donne qui sono inventate.',
  },
};

const SAID = asWritten(WORDS, 'glow');
export const glowWords = (locale: string): GlowWords => SAID[locale.slice(0, 2).toLowerCase() as keyof typeof WORDS] ?? SAID.en;
