// The words of the install drawer (install-drawer.tsx), in the club site's languages.
export interface InstallWords {
  /** the drawer's title, with the club's name */
  title: string;
  /** one line under it */
  sub: string;
  /** the button that opens the phone's own install prompt (Android) */
  install: string;
  notNow: string;
  close: string;
  /** iPhone and iPad: there is no prompt, so two steps */
  iosShare: string;
  iosAdd: string;
}

const WORDS = (name: string): Record<string, InstallWords> => ({
  en: {
    title: `Add ${name} to your home screen`,
    sub: 'Opens like an app, full screen, one tap away.',
    install: 'Install',
    notNow: 'Not now',
    close: 'Close',
    iosShare: 'Tap Share in the browser bar (it can sit under ···)',
    iosAdd: 'Choose “Add to Home Screen”',
  },
  de: {
    title: `${name} auf den Home-Bildschirm`,
    sub: 'Öffnet sich wie eine App, im Vollbild, mit einem Tipp.',
    install: 'Installieren',
    notNow: 'Nicht jetzt',
    close: 'Schliessen',
    iosShare: 'Auf Teilen tippen in der Browserleiste (manchmal unter ···)',
    iosAdd: '«Zum Home-Bildschirm» wählen',
  },
  fr: {
    title: `${name} sur l’écran d’accueil`,
    sub: 'S’ouvre comme une app, en plein écran, en un geste.',
    install: 'Installer',
    notNow: 'Plus tard',
    close: 'Fermer',
    iosShare: 'Touchez Partager dans la barre du navigateur (parfois sous ···)',
    iosAdd: 'Choisissez « Sur l’écran d’accueil »',
  },
  it: {
    title: `${name} nella schermata Home`,
    sub: 'Si apre come un’app, a tutto schermo, con un tocco.',
    install: 'Installa',
    notNow: 'Non ora',
    close: 'Chiudi',
    iosShare: 'Tocca Condividi nella barra del browser (a volte sotto ···)',
    iosAdd: 'Scegli «Aggiungi alla schermata Home»',
  },
});

export function installWords(locale: string, name: string): InstallWords {
  const all = WORDS(name);
  return all[locale.slice(0, 2).toLowerCase()] ?? all.en!;
}
