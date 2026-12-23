'use client';
// The PIN in the "more" corner (app-shell.tsx): only in the installed app.
import { useSyncExternalStore } from 'react';
import { ChevronIcon } from '../angels/app-icons';
import { isInstalledApp } from '../install/page-free';
import { PIN_EVENT } from './lock-boot';
import { lockWords } from './words';

const never = () => () => {};

export function PinRow({ locale, className, onOpen }: { locale: string; className: string; onOpen: () => void }) {
  const inApp = useSyncExternalStore(never, isInstalledApp, () => false);
  if (!inApp) return null;
  const open = () => {
    onOpen();
    window.dispatchEvent(new Event(PIN_EVENT));
  };
  return (
    <button type="button" className={className} onClick={open}>
      {lockWords(locale).row}
      <ChevronIcon size={16} />
    </button>
  );
}
