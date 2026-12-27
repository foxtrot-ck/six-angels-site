'use client';
// Which phone layout her page is in while the club is still choosing (config `phoneLayoutSwitch`): what the visitor
// picked in the menu (layout-switch.tsx), kept in a cookie so the next woman's page opens the same way
// (lib/club-site/phone-layout.ts). Her page and the menu read it from here, so neither pulls in the other.
import { useSyncExternalStore } from 'react';
import { isPhoneChoice, PHONE_CHOICE_COOKIE, type PhoneChoice } from '@/lib/club-site/phone-layout';

const MAX_AGE = 60 * 60 * 24 * 30;

/** what was tapped since this page was loaded; it wins over what the server sent, which may come from the router's cache */
let picked: PhoneChoice | null = null;
const listeners = new Set<() => void>();
const subscribe = (change: () => void) => {
  listeners.add(change);
  return () => void listeners.delete(change);
};

export function pickLayout(choice: PhoneChoice) {
  picked = choice;
  document.cookie = `${PHONE_CHOICE_COOKIE}=${choice}; path=/; max-age=${MAX_AGE}; samesite=lax`;
  listeners.forEach(l => l());
}

/** on her page, the layout on show: the visitor's pick where the switch is on, else the one the server chose */
export function usePhoneChoice(start: PhoneChoice, switchable: boolean): PhoneChoice {
  return useSyncExternalStore(subscribe, () => (switchable && picked) || start, () => start);
}

function kept(): PhoneChoice | null {
  const value = document.cookie.split('; ').find(c => c.startsWith(`${PHONE_CHOICE_COOKIE}=`))?.split('=')[1];
  return isPhoneChoice(value) ? value : null;
}

/** in the menu, on any page: the layout her page opens in; null until the page is hydrated */
export const useKeptChoice = (start: PhoneChoice) => useSyncExternalStore<PhoneChoice | null>(subscribe, () => picked ?? kept() ?? start, () => null);
