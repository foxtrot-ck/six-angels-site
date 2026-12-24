'use client';
// For the pitch: three small buttons at the top of her page on a phone that show it in each layout, Sheet, Flat tabs or
// Raised tabs, at one tap. Her page stays where it is and only the shell around her changes. The choice is kept in a
// cookie, so the next woman's page opens the same way (lib/club-site/phone-layout.ts).
//
// To take it out once the club has chosen: remove `phoneLayoutSwitch` from the club's config and set `phoneProfile`.
import { useSyncExternalStore, type ReactNode } from 'react';
import { PHONE_CHOICE_COOKIE, PHONE_CHOICES, type PhoneChoice } from '@/lib/club-site/phone-layout';
import { usePhone } from './phone-state';
import c from './phone.module.css';

const MAX_AGE = 60 * 60 * 24 * 30;

/** what was tapped since this page was loaded; it wins over what the server sent, which may come from the router's cache */
let picked: PhoneChoice | null = null;
const listeners = new Set<() => void>();
const subscribe = (change: () => void) => {
  listeners.add(change);
  return () => void listeners.delete(change);
};

function pick(choice: PhoneChoice) {
  picked = choice;
  document.cookie = `${PHONE_CHOICE_COOKIE}=${choice}; path=/; max-age=${MAX_AGE}; samesite=lax`;
  listeners.forEach(l => l());
}

/** the layout on show: the visitor's pick where the switch is on, else the one the server chose */
export function usePhoneChoice(start: PhoneChoice, switchable: boolean): PhoneChoice {
  return useSyncExternalStore(subscribe, () => (switchable && picked) || start, () => start);
}

export function LayoutSwitch({ label, names }: { label: string; names: Record<PhoneChoice, string> }) {
  const { choice } = usePhone();
  return (
    <div className={`${c.glass} ${c.layouts}`} role="group" aria-label={label}>
      {PHONE_CHOICES.map(v => (
        <button key={v} type="button" aria-pressed={v === choice} onClick={() => pick(v)}>
          {names[v]}
        </button>
      ))}
    </div>
  );
}

/** the shell of the layout on show */
export function LayoutShell({ sheet, tabs }: { sheet: ReactNode; tabs: ReactNode }) {
  return usePhone().choice === 'sheet' ? sheet : tabs;
}
