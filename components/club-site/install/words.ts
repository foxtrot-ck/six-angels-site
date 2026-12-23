// The install drawer's words. The menu entries are quoted as the phones write them. TODO(native speaker): review de, fr, it.
import type { ClubLanguage } from '@/lib/club-site/config';

export interface InstallWords {
  title: (name: string) => string;
  lead: string;
  install: string;
  later: string;
  done: string;
  iphone: { share: string; shareHint: string; add: string; confirm: string; confirmHint: string };
  android: { menu: string; add: string };
}

export const INSTALL_WORDS: Record<ClubLanguage, InstallWords> = {
  en: {
    title: name => `Add ${name} to your phone`,
    lead: 'It opens full screen from your home screen, like an app.',
    install: 'Install',
    later: 'Not now',
    done: 'Got it',
    iphone: { share: 'Tap Share', shareHint: 'Not there? Tap ••• by the address first.', add: 'Choose “Add to Home Screen”', confirm: 'Tap “Add”', confirmHint: 'You can change the name first.' },
    android: { menu: 'Open the browser menu', add: 'Choose “Add to home screen” or “Install app”' },
  },
  de: {
    title: name => `${name} auf dein Handy`,
    lead: 'Öffnet sich im Vollbild vom Home-Bildschirm, wie eine App.',
    install: 'Installieren',
    later: 'Nicht jetzt',
    done: 'Alles klar',
    iphone: { share: 'Tippe auf Teilen', shareHint: 'Nicht zu sehen? Zuerst ••• neben der Adresse.', add: 'Wähle «Zum Home-Bildschirm»', confirm: 'Tippe auf «Hinzufügen»', confirmHint: 'Den Namen kannst du vorher ändern.' },
    android: { menu: 'Öffne das Browser-Menü', add: 'Wähle «Zum Startbildschirm hinzufügen» oder «App installieren»' },
  },
  fr: {
    title: name => `${name} sur ton téléphone`,
    lead: 'S’ouvre en plein écran depuis l’écran d’accueil, comme une app.',
    install: 'Installer',
    later: 'Plus tard',
    done: 'Compris',
    iphone: { share: 'Touche Partager', shareHint: 'Pas visible\u00a0? Touche d’abord ••• près de l’adresse.', add: 'Choisis «\u00a0Sur l’écran d’accueil\u00a0»', confirm: 'Touche «\u00a0Ajouter\u00a0»', confirmHint: 'Tu peux d’abord changer le nom.' },
    android: { menu: 'Ouvre le menu du navigateur', add: 'Choisis «\u00a0Ajouter à l’écran d’accueil\u00a0» ou «\u00a0Installer l’application\u00a0»' },
  },
  it: {
    title: name => `${name} sul tuo telefono`,
    lead: 'Si apre a schermo intero dalla schermata Home, come un’app.',
    install: 'Installa',
    later: 'Non ora',
    done: 'Ho capito',
    iphone: { share: 'Tocca Condividi', shareHint: 'Non c’è? Tocca prima ••• accanto all’indirizzo.', add: 'Scegli «Aggiungi alla schermata Home»', confirm: 'Tocca «Aggiungi»', confirmHint: 'Prima puoi cambiare il nome.' },
    android: { menu: 'Apri il menu del browser', add: 'Scegli «Aggiungi a schermata Home» o «Installa app»' },
  },
};

export const installWords = (locale: string): InstallWords => INSTALL_WORDS[locale.slice(0, 2) as ClubLanguage] ?? INSTALL_WORDS.en;
