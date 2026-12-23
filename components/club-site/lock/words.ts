// The PIN's words. The lock screen names nothing. TODO(native speaker): review de, fr, it.
import type { ClubLanguage } from '@/lib/club-site/config';

const WORDS = {
  en: { enter: 'Enter PIN', wrong: 'Wrong PIN', wait: 'Too many tries. Wait {s} s.', forgot: 'Forgotten? Remove the app from your home screen and add it again.', choose: 'Choose a PIN', again: 'Type it once more', differ: 'Not the same. Start again.', lead: 'The app asks for it when you open it.', none: 'Not now', off: 'Turn the PIN off', erase: 'Delete the last digit', row: 'PIN' },
  de: { enter: 'PIN eingeben', wrong: 'Falsche PIN', wait: 'Zu viele Versuche. Warte {s} s.', forgot: 'Vergessen? Entferne die App vom Home-Bildschirm und füge sie neu hinzu.', choose: 'Wähle eine PIN', again: 'Gib sie noch einmal ein', differ: 'Nicht gleich. Fang noch einmal an.', lead: 'Die App fragt beim Öffnen danach.', none: 'Nicht jetzt', off: 'PIN ausschalten', erase: 'Letzte Ziffer löschen', row: 'PIN' },
  fr: { enter: 'Entre ton code', wrong: 'Code incorrect', wait: 'Trop d’essais. Attends {s} s.', forgot: 'Oublié ? Retire l’app de l’écran d’accueil et ajoute-la de nouveau.', choose: 'Choisis un code', again: 'Entre-le encore une fois', differ: 'Pas identique. Recommence.', lead: 'L’app le demande à l’ouverture.', none: 'Plus tard', off: 'Désactiver le code', erase: 'Effacer le dernier chiffre', row: 'Code' },
  it: { enter: 'Inserisci il PIN', wrong: 'PIN errato', wait: 'Troppi tentativi. Aspetta {s} s.', forgot: 'Dimenticato? Rimuovi l’app dalla schermata Home e aggiungila di nuovo.', choose: 'Scegli un PIN', again: 'Inseriscilo ancora una volta', differ: 'Non è uguale. Ricomincia.', lead: 'L’app lo chiede all’apertura.', none: 'Non ora', off: 'Disattiva il PIN', erase: 'Cancella l’ultima cifra', row: 'PIN' },
} satisfies Record<ClubLanguage, Record<string, string>>;

export type LockWords = (typeof WORDS)['en'];
export const lockWords = (locale: string): LockWords => WORDS[locale.slice(0, 2) as ClubLanguage] ?? WORDS.en;
