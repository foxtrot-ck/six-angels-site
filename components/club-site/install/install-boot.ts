// The browser may ask before the page's scripts are up: this keeps its question for the drawer (and with it Chrome's
// own bar away on phones, so nobody is asked twice).
export const INSTALL_EVENT = 'club-install-ready';

export interface InstallPromptEvent extends Event {
  prompt: () => Promise<unknown>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
  interface Window {
    __clubInstall?: InstallPromptEvent | null;
  }
}

export const INSTALL_BOOT = `addEventListener('beforeinstallprompt',function(e){if(!/Android/.test(navigator.userAgent))return;e.preventDefault();window.__clubInstall=e;dispatchEvent(new Event('${INSTALL_EVENT}'))})`;
