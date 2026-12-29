// What a visitor reads when they report a failure of Glow (glow-report.tsx). fr and it are our translations, as in words.ts.
import { asWritten } from '@/lib/club-site/as-written';

export interface GlowReportWords {
  button: string;
  /** quiet, under an answer */
  wrong: string;
  logging: string;
  logged: string;
  about: string;
  more: string;
  seen: string;
  thanks: string;
  failed: string;
  send: string;
  close: string;
}

const WORDS: Record<'de' | 'en' | 'fr' | 'it', GlowReportWords> = {
  de: {
    button: 'Diesen Fehler melden',
    wrong: 'Stimmt an dieser Antwort etwas nicht?',
    logging: 'Wird gemeldet …',
    logged: 'Dieser Fehler ist gespeichert und den Admins gemeldet.',
    about: 'Sag den Admins, dass diese Antwort nicht stimmt.',
    more: 'Wenn du möchtest, schreib kurz dazu, was du machen wolltest.',
    seen: 'Die Admins sehen nur, was du hier schreibst, nicht deine Frage. Bitte nichts Persönliches.',
    thanks: 'Danke. Es ist gespeichert und den Admins gemeldet.',
    failed: 'Das liess sich gerade nicht melden. Versuch es gleich noch einmal.',
    send: 'Senden',
    close: 'Schliessen',
  },
  en: {
    button: 'Report this error',
    wrong: 'Something wrong with this answer?',
    logging: 'Reporting it…',
    logged: 'This error has been logged and reported to the admins.',
    about: 'Tell the admins that this answer is wrong.',
    more: 'If you want to, add a short message about what you wanted to do.',
    seen: 'The admins see only what you write here, not your question. Please nothing personal.',
    thanks: 'Thank you. It has been logged and reported to the admins.',
    failed: 'It could not be reported just now. Try again in a moment.',
    send: 'Send',
    close: 'Close',
  },
  fr: {
    button: 'Signaler cette erreur',
    wrong: 'Un problème avec cette réponse ?',
    logging: 'Signalement en cours…',
    logged: 'Cette erreur a été enregistrée et signalée aux admins.',
    about: 'Dis aux admins que cette réponse n’est pas bonne.',
    more: 'Si tu veux, ajoute un court message sur ce que tu voulais faire.',
    seen: 'Les admins ne voient que ce que tu écris ici, pas ta question. Rien de personnel, s’il te plaît.',
    thanks: 'Merci. C’est enregistré et signalé aux admins.',
    failed: 'Le signalement n’est pas parti. Réessaie dans un instant.',
    send: 'Envoyer',
    close: 'Fermer',
  },
  it: {
    button: 'Segnala questo errore',
    wrong: 'Qualcosa non va in questa risposta?',
    logging: 'Segnalazione in corso…',
    logged: 'Questo errore è stato registrato e segnalato agli admin.',
    about: 'Di’ agli admin che questa risposta non va bene.',
    more: 'Se vuoi, aggiungi un breve messaggio su che cosa volevi fare.',
    seen: 'Gli admin vedono solo quello che scrivi qui, non la tua domanda. Niente di personale, per favore.',
    thanks: 'Grazie. È stato registrato e segnalato agli admin.',
    failed: 'Ora non è stato possibile segnalarlo. Riprova tra poco.',
    send: 'Invia',
    close: 'Chiudi',
  },
};

const SAID = asWritten(WORDS, 'glow-report');
export const glowReportWords = (locale: string): GlowReportWords => SAID[locale.slice(0, 2).toLowerCase() as keyof typeof WORDS] ?? SAID.en;
